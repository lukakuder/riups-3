import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { Router } from "express";
import type { Geometry, Point } from "geojson";
import { requireAuth } from "../auth.js";
import { isAcceptedCountryName } from "../countryGuess.js";
import { db } from "../db/index.js";
import {
  categories,
  challengeQuestionAcceptedAnswers,
  challengeQuestionOptions,
  challengeQuestions,
  challengeResults,
  challenges,
  follows,
  geoObjectCategories,
  geoObjects,
  guessCountries,
  presetCategories,
  presets,
  users,
  QUESTION_KINDS,
  type QuestionKind,
} from "../db/schema.js";
import { pointInArea } from "../geometry.js";
import { applyTimeDecay } from "../quizAnswer.js";
import { MAX_POINTS, scoreAnswer, type LngLat } from "../scoring.js";
import { buildChallenge } from "./challenges/index.js";
import type { Filter } from "./challenges/types.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_QUESTIONS = 100;
const MAX_OPTIONS = 10;
const QUESTION_TIME_SECONDS = 30;

type MapClickInput = {
  type: "map_click";
  prompt: string;
  hint: string;
  fact: string;
  mapContextGeoObjectId: string | null;
  targetGeoObjectId: string | null;
  target: LngLat;
};

type ChoiceInput = {
  type: "choice";
  prompt: string;
  hint: string;
  fact: string;
  mapContextGeoObjectId: string | null;
  options: { value: string; isCorrect: boolean }[];
};

type TextInput = {
  type: "text";
  prompt: string;
  hint: string;
  fact: string;
  mapContextGeoObjectId: string | null;
  acceptedAnswers: string[];
};

type ChallengeQuestionInput = MapClickInput | ChoiceInput | TextInput;

