'use client';

import { useEffect, useRef, useState } from 'react';
import { useGeoLayer } from '@/stores/geoJsonDataStore';
import type {
  WorldMapClickEvent,
  WorldMapDisplay,
  WorldMapRefHandle,
  QuestionFeedback,
} from '@meridiani/components';
import {
  Card,
  CardsModal,
  CountryGuessPanel,
  WorldMap,
  FloatingPanel,
  GameButton,
  GameplayInstructions,
  Leaderboards,
  LoadingSpinner,
  MultipleChoicePanel,
  Overlay,
  PlayerScore,
  QuestionPanel,
  ResultSummary,
  TextAnswerPanel,
  Modal,
} from '@meridiani/components';

import type {
  LeaderboardContent,
  LeaderboardEntry as ComponentLeaderboardEntry,
  ResultSummaryContent,
} from '@meridiani/components';
import {
  checkCountryGuess,
  createCountryGuessGame,
  finishCountryGuessGame,
  pauseCountryGuessGame,
  resumeCountryGuessGame,
  skipCountry,
} from '@/services/countryGuessService';
import { getPresets } from '@/api/presets';
import { checkQuestionAnswer, getLeaderboard, getQuestionsForType } from '@/services/questionsService';
import { formatCoordinates, formatPlaceName, formatTime, gameText } from './gameText';
import { GAME_MODES, type GamePhase, type QuestionResult, useGame } from './useGame';
import { useAuth } from './useAuth';
import AccountControls from './AccountControls';
import AppLoadingSpinner from './AppLoadingSpinner';
import AuthDialog from './AuthDialog';
import PointsAward from './PointsAward';
import styles from './page.module.css';
import { checkMultipleChoiceAnswer } from '@/api/multipleChoiceQuestions';
import { checkTextAnswer } from '@/api/textAnswerQuestions';
import { getQuizQuestions, type QuizQuestion } from '@/api/quizQuestions';
import { LngLat as MapLngLat, Marker, setWorkerUrl } from 'maplibre-gl';
import {
  checkChallengeAnswer,
  checkNameAnswer,
  getChallengeQuestions,
  getPresetQuestions,
  skipNameQuestion,
} from '@/api/apiQuestionsService';
import type { GameMode, LngLat, Preset, Question } from '@/api/types';
import { requestJson } from '@/api/api';
import { getChallenge, type ChallengeSummary } from '@/api/challengesService';
import ChallengePlayer from './ChallengePlayer';
import FollowingPanel from './FollowingPanel';
setWorkerUrl('maplibre-gl-worker.mjs');

import {
  CONTINENTS, type Continent, type ChallengeRegion, type ChallengeGameType,
  CHALLENGE_GAME_TYPES, CHALLENGE_TYPE_CATEGORIES,
} from "@/api/types";

const LEADERBOARD_CONTENT: LeaderboardContent = {
  ...gameText.leaderboard,
};

const RESULT_SUMMARY_CONTENT: ResultSummaryContent = {
  ...gameText.results,
  correctAnswerLabel: (answer) => gameText.results.correctAnswerLabel(String(answer)),
};

const COUNTRY_GUESS_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.countryGuess.results,
};

// Lestvice so po točkah, igra Ugotovi državo pa za zdaj rezultatov še ne shranjuje
const LEADERBOARD_TABS = GAME_MODES.filter((mode) => mode.kind === 'map').map(({ id, name }) => ({
  id: String(id),
  label: name,
}));

const maxPointsPerQuestion = 1000;
const pointsPerCountryHit = 1;
const STOPWATCH_INTERVAL_MS = 100;
const DEFAULT_DISPLAY: WorldMapDisplay = { country: true };

const displayForType = (typeId?: string): WorldMapDisplay =>
  typeId === 'country' ? { city: true } : DEFAULT_DISPLAY;

const MAX_CARDS = 6;

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : gameText.errors.unknown);

