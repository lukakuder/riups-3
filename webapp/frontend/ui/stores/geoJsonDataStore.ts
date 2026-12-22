import { useEffect, useSyncExternalStore } from 'react';
import { getMapGeoData } from '@/services/geoJsonService';
import type { MapGeoData } from '@/api/types';

export type GeoLayerState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  data: MapGeoData;
  error: string | null;
};

const EMPTY: MapGeoData = { type: 'FeatureCollection', features: [] };
const IDLE: GeoLayerState = { status: 'idle', data: EMPTY, error: null };

const states = new Map<string, GeoLayerState>();
const requests = new Map<string, Promise<MapGeoData>>();
const listeners = new Set<() => void>();

const setState = (layer: string, state: GeoLayerState) => {
  states.set(layer, state);
  listeners.forEach((listener) => listener());
};

export const loadGeoLayer = (layer: string): Promise<MapGeoData> => {
  const existing = requests.get(layer);
  if (existing) return existing;

  setState(layer, { status: 'loading', data: EMPTY, error: null });
  const request = getMapGeoData(layer)
    .then((data) => {
      setState(layer, { status: 'ready', data, error: null });
      return data;
    })
    .catch((error: unknown) => {
      requests.delete(layer);
      setState(layer, {
        status: 'error',
        data: EMPTY,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    });
  requests.set(layer, request);
  return request;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useGeoLayer = (layer = 'countries'): GeoLayerState => {
  useEffect(() => {
    loadGeoLayer(layer).catch(() => {});
  }, [layer]);
  return useSyncExternalStore(subscribe, () => states.get(layer) ?? IDLE, () => IDLE);
};