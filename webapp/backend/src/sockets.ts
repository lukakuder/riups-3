import http from "node:http";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { Server } from "socket.io";
import { db } from "./db/index.js";
import {
	geoObjects,
	guessCountries,
	quizPlayers,
	quizQuestions,
	quizzes,
	type QuizQuestion,
} from "./db/schema.js";
import { LngLat, MAX_POINTS, scoreAnswer } from "./scoring.js";
import { isAcceptedCountryName } from "./countryGuess.js";
import { Geometry, Point } from "geojson";

async function evaluateAnswer(question: QuizQuestion, answer: unknown) {
	if (question.kind === "map") {
		const coords = (typeof answer === "string" ? JSON.parse(answer) : answer) as Partial<LngLat> | null;
		if (typeof coords?.lng !== "number" || typeof coords?.lat !== "number") {
			return { error: "Invalid coordinates" };
		}

		const [object] = question.geoObjectId
			? await db
				.select({ name: geoObjects.name, geometry: geoObjects.geometry })
				.from(geoObjects)
				.where(eq(geoObjects.id, question.geoObjectId))
			: [];

		const geometry: Geometry | null =
			object?.geometry ??
			(question.targetLng !== null && question.targetLat !== null
				? ({ type: "Point", coordinates: [question.targetLng, question.targetLat] } satisfies Point)
				: null);

		if (!geometry) return { error: "Question has no target location" };

		const score = scoreAnswer({ lng: coords.lng, lat: coords.lat }, geometry);
		return {
			is_correct: score.correctness === "yes",
			...score,
			correctAnswer: score.nearestPoint,
			geometry,
			locationName: object?.name ?? "Lokacija",
		};
	}

	const text = String(answer ?? "");
	let is_correct = false;
	let correctAnswer = question.answer;

	if (question.kind === "choice") {
		is_correct = text === question.answer;
	} else {
		const [country] = question.kind === "name" && question.countryId !== null
				? await db
					.select({ name: guessCountries.name, aliases: guessCountries.aliases })
					.from(guessCountries)
					.where(eq(guessCountries.id, question.countryId))
				: [];

		const accepted = country ? [country.name, ...country.aliases] : question.acceptedAnswers?.length ? question.acceptedAnswers : question.answer ? [question.answer] : [];

		correctAnswer = country?.name ?? question.answer ?? accepted[0] ?? null;
		is_correct = isAcceptedCountryName(text, accepted);
	}

	return { is_correct, points: is_correct ? MAX_POINTS : 0, correctAnswer };
}