type ChallengeInput = {
  title: string;
  description: string;
  isPublic: boolean;
  questions: ChallengeQuestionInput[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const parseText = (
  value: unknown,
  field: string,
  maxLength: number,
  required = false,
): { value: string; error?: string } => {
  if (typeof value !== "string") {
    return { value: "", error: `${field} mora biti besedilo` };
  }
  const text = value.trim();
  if (required && !text) return { value: "", error: `${field} ne sme biti prazno` };
  if (text.length > maxLength) return { value: "", error: `${field} je predolgo` };
  return { value: text };
};

const parseGeoObjectId = (value: unknown, field: string): { value: string | null; error?: string } => {
  if (value === undefined || value === null || value === "") return { value: null };
  if (typeof value !== "string" || value.length > 255) return { value: null, error: `${field} ni veljaven` };
  return { value };
};

const parseCommonQuestion = (question: Record<string, unknown>) => {
  const prompt = parseText(question.prompt, "Besedilo vprašanja", 1000, true);
  if (prompt.error) return { error: prompt.error };
  const hint = parseText(question.hint ?? "", "Namig", 2000);
  if (hint.error) return { error: hint.error };
  const fact = parseText(question.fact ?? "", "Zanimivost", 2000);
  if (fact.error) return { error: fact.error };
  const mapContextGeoObjectId = parseGeoObjectId(question.mapContextGeoObjectId, "Objekt na zemljevidu");
  if (mapContextGeoObjectId.error) return { error: mapContextGeoObjectId.error };
  return {
    prompt: prompt.value,
    hint: hint.value,
    fact: fact.value,
    mapContextGeoObjectId: mapContextGeoObjectId.value,
  };
};

const parseChallengeQuestion = (value: unknown): { question?: ChallengeQuestionInput; error?: string } => {
  if (!isRecord(value)) return { error: "Vprašanje mora biti objekt" };
  const common = parseCommonQuestion(value);
  if ("error" in common) return common;

  if (value.type === "map_click") {
    const targetGeoObjectId = parseGeoObjectId(value.targetGeoObjectId, "Ciljni objekt");
    if (targetGeoObjectId.error) return { error: targetGeoObjectId.error };
    if (
      common.mapContextGeoObjectId &&
      common.mapContextGeoObjectId === targetGeoObjectId.value
    ) {
      return { error: "Ciljni objekt ne sme biti hkrati prikazan kot kontekst zemljevida" };
    }
    if (!isRecord(value.target)) return { error: "Vprašanje na zemljevidu mora vsebovati ciljno lokacijo" };
    const { lng, lat } = value.target;
    if (
      typeof lng !== "number" ||
      !Number.isFinite(lng) ||
      Math.abs(lng) > 180 ||
      typeof lat !== "number" ||
      !Number.isFinite(lat) ||
      Math.abs(lat) > 90
    ) {
      return { error: "Ciljna lokacija mora vsebovati veljavni koordinati lng in lat" };
    }
    return {
      question: {
        ...common,
        type: "map_click",
        targetGeoObjectId: targetGeoObjectId.value,
        target: { lng, lat },
      },
    };
  }

  if (value.type === "choice") {
    if (!Array.isArray(value.options) || value.options.length < 2 || value.options.length > MAX_OPTIONS) {
      return { error: `Vprašanje z izbiro mora imeti od 2 do ${MAX_OPTIONS} možnosti` };
    }
    const options: ChoiceInput["options"] = [];
    for (const option of value.options) {
      if (!isRecord(option) || typeof option.value !== "string" || typeof option.isCorrect !== "boolean") {
        return { error: "Vsaka možnost mora vsebovati besedilo in podatek isCorrect" };
      }
      const optionValue = option.value.trim();
      if (!optionValue || optionValue.length > 500) return { error: "Možnost ne sme biti prazna ali daljša od 500 znakov" };
      options.push({ value: optionValue, isCorrect: option.isCorrect });
    }
    if (options.filter(({ isCorrect }) => isCorrect).length !== 1) {
      return { error: "Vprašanje z izbiro mora imeti natanko en pravilen odgovor" };
    }
    if (new Set(options.map(({ value }) => value.toLowerCase())).size !== options.length) {
      return { error: "Možnosti vprašanja morajo biti različne" };
    }
    return { question: { ...common, type: "choice", options } };
  }

  if (value.type === "text") {
    if (!Array.isArray(value.acceptedAnswers) || value.acceptedAnswers.length < 1 || value.acceptedAnswers.length > 20) {
      return { error: "Prosto vprašanje mora imeti od 1 do 20 sprejetih odgovorov" };
    }
    const acceptedAnswers: string[] = [];
    for (const answer of value.acceptedAnswers) {
      const parsed = parseText(answer, "Sprejet odgovor", 500, true);
      if (parsed.error) return { error: parsed.error };
      acceptedAnswers.push(parsed.value);
    }
    return { question: { ...common, type: "text", acceptedAnswers } };
  }

  return { error: "Tip vprašanja mora biti map_click, choice ali text" };
};

const parseChallenge = (value: unknown): { challenge?: ChallengeInput; error?: string } => {
  if (!isRecord(value)) return { error: "Telo zahteve mora biti objekt" };
  const title = parseText(value.title, "Naslov", 120, true);
  if (title.error) return { error: title.error };
  const description = parseText(value.description ?? "", "Opis", 5000);
  if (description.error) return { error: description.error };
  if (value.isPublic !== undefined && typeof value.isPublic !== "boolean") {
    return { error: "Vidnost mora biti javna ali zasebna" };
  }
  if (!Array.isArray(value.questions) || value.questions.length < 1 || value.questions.length > MAX_QUESTIONS) {
    return { error: `Izziv mora imeti od 1 do ${MAX_QUESTIONS} vprašanj` };
  }
  const questions: ChallengeQuestionInput[] = [];
  for (const item of value.questions) {
    const parsed = parseChallengeQuestion(item);
    if (parsed.error) return parsed;
    questions.push(parsed.question!);
  }
  return {
    challenge: {
      title: title.value,
      description: description.value,
      isPublic: value.isPublic === true,
      questions,
    },
  };
};

const validateGeoObjectReferences = async (questions: ChallengeQuestionInput[]) => {
  const ids = [
    ...new Set(
      questions.flatMap((question) => [
        question.mapContextGeoObjectId,
        question.type === "map_click" ? question.targetGeoObjectId : null,
      ]).filter((id): id is string => id !== null),
    ),
  ];
  if (!ids.length) return null;
  const existing = await db.select({ id: geoObjects.id }).from(geoObjects).where(inArray(geoObjects.id, ids));
  const existingIds = new Set(existing.map(({ id }) => id));
  const missing = ids.filter((id) => !existingIds.has(id));
  return missing.length ? `Neznan geografski objekt: ${missing.join(", ")}` : null;
};

const insertQuestions = async (
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  challengeId: string,
  questions: ChallengeQuestionInput[],
) => {
  for (const [index, question] of questions.entries()) {
    const [created] = await tx
      .insert(challengeQuestions)
      .values({
        challengeId,
        position: index + 1,
        type: question.type,
        prompt: question.prompt,
        hint: question.hint,
        fact: question.fact,
        mapContextGeoObjectId: question.mapContextGeoObjectId,
        targetGeoObjectId: question.type === "map_click" ? question.targetGeoObjectId : null,
        targetLng: question.type === "map_click" ? question.target.lng : null,
        targetLat: question.type === "map_click" ? question.target.lat : null,
      })
      .returning({ id: challengeQuestions.id });

    if (question.type === "choice") {
      await tx.insert(challengeQuestionOptions).values(
        question.options.map((option, position) => ({
          questionId: created.id,
          position: position + 1,
          value: option.value,
          isCorrect: option.isCorrect,
        })),
      );
    } else if (question.type === "text") {
      await tx.insert(challengeQuestionAcceptedAnswers).values(
        question.acceptedAnswers.map((value, position) => ({
          questionId: created.id,
          position: position + 1,
          value,
        })),
      );
    }
  }
};

const loadLeaderboard = async (challengeId: string) => {
  const best = db
    .selectDistinctOn([challengeResults.userId], {
      userId: challengeResults.userId,
      score: challengeResults.score,
      solvedAt: challengeResults.solvedAt,
    })
    .from(challengeResults)
    .where(eq(challengeResults.challengeId, challengeId))
    .orderBy(challengeResults.userId, desc(challengeResults.score), challengeResults.solvedAt)
    .as("best");

  return db
    .select({ userId: best.userId, username: users.username, score: best.score, solvedAt: best.solvedAt })
    .from(best)
    .innerJoin(users, eq(users.id, best.userId))
    .orderBy(desc(best.score), best.solvedAt);
};

const loadChallenge = async (challengeId: string, ownerId: string) => {
  const [challenge] = await db
    .select()
    .from(challenges)
    .where(sql`${challenges.id} = ${challengeId} and ${challenges.ownerId} = ${ownerId}`);
  if (!challenge) return null;

  const questions = await db
    .select()
    .from(challengeQuestions)
    .where(eq(challengeQuestions.challengeId, challengeId))
    .orderBy(challengeQuestions.position);
  const questionIds = questions.map(({ id }) => id);
  const geoObjectIds = [
    ...new Set(
      questions.flatMap(({ mapContextGeoObjectId, targetGeoObjectId }) =>
        [mapContextGeoObjectId, targetGeoObjectId].filter((id): id is string => id !== null),
      ),
    ),
  ];
  const [options, acceptedAnswers] = questionIds.length
    ? await Promise.all([
      db.select().from(challengeQuestionOptions).where(inArray(challengeQuestionOptions.questionId, questionIds)).orderBy(challengeQuestionOptions.position),
      db
        .select()
        .from(challengeQuestionAcceptedAnswers)
        .where(inArray(challengeQuestionAcceptedAnswers.questionId, questionIds))
        .orderBy(challengeQuestionAcceptedAnswers.position),
    ])
    : [[], []];
  const geoObjectNames = geoObjectIds.length
    ? await db
      .select({ id: geoObjects.id, name: geoObjects.name })
      .from(geoObjects)
      .where(inArray(geoObjects.id, geoObjectIds))
    : [];
  const nameByGeoObjectId = new Map(geoObjectNames.map(({ id, name }) => [id, name]));

  return {
    ...challenge,
    leaderboard: await loadLeaderboard(challengeId),
    questions: questions.map((question) => ({
      id: question.id,
      position: question.position,
      type: question.type,
      prompt: question.prompt,
      hint: question.hint,
      fact: question.fact,
      mapContextGeoObjectId: question.mapContextGeoObjectId,
      mapContextName: question.mapContextGeoObjectId
        ? nameByGeoObjectId.get(question.mapContextGeoObjectId) ?? null
        : null,
      targetGeoObjectId: question.targetGeoObjectId,
      targetGeoObjectName: question.targetGeoObjectId
        ? nameByGeoObjectId.get(question.targetGeoObjectId) ?? null
        : null,
      target:
        question.type === "map_click" && question.targetLng !== null && question.targetLat !== null
          ? { lng: question.targetLng, lat: question.targetLat }
          : null,
      options: options
        .filter((option) => option.questionId === question.id)
        .map(({ value, isCorrect }) => ({ value, isCorrect })),
      acceptedAnswers: acceptedAnswers
        .filter((answer) => answer.questionId === question.id)
        .map(({ value }) => value),
    })),
  };
};

const getAccessibleChallenge = async (challengeId: string, userId: string) => {
  const [challenge] = await db
    .select({ id: challenges.id })
    .from(challenges)
    .leftJoin(
      follows,
      and(eq(follows.followedId, challenges.ownerId), eq(follows.followerId, userId)),
    )
    .where(
      and(
        eq(challenges.id, challengeId),
        or(
          eq(challenges.ownerId, userId),
          and(eq(challenges.isPublic, true), eq(follows.followerId, userId)),
        ),
      ),
    );
  return challenge;
};

const isLngLat = (value: unknown): value is LngLat => {
  if (!isRecord(value)) return false;
  return (
    typeof value.lng === "number" &&
    Number.isFinite(value.lng) &&
    Math.abs(value.lng) <= 180 &&
    typeof value.lat === "number" &&
    Number.isFinite(value.lat) &&
    Math.abs(value.lat) <= 90
  );
};

type SubmittedAnswer = { questionId: string; answer: string | LngLat; elapsedMs: number };

const parseAnswers = (body: unknown): SubmittedAnswer[] | null => {
  if (!isRecord(body) || !Array.isArray(body.answers) || body.answers.length > MAX_QUESTIONS) return null;
  const answers: SubmittedAnswer[] = [];
  for (const item of body.answers) {
    if (!isRecord(item) || typeof item.questionId !== "string") return null;
    if (typeof item.answer !== "string" && !isLngLat(item.answer)) return null;
    if (typeof item.elapsedMs !== "number" || !Number.isFinite(item.elapsedMs) || item.elapsedMs < 0) return null;
    answers.push({ questionId: item.questionId, answer: item.answer, elapsedMs: item.elapsedMs });
  }
  return answers;
};

const scoreChallenge = async (challengeId: string, answers: SubmittedAnswer[]): Promise<number | null> => {
  const questions = await db
    .select({
      id: challengeQuestions.id,
      type: challengeQuestions.type,
      targetLng: challengeQuestions.targetLng,
      targetLat: challengeQuestions.targetLat,
      targetGeometry: geoObjects.geometry,
    })
    .from(challengeQuestions)
    .leftJoin(geoObjects, eq(challengeQuestions.targetGeoObjectId, geoObjects.id))
    .where(eq(challengeQuestions.challengeId, challengeId));

  const answerByQuestion = new Map(answers.map((item) => [item.questionId, item]));
  if (!questions.length || answers.length !== questions.length || answerByQuestion.size !== questions.length) {
    return null;
  }

  const questionIds = questions.map(({ id }) => id);
  const [correctOptions, acceptedAnswers] = await Promise.all([
    db
      .select({ questionId: challengeQuestionOptions.questionId, value: challengeQuestionOptions.value })
      .from(challengeQuestionOptions)
      .where(and(inArray(challengeQuestionOptions.questionId, questionIds), eq(challengeQuestionOptions.isCorrect, true))),
    db
      .select({
        questionId: challengeQuestionAcceptedAnswers.questionId,
        value: challengeQuestionAcceptedAnswers.value,
      })
      .from(challengeQuestionAcceptedAnswers)
      .where(inArray(challengeQuestionAcceptedAnswers.questionId, questionIds)),
  ]);

  let score = 0;
  for (const question of questions) {
    const submitted = answerByQuestion.get(question.id);
    if (!submitted) return null;
    const { answer, elapsedMs } = submitted;

    if (question.type === "map_click") {
      if (typeof answer === "string") return null;
      const geometry: Geometry = question.targetGeometry ?? {
        type: "Point",
        coordinates: [question.targetLng!, question.targetLat!],
      };
      score += applyTimeDecay(scoreAnswer(answer, geometry).points, elapsedMs, QUESTION_TIME_SECONDS);
      continue;
    }

    if (typeof answer !== "string") return null;
    const isCorrect =
      question.type === "choice"
        ? correctOptions.some(({ questionId, value }) => questionId === question.id && value === answer)
        : isAcceptedCountryName(
          answer,
          acceptedAnswers.filter(({ questionId }) => questionId === question.id).map(({ value }) => value),
        );
    if (isCorrect) score += applyTimeDecay(MAX_POINTS, elapsedMs, QUESTION_TIME_SECONDS);
  }
  return score;
};

const readRouteId = (value: string | string[] | undefined) =>
  typeof value === "string" && UUID_PATTERN.test(value) ? value : null;

export const challengesRouter = Router();


const QUESTIONS_PER_CHALLENGE = 10;
const MAX_ANSWER_LENGTH = 100;

const parseList = (value: unknown) =>
  String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

// Neznane vrste se preskočijo; brez veljavne vrste so vprašanja na zemljevidu
const parseKinds = (value: unknown): QuestionKind[] => {
  const kinds = parseList(value).filter((kind): kind is QuestionKind =>
    (QUESTION_KINDS as readonly string[]).includes(kind),
  );
  return kinds.length > 0 ? kinds : ["map"];
};

const readQueryFilter = (query: Record<string, unknown>): Filter => ({
  types: parseList(query.types ?? query.type),
  regions: parseList(query.regions),
  kinds: parseKinds(query.kinds),
  limit: QUESTIONS_PER_CHALLENGE,
});

const loadPresetFilter = async (presetId: string): Promise<Filter | null> => {
  const [preset] = await db.select({ kinds: presets.kinds }).from(presets).where(eq(presets.id, presetId));
  if (!preset) return null;

  const links = await db
    .select({ id: categories.id, kind: categories.kind })
    .from(presetCategories)
    .innerJoin(categories, eq(presetCategories.categoryId, categories.id))
    .where(eq(presetCategories.presetId, presetId));

  return {
    types: links.filter((c) => c.kind === "type").map((c) => c.id),
    regions: links.filter((c) => c.kind === "region").map((c) => c.id),
    kinds: preset.kinds,
    limit: QUESTIONS_PER_CHALLENGE,
  };
};

// ?preset=preset-1  ALI  ?types=capital,city&regions=europe&kinds=map

challengesRouter.get("/", async (req, res) => {
  const presetId = typeof req.query.preset === "string" ? req.query.preset : "";
  const filter = presetId ? await loadPresetFilter(presetId) : readQueryFilter(req.query);
  if (!filter) {
    res.status(404).json({ error: `Prednastavitev ${presetId} ne obstaja` });
    return;
  }
  if (filter.types.length === 0) {
    res.status(400).json({ error: "Izziv mora imeti vsaj en tip" });
    return;
  }
  res.json(await buildChallenge(filter));
});

challengesRouter.post("/check", async (req, res) => {
  const { geoObjectId, answer } = req.body ?? {};
  if (typeof geoObjectId !== "string" || typeof answer?.lng !== "number" || typeof answer?.lat !== "number") {
    res.status(400).json({ error: "Telo zahteve mora vsebovati geoObjectId in answer z lng in lat" });
    return;
  }

  const [object] = await db
    .select({ name: geoObjects.name, geometry: geoObjects.geometry })
    .from(geoObjects)
    .where(eq(geoObjects.id, geoObjectId));
  if (!object) {
    res.status(404).json({ error: `Objekt ${geoObjectId} ne obstaja` });
    return;
  }

  const score = scoreAnswer(answer, object.geometry);
  res.json({ correctAnswer: score.nearestPoint, geometry: object.geometry, locationName: object.name, ...score });
});

const findCountry = async (countryId: number) => {
  const [country] = await db
    .select({ name: guessCountries.name, aliases: guessCountries.aliases })
    .from(guessCountries)
    .where(eq(guessCountries.id, countryId));
  return country;
};

challengesRouter.post("/check-name", async (req, res) => {
  const { countryId, answer } = (req.body ?? {}) as Record<string, unknown>;
  if (!Number.isInteger(countryId) || typeof answer !== "string" || !answer.trim() || answer.length > MAX_ANSWER_LENGTH) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati countryId in neprazen answer" });
    return;
  }

  const country = await findCountry(countryId as number);
  if (!country) {
    res.status(404).json({ error: `Država ${countryId} ne obstaja` });
    return;
  }

  const isCorrect = isAcceptedCountryName(answer, [country.name, ...country.aliases]);
  // Pravilnega imena ne razkrije, sicer bi ga igralec dobil z vsakim napačnim odgovorom
  res.json({ isCorrect, correctAnswer: isCorrect ? country.name : null });
});

challengesRouter.post("/skip-name", async (req, res) => {
  const { countryId } = (req.body ?? {}) as Record<string, unknown>;
  if (!Number.isInteger(countryId)) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati countryId" });
    return;
  }

  const country = await findCountry(countryId as number);
  if (!country) {
    res.status(404).json({ error: `Država ${countryId} ne obstaja` });
    return;
  }

  res.json({ isCorrect: false, correctAnswer: country.name });
});

