'use client';

import { useEffect, useState } from 'react';
import {
  deleteChallenge,
  getMyChallenges,
  updateChallengeVisibility,
  type ChallengeSummary,
} from '@/api/challengesService';
import { gameText } from './gameText';
import styles from './ChallengesList.module.css';

type ChallengesListProps = {
  onCreate: () => void;
  onEdit: (challenge: ChallengeSummary) => void;
  onPlay: (challenge: ChallengeSummary) => void;
};

function ChallengesList({ onCreate, onEdit, onPlay }: ChallengesListProps) {
  const [challenges, setChallenges] = useState<ChallengeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingVisibilityId, setUpdatingVisibilityId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getMyChallenges()
      .then((items) => {
        if (active) setChallenges(items);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            gameText.challengeList.loadError(
              loadError instanceof Error ? loadError.message : gameText.errors.unknown,
            ),
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const removeChallenge = async (challenge: ChallengeSummary) => {
    if (!window.confirm(gameText.challengeList.confirmDelete(challenge.title))) return;
    setDeletingId(challenge.id);
    setError(null);
    try {
      await deleteChallenge(challenge.id);
      setChallenges((items) => items.filter((item) => item.id !== challenge.id));
    } catch (deleteError) {
      setError(
        gameText.challengeList.deleteError(
          deleteError instanceof Error ? deleteError.message : gameText.errors.unknown,
        ),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const toggleVisibility = async (challenge: ChallengeSummary) => {
    setUpdatingVisibilityId(challenge.id);
    setError(null);
    try {
      await updateChallengeVisibility(challenge.id, !challenge.isPublic);
      setChallenges((items) =>
        items.map((item) =>
          item.id === challenge.id ? { ...item, isPublic: !challenge.isPublic } : item,
        ),
      );
    } catch (visibilityError) {
      setError(
        gameText.challengeList.visibilityError(
          visibilityError instanceof Error ? visibilityError.message : gameText.errors.unknown,
        ),
      );
    } finally {
      setUpdatingVisibilityId(null);
    }
  };

  return (
    <section className={styles.list} aria-label={gameText.profile.myChallengesPage}>
      <header className={styles.header}>
        <p>{gameText.challengeList.intro}</p>
        <button type="button" className={styles.create} onClick={onCreate}>
          <span aria-hidden="true">+</span>
          {gameText.challengeList.create}
        </button>
      </header>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {isLoading ? (
        <p className={styles.state} role="status">{gameText.challengeList.loading}</p>
      ) : challenges.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">✦</span>
          <h2>{gameText.challengeList.emptyTitle}</h2>
          <p>{gameText.challengeList.emptyDescription}</p>
        </div>
      ) : (
        <ul className={styles.items}>
          {challenges.map((challenge) => (
            <li className={styles.item} key={challenge.id}>
              <div className={styles.details}>
                <h2>{challenge.title}</h2>
                {challenge.description && <p className={styles.description}>{challenge.description}</p>}
                <p className={styles.meta}>
                  {gameText.challengeList.questionCount(challenge.questionCount)}
                  <span aria-hidden="true"> · </span>
                  {gameText.challengeList.updated(
                    new Intl.DateTimeFormat('sl-SI', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }).format(new Date(challenge.updatedAt)),
                  )}
                </p>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={challenge.isPublic}
                  aria-label={gameText.challengeList.visibilityLabel(challenge.title)}
                  className={`${styles.visibility} ${challenge.isPublic ? styles.visibilityPublic : ''}`}
                  disabled={updatingVisibilityId === challenge.id}
                  onClick={() => void toggleVisibility(challenge)}
                >
                  <span className={styles.switchTrack} aria-hidden="true">
                    <span className={styles.switchThumb} />
                  </span>
                  {updatingVisibilityId === challenge.id
                    ? gameText.challengeList.visibilitySaving
                    : challenge.isPublic
                      ? gameText.challengeList.public
                      : gameText.challengeList.private}
                </button>
                <button
                  type="button"
                  className={styles.play}
                  onClick={() => onPlay(challenge)}
                >
                  {gameText.challengeList.play}
                  <span aria-hidden="true"> →</span>
                </button>
                <button type="button" className={styles.secondary} onClick={() => onEdit(challenge)}>
                  {gameText.challengeList.edit}
                </button>
                <button
                  type="button"
                  className={styles.delete}
                  disabled={deletingId === challenge.id}
                  onClick={() => void removeChallenge(challenge)}
                >
                  {deletingId === challenge.id
                    ? gameText.challengeList.deleting
                    : gameText.challengeList.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ChallengesList;
