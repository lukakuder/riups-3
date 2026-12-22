import type { NewPreset, NewPresetCategory } from "../schema.js";

export const seedPresets: NewPreset[] = [
  { id: "preset-1", name: "Glavna mesta", description: "Poišči glavna mesta Evrope", shownByDefault: true , icon: "🏛️" },
  { id: "preset-2", name: "Mesta", description: "Poišči glavna in druga mesta v Evropi", shownByDefault: true, icon: "🏙️" },
  { id: "preset-3", name: "Države", description: "Poišči države v Evropi", shownByDefault: true, icon: "🪙" },
  { id: "preset-4", name: "Reke", description: "Poišči evropske reke", shownByDefault: true, icon: "🏞️" },
  { id: "preset-5", name: "Vode Slovenije", description: "Reke, jezera in morje v Sloveniji", icon: "💧", shownByDefault: false },
  { id: "spoznaj-evropo", name: "Spoznaj Evropo", description: "Glavna mesta, države, reke, jezera in več", icon: "🧭", shownByDefault: true },
  { id: "drzave-in-mesta", name: "Države in mesta", description: "Poišči države in mesta Evrope", icon: "🌍", shownByDefault: false, kinds: ["map", "name"], },

  // --- Glavna mesta po celinah ---
  { id: "glavna-mesta-azije", name: "Glavna mesta Azije", description: "Poišči glavna mesta v Aziji", icon: "🏛️" },
  { id: "glavna-mesta-afrike", name: "Glavna mesta Afrike", description: "Poišči glavna mesta v Afriki", icon: "🏛️" },
  { id: "glavna-mesta-severne-amerike", name: "Glavna mesta Severne Amerike", description: "Poišči glavna mesta v Severni Ameriki", icon: "🏛️" },
  { id: "glavna-mesta-juzne-amerike", name: "Glavna mesta Južne Amerike", description: "Poišči glavna mesta v Južni Ameriki", icon: "🏛️" },
  { id: "glavna-mesta-oceanije", name: "Glavna mesta Oceanije", description: "Poišči glavna mesta v Oceaniji", icon: "🏛️" },

  // --- Države po celinah ---
  { id: "drzave-azije", name: "Države Azije", description: "Poišči države v Aziji", icon: "🪙" },
  { id: "drzave-afrike", name: "Države Afrike", description: "Poišči države v Afriki", icon: "🪙" },
  { id: "drzave-severne-amerike", name: "Države Severne Amerike", description: "Poišči države v Severni Ameriki", icon: "🪙" },
  { id: "drzave-juzne-amerike", name: "Države Južne Amerike", description: "Poišči države v Južni Ameriki", icon: "🪙" },
  { id: "drzave-oceanije", name: "Države Oceanije", description: "Poišči države v Oceaniji", icon: "🪙" },

  // --- Mesta po celinah ---
  { id: "mesta-azije", name: "Mesta Azije", description: "Poišči mesta v Aziji", icon: "🏙️" },
  { id: "mesta-afrike", name: "Mesta Afrike", description: "Poišči mesta v Afriki", icon: "🏙️" },
  { id: "mesta-severne-amerike", name: "Mesta Severne Amerike", description: "Poišči mesta v Severni Ameriki", icon: "🏙️" },
  { id: "mesta-juzne-amerike", name: "Mesta Južne Amerike", description: "Poišči mesta v Južni Ameriki", icon: "🏙️" },
  { id: "mesta-oceanije", name: "Mesta Oceanije", description: "Poišči mesta v Oceaniji", icon: "🏙️" },

  // --- Reke po celinah ---
  { id: "reke-azije", name: "Reke Azije", description: "Poišči reke v Aziji", icon: "🏞️" },
  { id: "reke-afrike", name: "Reke Afrike", description: "Poišči reke v Afriki", icon: "🏞️" },
  { id: "reke-severne-amerike", name: "Reke Severne Amerike", description: "Poišči reke v Severni Ameriki", icon: "🏞️" },
  { id: "reke-juzne-amerike", name: "Reke Južne Amerike", description: "Poišči reke v Južni Ameriki", icon: "🏞️" },
  { id: "reke-oceanije", name: "Reke Oceanije", description: "Poišči reke v Oceaniji", icon: "🏞️" },

  // --- Jezera ---
  { id: "jezera-evrope", name: "Jezera Evrope", description: "Poišči jezera v Evropi", icon: "💧" },
  { id: "jezera-afrike", name: "Jezera Afrike", description: "Poišči jezera v Afriki", icon: "💧" },
  { id: "jezera-azije", name: "Jezera Azije", description: "Poišči jezera v Aziji", icon: "💧" },
  { id: "jezera-severne-amerike", name: "Jezera Severne Amerike", description: "Poišči jezera v Severni Ameriki", icon: "💧" },
  { id: "jezera-juzne-amerike", name: "Jezera Južne Amerike", description: "Poišči jezera v Južni Ameriki", icon: "💧" },

  // --- Otoki ---
  { id: "otoki-evrope", name: "Otoki Evrope", description: "Poišči otoke v Evropi", icon: "🏝️" },
  { id: "otoki-afrike", name: "Otoki Afrike", description: "Poišči otoke v Afriki", icon: "🏝️" },
  { id: "otoki-azije", name: "Otoki Azije", description: "Poišči otoke v Aziji", icon: "🏝️" },
  { id: "otoki-severne-amerike", name: "Otoki Severne Amerike", description: "Poišči otoke v Severni Ameriki", icon: "🏝️" },
  { id: "otoki-juzne-amerike", name: "Otoki Južne Amerike", description: "Poišči otoke v Južni Ameriki", icon: "🏝️" },
  { id: "otoki-oceanije", name: "Otoki Oceanije", description: "Poišči otoke v Oceaniji", icon: "🏝️" },
  { id: "otoki-antarktike", name: "Otoki Antarktike", description: "Poišči otoke na Antarktiki", icon: "🏝️" },

  // --- Morja ---
  { id: "morja-evrope", name: "Morja Evrope", description: "Poišči morja ob Evropi", icon: "🌊" },
  { id: "morja-afrike", name: "Morja Afrike", description: "Poišči morja ob Afriki", icon: "🌊" },
  { id: "morja-azije", name: "Morja Azije", description: "Poišči morja ob Aziji", icon: "🌊" },
  { id: "morja-severne-amerike", name: "Morja Severne Amerike", description: "Poišči morja ob Severni Ameriki", icon: "🌊" },
  { id: "morja-oceanije", name: "Morja Oceanije", description: "Poišči morja ob Oceaniji", icon: "🌊" },

  // --- Reliefne oblike ---
  { id: "reliefne-oblike-slovenije", name: "Reliefne oblike Slovenije", description: "Poišči reliefne oblike v Sloveniji", icon: "⛰️" },
  { id: "reliefne-oblike-evrope", name: "Reliefne oblike Evrope", description: "Poišči reliefne oblike v Evropi", icon: "⛰️" },
  { id: "reliefne-oblike-afrike", name: "Reliefne oblike Afrike", description: "Poišči reliefne oblike v Afriki", icon: "⛰️" },
  { id: "reliefne-oblike-azije", name: "Reliefne oblike Azije", description: "Poišči reliefne oblike v Aziji", icon: "⛰️" },
  { id: "reliefne-oblike-severne-amerike", name: "Reliefne oblike Severne Amerike", description: "Poišči reliefne oblike v Severni Ameriki", icon: "⛰️" },
  { id: "reliefne-oblike-juzne-amerike", name: "Reliefne oblike Južne Amerike", description: "Poišči reliefne oblike v Južni Ameriki", icon: "⛰️" },
  { id: "reliefne-oblike-oceanije", name: "Reliefne oblike Oceanije", description: "Poišči reliefne oblike v Oceaniji", icon: "⛰️" },

  // --- Povodja ---
  { id: "povodja-slovenije", name: "Povodja Slovenije", description: "Poišči povodja v Sloveniji", icon: "🗺️" },
  { id: "povodja-evrope", name: "Povodja Evrope", description: "Poišči povodja v Evropi", icon: "🗺️" },
  { id: "povodja-afrike", name: "Povodja Afrike", description: "Poišči povodja v Afriki", icon: "🗺️" },
  { id: "povodja-azije", name: "Povodja Azije", description: "Poišči povodja v Aziji", icon: "🗺️" },
  { id: "povodja-severne-amerike", name: "Povodja Severne Amerike", description: "Poišči povodja v Severni Ameriki", icon: "🗺️" },
  { id: "povodja-juzne-amerike", name: "Povodja Južne Amerike", description: "Poišči povodja v Južni Ameriki", icon: "🗺️" },
  { id: "povodja-oceanije", name: "Povodja Oceanije", description: "Poišči povodja v Oceaniji", icon: "🗺️" },

  // --- Sestavljeni presežki ---
  { id: "slovenija", name: "Slovenija", description: "Mesta, reke, jezera, reliefne oblike in povodja v Sloveniji", icon: "🇸🇮" },
  { id: "svet", name: "Svet", description: "Države in glavna mesta po vsem svetu", icon: "🌍" },
];