challengesRouter.use(requireAuth);

challengesRouter.get("/geo-objects/at", async (req, res) => {
  const lng = typeof req.query.lng === "string" ? Number(req.query.lng) : NaN;
  const lat = typeof req.query.lat === "string" ? Number(req.query.lat) : NaN;
  if (!Number.isFinite(lng) || Math.abs(lng) > 180 || !Number.isFinite(lat) || Math.abs(lat) > 90) {
    res.status(400).json({ error: "Lokacija mora vsebovati veljavni koordinati lng in lat" });
    return;
  }

  const countries = await db
    .select({ id: geoObjects.id, name: geoObjects.name, geometry: geoObjects.geometry })
    .from(geoObjects)
    .innerJoin(geoObjectCategories, eq(geoObjectCategories.geoObjectId, geoObjects.id))
    .where(eq(geoObjectCategories.categoryId, "country"));
  const matchingCountries = countries
    .filter(({ geometry }) => pointInArea({ lng, lat }, geometry))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 5)
    .map(({ id, name }) => ({ id, name }));

  res.json(matchingCountries);
});

challengesRouter.get("/geo-objects", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search.length > 100) {
    res.status(400).json({ error: "Iskalni niz je predolg" });
    return;
  }
  const rows = await db
    .select({ id: geoObjects.id, name: geoObjects.name })
    .from(geoObjects)
    .where(search ? ilike(geoObjects.name, `%${search}%`) : undefined)
    .orderBy(geoObjects.name)
    .limit(50);
  res.json(rows);
});

