import { useEffect, useState } from 'react';
import { GameButton, Modal } from '@meridiani/components';
import { requestJson } from '@/api/api';
import { connectQuizSocket } from '@/api/quizSocket';
import { gameText } from './gameText';
import styles from './page.module.css';

export type LiveQuiz = { code: number; name: string; questionNumber: number };

const text = gameText.lobby;

function QuizLobby({ quiz, onExit }: { quiz: LiveQuiz; onExit: () => void }) {
  const [players, setPlayers] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const socket = connectQuizSocket();
    socket.on('connect', () => socket.emit('watch', String(quiz.code)));
    socket.on('players', setPlayers);
    socket.on('quiz_starting', () => setMessage(text.started));
    socket.on('connect_error', () => setMessage(text.connectionError));
    return () => {
      socket.disconnect();
    };
  }, [quiz.code]);

  const startQuiz = () =>
    requestJson('/quizzes/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: quiz.code }),
    }).catch(() => setMessage(text.startError));

  return (
    <Modal isOpen className={styles.lobby}>
      <div className={styles.customChallengeBack}>
        <GameButton type="back" label={gameText.controls.back} onClick={onExit} />
      </div>
      <p className={styles.customChallengeEyebrow}>{text.eyebrow}</p>
      <h1 className={styles.customChallengeTitle}>{text.title}</h1>
      <p className={styles.customChallengeDescription}>{text.subtitle(quiz.name, quiz.questionNumber)}</p>

      <div className={styles.lobbyCode}>
        <p className={styles.customChallengeEyebrow}>{text.codeLabel}</p>
        <strong>{String(quiz.code).replace(/(\d{3})/, '$1 ')}</strong>
      </div>

      <h2 className={styles.customChallengeSection}>{text.playerCount(players.length)}</h2>
      <ul className={styles.lobbyPlayers}>
        {players.map((name) => (
          <li key={name}>
            <span>{name[0].toUpperCase()}</span>
            {name}
          </li>
        ))}
      </ul>

      <p role="status">{message}</p>
      <div className={styles.customChallengeFooter}>
        <GameButton
          type="start"
          label={text.start}
          disabled={players.length === 0 || message === text.started}
          onClick={startQuiz}
        />
      </div>
    </Modal>
  );
}

export default QuizLobby;