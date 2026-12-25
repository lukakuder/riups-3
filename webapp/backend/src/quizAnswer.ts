import { eq } from "drizzle-orm";
import type { Geometry, Point } from "geojson";
import { isAcceptedCountryName } from "./countryGuess.js";
import { db } from "./db/index.js";
import { geoObjects, guessCountries, type QuizQuestion } from "./db/schema.js";
import { type LngLat, MAX_POINTS, scoreAnswer } from "./scoring.js";

export const MIN_TIME_FACTOR = 0.5;

export function applyTimeDecay(basePoints: number, elapsedMs: number, availableTimeSeconds: number): number {
	if (basePoints <= 0) return 0;

	const totalMs = availableTimeSeconds * 1000;
	if (totalMs <= 0) return Math.round(basePoints);

	const clampedElapsed = Math.min(Math.max(elapsedMs, 0), totalMs);
	const remainingRatio = 1 - clampedElapsed / totalMs;
	const timeFactor = MIN_TIME_FACTOR + (1 - MIN_TIME_FACTOR) * remainingRatio;

	return Math.round(basePoints * timeFactor);
}

function scoreTextAnswer(isCorrect: boolean, correctAnswer: string | null) {
	return {
		is_correct: isCorrect,
		points: isCorrect ? MAX_POINTS : 0,
		correctAnswer,
	};
}

async function evaluateMapAnswer(question: QuizQuestion, answer: unknown) {
	const coords = (typeof answer === "string" ? JSON.parse(answer) : answer) as Partial<LngLat> | null;
	if (typeof coords?.lng !== "number" || typeof coords?.lat !== "number") {
		return { error: "Invalid coordinates" };
	}

	let geometry: Geometry | null = null;
	let locationName = "Lokacija";

	if (question.geoObjectId) {
		const [object] = await db
			.select({ name: geoObjects.name, geometry: geoObjects.geometry })
			.from(geoObjects)
			.where(eq(geoObjects.id, question.geoObjectId));

		if (object) {
			geometry = object.geometry;
			locationName = object.name;
		}
	}

	if (!geometry && question.targetLng !== null && question.targetLat !== null) {
		geometry = { type: "Point", coordinates: [question.targetLng, question.targetLat] } satisfies Point;
	}

	if (!geometry) {
		return { error: "Question has no target location" };
	}

	const score = scoreAnswer({ lng: coords.lng, lat: coords.lat }, geometry);
	return {
		is_correct: score.correctness === "yes",
		...score,
		correctAnswer: score.nearestPoint,
		geometry,
		locationName,
	};
}

async function evaluateRawAnswer(question: QuizQuestion, answer: unknown) {
	if (question.kind === "map") {
		return evaluateMapAnswer(question, answer);
	}

	const text = String(answer ?? "");

	if (question.kind === "choice") {
		return scoreTextAnswer(text === question.answer, question.answer);
	}

	if (question.kind === "name" && question.countryId !== null) {
		const [country] = await db
			.select({ name: guessCountries.name, aliases: guessCountries.aliases })
			.from(guessCountries)
			.where(eq(guessCountries.id, question.countryId));

		if (country) {
			const isCorrect = isAcceptedCountryName(text, [country.name, ...country.aliases]);
			return scoreTextAnswer(isCorrect, country.name);
		}
	}

	const accepted = question.acceptedAnswers?.length
		? question.acceptedAnswers
		: [question.answer].filter((a): a is string => Boolean(a));

	const isCorrect = isAcceptedCountryName(text, accepted);
	return scoreTextAnswer(isCorrect, question.answer ?? accepted[0] ?? null);
}

export async function evaluateQuizAnswer(question: QuizQuestion, answer: unknown, elapsedMs = 0) {
	const result = await evaluateRawAnswer(question, answer);
	if ("error" in result) {
		return result;
	}

	return {
		...result,
		points: applyTimeDecay(result.points, elapsedMs, question.availableTime),
	};
}
