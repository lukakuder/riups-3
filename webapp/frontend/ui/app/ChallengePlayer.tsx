'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CardsModal,
  FloatingPanel,
  GameButton,
  Leaderboards,
  MultipleChoicePanel,
  PlayerScore,
  QuestionPanel,
  TextAnswerPanel,
  WorldMap,
  type QuestionFeedback,
  type WorldMapClickEvent,
  type WorldMapRefHandle,
} from '@meridiani/components';
import { LngLat as MapLngLat, Marker } from 'maplibre-gl';
import type { Geometry } from 'geojson';
import type { LngLat } from '@/api/types';
import {
  answerChallengeQuestion,
  getChallengeForPlay,
  saveChallengeResult,
  type ChallengeLeaderboardEntry,
  type ChallengePlay,
  type MapChallengeAnswer,
  type SubmittedChallengeAnswer,
  type TextChallengeAnswer,
} from '@/api/challengesService';
import { useGeoLayer } from '@/stores/geoJsonDataStore';
import { formatCoordinates, gameText } from './gameText';
import { useAuth } from './useAuth';
import styles from './ChallengePlayer.module.css';

type ChallengePlayerProps = {
  challengeId: string;
  title: string;
  onExit: () => void;
};

type SubmittedAnswer =
  | { kind: 'map'; result: MapChallengeAnswer }
  | { kind: 'text'; result: TextChallengeAnswer };

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : gameText.errors.unknown;

export const geometryCenter = (geometry: Geometry): LngLat | null => {
  const bounds = {
    minLng: Infinity,
    minLat: Infinity,
    maxLng: -Infinity,
    maxLat: -Infinity,
  };
  const visitCoordinates = (coordinates: unknown) => {
    if (!Array.isArray(coordinates)) return;
    if (
      coordinates.length >= 2 &&
      typeof coordinates[0] === 'number' &&
      typeof coordinates[1] === 'number'
    ) {
      bounds.minLng = Math.min(bounds.minLng, coordinates[0]);
      bounds.maxLng = Math.max(bounds.maxLng, coordinates[0]);
      bounds.minLat = Math.min(bounds.minLat, coordinates[1]);
      bounds.maxLat = Math.max(bounds.maxLat, coordinates[1]);
      return;
    }
    coordinates.forEach(visitCoordinates);
  };
  const visitGeometry = (item: Geometry) => {
    if (item.type === 'GeometryCollection') {
      item.geometries.forEach(visitGeometry);
    } else {
      visitCoordinates(item.coordinates);
    }
  };

  visitGeometry(geometry);
  if (!Number.isFinite(bounds.minLng)) return null;
  return {
    lng: (bounds.minLng + bounds.maxLng) / 2,
    lat: (bounds.minLat + bounds.maxLat) / 2,
  };
};