function Game() {
  const [game, dispatch] = useGame();
  const auth = useAuth();
  const currentPlayer = auth.user?.username ?? gameText.playerName;
  const mapRef = useRef<WorldMapRefHandle>(null);
  const gameStateRef = useRef(game.phase);
  const selectedMarker = useRef<Marker | null>(null);
  const checkingAnswer = useRef(false);
  const modeRequestId = useRef(0);
  const answerRequestId = useRef(0);

  const { data: geojson, status: mapStatus, error: mapLoadError } = useGeoLayer('countries');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const isMapReady = isMapLoaded && mapStatus === 'ready';
  const mapError = mapLoadError ? gameText.errors.mapApiFallback(mapLoadError) : null;

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengeSummary | null>(null);
  const [playingChallenge, setPlayingChallenge] = useState<ChallengeSummary | null>(null);
  const [isQuiz, setIsQuiz] = useState(false);
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  const [quiz, setQuiz] = useState<{ code: number; name: string } | null>(null);

  const [isCustomChallengeOpen, setIsCustomChallengeOpen] = useState(false);

  const [presets, setPresets] = useState<Preset[]>([]);
  const [presetSearch, setPresetSearch] = useState('');
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timeout = setTimeout(() => {
      getPresets(presetSearch.trim())
        .then((result) => { if (!cancelled) setPresets(result); })
        .catch((error: unknown) => {
          if (!cancelled) dispatch({ type: 'error', message: gameText.presets.loadError(errorMessage(error)) });
        });
    }, 250);
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [presetSearch, dispatch]);

  const [challengeRegion, setChallengeRegion] = useState<ChallengeRegion | null>(null);
  const [challengeContinents, setChallengeContinents] = useState<Continent[]>([]);
  const [challengeGameType, setChallengeGameType] = useState<ChallengeGameType | null>(null);
  const challengeRegionKind = challengeRegion ?? (challengeContinents.length > 0 ? 'continents' : null);
  const challengeGameTypes = challengeRegionKind ? CHALLENGE_GAME_TYPES[challengeRegionKind] : [];

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizResult, setQuizResult] = useState<{ isCorrect: boolean; correctAnswer: string }>();
  const quizQuestion = quizQuestions[quizIndex];

  const [quizCoordinates, setQuizCoordinates] = useState<LngLat | null>(null);
  const [quizMapFeedback, setQuizMapFeedback] = useState<QuestionFeedback>();
  const isQuizMapQuestion = quizQuestion?.kind === 'map';

  const nextQuizQuestion = () => {
    clearMap(true);
    setQuizCoordinates(null);
    setQuizMapFeedback(undefined);
    setQuizResult(undefined);
    setQuizIndex((index) => index + 1);
  };

  const [leaderboardData, setLeaderboardData] = useState<{
    modeId: number;
    entries: ComponentLeaderboardEntry[];
  } | null>(null);
  const [leaderboardModeId, setLeaderboardModeId] = useState(GAME_MODES[0].id);
  const [loadingLeaderboardModeId, setLoadingLeaderboardModeId] = useState<
    number | null
  >(GAME_MODES[0].id);
  const leaderboardRequestId = useRef(0);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const gameState = game.phase;
  const display = game.activeMode?.display ?? DEFAULT_DISPLAY;
  const leaderboards =
    leaderboardData?.modeId === leaderboardModeId
      ? leaderboardData.entries
      : [];
  const isLoadingLeaderboards =
    loadingLeaderboardModeId === leaderboardModeId;
  const activeLeaderboardError =
    loadingLeaderboardModeId === null ? leaderboardError : null;
  const currentQuestion = game.questions[game.questionIndex];
  const isAnswerSubmitted = game.questionResults[game.questionIndex] !== undefined;
  const feedback = game.answerFeedbacks[game.questionIndex];
  const isQuizComplete = game.phase === 'completed';
  const isPaused = game.phase === 'paused';
  const isModalOpen = game.phase === 'selecting' || isPaused;
const isCountryGuess = game.activeMode?.kind === 'countryGuess';
const isCountryGuessRunning = isCountryGuess && game.phase === 'started';
// Vprašanje "vpiši ime države" znotraj mešane igre; samostojna igra ima svojo sejo
const isNameQuestion = !isCountryGuess && currentQuestion?.kind === 'name';
const isNameRunning = isNameQuestion && game.phase === 'started';
const showsHighlight =
  isCountryGuessRunning || (isCountryGuess && isPaused) || isNameRunning || (isNameQuestion && isPaused);
