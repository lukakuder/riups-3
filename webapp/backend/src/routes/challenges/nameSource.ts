import { sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { guessCountries } from "../../db/schema.js";
import type { NameQuestion, QuestionSource } from "./types.js";

// "Vpiši ime označene države"; podatki so le za Evropo in države, zato drugih filtrov ni
export const nameSource: QuestionSource = async ({ types, regions, limit }) => {
  if (!types.includes("country")) return [];
  if (regions.length > 0 && !regions.includes("europe")) return [];

  const rows = await db
    .select({ id: guessCountries.id, mapCountries: guessCountries.mapCountries })
    .from(guessCountries)
    .orderBy(sql`random()`)
    .limit(limit);

  return rows.map(({ id, mapCountries }, index): NameQuestion => ({
    kind: "name",
    id: index + 1,
    countryId: id,
    prompt: "Katera država je označena?",
    mapCountries,
    hint: "",
    fact: "",
  }));
};