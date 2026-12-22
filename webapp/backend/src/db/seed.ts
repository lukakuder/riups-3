import { and, isNotNull, isNull, notInArray, sql } from "drizzle-orm";
import { db, pool } from "./index.js";
import {
  categories as categoriesTable,
  geoObjectCategories as geoObjectCategoriesTable,
  geoObjects as geoObjectsTable,
  guessCountries as guessCountriesTable,
  questions as questionsTable,
  multipleChoiceQuestions as multipleChoiceQuestionsTable,
  textAnswerQuestions as textAnswerQuestionsTable,
  presets as presetsTable,
  presetCategories as presetCategoriesTable,
} from "./schema.js";

import { seedPresets, seedPresetCategories } from "./seeding/presets.js";

import { categories } from "./seeding/categories.js";
import { seedGeoObjects } from "./seeding/geoObjects.js";
import { seedGuessCountries } from "./seeding/seedGuessCountries.js";
import { seedMultipleChoiceQuestions } from "./seeding/multipleChoiceQuestions.js";
import { seedTextAnswerQuestions } from "./seeding/textAnswerQuestions.js";


const SHAPE_CATEGORIES = ["river"];

for (const object of seedGeoObjects) {
  const needsShape = object.categories.some((category) => SHAPE_CATEGORIES.includes(category));
  if (needsShape && object.geometry.type === "Point") {
    throw new Error(`Objekt ${object.id} ima samo točko, njegova kategorija pa zahteva črto ali območje`);
  }
}

// Ob ponovnem zagonu obstoječa vprašanja posodobi in odstrani tista, ki jih ni več v seznamu
try {
  await db.transaction(async (tx) => {
    // Kategorije in objekti morajo obstajati, preden se vprašanja sklicujejo nanje
    await tx
      .insert(categoriesTable)
      .values([...categories])
      .onConflictDoUpdate({
        target: categoriesTable.id,
        set: { kind: sql`excluded.kind`, name: sql`excluded.name` },
      });
    await tx
      .insert(geoObjectsTable)
      .values(seedGeoObjects.map(({ id, name, geometry }) => ({ id, name, geometry })))
      .onConflictDoUpdate({
        target: geoObjectsTable.id,
        set: { name: sql`excluded.name`, geometry: sql`excluded.geometry` },
      });

    // Obstoječa vprašanja lahko še kažejo na objekte, ki jih nova zbirka odstrani.
    await tx
      .update(questionsTable)
      .set({ geoObjectId: null })
      .where(
        and(
          isNotNull(questionsTable.geoObjectId),
          notInArray(
            questionsTable.geoObjectId,
            seedGeoObjects.map(({ id }) => id),
          ),
        ),
      );

    // Odstrani odvečne objekte in kategorije šele po čiščenju njihovih vprašalnih povezav
    await tx.delete(geoObjectsTable).where(
      notInArray(
        geoObjectsTable.id,
        seedGeoObjects.map(({ id }) => id),
      ),
    );
    await tx.delete(categoriesTable).where(
      notInArray(
        categoriesTable.id,
        categories.map(({ id }) => id),
      ),
    );

    // Povezave vsakič zapiše na novo, da se ujemajo s seznamom
    await tx.delete(geoObjectCategoriesTable);
    await tx
      .insert(geoObjectCategoriesTable)
      .values(
        seedGeoObjects.flatMap(({ id, categories: categoryIds }) =>
          categoryIds.map((categoryId) => ({ geoObjectId: id, categoryId })),
        ),
      );


    await tx.delete(guessCountriesTable).where(
      notInArray(
        guessCountriesTable.id,
        seedGuessCountries.map(({ id }) => id),
      ),
    );
    await tx
      .insert(guessCountriesTable)
      .values(seedGuessCountries)
      .onConflictDoUpdate({
        target: guessCountriesTable.id,
        set: {
          name: sql`excluded.name`,
          mapCountries: sql`excluded.map_countries`,
          aliases: sql`excluded.aliases`,
        },
      });

    await tx.delete(multipleChoiceQuestionsTable).where(
      and(
        isNull(multipleChoiceQuestionsTable.createdBy),
        notInArray(
          multipleChoiceQuestionsTable.id,
          seedMultipleChoiceQuestions.map(({ id }) => id),
        ),
      ),
    );
    await tx
      .insert(multipleChoiceQuestionsTable)
      .values(seedMultipleChoiceQuestions)
      .onConflictDoUpdate({
        target: multipleChoiceQuestionsTable.id,
        set: {
          category: sql`excluded.category`,
          prompt: sql`excluded.prompt`,
          options: sql`excluded.options`,
          answer: sql`excluded.answer`,
        },
      }
    );
    await tx.delete(textAnswerQuestionsTable).where(
      and(
        isNull(textAnswerQuestionsTable.createdBy),
        notInArray(
          textAnswerQuestionsTable.id,
          seedTextAnswerQuestions.map(({ id }) => id),
        ),
      ),
    );
    await tx
      .insert(textAnswerQuestionsTable)
      .values(seedTextAnswerQuestions)
      .onConflictDoUpdate({
        target: textAnswerQuestionsTable.id,
        set: {
          category: sql`excluded.category`,
          prompt: sql`excluded.prompt`,
          answer: sql`excluded.answer`,
        },
      });
    await tx.delete(presetCategoriesTable)
    await tx.delete(presetsTable).where(
      notInArray(
        presetsTable.id,
        seedPresets.map(({ id }) => id),
      ),
    );
    await tx
      .insert(presetsTable)
      .values(seedPresets)
      .onConflictDoUpdate({
        target: presetsTable.id,
        set: {
          name: sql`excluded.name`,
          description: sql`excluded.description`,
          icon: sql`excluded.icon`,
          shownByDefault: sql`excluded.shown_by_default`,
          kinds: sql`excluded.kinds`,
        },
      });
    await tx
      .insert(presetCategoriesTable)
      .values(seedPresetCategories)
  });
    

  const count = await db.$count(questionsTable);
  const countryCount = await db.$count(guessCountriesTable);
  const objectCount = await db.$count(geoObjectsTable);
  console.log(
    `Seed uspešen, vprašanj v bazi: ${count}, držav za ugibanje: ${countryCount}, geografskih objektov: ${objectCount}`,
  );
} catch (error) {
  console.error("Seed ni uspel:", error instanceof Error ? error.message : error);
  console.error("Ali baza teče (docker compose up -d db) in ali so migracije izvedene (npm run db:migrate)?");
  process.exitCode = 1;
} finally {
  await pool.end();
}