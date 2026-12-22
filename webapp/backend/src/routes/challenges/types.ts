import type { QuestionKind } from "../../db/schema.js";

export type Filter = {
  types: string[];
  regions: string[];
  kinds: QuestionKind[];
  limit: number;
};

export type MapQuestion = {
  kind: "map";
  id: number;
  geoObjectId: string;
  prompt: string;
  hint: string;
  fact: string;
};

export type NameQuestion = {
  kind: "name";
  id: number;
  countryId: number;
  prompt: string;
  hint: string;
  fact: string;
  mapCountries: string[];
};



export type ChallengeQuestion = MapQuestion | NameQuestion;

export type QuestionSource = (filter: Filter) => Promise<ChallengeQuestion[]>;