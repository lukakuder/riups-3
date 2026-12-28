import { sql } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { Geometry } from "geojson";

export const themeEnum = pgEnum("theme", ["system", "light", "dark"]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 255 }).notNull(),
    username: varchar("username", { length: 50 }).notNull(),
    // Nikoli gesla, samo hash (bcrypt ali argon2), ki ga naredi API ob registraciji
    passwordHash: text("password_hash").notNull(),
    theme: themeEnum("theme").notNull().default("system"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  // Unikatnost ne loči velikih in malih črk, da Luka@... in luka@... nista dva računa
  (t) => [
    uniqueIndex("users_email_lower_idx").on(sql`lower(${t.email})`),
    uniqueIndex("users_username_lower_idx").on(sql`lower(${t.username})`),
  ],
);

export const follows = pgTable(
  "follows",
  {
    // kdo sledi
    followerId: uuid("follower_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    //komu sledi
    followedId: uuid("followed_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.followerId, t.followedId] })],
);

export const questionCategory = pgEnum("question_category", [
  "capitals",
  "countries",
  "cities",
  "landforms",
  "seas",
  "islands",
  "lakes",
  "rivers",
  "basins",
  "guess_country",
]);

// Objekt na zemljevidu, na katerega se lahko sklicuje več vprašanj
export const geoObjects = pgTable("geo_objects", {
  // Berljiva stalna oznaka, ki jo določi seed, npr. "ljubljana"
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  // GeoJSON geometrija v WGS 84, koordinate v vrstnem redu [lng, lat]
  geometry: jsonb("geometry").$type<Geometry>().notNull(),
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  // Skupina kategorije; besedilo namesto enuma, da je nove skupine preprosto dodati
  kind: text("kind").$type<"type" | "region">().notNull(),
  name: text("name").notNull(),
});

export const geoObjectCategories = pgTable(
  "geo_object_categories",
  {
    geoObjectId: text("geo_object_id")
      .notNull()
      .references(() => geoObjects.id, { onDelete: "cascade" }),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.geoObjectId, t.categoryId] }),
    index("geo_object_categories_category_idx").on(t.categoryId),
  ],
);

export const questions = pgTable("questions", {
  // Brez samodejnega štetja, ker seed določi stalne številke vprašanj
  id: integer("id").primaryKey(),
  category: questionCategory("category").notNull(),
  prompt: text("prompt").notNull(),
  hint: text("hint").notNull(),
  fact: text("fact").notNull(),
  // Besedilni odgovor, samo pri vprašanjih iz kategorije guess_country
  answer: text("answer"),
  // Pravilni odgovor, ki ga API razkrije šele po oddanem odgovoru
  lng: doublePrecision("lng").notNull(),
  lat: doublePrecision("lat").notNull(),
  // Ime v europe.geo.json, nastavljeno samo, ko je odgovor država
  country: text("country"),
  // Zaenkrat neobvezno, ker ga v obstoječi bazi napolni šele seed po migraciji
  geoObjectId: text("geo_object_id").references(() => geoObjects.id),
});

export const guessCountries = pgTable("guess_countries", {
  // Brez samodejnega štetja, ker seed določi stalne številke držav
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  // Imena v europe.geo.json, nekatere države so tam razdeljene na več delov
  mapCountries: text("map_countries").array().notNull(),
  // Druga sprejeta imena poleg name
  aliases: text("aliases").array().notNull().default(sql`'{}'::text[]`),
});

export const countryGuessGames = pgTable("country_guess_games", {
  id: uuid("id").primaryKey().defaultRandom(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  // Nastavljen, dokler je igra začasno ustavljena
  pausedAt: timestamp("paused_at", { withTimezone: true }),
  // Skupen čas prejšnjih pavz, ki se ne šteje v čas igre
  pausedMs: integer("paused_ms").notNull().default(0),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

export const countryGuessRoundStatus = pgEnum("country_guess_round_status", ["pending", "correct", "skipped"]);

export const countryGuessRounds = pgTable(
  "country_guess_rounds",
  {
    gameId: uuid("game_id")
      .notNull()
      .references(() => countryGuessGames.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    countryId: integer("country_id")
      .notNull()
      .references(() => guessCountries.id, { onDelete: "cascade" }),
    status: countryGuessRoundStatus("status").notNull().default("pending"),
    // Pravilen ali zadnji napačen odgovor igralca
    lastAnswer: text("last_answer"),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.position] })],
);

export const multipleChoiceQuestions = pgTable("multiple_choice_questions", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity({ startWith: 100000 }), // da ne povozi seedanih
  category: questionCategory("category").notNull(),
  prompt: text("prompt").notNull(),
  options: text("options").array().notNull(),
  answer: text("answer").notNull(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "cascade" }),
});

export const textAnswerQuestions = pgTable("text_answer_questions", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity({ startWith: 100000 }),
  category: questionCategory("category").notNull(),
  prompt: text("prompt").notNull(),
  answer: text("answer").notNull(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "cascade" }),
});


export const presetCategories = pgTable(
  "preset_categories",
  {
    presetId: text("preset_id")
      .notNull()
      .references(() => presets.id, { onDelete: "cascade" }),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.presetId, t.categoryId] }),
    index("preset_categories_category_idx").on(t.categoryId),
  ],
);

export const presets = pgTable("presets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  shownByDefault: boolean("shown_by_default").notNull().default(false),
  kinds: text("kinds").array().$type<QuestionKind[]>().notNull().default(sql`'{map}'::text[]`),
  icon: text("icon").notNull().default("🗺️"),
});

