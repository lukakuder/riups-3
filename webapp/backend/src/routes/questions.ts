import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/index.js";
import {
  geoObjectCategories,
  geoObjects,
  questions,
  multipleChoiceQuestions,
  textAnswerQuestions,
} from "../db/schema.js";
import { gameModes, getGameMode } from "../gameModes.js";
import { scoreAnswer, type LngLat } from "../scoring.js";
import { isAcceptedCountryName } from "../countryGuess.js";

const QUESTIONS_PER_GAME = 10;

const invalidTypeError = `Parameter type mora biti eden od: ${Object.keys(gameModes).join(", ")}`;

const isLngLat = (value: unknown): value is LngLat => {
  const { lng, lat } = (value ?? {}) as Record<string, unknown>;
  return (
    typeof lng === "number" &&
    typeof lat === "number" &&
    Math.abs(lng) <= 180 &&
    Math.abs(lat) <= 90
  );
};

export const questionsRouter = Router();

questionsRouter.get("/", async (req, res) => {
  const mode = getGameMode(req.query.type);
  if (!mode) {
    res.status(400).json({ error: invalidTypeError });
    return;
  }

  const objectsInCategory = db
    .select({ id: geoObjectCategories.geoObjectId })
    .from(geoObjectCategories)
    .where(eq(geoObjectCategories.categoryId, mode.category));

  // Največ eno vprašanje na objekt, ker jih ima lahko več (npr. Islandija kot država in otok).
  // Brez lng in lat, da pravilni odgovor ni viden pred oddajo.
  const candidates = db
    .selectDistinctOn([questions.geoObjectId], {
      id: questions.id,
      prompt: questions.prompt,
      hint: questions.hint,
      fact: questions.fact,
    })
    .from(questions)
    .innerJoin(geoObjects, eq(questions.geoObjectId, geoObjects.id))
    .where(
      and(
        inArray(questions.geoObjectId, objectsInCategory),
        // Vprašanja za igro Ugotovi državo niso namenjena klikanju na zemljevid
        ne(questions.category, "guess_country"),
        mode.shapesOnly ? sql`${geoObjects.geometry}->>'type' <> 'Point'` : undefined,
      ),
    )
    .orderBy(questions.geoObjectId, sql`random()`)
    .as("candidates");

  const rows = await db.select().from(candidates).orderBy(sql`random()`).limit(QUESTIONS_PER_GAME);

  res.json(rows);
});

questionsRouter.post("/check", async (req, res) => {
  const { questionId, answer } = (req.body ?? {}) as Record<string, unknown>;
  if (!Number.isInteger(questionId) || !isLngLat(answer)) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati questionId in answer z lng in lat" });
    return;
  }

  const [question] = await db
    .select({
      lng: questions.lng,
      lat: questions.lat,
      geometry: geoObjects.geometry,
      locationName: geoObjects.name,
    })
    .from(questions)
    .innerJoin(geoObjects, eq(questions.geoObjectId, geoObjects.id))
    .where(eq(questions.id, questionId as number));

  if (!question) {
    res.status(404).json({ error: `Vprašanje ${questionId} ne obstaja` });
    return;
  }

  // lng in lat sta samo točka za prikaz, točkuje se po geometriji objekta
  const { geometry, locationName, ...correctAnswer } = question;

  res.json({ correctAnswer, geometry, locationName, ...scoreAnswer(answer, geometry) });
});

questionsRouter.get("/multiple-choice", async (req, res) => {
  const mode = getGameMode(req.query.type);
  if (!mode) {
    res.status(400).json({ error: invalidTypeError });
    return;
  }
  const rows = await db
    .select({
      id: multipleChoiceQuestions.id,
      prompt: multipleChoiceQuestions.prompt,
      options: multipleChoiceQuestions.options,
    })
    .from(multipleChoiceQuestions)
    .where(inArray(multipleChoiceQuestions.category, mode.quizCategories))
    .orderBy(sql`random()`)
    .limit(QUESTIONS_PER_GAME);

  res.json(rows);
});

questionsRouter.post("/multiple-choice/check", async (req, res) => {
  const { questionId, answer } = (req.body ?? {}) as Record<string, unknown>;
  if (!Number.isInteger(questionId) || typeof answer !== "string") {
    res.status(400).json({ error: "Telo zahteve mora vsebovati questionId in answer" });
    return;
  }

  const [question] = await db
    .select({ answer: multipleChoiceQuestions.answer })
    .from(multipleChoiceQuestions)
    .where(eq(multipleChoiceQuestions.id, questionId as number));

  if (!question) {
    res.status(404).json({ error: `Vprašanje ${questionId} ne obstaja` });
    return;
  }

  res.json({ isCorrect: answer === question.answer, correctAnswer: question.answer });
});

questionsRouter.get("/text-answer", async (req, res) => {
  const mode = getGameMode(req.query.type);
  if (!mode) {
    res.status(400).json({ error: invalidTypeError });
    return;
  }

  const rows = await db
    .select({ id: textAnswerQuestions.id, prompt: textAnswerQuestions.prompt })
    .from(textAnswerQuestions)
    .where(inArray(textAnswerQuestions.category, mode.quizCategories))
    .orderBy(sql`random()`)
    .limit(QUESTIONS_PER_GAME);

  res.json(rows);
});

questionsRouter.post("/text-answer/check", async (req, res) => {
  const { questionId, answer } = (req.body ?? {}) as Record<string, unknown>;
  if (!Number.isInteger(questionId) || typeof answer !== "string") {
    res.status(400).json({ error: "Telo zahteve mora vsebovati questionId in answer" });
    return;
  }

  const [question] = await db
    .select({ answer: textAnswerQuestions.answer })
    .from(textAnswerQuestions)
    .where(eq(textAnswerQuestions.id, questionId as number));

  if (!question) {
    res.status(404).json({ error: `Vprašanje ${questionId} ne obstaja` });
    return;
  }

  res.json({ isCorrect: isAcceptedCountryName(answer, [question.answer]), correctAnswer: question.answer });
});