challengesRouter.get("/mine", async (_req, res) => {
  const rows = await db
    .select({
      id: challenges.id,
      title: challenges.title,
      description: challenges.description,
      isPublic: challenges.isPublic,
      createdAt: challenges.createdAt,
      updatedAt: challenges.updatedAt,
      questionCount: count(challengeQuestions.id),
    })
    .from(challenges)
    .leftJoin(challengeQuestions, eq(challengeQuestions.challengeId, challenges.id))
    .where(eq(challenges.ownerId, res.locals.userId))
    .groupBy(challenges.id)
    .orderBy(sql`${challenges.updatedAt} desc`);
  res.json(rows);
});

challengesRouter.post("/", async (req, res) => {
  const parsed = parseChallenge(req.body);
  if (parsed.error || !parsed.challenge) {
    res.status(400).json({ error: parsed.error ?? "Neveljaven izziv" });
    return;
  }
  const challengeInput = parsed.challenge;
  const referenceError = await validateGeoObjectReferences(challengeInput.questions);
  if (referenceError) {
    res.status(400).json({ error: referenceError });
    return;
  }

  const [challenge] = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(challenges)
      .values({
        ownerId: res.locals.userId,
        title: challengeInput.title,
        description: challengeInput.description,
        isPublic: challengeInput.isPublic,
      })
      .returning({ id: challenges.id });
    await insertQuestions(tx, created.id, challengeInput.questions);
    return tx.select().from(challenges).where(eq(challenges.id, created.id));
  });
  res.status(201).json(await loadChallenge(challenge.id, res.locals.userId));
});

