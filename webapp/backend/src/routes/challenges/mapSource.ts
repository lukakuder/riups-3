import { and, inArray, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { geoObjectCategories, geoObjects } from "../../db/schema.js";
import type { MapQuestion, QuestionSource } from "./types.js";

const hasCategory = (categoryIds: string[]) =>
  inArray(
    geoObjects.id,
    db
      .select({ id: geoObjectCategories.geoObjectId })
      .from(geoObjectCategories)
      .where(inArray(geoObjectCategories.categoryId, categoryIds)),
  );

export const mapSource: QuestionSource = async ({ types, regions, limit }) => {
  const pick = (type: string) =>
    db
      .select({ id: geoObjects.id, name: geoObjects.name })
      .from(geoObjects)
      .where(and(hasCategory([type]), regions.length ? hasCategory(regions) : undefined))
      .orderBy(sql`random()`)
      .limit(limit);

  // Vsak tip dobi enak delež: izmenično vzamemo po enega iz vsakega
  const pools = await Promise.all(types.map(pick));
  const objects: { id: string; name: string }[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < limit && objects.length < limit; i++) {
    for (const pool of pools) {
      const object = pool[i];
      if (object && !seen.has(object.id) && objects.length < limit) {
        seen.add(object.id);
        objects.push(object);
      }
    }
  }

  return objects.map(({ id, name }, index): MapQuestion => ({
    kind: "map",
    id: index + 1,
    geoObjectId: id,
    prompt: `Poišči: ${name}`,
    hint: "",
    fact: "",
  }));
};
