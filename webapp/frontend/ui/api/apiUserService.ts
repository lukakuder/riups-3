import { requestJson } from './api';
import type { ChallengeSummary } from './challengesService';

export type FollowedUser = { id: string; username: string; followers: number };
export type FoundUser = FollowedUser & { isFollowing: boolean };

export const getFollowing = async () => (await requestJson('/users/following')) as FollowedUser[];

export const getFollowedUserChallenges = async (userId: string): Promise<ChallengeSummary[]> => {
  const data = await requestJson(`/users/${encodeURIComponent(userId)}/challenges`);
  if (
    !Array.isArray(data) ||
    !data.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.description === 'string' &&
        item.isPublic === true &&
        typeof item.createdAt === 'string' &&
        typeof item.updatedAt === 'string' &&
        typeof item.questionCount === 'number',
    )
  ) {
    throw new TypeError('Invalid followed user challenges returned by the API');
  }
  return data as ChallengeSummary[];
};

export const searchUsers = async (query: string) => (await requestJson(`/users/search?q=${encodeURIComponent(query)}`)) as FoundUser[];

export const followUser = (id: string) => requestJson(`/users/${id}/follow`, { method: 'POST' });

export const unfollowUser = (id: string) => requestJson(`/users/${id}/follow`, { method: 'DELETE' });