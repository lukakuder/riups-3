import { useEffect, useRef, useState } from 'react';
import { LngLat } from 'maplibre-gl';
import type { Geometry } from 'geojson';
import { FloatingPanel, GameButton, Leaderboards, WorldMap, type WorldMapRefHandle } from '@meridiani/components';
import { useGeoLayer } from '@/stores/geoJsonDataStore';
import { geometryCenter } from './ChallengePlayer';
import { formatTime, gameText } from './gameText';
import styles from './QuizQuestion.module.css';

export type LiveQuestion = {
  index: number;
  total: number;
  prompt: string;
  available_time: number;
  mapContext?: { geometry: Geometry };
};

export type LiveScore = { player: string; score: number };
const text = gameText.liveQuestion;

function Countdown({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left === 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return formatTime(left * 1000);
}

type QuizQuestionProps = {
  name: string;
  question: LiveQuestion;
  answered: number;
  playerCount: number;
  leaderboard: LiveScore[] | null;
  correctAnswer: string | null;
  onExit: () => void;
};

function QuizQuestion({ name, question, answered, playerCount, leaderboard, correctAnswer, onExit }: QuizQuestionProps) {
  const { data: geojson, status } = useGeoLayer('countries');
  const mapRef = useRef<WorldMapRefHandle>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const geometry = question.mapContext?.geometry;
  const isLast = question.index === question.total;

  useEffect(() => {
    const center = geometry && geometryCenter(geometry);
    if (!isMapLoaded || !center) return;
    const map = mapRef.current;
    map?.showAnswerShape(geometry, new LngLat(center.lng, center.lat));
    return () => map?.clear();
  }, [isMapLoaded, geometry]);

  return (
    <section className={styles.screen} aria-label={name}>
      {status === 'ready' && (
        <WorldMap
          ref={mapRef}
          geojson={geojson}
          display={{ country: false, city: false }}
          style={{ width: '100vw', height: '100vh' }}
          onLoaded={() => setIsMapLoaded(true)}
        />
      )}

      <FloatingPanel position="top-left" className={styles.controls}>
        <span className={styles.pill}>{name}</span>
        {!leaderboard && <span className={styles.pill}><Countdown key={question.index} seconds={question.available_time} /></span>}
        <GameButton type="stop" label={gameText.controls.stop} hover onClick={onExit} />
      </FloatingPanel>
      {leaderboard && correctAnswer && (
        <FloatingPanel position="top-right" className={`${styles.answers} ${styles.correctAnswer}`}>
          {text.correctAnswer} <strong>{correctAnswer}</strong>
        </FloatingPanel>
      )}
      {leaderboard ? (
        <Leaderboards
          size="large"
          entries={leaderboard.slice(0, 10).map(({ player, score }, index) => ({ name: player, score, rank: index + 1 }))}
          currentPlayerName=""
          content={{
            ...gameText.leaderboard,
            eyebrow: isLast ? text.finished : gameText.lobby.eyebrow,
            subtitle: name,
            periodLabel: isLast ? undefined : <>{text.next} <Countdown seconds={8} /></>,
            scoreNote: undefined,
          }}
        />
      ) : (
        <>
          <FloatingPanel position="top-right" className={styles.answers}>
            {text.answers} <strong>{answered}/{playerCount}</strong>
          </FloatingPanel>
          <div className={geometry ? `${styles.question} ${styles.bottom}` : styles.question} role="status">
            <p>{text.label(question.index, question.total)}</p>
            <h1>{question.prompt}</h1>
          </div>
        </>
      )}
    </section>
  );
}

export default QuizQuestion;