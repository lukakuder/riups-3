import assert from "node:assert/strict";
import { test } from "node:test";
import type { Polygon, Position } from "geojson";
import { seedGeoObjects } from "./db/seeding/geoObjects.js";
import { nearestOnGeometry, pointInArea } from "./geometry.js";
import { scoreAnswer } from "./scoring.js";

const square = (west: number, south: number, size: number): Position[] => [
  [west, south],
  [west + size, south],
  [west + size, south + size],
  [west, south + size],
  [west, south],
];

const assertNear = (actual: number, expected: number, tolerance = 2) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ni blizu ${expected}`);

test("točka: razdalja do točke", () => {
  const result = nearestOnGeometry({ lng: 0, lat: 1 }, { type: "Point", coordinates: [0, 0] });
  assertNear(result.distanceKm, 111);
  assert.deepEqual(result.point, { lng: 0, lat: 0 });
});

test("črta: najbližja točka je lahko sredi odseka", () => {
  const result = nearestOnGeometry({ lng: 5, lat: 1 }, { type: "LineString", coordinates: [[0, 0], [10, 0]] });
  assertNear(result.distanceKm, 111);
  assertNear(result.point.lng, 5, 0.02);
});

test("območje: klik znotraj ima razdaljo 0", () => {
  const polygon: Polygon = { type: "Polygon", coordinates: [square(0, 0, 10)] };
  const click = { lng: 5, lat: 5 };
  assert.deepEqual(nearestOnGeometry(click, polygon), { distanceKm: 0, point: click });
});

test("območje: zunaj šteje razdalja do roba", () => {
  const result = nearestOnGeometry({ lng: 11, lat: 0 }, { type: "Polygon", coordinates: [square(0, 0, 10)] });
  assertNear(result.distanceKm, 111);
});

test("območje: luknja ni del območja", () => {
  const polygon: Polygon = { type: "Polygon", coordinates: [square(0, 0, 10), square(4, 4, 2)] };
  assertNear(nearestOnGeometry({ lng: 5, lat: 5 }, polygon).distanceKm, 111);
});

test("območje: prepozna točke znotraj, zunaj in v luknji", () => {
  const polygon: Polygon = { type: "Polygon", coordinates: [square(0, 0, 10), square(4, 4, 2)] };
  assert.equal(pointInArea({ lng: 1, lat: 1 }, polygon), true);
  assert.equal(pointInArea({ lng: 5, lat: 5 }, polygon), false);
  assert.equal(pointInArea({ lng: 11, lat: 11 }, polygon), false);
  assert.equal(
    pointInArea(
      { lng: 21, lat: 1 },
      { type: "MultiPolygon", coordinates: [[square(0, 0, 2)], [square(20, 0, 2)]] },
    ),
    true,
  );
});

test("več območij: šteje najbližje", () => {
  const result = nearestOnGeometry(
    { lng: 22, lat: 1 },
    { type: "MultiPolygon", coordinates: [[square(0, 0, 2)], [square(20, 0, 1)]] },
  );
  assertNear(result.distanceKm, 111);
});

test("Sava: klik ob reki dobi vse točke, klik daleč stran pa ne", () => {
  const { geometry } = seedGeoObjects.find(({ id }) => id === "sava")!;
  assert.equal(geometry.type, "LineString");
  assert.equal(scoreAnswer({ lng: 15.98, lat: 45.8 }, geometry).points, 1000);
  assert.equal(scoreAnswer({ lng: 2.35, lat: 48.86 }, geometry).correctness, "no");
});
