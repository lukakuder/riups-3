import type { QuestionKind } from "../../db/schema.js";
import { mapSource } from "./mapSource.js";
import { nameSource } from "./nameSource.js";
import type { ChallengeQuestion, Filter, QuestionSource } from "./types.js";

// Vsaka vrsta vprašanj ima svoj vir: nova vrsta = nova datoteka + vnos tukaj
const sources: Record<QuestionKind, QuestionSource> = {
  map: mapSource,
  name: nameSource,
  choice: async () => [], // pride v koraku 3b
  text: async () => [], // pride v koraku 3b
};

const shuffle = <T>(items: T[]) =>
  items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

export const buildChallenge = async (filter: Filter): Promise<ChallengeQuestion[]> => {
  const pools = await Promise.all(filter.kinds.map((kind) => sources[kind](filter)));
  return shuffle(pools.flat()).slice(0, filter.limit);
};