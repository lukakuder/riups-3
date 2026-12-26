import type { LngLat } from './types';
import { requestJson } from './api';
import { isGeometry } from '@/services/geoJsonService';
import type { Geometry } from 'geojson';

export type ChallengeQuestionType = 'map_click' | 'choice' | 'text';

export type ChallengeSummary = {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  questionCount: number;
};

export type ChallengeQuestion = {
  id: string;
  position: number;
  type: ChallengeQuestionType;
  prompt: string;
  hint: string;
  fact: string;
  mapContextGeoObjectId: string | null;
  mapContextName: string | null;
  targetGeoObjectId: string | null;
  target: LngLat | null;
  options: { value: string; isCorrect: boolean }[];
  acceptedAnswers: string[];
};

export type Challenge = {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  questions: ChallengeQuestion[];
};

export type ChallengePlayQuestion = {
  id: string;
  position: number;
  type: ChallengeQuestionType;
  prompt: string;
  hint: string;
  fact: string;
  mapContext: {
    id: string;
    name: string;
    geometry: Geometry;
  } | null;
  options: string[];
};

export type ChallengeLeaderboardEntry = {
  userId: string;
  username: string;
  score: number;
  solvedAt: string;
};

export type ChallengePlay = {
  id: string;
  leaderboard: ChallengeLeaderboardEntry[];
  questions: ChallengePlayQuestion[];
};

export type MapChallengeAnswer = {
  correctAnswer: LngLat;
  nearestPoint: LngLat;
  correctness: 'yes' | 'partially' | 'no';
  points: number;
  distanceKm: number;
  locationName: string;
};

