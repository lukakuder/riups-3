import http from "node:http";
import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";
import { Server } from "socket.io";
import { readUserId } from "./auth.js";
import { db } from "./db/index.js";
import {
	quizPlayers,
	quizQuestions,
	quizzes,
} from "./db/schema.js";
import { evaluateQuizAnswer } from "./quizAnswer.js";
import { finishQuestionEarly } from "./game.js";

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
					userId: readUserId(`Bearer ${socket.handshake.auth.token}`),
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
				const answeredAt = Date.now();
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

				const elapsedMs = answeredAt - quiz.questionStartedAt!.getTime();

				const evaluated = await evaluateQuizAnswer(question, answer, elapsedMs);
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

				const players = await db
					.select({ lastAnswered: quizPlayers.lastAnswered })
					.from(quizPlayers)
					.where(eq(quizPlayers.quizId, quiz.id));
				
				const answered = players.filter((p) => p.lastAnswered === quiz.activeQuestion).length;
				io.to(String(quizCode)).emit("answer_count", answered);

				if (players.length > 0 && players.every((p) => p.lastAnswered === quiz.activeQuestion)) {
					finishQuestionEarly(String(quizCode));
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

		socket.on("disconnect", async (reason) => {
			console.log("disconnected", socket.id, reason);

			try {
				const waiting = db.select({ id: quizzes.id }).from(quizzes).where(eq(quizzes.status, "waiting"));
				const [removed] = await db
					.delete(quizPlayers)
					.where(and(eq(quizPlayers.socket, socket.id), inArray(quizPlayers.quizId, waiting)))
					.returning({ quizId: quizPlayers.quizId });
				if (!removed) return;

				const [quiz] = await db.select({ code: quizzes.code }).from(quizzes).where(eq(quizzes.id, removed.quizId));
				const players = await db
					.select({ name: quizPlayers.name })
					.from(quizPlayers)
					.where(eq(quizPlayers.quizId, removed.quizId))
					.orderBy(asc(quizPlayers.createdAt));
				io.to(String(quiz.code)).emit("players", players.map((p) => p.name));
			} catch (err) {
				console.error("disconnect error", err);
			}
		});
	});

	return io;
}