challengesRouter.get("/:challengeId/play", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  if (!challengeId) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  const challenge = await getAccessibleChallenge(challengeId, res.locals.userId);
  if (!challenge) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  const questions = await db
    .select({
      id: challengeQuestions.id,
      position: challengeQuestions.position,
      type: challengeQuestions.type,
      prompt: challengeQuestions.prompt,
      hint: challengeQuestions.hint,
      fact: challengeQuestions.fact,
      mapContextGeoObjectId: challengeQuestions.mapContextGeoObjectId,
      mapContextName: geoObjects.name,
      mapContextGeometry: geoObjects.geometry,
    })
    .from(challengeQuestions)
    .leftJoin(geoObjects, eq(challengeQuestions.mapContextGeoObjectId, geoObjects.id))
    .where(eq(challengeQuestions.challengeId, challengeId))
    .orderBy(challengeQuestions.position);

  const questionIds = questions.map(({ id }) => id);
  const options = questionIds.length
    ? await db
      .select({ questionId: challengeQuestionOptions.questionId, value: challengeQuestionOptions.value })
      .from(challengeQuestionOptions)
      .where(inArray(challengeQuestionOptions.questionId, questionIds))
      .orderBy(challengeQuestionOptions.position)
    : [];
  res.json({
    id: challengeId,
    leaderboard: await loadLeaderboard(challengeId),
    questions: questions.map((question) => ({
      id: question.id,
      position: question.position,
      type: question.type,
      prompt: question.prompt,
      hint: question.hint,
      fact: question.fact,
      mapContext: question.mapContextGeoObjectId
        ? { id: question.mapContextGeoObjectId, name: question.mapContextName, geometry: question.mapContextGeometry }
        : null,
      options: options.filter((option) => option.questionId === question.id).map(({ value }) => value),
    })),
  });
});

