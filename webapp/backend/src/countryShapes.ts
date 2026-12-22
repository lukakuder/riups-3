// @ts-ignore Node.js types are not installed in this project.
import { readFileSync } from "node:fs";
import type { MultiPolygon, Polygon, Position } from "geojson";

interface GeoData {
  features: {
    properties: { country: string };
    geometry: Polygon | MultiPolygon;
  }[];
}

const geoData: GeoData = JSON.parse(
  readFileSync(new URL("db/seeding/data/world-countries.geo.json", import.meta.url), "utf8"),
);

const shapes = new Map<string, Position[][][]>();
for (const { properties, geometry } of geoData.features) {
  // Severni Ciper in tamponsko območje sta v podatkih ločena, otok pa je en odgovor
  const country = properties.country.includes("Cyprus") ? "Cyprus" : properties.country;
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  shapes.set(country, [...(shapes.get(country) ?? []), ...polygons]);
}

export const countryGeometry = (country: string): Polygon | MultiPolygon => {
  const polygons = shapes.get(country);
  if (!polygons) {
    throw new Error(`Država ${country} nima obrisa v world-countries.geo.json`);
  }
  return polygons.length === 1
    ? { type: "Polygon", coordinates: polygons[0] }
    : { type: "MultiPolygon", coordinates: polygons };
};