export const seedPresetCategories: NewPresetCategory[] = [
  { presetId: "preset-1", categoryId: "capital" },
  { presetId: "preset-1", categoryId: "europe" },
  { presetId: "preset-2", categoryId: "city" },
  { presetId: "preset-2", categoryId: "europe" },
  { presetId: "preset-3", categoryId: "country" },
  { presetId: "preset-3", categoryId: "europe" },
  { presetId: "preset-4", categoryId: "river" },
  { presetId: "preset-4", categoryId: "europe" },
  { presetId: "preset-5", categoryId: "river" },
  { presetId: "preset-5", categoryId: "lake" },
  { presetId: "preset-5", categoryId: "sea" },
  { presetId: "preset-5", categoryId: "slovenia" },
  ...["capital", "city", "country", "landform", "sea", "island", "lake", "river", "basin", "europe"].map(
    (categoryId) => ({ presetId: "spoznaj-evropo", categoryId }),
  ),
  { presetId: "drzave-in-mesta", categoryId: "country" },
  { presetId: "drzave-in-mesta", categoryId: "city" },
  { presetId: "drzave-in-mesta", categoryId: "europe" },
  
  // Glavna mesta po celinah
  { presetId: "glavna-mesta-azije", categoryId: "capital" },
  { presetId: "glavna-mesta-azije", categoryId: "asia" },
  { presetId: "glavna-mesta-afrike", categoryId: "capital" },
  { presetId: "glavna-mesta-afrike", categoryId: "africa" },
  { presetId: "glavna-mesta-severne-amerike", categoryId: "capital" },
  { presetId: "glavna-mesta-severne-amerike", categoryId: "north-america" },
  { presetId: "glavna-mesta-juzne-amerike", categoryId: "capital" },
  { presetId: "glavna-mesta-juzne-amerike", categoryId: "south-america" },
  { presetId: "glavna-mesta-oceanije", categoryId: "capital" },
  { presetId: "glavna-mesta-oceanije", categoryId: "oceania" },

  // Države po celinah
  { presetId: "drzave-azije", categoryId: "country" },
  { presetId: "drzave-azije", categoryId: "asia" },
  { presetId: "drzave-afrike", categoryId: "country" },
  { presetId: "drzave-afrike", categoryId: "africa" },
  { presetId: "drzave-severne-amerike", categoryId: "country" },
  { presetId: "drzave-severne-amerike", categoryId: "north-america" },
  { presetId: "drzave-juzne-amerike", categoryId: "country" },
  { presetId: "drzave-juzne-amerike", categoryId: "south-america" },
  { presetId: "drzave-oceanije", categoryId: "country" },
  { presetId: "drzave-oceanije", categoryId: "oceania" },

  // Mesta po celinah
  { presetId: "mesta-azije", categoryId: "city" },
  { presetId: "mesta-azije", categoryId: "asia" },
  { presetId: "mesta-afrike", categoryId: "city" },
  { presetId: "mesta-afrike", categoryId: "africa" },
  { presetId: "mesta-severne-amerike", categoryId: "city" },
  { presetId: "mesta-severne-amerike", categoryId: "north-america" },
  { presetId: "mesta-juzne-amerike", categoryId: "city" },
  { presetId: "mesta-juzne-amerike", categoryId: "south-america" },
  { presetId: "mesta-oceanije", categoryId: "city" },
  { presetId: "mesta-oceanije", categoryId: "oceania" },

  // Reke po celinah
  { presetId: "reke-azije", categoryId: "river" },
  { presetId: "reke-azije", categoryId: "asia" },
  { presetId: "reke-afrike", categoryId: "river" },
  { presetId: "reke-afrike", categoryId: "africa" },
  { presetId: "reke-severne-amerike", categoryId: "river" },
  { presetId: "reke-severne-amerike", categoryId: "north-america" },
  { presetId: "reke-juzne-amerike", categoryId: "river" },
  { presetId: "reke-juzne-amerike", categoryId: "south-america" },
  { presetId: "reke-oceanije", categoryId: "river" },
  { presetId: "reke-oceanije", categoryId: "oceania" },

  // Jezera po celinah
  { presetId: "jezera-evrope", categoryId: "lake" },
  { presetId: "jezera-evrope", categoryId: "europe" },
  { presetId: "jezera-afrike", categoryId: "lake" },
  { presetId: "jezera-afrike", categoryId: "africa" },
  { presetId: "jezera-azije", categoryId: "lake" },
  { presetId: "jezera-azije", categoryId: "asia" },
  { presetId: "jezera-severne-amerike", categoryId: "lake" },
  { presetId: "jezera-severne-amerike", categoryId: "north-america" },
  { presetId: "jezera-juzne-amerike", categoryId: "lake" },
  { presetId: "jezera-juzne-amerike", categoryId: "south-america" },

  // Otoki po celinah
  { presetId: "otoki-evrope", categoryId: "island" },
  { presetId: "otoki-evrope", categoryId: "europe" },
  { presetId: "otoki-afrike", categoryId: "island" },
  { presetId: "otoki-afrike", categoryId: "africa" },
  { presetId: "otoki-azije", categoryId: "island" },
  { presetId: "otoki-azije", categoryId: "asia" },
  { presetId: "otoki-severne-amerike", categoryId: "island" },
  { presetId: "otoki-severne-amerike", categoryId: "north-america" },
  { presetId: "otoki-juzne-amerike", categoryId: "island" },
  { presetId: "otoki-juzne-amerike", categoryId: "south-america" },
  { presetId: "otoki-oceanije", categoryId: "island" },
  { presetId: "otoki-oceanije", categoryId: "oceania" },
  { presetId: "otoki-antarktike", categoryId: "island" },
  { presetId: "otoki-antarktike", categoryId: "antarctica" },

  // Morja po celinah
  { presetId: "morja-evrope", categoryId: "sea" },
  { presetId: "morja-evrope", categoryId: "europe" },
  { presetId: "morja-afrike", categoryId: "sea" },
  { presetId: "morja-afrike", categoryId: "africa" },
  { presetId: "morja-azije", categoryId: "sea" },
  { presetId: "morja-azije", categoryId: "asia" },
  { presetId: "morja-severne-amerike", categoryId: "sea" },
  { presetId: "morja-severne-amerike", categoryId: "north-america" },
  { presetId: "morja-oceanije", categoryId: "sea" },
  { presetId: "morja-oceanije", categoryId: "oceania" },

  // Reliefne oblike po celinah
  { presetId: "reliefne-oblike-slovenije", categoryId: "landform" },
  { presetId: "reliefne-oblike-slovenije", categoryId: "slovenia" },
  { presetId: "reliefne-oblike-evrope", categoryId: "landform" },
  { presetId: "reliefne-oblike-evrope", categoryId: "europe" },
  { presetId: "reliefne-oblike-afrike", categoryId: "landform" },
  { presetId: "reliefne-oblike-afrike", categoryId: "africa" },
  { presetId: "reliefne-oblike-azije", categoryId: "landform" },
  { presetId: "reliefne-oblike-azije", categoryId: "asia" },
  { presetId: "reliefne-oblike-severne-amerike", categoryId: "landform" },
  { presetId: "reliefne-oblike-severne-amerike", categoryId: "north-america" },
  { presetId: "reliefne-oblike-juzne-amerike", categoryId: "landform" },
  { presetId: "reliefne-oblike-juzne-amerike", categoryId: "south-america" },
  { presetId: "reliefne-oblike-oceanije", categoryId: "landform" },
  { presetId: "reliefne-oblike-oceanije", categoryId: "oceania" },

  // Povodja po celinah
  { presetId: "povodja-slovenije", categoryId: "basin" },
  { presetId: "povodja-slovenije", categoryId: "slovenia" },
  { presetId: "povodja-evrope", categoryId: "basin" },
  { presetId: "povodja-evrope", categoryId: "europe" },
  { presetId: "povodja-afrike", categoryId: "basin" },
  { presetId: "povodja-afrike", categoryId: "africa" },
  { presetId: "povodja-azije", categoryId: "basin" },
  { presetId: "povodja-azije", categoryId: "asia" },
  { presetId: "povodja-severne-amerike", categoryId: "basin" },
  { presetId: "povodja-severne-amerike", categoryId: "north-america" },
  { presetId: "povodja-juzne-amerike", categoryId: "basin" },
  { presetId: "povodja-juzne-amerike", categoryId: "south-america" },
  { presetId: "povodja-oceanije", categoryId: "basin" },
  { presetId: "povodja-oceanije", categoryId: "oceania" },

  // Sestavljeni
  { presetId: "slovenija", categoryId: "city" },
  { presetId: "slovenija", categoryId: "river" },
  { presetId: "slovenija", categoryId: "lake" },
  { presetId: "slovenija", categoryId: "sea" },
  { presetId: "slovenija", categoryId: "landform" },
  { presetId: "slovenija", categoryId: "basin" },
  { presetId: "slovenija", categoryId: "slovenia" },

  { presetId: "svet", categoryId: "country" },
  { presetId: "svet", categoryId: "capital" },
];