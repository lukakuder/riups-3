import { randomInt } from "node:crypto";
import { and, eq, ne } from "drizzle-orm";
import { Router } from "express";
import type { Server } from "socket.io";
import { db } from "../db/index.js";
import { readUserId } from "../auth.js";
import { challenges, quizQuestions, quizzes, type NewQuizQuestion, type QuestionKind } from "../db/schema.js";
import { startGame } from "../game.js";

const DEFAULT_AVAILABLE_TIME = 30;

async function generateUniqueCode(): Promise<number> {
    while (true) {
        const code = randomInt(100000, 1000000);
        const [exists] = await db
            .select({ id: quizzes.id })
            .from(quizzes)
            .where(and(eq(quizzes.code, code), ne(quizzes.status, "completed")))
            .limit(1);
        if (!exists) return code;
    }
}

function mapQuestion(
    question: Record<string, any>,
    quizId: string,
    position: number,
    defaultTime: number,
): NewQuizQuestion {
    const kind: QuestionKind = question.kind ?? (question.type === "map_click" ? "map" : question.type) ?? "text";
    const options = question.options?.map((o: any) => (typeof o === "string" ? o : o.value)) ?? null;
    const correctOption = question.options?.find((o: any) => o?.isCorrect)?.value;

    return {
        quizId,
        position,
        kind,
        title: question.title ?? "",
        prompt: question.prompt ?? question.content ?? "",
        hint: question.hint ?? "",
        fact: question.fact ?? "",
        options,
        answer: question.answer ?? correctOption ?? question.acceptedAnswers?.[0] ?? null,
        acceptedAnswers: question.acceptedAnswers ?? (question.answer ? [question.answer] : null),
        geoObjectId: question.geoObjectId ?? question.targetGeoObjectId ?? null,
        mapContextGeoObjectId: question.mapContextGeoObjectId ?? null,
        targetLng: question.targetLng ?? question.target?.lng ?? null,
        targetLat: question.targetLat ?? question.target?.lat ?? null,
        countryId: question.countryId ?? null,
        availableTime: question.availableTime ?? question.available_time ?? defaultTime,
    };
}

export function createQuizRouter(io: Server) {
    const router = Router();

    router.post("/", async (req, res) => {
        const {
            name,
            questions,
            challengeId,
            availableTime = DEFAULT_AVAILABLE_TIME,
        } = req.body ?? {};

        if (!name || !Array.isArray(questions) || questions.length === 0) {
            res.status(400).json({ error: "Manjkajo obvezna polja (name, questions)" });
            return;
        }

        const userId = readUserId(req.headers.authorization);
        const [challenge] = challengeId && userId
            ? await db
                .select({ id: challenges.id })
                .from(challenges)
                .where(and(eq(challenges.id, challengeId), eq(challenges.ownerId, userId)))
            : [];
        const code = await generateUniqueCode();

        const created = await db.transaction(async (transaction) => {
            const [quiz] = await transaction
                .insert(quizzes)
                .values({ code, name, challengeId: challenge?.id, questionNumber: questions.length })
                .returning();

            const insertedQuestions = await transaction
                .insert(quizQuestions)
                .values(questions.map((question, i) => mapQuestion(question, quiz.id, i, availableTime)))
                .returning();

            return { ...quiz, questions: insertedQuestions };
        });

        res.status(201).json(created);
    });

    router.post("/start", async (req, res) => {
        const code = Number(req.body?.code);
        if (!Number.isInteger(code)) {
            return res.status(400).json({ error: "Invalid code" });
        }

        const [quiz] = await db
            .update(quizzes)
            .set({ status: "in_progress" })
            .where(and(eq(quizzes.code, code), eq(quizzes.status, "waiting")))
            .returning();

        if (!quiz) {
            res.status(404).json({ error: "Quiz not found" });
            return;
        }

        res.json(quiz);
        void startGame(io, quiz.id);
    });

    return router;
}
