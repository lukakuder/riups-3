import { polygon } from "../../../geometry.js";
import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";

export const landforms: (NewGeoObject & { categories: Category[] })[] = [
  // ─── Evropa ───
  { id: "alpe", name: "Alpe", categories: ["landform", "europe", "slovenia"], geometry: polygon([[6.5, 46.0], [10.0, 47.0], [14.0, 47.0], [16.0, 46.0], [13.0, 45.0], [8.0, 44.5], [6.5, 46.0]]) },
  { id: "julijske-alpe", name: "Julijske Alpe", categories: ["landform", "europe", "slovenia"], geometry: polygon([[13.5, 46.5], [14.5, 46.5], [14.5, 46.2], [13.5, 46.2], [13.5, 46.5]]) },
  { id: "pireneji", name: "Pireneji", categories: ["landform", "europe"], geometry: polygon([[-2.0, 43.5], [3.0, 42.5], [2.0, 41.5], [-1.0, 42.5], [-2.0, 43.5]]) },
  { id: "apenini", name: "Apenini", categories: ["landform", "europe"], geometry: polygon([[8.0, 44.5], [12.0, 44.0], [18.0, 40.0], [16.0, 38.0], [12.0, 42.0], [8.0, 44.5]]) },
  { id: "karpati", name: "Karpati", categories: ["landform", "europe"], geometry: polygon([[17.0, 49.5], [22.0, 49.0], [26.0, 47.0], [24.0, 45.0], [19.0, 45.5], [17.0, 49.5]]) },
  { id: "tatre", name: "Tatre", categories: ["landform", "europe"], geometry: polygon([[19.5, 49.5], [20.5, 49.5], [20.5, 49.0], [19.5, 49.0], [19.5, 49.5]]) },
  { id: "dinarsko-gorstvo", name: "Dinarsko gorstvo", categories: ["landform", "europe", "slovenia"], geometry: polygon([[13.5, 46.5], [16.0, 44.0], [19.0, 42.0], [21.0, 40.0], [19.0, 40.0], [15.0, 43.0], [13.5, 45.5], [13.5, 46.5]]) },
  { id: "skandinavsko-gorstvo", name: "Skandinavsko gorstvo", categories: ["landform", "europe"], geometry: polygon([[5.0, 58.0], [15.0, 69.0], [20.0, 69.0], [12.0, 57.0], [5.0, 58.0]]) },
  { id: "ural", name: "Ural", categories: ["landform", "europe"], geometry: polygon([[59.0, 51.0], [60.0, 68.0], [62.0, 68.0], [61.0, 51.0], [59.0, 51.0]]) },
  { id: "kavkaz", name: "Kavkaz", categories: ["landform", "europe"], geometry: polygon([[37.0, 44.0], [41.0, 42.0], [48.0, 41.0], [49.0, 43.0], [42.0, 44.0], [37.0, 44.0]]) },
  { id: "balkansko-gorstvo-stara-planina", name: "Balkansko gorstvo (Stara planina)", categories: ["landform", "europe"], geometry: polygon([[22.0, 43.5], [28.0, 42.5], [27.0, 42.0], [21.0, 43.0], [22.0, 43.5]]) },
  { id: "sierra-nevada", name: "Sierra Nevada", categories: ["landform", "europe"], geometry: polygon([[-3.5, 37.2], [-2.5, 37.2], [-2.5, 36.8], [-3.5, 36.8], [-3.5, 37.2]]) },
  { id: "kantabrijsko-gorovje", name: "Kantabrijsko gorovje", categories: ["landform", "europe"], geometry: polygon([[-8.0, 43.5], [-3.0, 43.5], [-3.0, 42.8], [-8.0, 42.8], [-8.0, 43.5]]) },
  { id: "skotsko-visavje", name: "Škotsko višavje", categories: ["landform", "europe"], geometry: polygon([[-6.0, 58.0], [-3.0, 58.0], [-3.0, 56.0], [-6.0, 56.0], [-6.0, 58.0]]) },
  { id: "francosko-sredogorje-massif-central", name: "Francosko sredogorje (Massif Central)", categories: ["landform", "europe"], geometry: polygon([[2.0, 45.5], [5.0, 45.5], [5.0, 44.0], [2.0, 44.0], [2.0, 45.5]]) },
  { id: "crni-gozd", name: "Črni gozd", categories: ["landform", "europe"], geometry: polygon([[7.5, 48.5], [8.5, 48.5], [8.5, 47.5], [7.5, 47.5], [7.5, 48.5]]) },
  { id: "mesta-meseta", name: "Mesta (Meseta)", categories: ["landform", "europe"], geometry: polygon([[-6.0, 42.0], [-1.0, 42.0], [-1.0, 39.0], [-6.0, 39.0], [-6.0, 42.0]]) },
  { id: "panonska-nizina", name: "Panonska nižina", categories: ["landform", "europe", "slovenia"], geometry: polygon([[16.0, 47.5], [22.0, 48.0], [22.0, 45.0], [18.0, 44.5], [16.0, 47.5]]) },
  { id: "padska-nizina", name: "Padska nižina", categories: ["landform", "europe"], geometry: polygon([[7.5, 45.5], [13.0, 45.8], [13.0, 44.5], [7.5, 44.5], [7.5, 45.5]]) },
  { id: "vzhodnoevropska-nizina", name: "Vzhodnoevropska nižina", categories: ["landform", "europe"], geometry: polygon([[25.0, 60.0], [45.0, 60.0], [45.0, 45.0], [25.0, 45.0], [25.0, 60.0]]) },
  { id: "severnoevropska-nizina", name: "Severnoevropska nižina", categories: ["landform", "europe"], geometry: polygon([[5.0, 55.0], [25.0, 55.0], [25.0, 50.0], [5.0, 50.0], [5.0, 55.0]]) },
  { id: "vlaska-nizina", name: "Vlaška nižina", categories: ["landform", "europe"], geometry: polygon([[22.0, 45.0], [28.0, 45.0], [28.0, 43.5], [22.0, 43.5], [22.0, 45.0]]) },
  { id: "skandinavski-polotok", name: "Skandinavski polotok", categories: ["landform", "europe"], geometry: polygon([[5.0, 58.0], [5.0, 71.0], [30.0, 71.0], [30.0, 58.0], [5.0, 58.0]]) },
  { id: "pirenejski-polotok", name: "Pirenejski polotok", categories: ["landform", "europe"], geometry: polygon([[-9.0, 44.0], [3.0, 44.0], [3.0, 36.0], [-9.0, 36.0], [-9.0, 44.0]]) },
  { id: "apeninski-polotok", name: "Apeninski polotok", categories: ["landform", "europe"], geometry: polygon([[10.0, 44.0], [18.0, 44.0], [18.0, 38.0], [10.0, 38.0], [10.0, 44.0]]) },
  { id: "balkanski-polotok", name: "Balkanski polotok", categories: ["landform", "europe"], geometry: polygon([[13.0, 46.0], [24.0, 46.0], [24.0, 36.0], [13.0, 36.0], [13.0, 46.0]]) },
  { id: "istrski-polotok", name: "Istrski polotok", categories: ["landform", "europe", "slovenia"], geometry: polygon([[13.5, 45.6], [14.2, 45.6], [14.2, 44.8], [13.5, 44.8], [13.5, 45.6]]) },
  { id: "jutlandija", name: "Jutlandija", categories: ["landform", "europe"], geometry: polygon([[8.0, 57.5], [11.0, 57.5], [11.0, 55.0], [8.0, 55.0], [8.0, 57.5]]) },
  { id: "peloponez", name: "Peloponez", categories: ["landform", "europe"], geometry: polygon([[21.0, 38.0], [23.5, 38.0], [23.5, 36.5], [21.0, 36.5], [21.0, 38.0]]) },
  { id: "etna", name: "Etna", categories: ["landform", "europe"], geometry: polygon([[14.8, 37.8], [15.1, 37.8], [15.1, 37.6], [14.8, 37.6], [14.8, 37.8]]) },
  { id: "vezuv", name: "Vezuv", categories: ["landform", "europe"], geometry: polygon([[14.3, 40.9], [14.5, 40.9], [14.5, 40.7], [14.3, 40.7], [14.3, 40.9]]) },

  // ─── Azija ───
  { id: "himalaja", name: "Himalaja", categories: ["landform", "asia"], geometry: polygon([[74.0, 35.0], [95.0, 28.0], [97.0, 27.0], [76.0, 33.0], [74.0, 35.0]]) },
  { id: "tibetanska-visav", name: "Tibetanska visav", categories: ["landform", "asia"], geometry: polygon([[78.0, 36.0], [102.0, 36.0], [102.0, 28.0], [78.0, 28.0], [78.0, 36.0]]) },
  { id: "altaj", name: "Altaj", categories: ["landform", "asia"], geometry: polygon([[84.0, 52.0], [92.0, 52.0], [92.0, 45.0], [84.0, 45.0], [84.0, 52.0]]) },
  { id: "gobi", name: "Puščava Gobi", categories: ["landform", "asia"], geometry: polygon([[90.0, 45.0], [110.0, 45.0], [110.0, 40.0], [90.0, 40.0], [90.0, 45.0]]) },
  { id: "mezopotamija", name: "Mezopotamija", categories: ["landform", "asia"], geometry: polygon([[40.0, 37.0], [48.0, 37.0], [48.0, 30.0], [40.0, 30.0], [40.0, 37.0]]) },

  // ─── Afrika ───
  { id: "atlas", name: "Atlas", categories: ["landform", "africa"], geometry: polygon([[-10.0, 32.0], [0.0, 35.0], [10.0, 35.0], [10.0, 30.0], [-10.0, 30.0], [-10.0, 32.0]]) },
  { id: "saharska-puscava", name: "Saharska puščava", categories: ["landform", "africa"], geometry: polygon([[-15.0, 30.0], [35.0, 30.0], [35.0, 15.0], [-15.0, 15.0], [-15.0, 30.0]]) },
  { id: "kilimandzaro", name: "Kilimandžaro", categories: ["landform", "africa"], geometry: polygon([[37.3, -3.0], [37.5, -3.0], [37.5, -3.2], [37.3, -3.2], [37.3, -3.0]]) },
  { id: "kongoski-bazen", name: "Kongoski bazen", categories: ["landform", "africa"], geometry: polygon([[15.0, 5.0], [25.0, 5.0], [25.0, -5.0], [15.0, -5.0], [15.0, 5.0]]) },

  // ─── Južna Amerika ───
  { id: "andi", name: "Andi", categories: ["landform", "south-america"], geometry: polygon([[-75.0, 10.0], [-65.0, -20.0], [-70.0, -50.0], [-75.0, -50.0], [-70.0, -20.0], [-80.0, 10.0], [-75.0, 10.0]]) },
  { id: "amazonski-bazen", name: "Amazonski bazen", categories: ["landform", "south-america"], geometry: polygon([[-75.0, 5.0], [-45.0, 5.0], [-45.0, -15.0], [-75.0, -15.0], [-75.0, 5.0]]) },

  // ─── Severna Amerika ───
  { id: "skalno-gorovje", name: "Skalno gorovje", categories: ["landform", "north-america"], geometry: polygon([[-130.0, 60.0], [-105.0, 30.0], [-105.0, 25.0], [-130.0, 55.0], [-130.0, 60.0]]) },
  { id: "apalaci", name: "Apalači", categories: ["landform", "north-america"], geometry: polygon([[-85.0, 48.0], [-70.0, 35.0], [-75.0, 32.0], [-85.0, 45.0], [-85.0, 48.0]]) },
  { id: "velike-planote", name: "Velike planote", categories: ["landform", "north-america"], geometry: polygon([[-115.0, 50.0], [-95.0, 50.0], [-95.0, 35.0], [-115.0, 35.0], [-115.0, 50.0]]) },

  // ─── Oceanija ───
  { id: "avstralske-alpe", name: "Avstralske Alpe", categories: ["landform", "oceania"], geometry: polygon([[145.0, -35.0], [149.0, -35.0], [149.0, -38.0], [145.0, -38.0], [145.0, -35.0]]) },
];