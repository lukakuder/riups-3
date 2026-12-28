import { requestJson } from './api';
import type { Preferences } from './types';

export const getPreferences = (userId: string) =>
  requestJson(`/users/${userId}/preferences`) as Promise<Preferences>;

export const updatePreferences = (userId: string, preferences: Preferences) =>
  requestJson(`/users/${userId}/preferences`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences),
  }) as Promise<Preferences>;