export const QUESTION_KINDS = ["map", "choice", "text", "name"] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export const challengeQuestionType = pgEnum("challenge_question_type", ["map_click", "choice", "text"]);

export const challenges = pgTable(
  "challenges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 120 }).notNull(),
    description: text("description").notNull().default(""),
    isPublic: boolean("is_public").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("challenges_owner_updated_idx").on(t.ownerId, t.updatedAt)],
);

export const challengeQuestions = pgTable(
  "challenge_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    type: challengeQuestionType("type").notNull(),
    prompt: text("prompt").notNull(),
    hint: text("hint").notNull().default(""),
    fact: text("fact").notNull().default(""),
    mapContextGeoObjectId: text("map_context_geo_object_id").references(() => geoObjects.id, {
      onDelete: "set null",
    }),
    targetGeoObjectId: text("target_geo_object_id").references(() => geoObjects.id, {
      onDelete: "set null",
    }),
    targetLng: doublePrecision("target_lng"),
    targetLat: doublePrecision("target_lat"),
  },
  (t) => [
    uniqueIndex("challenge_questions_challenge_position_idx").on(t.challengeId, t.position),
    index("challenge_questions_challenge_idx").on(t.challengeId),
  ],
);

export const challengeQuestionOptions = pgTable(
  "challenge_question_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => challengeQuestions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    value: text("value").notNull(),
    isCorrect: boolean("is_correct").notNull().default(false),
  },
  (t) => [
    uniqueIndex("challenge_question_options_question_position_idx").on(t.questionId, t.position),
    index("challenge_question_options_question_idx").on(t.questionId),
  ],
);

export const challengeQuestionAcceptedAnswers = pgTable(
  "challenge_question_accepted_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => challengeQuestions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    value: text("value").notNull(),
  },
  (t) => [
    uniqueIndex("challenge_question_answers_question_position_idx").on(t.questionId, t.position),
    index("challenge_question_answers_question_idx").on(t.questionId),
  ],
);

export const challengeResults = pgTable(
  "challenge_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    challengeId: uuid("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    solvedAt: timestamp("solved_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // Vsak poskus je svoja vrstica, lestvica pa upošteva najboljšega za vsakega uporabnika
  (t) => [index("challenge_results_challenge_user_score_idx").on(t.challengeId, t.userId, t.score)],
);

export const quizStatus = pgEnum("quiz_status", ["waiting", "in_progress", "completed"]);
export const quizQuestionKind = pgEnum("quiz_question_kind", ["map", "choice", "text", "name"]);

export const quizzes = pgTable(
  "quizzes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: integer("code").notNull(),
    challengeId: uuid("challenge_id").references(() => challenges.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    questionNumber: integer("question_number").notNull(),
    status: quizStatus("status").notNull().default("waiting"),
    activeQuestion: integer("active_question").notNull().default(-1),
    correctCount: integer("correct_count").notNull().default(0),
    quizStartsAt: timestamp("quiz_starts_at", { withTimezone: true }),
    questionStartedAt: timestamp("question_started_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("quizzes_code_status_idx").on(t.code, t.status),
    uniqueIndex("quizzes_active_code_idx")
      .on(t.code)
      .where(sql`${t.status} <> 'completed'`),
  ],
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    kind: quizQuestionKind("kind").notNull().default("text"),
    title: text("title").notNull().default(""),
    prompt: text("prompt").notNull(),
    hint: text("hint").notNull().default(""),
    fact: text("fact").notNull().default(""),

    // Za multiple choice vprasanja
    options: text("options").array(),
    answer: text("answer"),
    acceptedAnswers: text("accepted_answers").array(),
    geoObjectId: text("geo_object_id").references(() => geoObjects.id, { onDelete: "set null" }),
    mapContextGeoObjectId: text("map_context_geo_object_id").references(() => geoObjects.id, {
      onDelete: "set null",
    }),
    targetLng: doublePrecision("target_lng"),
    targetLat: doublePrecision("target_lat"),
    countryId: integer("country_id").references(() => guessCountries.id, { onDelete: "set null" }),
    availableTime: integer("available_time").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex("quiz_questions_quiz_position_idx").on(t.quizId, t.position)],
);

export const quizPlayers = pgTable(
  "quiz_players",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    score: integer("score").notNull().default(0),
    correctAnswers: integer("correct_answers").notNull().default(0),
    lastAnswered: integer("last_answered").notNull().default(-1),
    socket: text("socket").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("quiz_players_quiz_name_idx").on(t.quizId, t.name),
    uniqueIndex("quiz_players_quiz_socket_idx").on(t.quizId, t.socket),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type NewGuessCountry = typeof guessCountries.$inferInsert;
export type NewGeoObject = typeof geoObjects.$inferInsert;
export type NewMultipleChoiceQuestion = typeof multipleChoiceQuestions.$inferInsert;
export type NewTextAnswerQuestion = typeof textAnswerQuestions.$inferInsert;
export type NewPreset = typeof presets.$inferInsert;
export type NewPresetCategory = typeof presetCategories.$inferInsert;
export type NewChallenge = typeof challenges.$inferInsert;
export type NewChallengeQuestion = typeof challengeQuestions.$inferInsert;
export type Quiz = typeof quizzes.$inferSelect;
export type NewQuiz = typeof quizzes.$inferInsert;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type NewQuizQuestion = typeof quizQuestions.$inferInsert;
export type QuizPlayer = typeof quizPlayers.$inferSelect;
export type NewQuizPlayer = typeof quizPlayers.$inferInsert;
export type NewChallengeResult = typeof challengeResults.$inferInsert;
