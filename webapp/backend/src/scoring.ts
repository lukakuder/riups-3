import type { Geometry } from "geojson";
import { nearestOnGeometry, type LngLat } from "./geometry.js";

export type { LngLat };
export type Correctness = "yes" | "partially" | "no";
export const MAX_POINTS = 1000;

export const pointsForDistance = (distanceKm: number) =>
  distanceKm <= 25
    ? MAX_POINTS
    : Math.round(MAX_POINTS * Math.exp(-(distanceKm - 25) / 600));

const correctnessForDistance = (distanceKm: number): Correctness =>
  distanceKm <= 50 ? "yes" : distanceKm <= 250 ? "partially" : "no";

// Enako velja za točke, črte in območja: šteje razdalja do najbližjega dela objekta
export const scoreAnswer = (answer: LngLat, geometry: Geometry) => {
  const { distanceKm, point: nearestPoint } = nearestOnGeometry(answer, geometry);
  return {
    distanceKm,
    correctness: correctnessForDistance(distanceKm),
    points: pointsForDistance(distanceKm),
    nearestPoint,
  };
};
