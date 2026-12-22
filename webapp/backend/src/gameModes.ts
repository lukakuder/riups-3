import type { Question } from "./db/schema.js";

interface GameMode {
  // Kategorija geografskih objektov za vprašanja na zemljevidu
  category: string;
  // Samo objekti s pravo obliko (črta ali območje), objekti s približno točko še ne
  shapesOnly?: boolean;
  // Vprašanja z izbiro in besedilnim odgovorom še uporabljajo stari seznam kategorij
  quizCategories: Question["category"][];
}

// Za zdaj fiksen seznam; kasneje ga lahko zamenjajo prednastavitve, npr. reke v Sloveniji
export const gameModes = {
  capitals: { category: "capital", quizCategories: ["capitals"] },
  cities: { category: "city", quizCategories: ["capitals", "cities"] },
  countries: { category: "country", quizCategories: ["countries"] },
  rivers: { category: "river", shapesOnly: true, quizCategories: ["rivers"] },
} satisfies Record<string, GameMode>;

export const getGameMode = (value: unknown): GameMode | undefined =>
  typeof value === "string" && Object.hasOwn(gameModes, value)
    ? gameModes[value as keyof typeof gameModes]
    : undefined;
