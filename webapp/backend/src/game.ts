import { asc, desc, eq } from "drizzle-orm";
import type { Server } from "socket.io";
import { db } from "./db/index.js";
import {
    challengeResults,
    geoObjects,
    guessCountries,
    quizPlayers,
    quizQuestions,
    quizzes,
} from "./db/schema.js";

const waitingToAnswer = new Map<string, () => void>();
const QUIZ_START_DELAY_MS = 5000;
const LEADERBOARD_DELAY_MS = 3000;
const TRANSITION_DELAY_MS = 5000;

export function finishQuestionEarly(room: string) {
    waitingToAnswer.get(room)?.();
}

function waitForQuestion(room: string, ms: number): Promise<void> {
    return new Promise((resolve) => {
        const timer = setTimeout(done, ms);
        function done() {
            clearTimeout(timer);
            waitingToAnswer.delete(room);
            resolve();
        }
        waitingToAnswer.set(room, done);
    });
}

function toLeaderboard(players: { name: string; score: number }[]) {
    return players
        .map((p) => ({ player: p.name, score: p.score }))
        .sort((a, b) => b.score - a.score);
}

function sleep(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

export async function startGame(io: Server, id: string) {
    try {
        console.log(`Starting game for quiz with ID: ${id}`);

        const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
        if (!quiz) {
            console.error("Quiz not found");
            return;
        }

        const questions = await db
            .select()
            .from(quizQuestions)
            .where(eq(quizQuestions.quizId, id))
            .orderBy(asc(quizQuestions.position));

        const room = String(quiz.code);
        const serverNow = Date.now();
        const startsAt = serverNow + QUIZ_START_DELAY_MS;

        await db
            .update(quizzes)
            .set({ quizStartsAt: new Date(startsAt) })
            .where(eq(quizzes.id, id));

        io.to(room).emit("quiz_starting", { startsAt, serverNow });
        await sleep(Math.max(0, startsAt - Date.now()));

        for (let i = 0; i < questions.length; i++) {
            const question = questions[i];

            console.log(`Sending question ${i + 1} to room ${room}:`, question.prompt);

            await db
                .update(quizzes)
                .set({ activeQuestion: i, correctCount: 0, questionStartedAt: new Date() })
                .where(eq(quizzes.id, id));

            let correctAnswer = question.answer;
            let mapCountries: string[] | undefined;
            if (question.kind === "name" && question.countryId !== null) {
                const [country] = await db
                    .select({ name: guessCountries.name, mapCountries: guessCountries.mapCountries })
                    .from(guessCountries)
                    .where(eq(guessCountries.id, question.countryId));
                correctAnswer ??= country?.name ?? null;
                mapCountries = country?.mapCountries;
            }
            if (question.kind === "map" && question.geoObjectId) {
                const [object] = await db
                    .select({ name: geoObjects.name })
                    .from(geoObjects)
                    .where(eq(geoObjects.id, question.geoObjectId));
                correctAnswer = object?.name ?? null;
            }


            let mapContext: { id: string; name: string; geometry: unknown } | null = null;
            if (question.mapContextGeoObjectId) {
                const [object] = await db
                    .select({ id: geoObjects.id, name: geoObjects.name, geometry: geoObjects.geometry })
                    .from(geoObjects)
                    .where(eq(geoObjects.id, question.mapContextGeoObjectId));
                mapContext = object ?? null;
            }

            const {
                answer: _answer,
                acceptedAnswers: _acceptedAnswers,
                geoObjectId: _geoObjectId,
                targetLng: _targetLng,
                targetLat: _targetLat,
                ...publicQuestion
            } = question;

            io.to(room).emit("question", {
                ...publicQuestion,
                content: question.prompt,
                available_time: question.availableTime,
                ...(mapCountries ? { mapCountries } : {}),
                ...(mapContext ? { mapContext } : {}),
                index: i + 1,
                total: questions.length,
            });

            await waitForQuestion(room, question.availableTime * 1000);

            await db
                .update(quizzes)
                .set({ activeQuestion: -1 })
                .where(eq(quizzes.id, id));

            const players = await db
                .select({ name: quizPlayers.name, score: quizPlayers.score })
                .from(quizPlayers)
                .where(eq(quizPlayers.quizId, id));

            io.to(room).emit("question_end", {
                index: i + 1,
                correctAnswer,
                leaderboard: toLeaderboard(players),
            });

            await sleep(LEADERBOARD_DELAY_MS + TRANSITION_DELAY_MS);
        }

        const [finishedQuiz] = await db
            .update(quizzes)
            .set({ status: "completed", activeQuestion: -1 })
            .where(eq(quizzes.id, id))
            .returning();

        const finalPlayers = await db
            .select()
            .from(quizPlayers)
            .where(eq(quizPlayers.quizId, id))
            .orderBy(desc(quizPlayers.score));

        const { challengeId } = finishedQuiz;
        const results = finalPlayers.flatMap(({ userId, score }) =>
            challengeId && userId ? [{ challengeId, userId, score }] : [],
        );
        if (results.length > 0) await db.insert(challengeResults).values(results);

        io.to(room).emit("results", {
            ...finishedQuiz,
            players: finalPlayers,
            leaderboard: toLeaderboard(finalPlayers),
        });
    } catch (error) {
        console.error("startGame error:", error);
    }
}