export function initializeSockets(server: http.Server): Server {
	const io = new Server(server, { cors: { origin: "*" } });

	io.on("connection", (socket) => {
		console.log("connected", socket.id);

		socket.on("join", async (code: string, name: string, ack) => {
			console.log("join", { code, name, socket: socket.id });

			try {
				const quizCode = Number(code);
				if (!Number.isInteger(quizCode)) {
					return ack?.({ success: false, error: "Invalid code" });
				}

				const [quiz] = await db
					.select()
					.from(quizzes)
					.where(and(eq(quizzes.code, quizCode), eq(quizzes.status, "waiting")));

				if (!quiz) {
					return ack?.({ success: false, error: "Quiz not found" });
				}

				const [existingSocket] = await db
					.select()
					.from(quizPlayers)
					.where(and(eq(quizPlayers.quizId, quiz.id), eq(quizPlayers.socket, socket.id)));

				if (existingSocket) {
					socket.join(code);
					return ack?.({ success: true });
				}

				const [existingName] = await db
					.select()
					.from(quizPlayers)
					.where(and(eq(quizPlayers.quizId, quiz.id), eq(quizPlayers.name, name)));

				if (existingName) {
					return ack?.({ success: false, error: "Name already taken" });
				}

				await db.insert(quizPlayers).values({
					quizId: quiz.id,
					name,
					socket: socket.id,
				});

				const players = await db
					.select({ name: quizPlayers.name })
					.from(quizPlayers)
					.where(eq(quizPlayers.quizId, quiz.id))
					.orderBy(asc(quizPlayers.createdAt));

				socket.join(code);
				io.to(code).emit("players", players.map((p) => p.name));
				ack?.({ success: true });
			} catch (err) {
				console.error("join error", err);
				return ack?.({ success: false, error: "Server error" });
			}
		});

		socket.on("watch", async (code: string, ack) => {
			console.log("watch", { code, socket: socket.id });

			try {
				const quizCode = Number(code);
				if (!Number.isInteger(quizCode)) {
					return ack?.({ success: false, error: "Invalid code" });
				}

				const [quiz] = await db
					.select()
					.from(quizzes)
					.where(and(eq(quizzes.code, quizCode), eq(quizzes.status, "waiting")));

				if (!quiz) {
					return ack?.({ success: false, error: "Quiz not found" });
				}

				const players = await db
					.select({ name: quizPlayers.name })
					.from(quizPlayers)
					.where(eq(quizPlayers.quizId, quiz.id))
					.orderBy(asc(quizPlayers.createdAt));

				socket.join(code);
				socket.emit("players", players.map((p) => p.name));

				ack?.({ success: true });
			} catch (err) {
				console.error("watch error", err);
				return ack?.({ success: false, error: "Server error" });
			}
		});

		socket.on("answer", async (code: string, answer: unknown, ack) => {
			try {
				const quizCode = Number(code);
				if (!Number.isInteger(quizCode)) {
					return ack?.({ success: false, error: "Invalid code" });
				}

				const [quiz] = await db
					.select()
					.from(quizzes)
					.where(and(eq(quizzes.code, quizCode), eq(quizzes.status, "in_progress")));

				if (!quiz) {
					return ack?.({ success: false, error: "Quiz not found" });
				}

				const questions = await db
					.select()
					.from(quizQuestions)
					.where(eq(quizQuestions.quizId, quiz.id))
					.orderBy(asc(quizQuestions.position));

				const question = questions[quiz.activeQuestion];
				if (quiz.activeQuestion === -1 || !question) {
					return ack?.({ success: false, error: "Wrong active question" });
				}

				const [player] = await db
					.select()
					.from(quizPlayers)
					.where(and(eq(quizPlayers.quizId, quiz.id), eq(quizPlayers.socket, socket.id)));

				if (!player) {
					return ack?.({ success: false, error: "No such player" });
				}

				if (player.lastAnswered === quiz.activeQuestion) {
					return ack?.({ success: false, error: "You have already tried answering this question" });
				}

				const evaluated = await evaluateAnswer(question, answer);
				if ("error" in evaluated) {
					return ack?.({ success: false, error: evaluated.error });
				}

				const [updated] = await db
					.update(quizPlayers)
					.set({
						lastAnswered: quiz.activeQuestion,
						score: sql`${quizPlayers.score} + ${evaluated.points}`,
						correctAnswers: evaluated.is_correct ? sql`${quizPlayers.correctAnswers} + 1` : quizPlayers.correctAnswers,
					})
					.where(
						and(
							eq(quizPlayers.quizId, quiz.id),
							eq(quizPlayers.socket, socket.id),
							ne(quizPlayers.lastAnswered, quiz.activeQuestion),
						),
					)
					.returning();

				if (!updated) {
					return ack?.({ success: false, error: "You have already tried answering this question" });
				}

				if (evaluated.is_correct) {
					await db
						.update(quizzes)
						.set({ correctCount: sql`${quizzes.correctCount} + 1` })
						.where(eq(quizzes.id, quiz.id));
				}

				ack?.({
					success: true,
					...evaluated,
					score: updated.score,
				});
			} catch (err) {
				console.error("answer error", err);
				ack?.({ success: false, error: "Server error" });
			}
		});

		socket.on("disconnect", (reason) => {
			console.log("disconnected", socket.id, reason);
		});
	});

	return io;
}
