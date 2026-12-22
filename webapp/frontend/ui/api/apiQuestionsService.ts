import { requestJson } from './api';
import type {
  CheckQuestionAnswer,
  LeaderboardEntry,
  LngLat,
  Question,
  QuestionAnswerFeedback,
  ChallengeGameType,
} from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isLngLat = (value: unknown): value is LngLat =>
  isRecord(value) &&
  typeof value.lng === 'number' &&
  Number.isFinite(value.lng) &&
  typeof value.lat === 'number' &&
  Number.isFinite(value.lat);

const isGeometry = (value: unknown): value is QuestionAnswerFeedback['geometry'] =>
  isRecord(value) &&
  typeof value.type === 'string' &&
  (Array.isArray(value.coordinates) || Array.isArray(value.geometries));

const isCorrectness = (value: unknown): value is QuestionAnswerFeedback['correctness'] =>
  value === 'yes' || value === 'no' || value === 'partially';

const isQuestion = (value: unknown): value is Question =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  Number.isFinite(value.id) &&
  typeof value.prompt === 'string' &&
  typeof value.hint === 'string' &&
  typeof value.fact === 'string' && 
  (typeof value.locationName === 'undefined' ||
  typeof value.locationName === 'string');

const isLeaderboardEntry = (value: unknown): value is LeaderboardEntry =>
  isRecord(value) &&
  typeof value.name === 'string' &&
  typeof value.score === 'number' &&
  Number.isFinite(value.score) &&
  typeof value.rank === 'number' &&
  Number.isFinite(value.rank);

const postAnswer = async (path: string, body: unknown): Promise<QuestionAnswerFeedback> => {
  const data = await requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (
    !isRecord(data) ||
    !isLngLat(data.correctAnswer) ||
    !isCorrectness(data.correctness) ||
    typeof data.points !== 'number' ||
    !Number.isFinite(data.points) ||
    typeof data.distanceKm !== 'number' ||
    !Number.isFinite(data.distanceKm) ||
    typeof data.locationName !== 'string' ||
    !isGeometry(data.geometry) ||
    !isLngLat(data.nearestPoint)
  ) {
    throw new TypeError('Invalid question answer feedback returned by the API');
  }

  return {
    correctAnswer: data.correctAnswer,
    correctness: data.correctness,
    points: data.points,
    distanceKm: data.distanceKm,
    locationName: data.locationName,
    geometry: data.geometry,
    nearestPoint: data.nearestPoint,
  };
};

export const checkQuestionAnswer = (answer: CheckQuestionAnswer) => postAnswer('/questions/check', answer);

export const checkChallengeAnswer = (answer: { geoObjectId: string; answer: LngLat }) => postAnswer('/challenges/check', answer);

export const getChallengeQuestions = async (type: string, regions: string[]): Promise<Question[]> => {
  const data = await requestJson(`/challenges?${new URLSearchParams({ type, regions: regions.join(',') })}`);

  if (!Array.isArray(data) || !data.every(isQuestion)) {
    throw new TypeError('Invalid challenge questions returned by the API');
  }

  return data;
};

export const getQuestionsForType = async (type: ChallengeGameType): Promise<Question[]> => {
  const query = new URLSearchParams({ type });
  const data = await requestJson(`/questions?${query}`);

  if (!Array.isArray(data) || !data.every(isQuestion)) {
    throw new TypeError('Invalid questions returned by the API');
  }

  return data;
};

export const getLeaderboard = async (
  gameModeId: number,
): Promise<LeaderboardEntry[]> => {
  const query = new URLSearchParams({ gameModeId: String(gameModeId) });
  const data = await requestJson(`/leaderboard?${query}`);

  if (!Array.isArray(data) || !data.every(isLeaderboardEntry)) {
    throw new TypeError('Invalid leaderboard returned by the API');
  }

  return data;
};

export const getPresetQuestions = async (presetId: string): Promise<Question[]> => {
  const data = await requestJson(`/challenges?preset=${encodeURIComponent(presetId)}`);

  if (!Array.isArray(data) || !data.every(isQuestion)) {
    throw new TypeError('Invalid preset questions returned by the API');
  }

  return data;
};

export interface NameAnswerFeedback {
  isCorrect: boolean;
  // Strežnik ime razkrije šele, ko je odgovor pravilen ali preskočen
  correctAnswer: string | null;
}

const postName = async (path: string, body: unknown): Promise<NameAnswerFeedback> => {
  const data = await requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (
    !isRecord(data) ||
    typeof data.isCorrect !== 'boolean' ||
    !(typeof data.correctAnswer === 'string' || data.correctAnswer === null)
  ) {
    throw new TypeError('Invalid name answer feedback returned by the API');
  }

  return { isCorrect: data.isCorrect, correctAnswer: data.correctAnswer };
};

export const checkNameAnswer = (countryId: number, answer: string) =>
  postName('/challenges/check-name', { countryId, answer });

export const skipNameQuestion = (countryId: number) => postName('/challenges/skip-name', { countryId });