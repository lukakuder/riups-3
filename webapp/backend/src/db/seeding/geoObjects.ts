import { type NewGeoObject } from "../schema.js";
import type { Category } from "./categories.js";
import { countries } from "./objects/countries.js";
import { capitals } from "./objects/capitals.js";
import { cities } from "./objects/cities.js";
import { landforms } from "./objects/landforms.js";
import { seas } from "./objects/seas.js";
import { basins } from "./objects/basins.js";
import { islands } from "./objects/islands.js";
import { lakes } from "./objects/lakes.js";
import { rivers } from "./objects/rivers.js";

// Države imajo obris iz world-countries.geo.json.
export const seedGeoObjects: (NewGeoObject & { categories: Category[] })[] = [
  ...countries,
  ...capitals,
  ...cities,
  ...landforms,
  ...seas,
  ...islands,
  ...lakes,
  ...rivers,
  ...basins
];