challengesRouter.post("/:challengeId/questions/:questionId/answer", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  const questionId = readRouteId(req.params.questionId);
  if (!challengeId || !questionId) {
    res.status(404).json({ error: "Vprašanje ne obstaja" });
    return;
  }
  const challenge = await getAccessibleChallenge(challengeId, res.locals.userId);
  if (!challenge) {
    res.status(404).json({ error: "Vprašanje ne obstaja" });
    return;
  }
  if (!isRecord(req.body)) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati odgovor" });
    return;
  }
  const [question] = await db
    .select()
    .from(challengeQuestions)
    .where(
      sql`${challengeQuestions.id} = ${questionId} and ${challengeQuestions.challengeId} = ${challengeId}`,
    );
  if (!question) {
    res.status(404).json({ error: "Vprašanje ne obstaja" });
    return;
  }

  if (question.type === "map_click") {
    if (!isLngLat(req.body.answer)) {
      res.status(400).json({ error: "Odgovor mora vsebovati veljavni koordinati lng in lat" });
      return;
    }
    const [targetObject] = question.targetGeoObjectId
      ? await db
        .select({ name: geoObjects.name, geometry: geoObjects.geometry })
        .from(geoObjects)
        .where(eq(geoObjects.id, question.targetGeoObjectId))
      : [];
    const geometry: Geometry = targetObject?.geometry ?? ({
      type: "Point",
      coordinates: [question.targetLng!, question.targetLat!],
    } satisfies Point);
    const correctAnswer = { lng: question.targetLng!, lat: question.targetLat! };
    res.json({
      correctAnswer,
      geometry,
      locationName: targetObject?.name ?? "Lokacija",
      ...scoreAnswer(req.body.answer, geometry),
    });
    return;
  }

  if (typeof req.body.answer !== "string") {
    res.status(400).json({ error: "Odgovor mora biti besedilo" });
    return;
  }
  if (question.type === "choice") {
    const [correct] = await db
      .select({ value: challengeQuestionOptions.value })
      .from(challengeQuestionOptions)
      .where(sql`${challengeQuestionOptions.questionId} = ${questionId} and ${challengeQuestionOptions.isCorrect} = true`);
    if (!correct) throw new Error(`Vprašanje ${questionId} nima pravilne možnosti`);
    res.json({ isCorrect: req.body.answer === correct.value, correctAnswer: correct.value });
    return;
  }

  const accepted = await db
    .select({ value: challengeQuestionAcceptedAnswers.value })
    .from(challengeQuestionAcceptedAnswers)
    .where(eq(challengeQuestionAcceptedAnswers.questionId, questionId));
  if (!accepted.length) throw new Error(`Vprašanje ${questionId} nima sprejetih odgovorov`);
  res.json({
    isCorrect: isAcceptedCountryName(req.body.answer, accepted.map(({ value }) => value)),
    correctAnswer: accepted[0].value,
  });
});