const highlightedCountries = showsHighlight ? (currentQuestion?.mapCountries ?? null) : null;
const lastResult = game.questionResults[game.questionResults.length - 1];
// Prejšnji rezultat se pokaže le, če je bilo prejšnje vprašanje tudi z vpisom imena
const showPreviousResult = isCountryGuess || game.questions[game.questionIndex - 1]?.kind === 'name';
  const notices = [mapError, activeLeaderboardError, game.error].filter(
    (notice): notice is string => notice !== null,
  );

  useEffect(() => {
    if (isCountryGuess) {
      console.log('highlight', { isMapReady, phase: game.phase, highlightedCountries });
    }
  }, [isCountryGuess, isMapReady, game.phase, highlightedCountries]);

  useEffect(() => {
    gameStateRef.current = game.phase;
  }, [game.phase]);

  const clearMap = (keepView = false) => {
    selectedMarker.current = null;
    mapRef.current?.clear({ keepView });
  };

  const resetGame = (phase: GamePhase) => {
    modeRequestId.current += 1;
    answerRequestId.current += 1;
    checkingAnswer.current = false;
    clearMap();
    dispatch({ type: 'reset', phase });
  };

  const start = () => {
    dispatch({ type: 'error', message: null });
    dispatch({ type: 'phase', phase: 'selecting' });
  };

  const back = () => resetGame('ready');
  const stop = () => {
    if (isCountryGuess) {
      void finishCountryGuess();
      return;
    }
    resetGame('ready');
  };
  const newGame = () => resetGame('selecting');
  const pause = async () => {
    dispatch({ type: 'phase', phase: 'paused' });
    if (!game.countryGuessGameId) return;
    try {
      await pauseCountryGuessGame(game.countryGuessGameId);
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };
  const resume = async () => {
    try {
      if (game.countryGuessGameId) {
        await resumeCountryGuessGame(game.countryGuessGameId);
      }
      dispatch({ type: 'error', message: null });
      dispatch({ type: 'phase', phase: 'started' });
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };

  const selectMode = async (mode: GameMode, loadQuestions?: () => Promise<Question[]>) => {
    resetGame('selecting');
    const requestId = ++modeRequestId.current;
    dispatch({ type: 'loading', modeId: mode.id });
    try {
      const countryGuessGame = mode.kind === 'countryGuess' ? await createCountryGuessGame() : null;
      const questionLoader = loadQuestions ?? (() => {
        if (!mode.preset) {
          throw new Error('Igralni način nima določene kategorije vprašanj.');
        }
        return getQuestionsForType(mode.preset.category);
      });
      const questions = mode.kind === 'countryGuess'
        ? (countryGuessGame?.questions ?? [])
        : await questionLoader();
      if (requestId !== modeRequestId.current) return;
      if (questions.length === 0) {
        dispatch({ type: 'error', message: gameText.errors.noQuestions });
        return;
      }
      dispatch({ type: 'modeLoaded', mode, questions, countryGuessGameId: countryGuessGame?.id });
    } catch (error) {
      if (requestId === modeRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.loadQuestions(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'loading', modeId: null });
      }
    }
  };


  const selectMapLocation = (data: WorldMapClickEvent) => {
    if (isQuizMapQuestion) {
      if (quizMapFeedback) return;
      if (selectedMarker.current) {
        mapRef.current?.remove(selectedMarker.current);
      }
      selectedMarker.current = mapRef.current?.addMarker(data.lngLat) ?? null;
      setQuizCoordinates({ lng: data.lngLat.lng, lat: data.lngLat.lat });
      return;
    }
    if (game.phase !== 'started' || isCountryGuess || isNameQuestion || isAnswerSubmitted || checkingAnswer.current) {
      return;
    }
    const coordinates = { lng: data.lngLat.lng, lat: data.lngLat.lat };
    const answer = formatPlaceName(data.city, data.country, coordinates);
    if (selectedMarker.current) {
      mapRef.current?.remove(selectedMarker.current);
    }
    selectedMarker.current = mapRef.current?.addMarker(data.lngLat) ?? null;
    dispatch({ type: 'selectAnswer', coordinates, answer });
  };

  const answerQuizMapQuestion = async () => {
    if (quizQuestion?.kind !== 'map' || !quizCoordinates) return;
    if (!quizQuestion.geoObjectId) return;
    const result = await checkChallengeAnswer({ geoObjectId: quizQuestion.geoObjectId, answer: quizCoordinates });
    const correctLocation = new MapLngLat(result.correctAnswer.lng, result.correctAnswer.lat);

    if (selectedMarker.current) {
      mapRef.current?.addDottedLine(selectedMarker.current.getLngLat(), correctLocation);
    }
    mapRef.current?.addAnswerMarker(correctLocation);

    setQuizMapFeedback(
      result.correctness === 'yes' ? 'correct' : result.correctness === 'partially' ? 'close' : 'incorrect',
    );
  };

  const submitAnswer = async (answer: string) => {
    if (
      game.phase !== 'started' ||
      !currentQuestion ||
      !game.selectedCoordinates ||
      !answer ||
      isAnswerSubmitted ||
      checkingAnswer.current
    ) {
      return;
    }

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const result = currentQuestion.geoObjectId
        ? await checkChallengeAnswer({ geoObjectId: currentQuestion.geoObjectId, answer: game.selectedCoordinates })
        : await checkQuestionAnswer({ questionId: currentQuestion.id, answer: game.selectedCoordinates });
    if (requestId !== answerRequestId.current) return;

  const guessedLocation = selectedMarker.current?.getLngLat();
  // Pri točki pokažemo pin, pri črti ali območju pa obliko in podatke ob njej najbližji točki
  const isShape = result.geometry.type !== 'Point';
  const answerPoint = isShape ? result.nearestPoint : result.correctAnswer;
  const answerLocation = new MapLngLat(answerPoint.lng, answerPoint.lat);

  if (isShape) {
    mapRef.current?.showAnswerShape(result.geometry, answerLocation);
  }

  // Pri kliku znotraj območja je razdalja 0 in črte ni
  if (guessedLocation && (!isShape || result.distanceKm > 0)) {
    mapRef.current?.addDottedLine(guessedLocation, answerLocation);
  }

  if (!isShape) {
    mapRef.current?.showAnswerLocation(answerLocation);
    mapRef.current?.addAnswerMarker(answerLocation);
  }

  const distance = result.distanceKm;

  const distanceLabel =
    distance < 1
      ? `${Math.round(distance * 1000)} m`
      : `${Math.round(distance)} km`;

  mapRef.current?.addAnswerPopup(
    answerLocation,
    result.locationName,
    currentQuestion.fact,
    distanceLabel,
    result.correctness === 'yes'
      ? 'good'
      : result.correctness === 'partially'
        ? 'medium'
        : 'far',
  );

      const answerFeedback: QuestionFeedback =
        result.correctness === 'yes' ? 'correct' : result.correctness === 'partially' ? 'close' : 'incorrect';
      const feedbackMessage =
        result.correctness === 'yes'
          ? gameText.feedback.correct
          : result.correctness === 'partially'
            ? gameText.feedback.partiallyCorrect
            : gameText.feedback.correctLocation(formatCoordinates(result.correctAnswer));

      const questionResult: QuestionResult = {
        prompt: currentQuestion.prompt,
        submittedAnswer: answer,
        correctAnswer: formatCoordinates(result.correctAnswer),
        isCorrect: result.correctness === 'yes',
        pointsEarned: result.points,
        quality:
          result.correctness === 'yes'
            ? 'good'
            : result.correctness === 'partially'
              ? 'medium'
              : 'bad',
        distanceKm: result.distanceKm,
      };
      dispatch({
        type: 'submitAnswer',
        feedback: answerFeedback,
        result: questionResult,
      });
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const nextQuestion = () => {
    if (!isAnswerSubmitted || checkingAnswer.current) return;
    if (game.questionIndex === game.questions.length - 1) {
      dispatch({ type: 'phase', phase: 'completed' });
      return;
    }
    clearMap(true);
    dispatch({ type: 'nextQuestion' });
  };

  const showCountryGuessResult = async (gameId: string, requestId: number) => {
    const result = await finishCountryGuessGame(gameId);
    if (requestId !== answerRequestId.current) return;
    dispatch({
      type: 'countryGuessFinished',
      hits: result.hits,
      elapsedMs: result.elapsedMs,
      questionResults: result.rounds.map((round) => ({
        prompt: gameText.countryGuess.prompt,
        submittedAnswer: round.submittedAnswer
          ? gameText.countryGuess.submittedAnswer(round.submittedAnswer)
          : gameText.countryGuess.skippedAnswer,
        correctAnswer: round.correctAnswer,
        isCorrect: round.isCorrect,
        pointsEarned: round.isCorrect ? pointsPerCountryHit : 0,
        quality: round.isCorrect ? 'good' : 'bad',
      })),
    });
  };

  // Brez odgovora je to preskok države
  const answerCountryGuess = async (answer?: string) => {
    const gameId = game.countryGuessGameId;
    if (!isCountryGuessRunning || !gameId || !currentQuestion || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const round = { gameId, questionId: currentQuestion.id };
      const result = answer ? await checkCountryGuess({ ...round, answer }) : await skipCountry(round);
      if (requestId !== answerRequestId.current) return;

      // Napačen poskus ne konča vprašanja; igralec lahko poskuša znova ali gre naprej
      if (answer && !result.isCorrect) {
        dispatch({ type: 'wrongGuess', answer });
        return;
      }

      dispatch({
        type: 'submitAnswer',
        feedback: result.isCorrect ? 'correct' : 'incorrect',
        result: {
          prompt: currentQuestion.prompt,
          submittedAnswer: answer ?? '',
          correctAnswer: result.correctAnswer ?? '',
          isCorrect: result.isCorrect,
          pointsEarned: result.isCorrect ? pointsPerCountryHit : 0,
          quality: result.isCorrect ? 'good' : 'bad',
        },
      });
      if (result.finished) {
        await showCountryGuessResult(gameId, requestId);
      } else {
        dispatch({ type: 'nextQuestion' });
      }
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const answerNameQuestion = async (answer?: string) => {
  if (
    game.phase !== 'started' ||
    currentQuestion?.kind !== 'name' ||
    currentQuestion.countryId === undefined ||
    checkingAnswer.current
  ) {
    return;
  }

  checkingAnswer.current = true;
  const requestId = ++answerRequestId.current;
  dispatch({ type: 'error', message: null });
  try {
    const result = answer
      ? await checkNameAnswer(currentQuestion.countryId, answer)
      : await skipNameQuestion(currentQuestion.countryId);
    if (requestId !== answerRequestId.current) return;

    // Napačen poskus ne konča vprašanja; igralec lahko poskuša znova ali gre naprej
    if (answer && !result.isCorrect) {
      dispatch({ type: 'wrongGuess', answer });
      return;
    }

    dispatch({
      type: 'submitAnswer',
      feedback: result.isCorrect ? 'correct' : 'incorrect',
      result: {
        prompt: currentQuestion.prompt,
        submittedAnswer: answer ?? '',
        correctAnswer: result.correctAnswer ?? '',
        isCorrect: result.isCorrect,
        pointsEarned: result.isCorrect ? maxPointsPerQuestion : 0,
        quality: result.isCorrect ? 'good' : 'bad',
      },
    });
    if (game.questionIndex === game.questions.length - 1) {
      dispatch({ type: 'phase', phase: 'completed' });
    } else {
      dispatch({ type: 'nextQuestion' });
    }
  } catch (error) {
    if (requestId === answerRequestId.current) {
      dispatch({ type: 'error', message: gameText.errors.checkAnswer(errorMessage(error)) });
    }
  } finally {
    if (requestId === answerRequestId.current) {
      checkingAnswer.current = false;
    }
  }
};

  const finishCountryGuess = async () => {
    const gameId = game.countryGuessGameId;
    if (!gameId || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      await showCountryGuessResult(gameId, requestId);
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.updateGame(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  useEffect(() => {
    if (!isCountryGuessRunning) return;
    let lastTick = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      dispatch({ type: 'tick', milliseconds: now - lastTick });
      lastTick = now;
    }, STOPWATCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isCountryGuessRunning, dispatch]);

  useEffect(() => {
    if (!isMapReady) return;
    mapRef.current?.highlightCountries(highlightedCountries);
  }, [highlightedCountries, isMapReady]);

  useEffect(() => {
    const requestId = ++leaderboardRequestId.current;

    void getLeaderboard(leaderboardModeId)
      .then((entries) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardData({ modeId: leaderboardModeId, entries });
        }
      })
      .catch((error: unknown) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardError(
            gameText.errors.leaderboardUnavailable(errorMessage(error)),
          );
        }
      })
      .finally(() => {
        if (requestId === leaderboardRequestId.current) {
          setLoadingLeaderboardModeId(null);
        }
      });

    return () => {
      if (requestId === leaderboardRequestId.current) {
        leaderboardRequestId.current += 1;
      }
    };
  }, [leaderboardModeId]);

  const selectLeaderboardMode = (tabId: string) => {
    const modeId = Number(tabId);
    if (modeId === leaderboardModeId) return;
    setLeaderboardModeId(modeId);
    setLoadingLeaderboardModeId(modeId);
    setLeaderboardError(null);
  };

  const closeCustomChallenge = () => {
    setIsCustomChallengeOpen(false);
    setChallengeRegion(null);
    setChallengeContinents([]);
    setChallengeGameType(null);
    setIsQuiz(false);
  };

  const selectChallengeRegion = (region: ChallengeRegion) => {
    setChallengeRegion(region);
    setChallengeContinents([]);
    setChallengeGameType(null);
  };

  const toggleChallengeContinent = (continent: Continent) => {
    const next = challengeContinents.includes(continent) ? challengeContinents.filter((c) => c !== continent) : [...challengeContinents, continent];
    if (challengeRegion || next.length === 0) setChallengeGameType(null);

    setChallengeRegion(null);
    setChallengeContinents(next);
  };

  const createQuiz = async (name: string, questions: unknown[]) => {
    setCreatingQuiz(true);
    try {
      const created = (await requestJson('/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, questions }),
      })) as { code: number; name: string };
      setQuiz(created);
      return true;
    } catch (error) {
      dispatch({ type: 'error', message: gameText.quiz.createError(errorMessage(error)) });
      return false;
    } finally {
      setCreatingQuiz(false);
    }
  };

  const startCustomChallenge = async () => {
    if (!challengeRegionKind || !challengeGameType) return;
    const gameType = challengeGameType;
    const regions = challengeRegion
      ? challengeRegion === 'slovenia' ? ['slovenia'] : []
      : challengeContinents.map((c) => c.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));
    const name = gameText.modes.customChallenge.gameTypes[gameType].name;

    if (isQuiz) {
      try {
        const questions = await getChallengeQuestions(CHALLENGE_TYPE_CATEGORIES[gameType], regions);
        if (questions.length === 0) {
          dispatch({ type: 'error', message: gameText.errors.noQuestions });
          return;
        }
        if (await createQuiz(name, questions)) {
          closeCustomChallenge();
          resetGame('ready');
        }
      } catch (error) {
        dispatch({ type: 'error', message: gameText.errors.loadQuestions(errorMessage(error)) });
      }
      return;
    }

    await selectMode(
      {
        ...GAME_MODES[0],
        name,
        display: gameType === 'countries' ? { city: true } : { country: true },
      } as GameMode,
      () => getChallengeQuestions(CHALLENGE_TYPE_CATEGORIES[gameType], regions),
    );
    closeCustomChallenge();
  };

  const startQuizFromChallenge = async (challenge: ChallengeSummary) => {
    try {
      const fullChallenge = await getChallenge(challenge.id);
      if (await createQuiz(fullChallenge.title, fullChallenge.questions)) {
        setSelectedChallenge(null);
      }
    } catch (error) {
      dispatch({ type: 'error', message: gameText.quiz.createError(errorMessage(error)) });
    }
  };

  const startPreset = async (preset: Preset) => {
    const typeId = preset.categories.find((category) => category.kind === 'type')?.id;
    setLoadingPresetId(preset.id);
    await selectMode(
      {
        ...GAME_MODES[0],
        name: preset.name,
        description: preset.description,
        icon: preset.icon,
        display: displayForType(typeId),
      } as GameMode,
      () => getPresetQuestions(preset.id),
    );
    setLoadingPresetId(null);
  };

  const extraCards = 1;
  const visiblePresets = presets.slice(0, Math.max(MAX_CARDS - extraCards, 0));

  return (
    <main className={styles.shell}>
      <div className={styles.map}>
        <WorldMap
          ref={mapRef}
          geojson={geojson}
          display={display}
          style={{ width: '100vw', height: '100vh' }}
          onClick={selectMapLocation}
          onLoaded={() => setIsMapLoaded(true)}
        />
      </div>
      {gameState !== 'started' && !isQuizMapQuestion && (
        <Overlay blur className={styles.mapBlurOverlay}>
          {gameState === 'ready' && !isHelpOpen && (
            <div className={styles.startButton}>
              <GameButton
                type="start"
                disabled={!isMapReady}
                onClick={() => {
                  setIsHelpOpen(false);
                  start();
                }}
              />
              {!isMapReady && (
                <LoadingSpinner
                  className={styles.startSpinner}
                  role="status"
                  aria-label={gameText.map.loadingState}
                />
              )}
            </div>
          )}
          {isQuizComplete && (
            <ResultSummary
              points={game.points}
              correctAnswers={game.correctAnswers}
              totalQuestions={game.questions.length}
              maxPointsPerQuestion={isCountryGuess ? pointsPerCountryHit : maxPointsPerQuestion}
              questionResults={game.questionResults}
              onReplay={newGame}
              content={isCountryGuess ? COUNTRY_GUESS_SUMMARY_CONTENT : RESULT_SUMMARY_CONTENT}
              stat={
                isCountryGuess
                  ? { label: gameText.countryGuess.timeLabel, value: formatTime(game.elapsedMs) }
                  : undefined
              }
            />
          )}
        </Overlay>
      )}
      <GameplayInstructions
        isOpen={gameState === 'ready' && isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        backLabel={gameText.instructions.backLabel}
        eyebrow={gameText.instructions.eyebrow}
        title={gameText.instructions.title}
        description={gameText.instructions.description}
        steps={[...gameText.instructions.steps]}
      />
      {notices.length > 0 && (
        <div className={styles.notices}>
          {notices.map((notice) => (
            <p key={notice}>{notice}</p>
          ))}
        </div>
      )}
      {gameState === 'ready' && !isHelpOpen && (
        <FloatingPanel position="top-left" priority="high" className={styles.readyControls}>
          <AccountControls
            user={auth.user}
            onLogin={() => setIsAuthOpen(true)}
            onLogout={auth.logout}
            onUpdateProfile={auth.updateProfile}
            onPlayChallenge={setSelectedChallenge}
          />
          <GameButton
            type="help"
            label={gameText.instructions.eyebrow}
            hover
            onClick={() => setIsHelpOpen(true)}
          />
        </FloatingPanel>
      )}
      {gameState === 'started' && (
        <FloatingPanel position="top-left" priority="high" className={styles.gameControls}>
          <span className={styles.activeMode}>{game.activeMode?.name}</span>
          {isCountryGuess && (
            <span className={styles.stopwatch} role="timer" aria-label={gameText.countryGuess.timeLabel}>
              {formatTime(game.elapsedMs)}
            </span>
          )}
          <GameButton type="pause" label={gameText.controls.pause} hover onClick={() => void pause()} />
          <GameButton type="stop" label={gameText.controls.stop} hover onClick={stop} />
        </FloatingPanel>
      )}
      {game.activeMode && (
        <>
          {!isQuizComplete && (
            <PlayerScore
              name={currentPlayer}
              points={game.points}
              pointsLabel={isCountryGuess ? gameText.countryGuess.hitsLabel : gameText.playerPointsLabel}
            />
          )}
          {isAnswerSubmitted && !isCountryGuess && (
            <PointsAward points={game.questionResults[game.questionIndex].pointsEarned} />
          )}
          {(isCountryGuessRunning || isNameRunning) && currentQuestion &&(
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <CountryGuessPanel
                key={currentQuestion.id}
                prompt={currentQuestion.prompt}
                questionLabel={gameText.countryGuess.label(game.questionIndex + 1, game.questions.length)}
                inputLabel={gameText.countryGuess.inputLabel}
                placeholder={gameText.countryGuess.placeholder}
                skipLabel={gameText.countryGuess.skipLabel}
                wrongAnswer={game.selectedAnswer}
                wrongAnswerMessage={gameText.countryGuess.wrongAnswer}
                previousResult={
                  showPreviousResult && 
                  lastResult 
                    ? { isCorrect: lastResult.isCorrect, message: lastResult.isCorrect 
                      ? gameText.countryGuess.previousCorrect(String(lastResult.correctAnswer)) 
                      : gameText.countryGuess.previousSkipped(String(lastResult.correctAnswer)) 
                    } 
                    : undefined
                  }
                onSubmit={(answer) => void (isCountryGuess ? answerCountryGuess(answer) : answerNameQuestion(answer))}
                onSkip={() => void (isCountryGuess ? answerCountryGuess() : answerNameQuestion())}
              />
            </FloatingPanel>
          )}
          {gameState === 'started' && !isCountryGuess && !isNameQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <QuestionPanel
                question={currentQuestion}
                selectedAnswer={game.selectedAnswer ?? undefined}
                onSubmit={submitAnswer}
                feedback={feedback}
                onNext={nextQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
              />
            </FloatingPanel>
          )}
        </>
      )}
      {(!game.activeMode || (isQuizComplete && !isCountryGuess)) && (
        <FollowingPanel user={auth.user} onPlayChallenge={setSelectedChallenge} />
      )}
      {quizQuestion?.kind === 'choice' && (
        <FloatingPanel position="center" mobilePosition="bottom-center" priority="high">
          <MultipleChoicePanel
            key={`choice-${quizQuestion.id}`}
            prompt={quizQuestion.prompt}
            options={quizQuestion.options}
            correctAnswer={quizResult?.correctAnswer}
            onSubmit={async (answer) => setQuizResult(await checkMultipleChoiceAnswer(quizQuestion.id, answer))}
            onNext={nextQuizQuestion}
          />
        </FloatingPanel>
      )}
      {quizQuestion?.kind === 'text' && (
        <FloatingPanel position="center" mobilePosition="bottom-center" priority="high">
          <TextAnswerPanel
            key={`text-${quizQuestion.id}`}
            prompt={quizQuestion.prompt}
            isCorrect={quizResult?.isCorrect}
            correctAnswer={quizResult?.correctAnswer}
            placeholder={gameText.textAnswer.placeholder}
            onSubmit={async (answer) => setQuizResult(await checkTextAnswer(quizQuestion.id, answer))}
            onNext={nextQuizQuestion}
          />
        </FloatingPanel>
      )}
      {quizQuestion?.kind === 'map' && (
        <FloatingPanel position="left-center" mobilePosition="bottom-center" priority="high">
          <QuestionPanel
            key={`map-${quizQuestion.id}`}
            question={quizQuestion}
            selectedAnswer={quizCoordinates ? formatCoordinates(quizCoordinates) : undefined}
            onSubmit={() => void answerQuizMapQuestion()}
            feedback={quizMapFeedback}
            onNext={nextQuizQuestion}
          />
        </FloatingPanel>
      )}
      <CardsModal
        isOpen={isModalOpen && !isCustomChallengeOpen}
        backButton={
          gameState === 'selecting'
            ? {
                onClick: back,
                label: gameText.controls.back,
              }
            : undefined
        }
        eyebrow={isPaused ? gameText.controls.pausedEyebrow : gameText.controls.readyEyebrow}
        title={isPaused ? gameText.controls.pausedTitle : gameText.controls.chooseModeTitle}
        description={isPaused ? gameText.controls.pausedDescription : gameText.controls.chooseModeDescription}
        footer={
          game.activeMode && (
            <div className={styles.pauseActions}>
              <GameButton type="resume" label={gameText.controls.resume} onClick={() => void resume()} />
              <GameButton type="new-game" label={gameText.controls.newGame} onClick={newGame} />
            </div>
          )
        }
      >
        {!game.activeMode && (
          <>
            <input
              className={styles.presetSearch}
              type="search"
              value={presetSearch}
              onChange={(event) => setPresetSearch(event.target.value)}
              aria-label={gameText.presets.searchLabel}
              placeholder={gameText.presets.searchPlaceholder}
            />
            
            {visiblePresets.map((preset) => (
              <Card key={preset.id} onClick={() => void startPreset(preset)}>
                <span className={styles.cardIcon}>{preset.icon}</span>
                <span className={styles.cardTitle}>{preset.name}</span>
                <span className={styles.cardDescription}>{preset.description}</span>

                <span className={styles.cardAction}>
                  {loadingPresetId === preset.id ? gameText.modes.loadingAction : gameText.modes.startAction}
                  {loadingPresetId !== preset.id && <span> {gameText.modes.actionArrow}</span>}
                </span>
              </Card>
            ))}
            {presets.length === 0 && presetSearch && <p className={styles.presetNoResults}>{gameText.presets.noResults}</p>}

            <Card key="static-card" onClick={() => setIsCustomChallengeOpen(true)}>
              <span className={styles.cardIcon}>{gameText.modes.customChallenge.icon}</span>
              <span className={styles.cardTitle}>{gameText.modes.customChallenge.name}</span>
              <span className={styles.cardDescription}>{gameText.modes.customChallenge.description}</span>
              <span className={styles.cardAction}>{gameText.modes.customChallenge.action}</span>
            </Card>
          </>
        )}
      </CardsModal>
      {isCustomChallengeOpen && (
        <Modal isOpen>
          <FloatingPanel position="center" priority="high" className={styles.customChallengePanel}>
            <div className={styles.customChallengeBack}>
              <GameButton type="back" label={gameText.controls.back} onClick={closeCustomChallenge} />
              <button
                type="button"
                role="switch"
                aria-checked={isQuiz}
                className={`${styles.quizToggle} ${isQuiz ? styles.quizToggleActive : ''}`}
                onClick={() => setIsQuiz((value) => !value)}
              >
                <span className={styles.switchTrack} aria-hidden="true">
                  <span className={styles.switchThumb} />
                </span>
                {gameText.quiz.toggleLabel}
              </button>
            </div>
            <p className={styles.customChallengeEyebrow}>{gameText.modes.customChallenge.eyebrow}</p>
            <h1 className={styles.customChallengeTitle}>{gameText.modes.customChallenge.title}</h1>
            <p className={styles.customChallengeDescription}>{gameText.modes.customChallenge.modalDescription}</p>

            <h2 className={styles.customChallengeSection}>{gameText.modes.customChallenge.regionTitle}</h2>
            <div className={styles.customChallengeOptions}>
              {(['slovenia', 'world'] as const).map((region) => (
                <Card
                  key={region}
                  aria-pressed={challengeRegion === region}
                  className={[
                    styles.customChallengeOption,
                    challengeRegion === region ? styles.customChallengeSelected : '',
                  ].join(' ')}
                  onClick={() => selectChallengeRegion(region)}
                >
                  <span className={styles.cardTitle}>{gameText.modes.customChallenge.regions[region]}</span>
                </Card>
              ))}
              {CONTINENTS.map((continent) => (
                <Card
                  key={continent}
                  aria-pressed={challengeContinents.includes(continent)}
                  className={[
                    styles.customChallengeOption,
                    challengeContinents.includes(continent) ? styles.customChallengeSelected : '',
                  ].join(' ')}
                  onClick={() => toggleChallengeContinent(continent)}
                >
                  <span className={styles.cardTitle}>{gameText.modes.customChallenge.regions[continent]}</span>
                </Card>
              ))}
            </div>

            {challengeRegionKind && (
              <>
                <h2 className={styles.customChallengeSection}>{gameText.modes.customChallenge.gameTypeTitle}</h2>
                <div className={styles.customChallengeOptions}>
                  {challengeGameTypes.map((type) => (
                    <Card
                      key={type}
                      aria-pressed={challengeGameType === type}
                      className={[
                        styles.customChallengeOption,
                        challengeGameType === type ? styles.customChallengeSelected : '',
                      ].join(' ')}
                      onClick={() => setChallengeGameType(type)}
                    >
                      <span className={styles.cardTitle}>{gameText.modes.customChallenge.gameTypes[type].name}</span>
                      <span className={styles.cardDescription}>
                        {gameText.modes.customChallenge.gameTypes[type].description}
                      </span>
                    </Card>
                  ))}
                </div>
              </>
            )}

            <div className={styles.customChallengeFooter}>
              <GameButton
                type="start"
                label={creatingQuiz ? gameText.quiz.creating : gameText.modes.startAction}
                disabled={!challengeRegionKind || !challengeGameType || creatingQuiz}
                onClick={() => void startCustomChallenge()}
              />
            </div>
          </FloatingPanel>
        </Modal>
      )}

      {isAuthOpen && (
        <AuthDialog onClose={() => setIsAuthOpen(false)} onLogin={auth.login} onRegister={auth.register} />
      )}
      {selectedChallenge && (
        <Modal isOpen className={styles.modeChoiceModal}>
          <p className={styles.customChallengeEyebrow}>{gameText.quiz.choiceEyebrow}</p>
          <h2 className={styles.modeChoiceTitle}>{selectedChallenge.title}</h2>
          <p className={styles.customChallengeDescription}>{gameText.quiz.choiceDescription}</p>
          <div className={styles.modeChoiceActions}>
            <Card
              className={styles.customChallengeOption}
              onClick={() => {
                setPlayingChallenge(selectedChallenge);
                setSelectedChallenge(null);
              }}
            >
              <span className={styles.cardTitle}>{gameText.quiz.standardMode}</span>
              <span className={styles.cardDescription}>{gameText.quiz.standardDescription}</span>
            </Card>
            <Card
              className={styles.customChallengeOption}
              onClick={() => {
                if (!creatingQuiz) void startQuizFromChallenge(selectedChallenge);
              }}
            >
              <span className={styles.cardTitle}>
                {creatingQuiz ? gameText.quiz.creating : gameText.quiz.quizMode}
              </span>
              <span className={styles.cardDescription}>{gameText.quiz.quizDescription}</span>
            </Card>
          </div>
          <div className={styles.customChallengeFooter}>
            <GameButton type="back" label={gameText.controls.back} onClick={() => setSelectedChallenge(null)} />
          </div>
        </Modal>
      )}
      {quiz && (
        <Modal isOpen className={styles.modeChoiceModal}>
          <p className={styles.customChallengeEyebrow}>{gameText.quiz.createdEyebrow}</p>
          <h2 className={styles.modeChoiceTitle}>{quiz.name}</h2>
          <p className={styles.customChallengeDescription}>{gameText.quiz.codeLabel}</p>
          <p className={styles.quizCode}>{quiz.code}</p>
          <p> TOOD: to spremeni v stran ko je na android aplikaciji, kjere je prikazana koda kviza in prijavljeni uporabniki </p>
          <div className={styles.customChallengeFooter}>
            <GameButton type="back" label={gameText.quiz.close} onClick={() => setQuiz(null)} />
          </div>
        </Modal>
      )}
      {playingChallenge && (
        <ChallengePlayer
          challengeId={playingChallenge.id}
          title={playingChallenge.title}
          onExit={() => setPlayingChallenge(null)}
        />
      )}
      <footer className={styles.projectFooter}>
        <strong>{gameText.footer.name}</strong>
        <span>{gameText.footer.description}</span>
      </footer>
    </main>
  );
}

export default Game;