export type TextChallengeAnswer = {
  isCorrect: boolean;
  correctAnswer: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';

const isLngLat = (value: unknown): value is LngLat =>
  isRecord(value) &&
  typeof value.lng === 'number' &&
  Number.isFinite(value.lng) &&
  Math.abs(value.lng) <= 180 &&
  typeof value.lat === 'number' &&
  Number.isFinite(value.lat) &&
  Math.abs(value.lat) <= 90;

const isQuestionType = (value: unknown): value is ChallengeQuestionType =>
  value === 'map_click' || value === 'choice' || value === 'text';

const parseChallengeSummary = (value: unknown): ChallengeSummary => {
  if (
    !isRecord(value) ||
    !isString(value.id) ||
    !isString(value.title) ||
    !isString(value.description) ||
    typeof value.isPublic !== 'boolean' ||
    !isString(value.createdAt) ||
    !isString(value.updatedAt) ||
    typeof value.questionCount !== 'number'
  ) {
    throw new TypeError('Invalid challenge summary returned by the API');
  }
  return value as ChallengeSummary;
};

const parseChallengeQuestion = (value: unknown): ChallengeQuestion => {
  if (
    !isRecord(value) ||
    !isString(value.id) ||
    typeof value.position !== 'number' ||
    !isQuestionType(value.type) ||
    !isString(value.prompt) ||
    !isString(value.hint) ||
    !isString(value.fact) ||
    !(value.mapContextGeoObjectId === null || isString(value.mapContextGeoObjectId)) ||
    !(value.targetGeoObjectId === null || isString(value.targetGeoObjectId)) ||
    !(value.target === null || isLngLat(value.target)) ||
    !Array.isArray(value.options) ||
    !value.options.every(
      (option) =>
        isRecord(option) && isString(option.value) && typeof option.isCorrect === 'boolean',
    ) ||
    !Array.isArray(value.acceptedAnswers) ||
    !value.acceptedAnswers.every(isString)
  ) {
    throw new TypeError('Invalid challenge question returned by the API');
  }
  return {
    ...value,
    mapContextName: isString(value.mapContextName) ? value.mapContextName : null,
  } as ChallengeQuestion;
};

export const getMyChallenges = async (): Promise<ChallengeSummary[]> => {
  const data = await requestJson('/challenges/mine');
  if (!Array.isArray(data)) {
    throw new TypeError('Invalid challenges returned by the API');
  }
  return data.map(parseChallengeSummary);
};

export const getChallenge = async (challengeId: string): Promise<Challenge> => {
  const data = await requestJson(`/challenges/${encodeURIComponent(challengeId)}`);
  if (
    !isRecord(data) ||
    !isString(data.id) ||
    !isString(data.title) ||
    !isString(data.description) ||
    typeof data.isPublic !== 'boolean' ||
    !Array.isArray(data.questions)
  ) {
    throw new TypeError('Invalid challenge returned by the API');
  }
  return { ...data, questions: data.questions.map(parseChallengeQuestion) } as Challenge;
};

const parseLeaderboardEntry = (value: unknown): ChallengeLeaderboardEntry => {
  if (
    !isRecord(value) ||
    !isString(value.userId) ||
    !isString(value.username) ||
    typeof value.score !== 'number' ||
    !isString(value.solvedAt)
  ) {
    throw new TypeError('Invalid leaderboard entry returned by the API');
  }
  return value as ChallengeLeaderboardEntry;
};

export const getChallengeForPlay = async (challengeId: string): Promise<ChallengePlay> => {
  const data = await requestJson(`/challenges/${encodeURIComponent(challengeId)}/play`);
    if (!isRecord(data) || !isString(data.id) || !Array.isArray(data.questions) || !Array.isArray(data.leaderboard)) {
    throw new TypeError('Invalid playable challenge returned by the API');
  }
  const questions = data.questions.map((value): ChallengePlayQuestion => {
    if (
      !isRecord(value) ||
      !isString(value.id) ||
      typeof value.position !== 'number' ||
      !isQuestionType(value.type) ||
      !isString(value.prompt) ||
      !isString(value.hint) ||
      !isString(value.fact) ||
      !(
        value.mapContext === null ||
        (isRecord(value.mapContext) &&
          isString(value.mapContext.id) &&
          isString(value.mapContext.name) &&
          isGeometry(value.mapContext.geometry))
      ) ||
      !Array.isArray(value.options) ||
      !value.options.every(isString)
    ) {
      throw new TypeError('Invalid playable challenge question returned by the API');
    }
    return {
      id: value.id,
      position: value.position,
      type: value.type,
      prompt: value.prompt,
      hint: value.hint,
      fact: value.fact,
      mapContext: value.mapContext as ChallengePlayQuestion['mapContext'],
      options: value.options,
    };
  });
    return { id: data.id, leaderboard: data.leaderboard.map(parseLeaderboardEntry), questions };
};

export const saveChallenge = async (
  challenge: { title: string; description: string; isPublic: boolean; questions: unknown[] },
  challengeId?: string,
): Promise<void> => {
  await requestJson(
    challengeId ? `/challenges/${encodeURIComponent(challengeId)}` : '/challenges',
    {
      method: challengeId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(challenge),
    },
  );
};

export const updateChallengeVisibility = async (
  challengeId: string,
  isPublic: boolean,
): Promise<void> => {
  await requestJson(`/challenges/${encodeURIComponent(challengeId)}/visibility`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isPublic }),
  });
};

export const deleteChallenge = async (challengeId: string): Promise<void> => {
  await requestJson(`/challenges/${encodeURIComponent(challengeId)}`, { method: 'DELETE' });
};

export const answerChallengeQuestion = async (
  challengeId: string,
  questionId: string,
  answer: string | LngLat,
): Promise<MapChallengeAnswer | TextChallengeAnswer> => {
  const data = await requestJson(
    `/challenges/${encodeURIComponent(challengeId)}/questions/${encodeURIComponent(questionId)}/answer`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer }),
    },
  );
  if (
    isRecord(data) &&
    isLngLat(data.correctAnswer) &&
    isLngLat(data.nearestPoint) &&
    (data.correctness === 'yes' || data.correctness === 'partially' || data.correctness === 'no') &&
    typeof data.points === 'number' &&
    typeof data.distanceKm === 'number' &&
    isString(data.locationName)
  ) {
    return data as MapChallengeAnswer;
  }
  if (isRecord(data) && typeof data.isCorrect === 'boolean' && isString(data.correctAnswer)) {
    return data as TextChallengeAnswer;
  }
  throw new TypeError('Invalid challenge answer returned by the API');
};

export type SubmittedChallengeAnswer = { questionId: string; answer: string | LngLat; elapsedMs: number };

export const saveChallengeResult = async (
  challengeId: string,
  answers: SubmittedChallengeAnswer[],
): Promise<void> => {
  await requestJson(`/challenges/${encodeURIComponent(challengeId)}/results`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });
};