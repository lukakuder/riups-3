import { useReducer } from "react";
import type { QuestionFeedback } from "@meridiani/components";
import type { ReactNode } from "react";
import { GameMode, type CountryGuessQuestion, type LngLat, type Question } from "@/api/types";
import type { WorldMapDisplay } from "@meridiani/components";
import { gameText } from "./gameText";

export const GAME_MODES: GameMode[] = [
  {
    id: 1,
    kind: "map",
    display: { country: true },
    preset: { category: "countries", regions: [] },
    ...gameText.modes.countries,
  },
  {
    id: 2,
    kind: "map",
    display: { country: true },
    preset: { category: "capitals", regions: ["europe"] },
    ...gameText.modes.europeanCapitals,
  },
  {
    id: 3,
    kind: "map",
    display: { city: true },
    preset: { category: "countries", regions: [] },
    ...gameText.modes.todo1,
  },
  {
    id: 4,
    kind: "map",
    display: { country: true },
    preset: { category: "rivers", regions: ["slovenia"] },
    ...gameText.modes.todo2,
  },
  {
    id: 5,
    kind: "countryGuess",
    display: {},
    preset: { category: "countries", regions: ["europe"] },
    ...gameText.modes.guessCountry,
  },
];

export type GamePhase = "ready" | "selecting" | "started" | "paused" | "completed";

export type QuestionResult = {
  prompt: string;
  submittedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  quality: 'good' | 'medium' | 'bad';
  distanceKm?: number;
};

export type GameData = {
  phase: GamePhase;
  activeMode: GameMode | null;
  questions: (Question | CountryGuessQuestion)[];
  points: number;
  correctAnswers: number;
  questionResults: QuestionResult[];
  answerFeedbacks: QuestionFeedback[];
  selectedAnswer: string | null;
  selectedCoordinates: LngLat | null;
  questionIndex: number;
  loadingModeId: number | null;
  error: string | null;
  elapsedMs: number;
  countryGuessGameId: string | null;
};

export type GameAction =
  | { type: "reset"; phase: GamePhase }
  | { type: "phase"; phase: GamePhase }
  | { type: "error"; message: string | null }
  | { type: "loading"; modeId: number | null }
  | { type: "modeLoaded"; mode: GameMode; questions: GameData["questions"]; countryGuessGameId?: string }
  | { type: "selectAnswer"; coordinates: LngLat; answer: string }
  | {
      type: "submitAnswer";
      result: QuestionResult;
      feedback: QuestionFeedback;
    }
  | { type: "wrongGuess"; answer: string }
  | { type: "tick"; milliseconds: number }
  | {
      type: "countryGuessFinished";
      hits: number;
      elapsedMs: number;
      questionResults: QuestionResult[];
    }
  | { type: "nextQuestion" };

export const initialGameData = (phase: GamePhase = "ready"): GameData => ({
  phase,
  activeMode: null,
  questions: [],
  points: 0,
  correctAnswers: 0,
  questionResults: [],
  answerFeedbacks: [],
  selectedAnswer: null,
  selectedCoordinates: null,
  questionIndex: 0,
  loadingModeId: null,
  error: null,
  elapsedMs: 0,
  countryGuessGameId: null,
});

export const gameReducer = (state: GameData, action: GameAction): GameData => {
  switch (action.type) {
    case "reset":
      return initialGameData(action.phase);
    case "phase":
      return { ...state, phase: action.phase };
    case "error":
      return { ...state, error: action.message };
    case "loading":
      return { ...state, loadingModeId: action.modeId };
    case "modeLoaded":
      return {
        ...state,
        phase: "started",
        activeMode: action.mode,
        questions: action.questions,
        countryGuessGameId: action.countryGuessGameId ?? null,
      };
    case "selectAnswer":
      return {
        ...state,
        selectedCoordinates: action.coordinates,
        selectedAnswer: action.answer,
      };
    case "submitAnswer":
      return {
        ...state,
        questionResults: [...state.questionResults, action.result],
        answerFeedbacks: [...state.answerFeedbacks, action.feedback],
        points: state.points + action.result.pointsEarned,
        correctAnswers:
          state.correctAnswers + Number(action.result.isCorrect),
      };
    case "wrongGuess":
      return { ...state, selectedAnswer: action.answer };
    case "tick":
      return { ...state, elapsedMs: state.elapsedMs + action.milliseconds };
    case "countryGuessFinished":
      return {
        ...state,
        phase: "completed",
        points: action.hits,
        correctAnswers: action.hits,
        elapsedMs: action.elapsedMs,
        questionResults: action.questionResults,
      };
    case "nextQuestion":
      return {
        ...state,
        questionIndex: state.questionIndex + 1,
        selectedAnswer: null,
        selectedCoordinates: null,
      };
  }
};

export function useGame() {
  return useReducer(gameReducer, initialGameData());
}
