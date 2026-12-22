import type { Geometry, Position, Point, LineString, Polygon } from "geojson";

export interface LngLat {
  lng: number;
  lat: number;
}

export interface NearestPoint {
  distanceKm: number;
  // Najbližja točka objekta; ko je klik znotraj območja, je to kar klik
  point: LngLat;
}

export const point = (lng: number, lat: number): Point => ({ type: "Point", coordinates: [lng, lat] });

export const distanceKm = (a: LngLat, b: LngLat) => {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const toLngLat = ([lng, lat]: Position): LngLat => ({ lng, lat });

const closest = (candidates: NearestPoint[]) =>
  candidates.reduce((best, candidate) => (candidate.distanceKm < best.distanceKm ? candidate : best), {
    distanceKm: Infinity,
    point: { lng: 0, lat: 0 },
  });

const nearestPosition = (from: LngLat, position: Position): NearestPoint => {
  const point = toLngLat(position);
  return { distanceKm: distanceKm(from, point), point };
};

// Vsak odsek vzorči na približno 2 km, ker so oglišča v GeoJSON lahko narazen več deset kilometrov
const nearestOnLine = (from: LngLat, line: Position[]): NearestPoint => {
  let nearest = nearestPosition(from, line[0]);
  for (let i = 1; i < line.length; i++) {
    const [lngA, latA] = line[i - 1];
    const [lngB, latB] = line[i];
    const segmentLength = distanceKm(toLngLat(line[i - 1]), toLngLat(line[i]));
    const steps = Math.max(1, Math.ceil(segmentLength / 2));
    for (let step = 1; step <= steps; step++) {
      const t = step / steps;
      const candidate = nearestPosition(from, [lngA + (lngB - lngA) * t, latA + (latB - latA) * t]);
      if (candidate.distanceKm < nearest.distanceKm) {
        nearest = candidate;
      }
    }
  }
  return nearest;
};

const isInsideRing = ({ lng, lat }: LngLat, ring: Position[]) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [lngA, latA] = ring[i];
    const [lngB, latB] = ring[j];
    if (latA > lat !== latB > lat && lng < ((lngB - lngA) * (lat - latA)) / (latB - latA) + lngA) {
      inside = !inside;
    }
  }
  return inside;
};

const isInsidePolygon = ({ lng, lat }: LngLat, [outer, ...holes]: Position[][]) =>
  isInsideRing({ lng, lat }, outer) && !holes.some((hole) => isInsideRing({ lng, lat }, hole));

const isInsidePolygons = (from: LngLat, polygons: Position[][][]) =>
  polygons.some((rings) => isInsidePolygon(from, rings));

export const pointInArea = (from: LngLat, geometry: Geometry): boolean => {
  switch (geometry.type) {
    case "Polygon":
      return isInsidePolygons(from, [geometry.coordinates]);
    case "MultiPolygon":
      return isInsidePolygons(from, geometry.coordinates);
    case "GeometryCollection":
      return geometry.geometries.some((part) => pointInArea(from, part));
    default:
      return false;
  }
};

// Prvi obroč je zunanja meja, ostali so luknje
const nearestOnPolygons = (from: LngLat, polygons: Position[][][]): NearestPoint => {
  const isInside = isInsidePolygons(from, polygons);
  return isInside
    ? { distanceKm: 0, point: from }
    : closest(polygons.flatMap((rings) => rings.map((ring) => nearestOnLine(from, ring))));
};

export const nearestOnGeometry = (from: LngLat, geometry: Geometry): NearestPoint => {
  switch (geometry.type) {
    case "Point":
      return nearestPosition(from, geometry.coordinates);
    case "MultiPoint":
      return closest(geometry.coordinates.map((position) => nearestPosition(from, position)));
    case "LineString":
      return nearestOnLine(from, geometry.coordinates);
    case "MultiLineString":
      return closest(geometry.coordinates.map((line) => nearestOnLine(from, line)));
    case "Polygon":
      return nearestOnPolygons(from, [geometry.coordinates]);
    case "MultiPolygon":
      return nearestOnPolygons(from, geometry.coordinates);
    case "GeometryCollection":
      return closest(geometry.geometries.map((part) => nearestOnGeometry(from, part)));
  }
};

export const circle = (lng: number, lat: number, radiusKm: number, steps = 24): Polygon => {
  const dLat = radiusKm / 111;
  const dLng = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = (2 * Math.PI * (i % steps)) / steps;
    ring.push([lng + dLng * Math.cos(angle), lat + dLat * Math.sin(angle)]);
  }
  return { type: "Polygon", coordinates: [ring] };
};

// Približen potek črte skozi nekaj točk [lng, lat]
export const line = (...coordinates: [number, number][]): LineString => ({
  type: "LineString",
  coordinates,
});

export const polygon = (coordinates: [number, number][]): Polygon => {
  if (coordinates.length === 0) {
    return { type: "Polygon", coordinates: [[]] };
  }
  const ring = [...coordinates];
  const first = ring[0];
  const last = ring[ring.length - 1];
  
  // GeoJSON zahteva, da sta prva in zadnja točka enaki (zaprt obroč)
  if (first[0] !== last[0] || first[1] !== last[1]) {
    ring.push([first[0], first[1]]);
  }
  
  return { type: "Polygon", coordinates: [ring] };
};
