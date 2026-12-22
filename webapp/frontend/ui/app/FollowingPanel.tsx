import { useEffect, useState } from 'react';
import { CardsModal, FloatingPanel } from '@meridiani/components';
import type { AuthUser } from '@/api/types';
import {
  followUser,
  getFollowedUserChallenges,
  getFollowing,
  searchUsers,
  unfollowUser,
  type FollowedUser,
  type FoundUser,
} from '@/api/apiUserService';
import type { ChallengeSummary } from '@/api/challengesService';
import { gameText } from './gameText';
import styles from './FollowingPanel.module.css';
import pageStyles from './page.module.css';

function FollowingPanel({
  user,
  onPlayChallenge,
}: {
  user: AuthUser | null;
  onPlayChallenge: (challenge: ChallengeSummary) => void;
}) {
  const [following, setFollowing] = useState<FollowedUser[]>([]);
  const [results, setResults] = useState<FoundUser[]>([]);
  const [query, setQuery] = useState('');
  const [openedUser, setOpenedUser] = useState<FollowedUser | null>(null);
  const [challengeResult, setChallengeResult] = useState<{
    userId: string;
    items?: ChallengeSummary[];
    error?: string;
  } | null>(null);

  // komu že sledi
  useEffect(() => {
    if (user) void getFollowing().then(setFollowing);
  }, [user]);

  const searchText = query.trim();
  const isSearching = searchText !== '';

  useEffect(() => {
    if (!isSearching) return;
    const timeout = setTimeout(() => void searchUsers(searchText).then(setResults), 300);
    return () => clearTimeout(timeout);
  }, [isSearching, searchText]);

  useEffect(() => {
    if (!openedUser) return;
    let active = true;
    getFollowedUserChallenges(openedUser.id)
      .then((items) => {
        if (active) setChallengeResult({ userId: openedUser.id, items });
      })
      .catch((loadError: unknown) => {
        if (active) {
          setChallengeResult({
            userId: openedUser.id,
            error: gameText.following.challengesLoadError(
              loadError instanceof Error ? loadError.message : gameText.errors.unknown,
            ),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [openedUser]);

  const isLoadingChallenges = Boolean(
    openedUser && challengeResult?.userId !== openedUser.id,
  );
  const challenges =
    openedUser && challengeResult?.userId === openedUser.id ? challengeResult.items ?? [] : [];
  const challengesError =
    openedUser && challengeResult?.userId === openedUser.id
      ? challengeResult.error ?? null
      : null;

  if (!user) return null;

  const toggleFollow = async (target: FoundUser) => {
    if (target.isFollowing) {
      await unfollowUser(target.id);
      setResults(await searchUsers(searchText));
    } else {
      await followUser(target.id);
      setQuery('');
    }
    setFollowing(await getFollowing());
  };

  const unfollow = async (followed: FollowedUser) => {
    await unfollowUser(followed.id);
    setFollowing(await getFollowing());
  };

  return (
    <>
      <FloatingPanel position="top-right" mobilePosition="bottom-right" size="wide">
        <section className={styles.panel}>
          <div className={styles.block}>
            <h3 className={styles.blockTitle}>{gameText.following.searchTitle}</h3>
            <input
              type="search"
              className={styles.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={gameText.following.searchPlaceholder}
            />

            {isSearching && (
              <>
                <p className={styles.label}>{gameText.following.resultsTitle}</p>
                {results.length === 0 && <p className={styles.muted}>{gameText.following.noResults}</p>}
                {results.map((found) => (
                  <div key={found.id} className={styles.row}>
                    <span>{found.username} <small>{gameText.following.followers(found.followers)}</small></span>
                    <button type="button" className={styles.followButton} onClick={() => void toggleFollow(found)}>
                      {found.isFollowing ? gameText.following.unfollow : gameText.following.follow}
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>

          {!isSearching && (
            <div className={styles.block}>
              <h3 className={styles.blockTitle}>{gameText.following.title}</h3>
              {following.length === 0 && <p className={styles.muted}>{gameText.following.empty}</p>}
              {following.map((followed) => (
                <div key={followed.id} className={styles.row}>
                  <button type="button" className={styles.person} onClick={() => setOpenedUser(followed)}>
                    {followed.username} <small>{gameText.following.followers(followed.followers)}</small>
                  </button>
                  <button type="button" className={styles.unfollowButton} onClick={() => void unfollow(followed)}>
                    {gameText.following.unfollow}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </FloatingPanel>

      <CardsModal
        isOpen={openedUser !== null}
        className={pageStyles.profilePageModal}
        overlayClassName={pageStyles.profilePageOverlay}
        title={openedUser ? gameText.following.quizzesTitle(openedUser.username) : ''}
        backButton={{ onClick: () => setOpenedUser(null), label: gameText.following.backLabel }}
      >
        <div className={styles.challenges}>
          {isLoadingChallenges ? (
            <p className={styles.muted} role="status">{gameText.following.challengesLoading}</p>
          ) : challengesError ? (
            <p className={styles.challengeError} role="alert">{challengesError}</p>
          ) : challenges.length === 0 ? (
            <p className={styles.empty}>{gameText.following.challengesEmpty}</p>
          ) : (
            challenges.map((challenge) => (
              <article key={challenge.id} className={styles.challenge}>
              <div>
                <h2>{challenge.title}</h2>
                {challenge.description && <p>{challenge.description}</p>}
                <small>{gameText.challengeList.questionCount(challenge.questionCount)}</small>
              </div>
              <button
                type="button"
                className={styles.playChallenge}
                onClick={() => {
                  setOpenedUser(null);
                  onPlayChallenge(challenge);
                }}
              >
                {gameText.following.playChallenge}
              </button>
              </article>
            ))
          )}
        </div>
      </CardsModal>
    </>
  );
}

export default FollowingPanel;