function ChallengePlayer({ challengeId, title, onExit }: ChallengePlayerProps) {
  const auth = useAuth();
  const currentPlayer = auth.user?.username ?? gameText.playerName;
  const { data: geojson, status: mapStatus, error: mapError } = useGeoLayer('countries');
  const mapRef = useRef<WorldMapRefHandle>(null);
  const selectedMarker = useRef<Marker | null>(null);
  const isSubmitting = useRef(false);
  const givenAnswers = useRef<SubmittedChallengeAnswer[]>([]);
  const questionShownAt = useRef(0);
  const [challenge, setChallenge] = useState<ChallengePlay | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedCoordinates, setSelectedCoordinates] = useState<LngLat | null>(null);
  const [submittedAnswer, setSubmittedAnswer] = useState<SubmittedAnswer | null>(null);
  const [mapFeedback, setMapFeedback] = useState<QuestionFeedback>();
  const [correctCount, setCorrectCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [leaderboard, setLeaderboard] = useState<ChallengeLeaderboardEntry[] | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getChallengeForPlay(challengeId)
      .then((result) => {
        if (active) setChallenge(result);
      })
      .catch((loadFailure: unknown) => {
        if (active) setLoadError(errorMessage(loadFailure));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [challengeId]);

  const question = challenge?.questions[questionIndex];

  useEffect(() => {
    questionShownAt.current = Date.now();
  }, [question?.id, isComplete, mapStatus]);

  useEffect(() => {
    const mapContext = question?.mapContext;
    if (!isMapLoaded || !mapContext) return;

    if (mapContext.geometry.type === 'Point') {
      const [lng, lat] = mapContext.geometry.coordinates;
      const location = new MapLngLat(lng, lat);
      mapRef.current?.showAnswerLocation(location);
      mapRef.current?.addAnswerMarker(location);
      return;
    }

    const focus = geometryCenter(mapContext.geometry);
    if (focus) {
      mapRef.current?.showAnswerShape(mapContext.geometry, new MapLngLat(focus.lng, focus.lat));
    }
  }, [isMapLoaded, question?.id, question?.mapContext]);

  const clearMap = () => {
    mapRef.current?.clear();
    selectedMarker.current = null;
  };

  const selectMapLocation = (event: WorldMapClickEvent) => {
    if (!question || question.type !== 'map_click' || submittedAnswer || isComplete || isPaused) return;
    if (selectedMarker.current) {
      mapRef.current?.remove(selectedMarker.current);
    }
    const coordinates = { lng: event.lngLat.lng, lat: event.lngLat.lat };
    selectedMarker.current = mapRef.current?.addMarker(event.lngLat) ?? null;
    setSelectedCoordinates(coordinates);
    setError(null);
  };

  const submitAnswer = async (answer: string | LngLat) => {
    if (!challenge || !question || submittedAnswer || isSubmitting.current || isPaused) return;
    isSubmitting.current = true;
    const elapsedMs = Date.now() - questionShownAt.current;
    setError(null);
    try {
      const result = await answerChallengeQuestion(challenge.id, question.id, answer);
      if (question.type === 'map_click') {
        if (!('correctness' in result)) throw new TypeError('Invalid map challenge answer returned by the API');
        const mapAnswer = result as MapChallengeAnswer;
        if (mapAnswer.correctness === 'yes') setCorrectCount((count) => count + 1);
        const feedback =
          mapAnswer.correctness === 'yes'
            ? 'correct'
            : 'incorrect';
        const guess = selectedMarker.current?.getLngLat();
        if (guess) {
          mapRef.current?.addDottedLine(guess, new MapLngLat(mapAnswer.nearestPoint.lng, mapAnswer.nearestPoint.lat));
        }
        mapRef.current?.addAnswerMarker(new MapLngLat(mapAnswer.correctAnswer.lng, mapAnswer.correctAnswer.lat));
        setMapFeedback(feedback);
        setSubmittedAnswer({ kind: 'map', result: mapAnswer });
      } else {
        if (!('isCorrect' in result)) throw new TypeError('Invalid text challenge answer returned by the API');
        const textAnswer = result as TextChallengeAnswer;
        if (textAnswer.isCorrect) setCorrectCount((count) => count + 1);
        setSubmittedAnswer({ kind: 'text', result: textAnswer });
      }
      givenAnswers.current.push({ questionId: question.id, answer, elapsedMs });
    } catch (answerError) {
      setError(errorMessage(answerError));
    } finally {
      isSubmitting.current = false;
    }
  };

  const finishChallenge = async (finishedChallengeId: string) => {
    setLeaderboard(null);
    setIsComplete(true);
    try {
      await saveChallengeResult(finishedChallengeId, givenAnswers.current);
    } catch (saveError) {
      setError(errorMessage(saveError));
    }
    try {
      const updated = await getChallengeForPlay(finishedChallengeId);
      setLeaderboard(updated.leaderboard);
    } catch (leaderboardError) {
      setLeaderboard([]);
      setError(errorMessage(leaderboardError));
    }
  };

  const nextQuestion = () => {
    if (!challenge || !submittedAnswer || isPaused) return;
    clearMap();
    setSelectedCoordinates(null);
    setSubmittedAnswer(null);
    setMapFeedback(undefined);
    setError(null);
    if (questionIndex + 1 >= challenge.questions.length) {
      void finishChallenge(challenge.id);
      return;
    }
    setQuestionIndex((index) => index + 1);
  };

  const replay = () => {
    clearMap();
    givenAnswers.current = [];
    setQuestionIndex(0);
    setSelectedCoordinates(null);
    setSubmittedAnswer(null);
    setMapFeedback(undefined);
    setCorrectCount(0);
    setIsComplete(false);
    setIsPaused(false);
    setError(null);
  };

  return (
    <section className={styles.player} aria-label={title}>
      <div className={styles.map}>
        {mapStatus === 'ready' && (
          <WorldMap
            ref={mapRef}
            geojson={geojson}
            display={{ country: true, city: true }}
            style={{ width: '100vw', height: '100vh' }}
            onClick={selectMapLocation}
            onLoaded={() => setIsMapLoaded(true)}
          />
        )}
      </div>
      {challenge && (
        <FloatingPanel position="top-left" priority="high" className={styles.gameControls}>
          <span className={styles.activeMode}>{title}</span>
          {!isComplete && (
            <GameButton type="pause" label={gameText.controls.pause} hover onClick={() => setIsPaused(true)} />
          )}
          <GameButton type="stop" label={gameText.controls.stop} hover onClick={onExit} />
        </FloatingPanel>
      )}
      {challenge && !isComplete && (
        <PlayerScore
          name={currentPlayer}
          points={correctCount}
          pointsLabel={gameText.challengePlayer.correctAnswersLabel}
        />
      )}

      {isLoading || mapStatus === 'loading' ? (
        <div className={styles.state} role="status">{gameText.challengePlayer.loading}</div>
      ) : loadError || mapError ? (
        <div className={styles.state} role="alert">
          <p>{gameText.challengePlayer.error(loadError ?? mapError ?? '')}</p>
          <button type="button" className={styles.exit} onClick={onExit}>{gameText.profile.backLabel}</button>
        </div>
      ) : isComplete ? (
        <Leaderboards
          entries={(leaderboard ?? []).map(({ username, score }, index) => ({
            name: username,
            score,
            rank: index + 1,
          }))}
          currentPlayerName={currentPlayer}
          content={{
            eyebrow: gameText.challengePlayer.leaderboardEyebrow,
            title: gameText.leaderboard.title,
            subtitle: title,
            youLabel: gameText.leaderboard.youLabel,
            pointsLabel: gameText.leaderboard.pointsLabel,
            emptyState: gameText.leaderboard.emptyState,
          }}
          isLoading={leaderboard === null}
          loadingLabel={gameText.leaderboard.loadingState}
        >
          <span role="status">
            {gameText.challengePlayer.completionMessage(correctCount, challenge?.questions.length ?? 0)}
          </span>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={styles.completionActions}>
            <button type="button" className={styles.exit} onClick={replay}>
              {gameText.challengePlayer.replay}
            </button>
            <button type="button" className={styles.primary} onClick={onExit}>
              {gameText.challengePlayer.backToChallenges}
            </button>
          </div>
        </Leaderboards>
      ) : question ? (
        <>
          <FloatingPanel
            position={question.mapContext ? 'left-center' : 'center'}
            mobilePosition="bottom-center"
            priority="high"
          >
            <div className={styles.questionStack}>
              {question.hint && (
                <p className={styles.hint}>
                  <strong>{gameText.challengePlayer.hintLabel}:</strong> {question.hint}
                </p>
              )}
              {question.mapContext && (
                <p className={styles.context}>
                  {gameText.challengePlayer.contextLabel}: <strong>{question.mapContext.name}</strong>
                </p>
              )}
              {question.type === 'map_click' && (
                <>
                  <QuestionPanel
                    key={question.id}
                    question={{ prompt: question.prompt, hint: gameText.challengePlayer.mapHint }}
                    selectedAnswer={selectedCoordinates ? formatCoordinates(selectedCoordinates) : undefined}
                    feedback={mapFeedback}
                    questionLabel={gameText.challengePlayer.questionLabel(
                      questionIndex + 1,
                      challenge?.questions.length ?? 0,
                    )}
                    onSubmit={() => {
                      if (selectedCoordinates) void submitAnswer(selectedCoordinates);
                    }}
                    onNext={nextQuestion}
                  />
                  {submittedAnswer?.kind === 'map' && (
                    <p className={styles.result}>
                      {submittedAnswer.result.correctness === 'yes'
                        ? gameText.challengePlayer.correct
                        : gameText.challengePlayer.incorrect}
                      {' · '}
                      {gameText.challengePlayer.distance(submittedAnswer.result.distanceKm)}
                    </p>
                  )}
                </>
              )}
              {question.type === 'choice' && (
                <MultipleChoicePanel
                  key={question.id}
                  prompt={question.prompt}
                  options={question.options}
                  questionLabel={gameText.challengePlayer.questionLabel(
                    questionIndex + 1,
                    challenge?.questions.length ?? 0,
                  )}
                  correctAnswer={submittedAnswer?.kind === 'text' ? submittedAnswer.result.correctAnswer : undefined}
                  onSubmit={(answer) => void submitAnswer(answer)}
                  onNext={nextQuestion}
                />
              )}
              {question.type === 'text' && (
                <TextAnswerPanel
                  key={question.id}
                  prompt={question.prompt}
                  questionLabel={gameText.challengePlayer.questionLabel(
                    questionIndex + 1,
                    challenge?.questions.length ?? 0,
                  )}
                  placeholder={gameText.textAnswer.placeholder}
                  isCorrect={submittedAnswer?.kind === 'text' ? submittedAnswer.result.isCorrect : undefined}
                  correctAnswer={submittedAnswer?.kind === 'text' ? submittedAnswer.result.correctAnswer : undefined}
                  onSubmit={(answer) => void submitAnswer(answer)}
                  onNext={nextQuestion}
                />
              )}
              {submittedAnswer && question.fact && (
                <p className={styles.fact}>
                  <strong>{gameText.challengePlayer.factLabel}:</strong> {question.fact}
                </p>
              )}
              {error && <p className={styles.error} role="alert">{error}</p>}
            </div>
          </FloatingPanel>
        </>
      ) : (
        <div className={styles.state} role="alert">
          <p>{gameText.errors.noQuestions}</p>
          <button type="button" className={styles.exit} onClick={onExit}>{gameText.profile.backLabel}</button>
        </div>
      )}
      <CardsModal
        isOpen={isPaused}
        overlayClassName={styles.pauseOverlay}
        eyebrow={gameText.controls.pausedEyebrow}
        title={gameText.controls.pausedTitle}
        description={gameText.controls.pausedDescription}
        footer={
          <div className={styles.pauseActions}>
            <GameButton type="resume" label={gameText.controls.resume} onClick={() => setIsPaused(false)} />
            <GameButton type="stop" label={gameText.controls.stop} onClick={onExit} />
          </div>
        }
      />
    </section>
  );
}

export default ChallengePlayer;