challengesRouter.get("/:challengeId", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  if (!challengeId) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  const challenge = await loadChallenge(challengeId, res.locals.userId);
  if (!challenge) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  res.json(challenge);
});

challengesRouter.post("/:challengeId/results", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  if (!challengeId || !(await getAccessibleChallenge(challengeId, res.locals.userId))) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  const answers = parseAnswers(req.body);
  if (!answers) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati seznam answers z questionId in answer" });
    return;
  }
  const score = await scoreChallenge(challengeId, answers);
  if (score === null) {
    res.status(400).json({ error: "Odgovori se ne ujemajo z vprašanji izziva" });
    return;
  }

  const [result] = await db
    .insert(challengeResults)
    .values({ challengeId, userId: res.locals.userId, score })
    .returning({ id: challengeResults.id, score: challengeResults.score, solvedAt: challengeResults.solvedAt });
  res.status(201).json(result);
});

challengesRouter.patch("/:challengeId/visibility", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  if (!challengeId) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  if (!isRecord(req.body) || typeof req.body.isPublic !== "boolean") {
    res.status(400).json({ error: "Vidnost mora biti javna ali zasebna" });
    return;
  }
  const [updated] = await db
    .update(challenges)
    .set({ isPublic: req.body.isPublic, updatedAt: new Date() })
    .where(and(eq(challenges.id, challengeId), eq(challenges.ownerId, res.locals.userId)))
    .returning({ id: challenges.id });
  if (!updated) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  res.json({ isPublic: req.body.isPublic });
});

