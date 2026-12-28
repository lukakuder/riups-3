import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  Position,
} from 'geojson';
import type { WorldMapDisplay } from "@meridiani/components";


export interface LngLat {
  lng: number;
  lat: number;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegistrationData extends LoginData {
  username: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
}

export interface Preferences {
  theme: 'system' | 'light' | 'dark';
}

export interface Question {
  id: number;
  prompt: string;
  hint: string;
  fact: string;
  locationName?: string;
  geoObjectId?: string;
  // Samo v mešanih igrah: vrsta vprašanja in podatki za vpis imena države
  kind?: 'map' | 'name';
  countryId?: number;
  mapCountries?: string[];
}

export interface CheckQuestionAnswer {
  questionId: number;
  answer: LngLat;
}

export interface QuestionAnswerFeedback {
  correctAnswer: LngLat;
  correctness: 'yes' | 'no' | 'partially';
  points: number;
  distanceKm: number;
  locationName: string;
  geometry: Geometry;
  // Točka na geometriji, ki je najbližje odgovoru
  nearestPoint: LngLat;
}

export interface CountryGuessQuestion extends Question {
  mapCountries: string[];
}

export interface CountryGuessGame {
  id: string;
  questions: CountryGuessQuestion[];
}

export interface CountryGuessRound {
  gameId: string;
  questionId: number;
}

export interface CheckCountryGuess extends CountryGuessRound {
  answer: string;
}

export interface CountryGuessFeedback {
  isCorrect: boolean;
  // Strežnik ime razkrije šele, ko je država uganjena ali preskočena
  correctAnswer: string | null;
  finished: boolean;
}

export interface CountryGuessResult {
  hits: number;
  totalQuestions: number;
  elapsedMs: number;
  rounds: {
    questionId: number;
    correctAnswer: string;
    submittedAnswer: string | null;
    isCorrect: boolean;
  }[];
}
export enum QuestionType {
  CAPITALS = 'capitals',
  CITIES = 'cities',
  COUNTRIES = 'countries',
  RIVERS = 'rivers',
}

export interface UpdateProfileData {
  email: string;
  username: string;
}

export type GeoJsonPosition = Position;
export type GeoJsonGeometry = Geometry;
export type GeoJsonFeature = Feature<Geometry, GeoJsonProperties>;
export type MapGeoData = FeatureCollection<Geometry, GeoJsonProperties>;

export const CONTINENTS = ['europe', 'asia', 'africa', 'oceania', 'northAmerica', 'southAmerica'] as const;
export type Continent = (typeof CONTINENTS)[number];
export type ChallengeRegion = 'slovenia' | 'world';
export type ChallengeGameType = 'cities' | 'rivers' | 'lakes' | 'capitals' | 'countries' | 'seas';

export const CHALLENGE_GAME_TYPES: Record<ChallengeRegion | 'continents', readonly ChallengeGameType[]> = {
  slovenia: ['cities'],
  world: ['capitals', 'countries', 'cities'],
  continents: ['capitals', 'countries', 'cities'],
};

export const CHALLENGE_TYPE_CATEGORIES: Record<ChallengeGameType, string> = {
  cities: 'city',
  rivers: 'river',
  lakes: 'lake',
  capitals: 'capital',
  countries: 'country',
  seas: 'sea',
};

export type GameModePreset = {
  category: ChallengeGameType;
  regions?: string[];
};

export type GameMode = {
  id: number;
  name: string;
  description: string;
  icon: string;
  kind: 'map' | 'countryGuess';
  display: WorldMapDisplay;
  preset?: GameModePreset;
};

export type Preset = {
  id: string;
  name: string;
  description: string;
  icon: string;
  shownByDefault: boolean;
  categories: { id: string; kind: 'type' | 'region' }[];
};



