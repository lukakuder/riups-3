import type { Preset } from './types';
import { requestJson } from './api';

export const getPresets = async (search = ''): Promise<Preset[]> =>
  (await requestJson(`/presets?search=${encodeURIComponent(search)}`)) as Preset[];