challengesRouter.patch("/:challengeId", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  if (!challengeId) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  const parsed = parseChallenge(req.body);
  if (parsed.error || !parsed.challenge) {
    res.status(400).json({ error: parsed.error ?? "Neveljaven izziv" });
    return;
  }
  const challengeInput = parsed.challenge;
  const referenceError = await validateGeoObjectReferences(challengeInput.questions);
  if (referenceError) {
    res.status(400).json({ error: referenceError });
    return;
  }

  const updated = await db.transaction(async (tx) => {
    const [challenge] = await tx
      .update(challenges)
      .set({
        title: challengeInput.title,
        description: challengeInput.description,
        isPublic: challengeInput.isPublic,
        updatedAt: new Date(),
      })
      .where(sql`${challenges.id} = ${challengeId} and ${challenges.ownerId} = ${res.locals.userId}`)
      .returning({ id: challenges.id });
    if (!challenge) return false;
    await tx.delete(challengeQuestions).where(eq(challengeQuestions.challengeId, challengeId));
    await insertQuestions(tx, challengeId, challengeInput.questions);
    return true;
  });
  if (!updated) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  res.json(await loadChallenge(challengeId, res.locals.userId));
});

challengesRouter.delete("/:challengeId", async (req, res) => {
  const challengeId = readRouteId(req.params.challengeId);
  if (!challengeId) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  const deleted = await db
    .delete(challenges)
    .where(sql`${challenges.id} = ${challengeId} and ${challenges.ownerId} = ${res.locals.userId}`)
    .returning({ id: challenges.id });
  if (!deleted.length) {
    res.status(404).json({ error: "Izziv ne obstaja" });
    return;
  }
  res.status(204).end();
});
