// Vrsta (type) pove, kaj objekt je, regija (region) pa, kje leži. Objekt ima lahko več kategorij.
export const categories = [
  { id: "capital", kind: "type", name: "Glavna mesta" },
  { id: "city", kind: "type", name: "Mesta" },
  { id: "country", kind: "type", name: "Države" },
  { id: "landform", kind: "type", name: "Reliefne oblike" },
  { id: "sea", kind: "type", name: "Morja" },
  { id: "island", kind: "type", name: "Otoki" },
  { id: "lake", kind: "type", name: "Jezera" },
  { id: "river", kind: "type", name: "Reke" },
  { id: "basin", kind: "type", name: "Povodja" },
  { id: "slovenia", kind: "region", name: "Slovenija" },
  { id: "europe", kind: "region", name: "Evropa" },
  { id: "asia", kind: "region", name: "Azija" },
  { id: "africa", kind: "region", name: "Afrika" },
  { id: "north-america", kind: "region", name: "Severna Amerika" },
  { id: "south-america", kind: "region", name: "Južna Amerika" },
  { id: "oceania", kind: "region", name: "Oceanija" },
  { id: "antarctica", kind: "region", name: "Antarktika" },
] as const;

export type Category = (typeof categories)[number]["id"];
