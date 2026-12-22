import { polygon } from "../../../geometry.js";
import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";

export const lakes: (NewGeoObject & { categories: Category[] })[] = [
  // ─── Evropa ───
  { id: "ladosko-jezero", name: "Ladoško jezero", categories: ["lake", "europe"], geometry: polygon([[30.0, 61.5], [32.5, 61.5], [32.5, 59.5], [30.0, 59.5], [30.0, 61.5]]) },
  { id: "onessko-jezero", name: "Onešsko jezero", categories: ["lake", "europe"], geometry: polygon([[34.5, 62.5], [36.5, 62.5], [36.5, 60.5], [34.5, 60.5], [34.5, 62.5]]) },
  { id: "vanern", name: "Vänern", categories: ["lake", "europe"], geometry: polygon([[12.5, 59.2], [14.0, 59.2], [14.0, 58.5], [12.5, 58.5], [12.5, 59.2]]) },
  { id: "balaton", name: "Balaton", categories: ["lake", "europe"], geometry: polygon([[17.0, 47.0], [18.2, 47.0], [18.2, 46.7], [17.0, 46.7], [17.0, 47.0]]) },
  { id: "bodensko-jezero", name: "Bodensko jezero", categories: ["lake", "europe"], geometry: polygon([[9.0, 47.8], [9.7, 47.8], [9.7, 47.4], [9.0, 47.4], [9.0, 47.8]]) },
  { id: "zenevsko-jezero", name: "Ženevsko jezero", categories: ["lake", "europe"], geometry: polygon([[6.1, 46.5], [6.9, 46.5], [6.9, 46.2], [6.1, 46.2], [6.1, 46.5]]) },
  { id: "gardsko-jezero", name: "Gardsko jezero", categories: ["lake", "europe"], geometry: polygon([[10.5, 45.8], [10.8, 45.8], [10.8, 45.4], [10.5, 45.4], [10.5, 45.8]]) },
  { id: "skadarsko-jezero", name: "Skadarsko jezero", categories: ["lake", "europe"], geometry: polygon([[19.0, 42.3], [19.5, 42.3], [19.5, 41.9], [19.0, 41.9], [19.0, 42.3]]) },
  { id: "ohridsko-jezero", name: "Ohridsko jezero", categories: ["lake", "europe"], geometry: polygon([[20.6, 41.2], [20.8, 41.2], [20.8, 40.9], [20.6, 40.9], [20.6, 41.2]]) },
  { id: "blejsko-jezero", name: "Blejsko jezero", categories: ["lake", "europe", "slovenia"], geometry: polygon([[14.07, 46.38], [14.12, 46.38], [14.12, 46.35], [14.07, 46.35], [14.07, 46.38]]) },
  { id: "cerknisko-jezero", name: "Cerkniško jezero", categories: ["lake", "europe", "slovenia"], geometry: polygon([[14.3, 45.8], [14.45, 45.8], [14.45, 45.7], [14.3, 45.7], [14.3, 45.8]]) },
  { id: "kaspijsko-jezero", name: "Kaspijsko jezero", categories: ["lake", "europe", "asia"], geometry: polygon([[47.0, 46.5], [53.0, 46.5], [53.0, 37.0], [47.0, 37.0], [47.0, 46.5]]) },

  // ─── Azija ───
  { id: "bajkalsko-jezero", name: "Bajkalsko jezero", categories: ["lake", "asia"], geometry: polygon([[103.5, 55.8], [110.0, 55.8], [110.0, 51.5], [103.5, 51.5], [103.5, 55.8]]) },
  { id: "aralsko-jezero", name: "Aralsko jezero", categories: ["lake", "asia"], geometry: polygon([[58.0, 46.5], [61.5, 46.5], [61.5, 43.5], [58.0, 43.5], [58.0, 46.5]]) },

  // ─── Afrika ───
  { id: "viktorijino-jezero", name: "Viktorijino jezero", categories: ["lake", "africa"], geometry: polygon([[31.8, -0.2], [34.8, -0.2], [34.8, -3.0], [31.8, -3.0], [31.8, -0.2]]) },
  { id: "tanganjisko-jezero", name: "Tanganjiško jezero", categories: ["lake", "africa"], geometry: polygon([[29.0, -3.5], [30.5, -3.5], [30.5, -8.8], [29.0, -8.8], [29.0, -3.5]]) },
  { id: "malavijsko-jezero", name: "Malavijsko jezero", categories: ["lake", "africa"], geometry: polygon([[34.0, -9.5], [35.0, -9.5], [35.0, -14.5], [34.0, -14.5], [34.0, -9.5]]) },

  // ─── Severna Amerika ───
  { id: "gornje-jezero", name: "Gornje jezero", categories: ["lake", "north-america"], geometry: polygon([[-92.0, 49.0], [-84.5, 49.0], [-84.5, 46.5], [-92.0, 46.5], [-92.0, 49.0]]) },
  { id: "michigansko-jezero", name: "Michigansko jezero", categories: ["lake", "north-america"], geometry: polygon([[-88.0, 46.0], [-85.0, 46.0], [-85.0, 41.5], [-88.0, 41.5], [-88.0, 46.0]]) },
  { id: "huronsko-jezero", name: "Huronsko jezero", categories: ["lake", "north-america"], geometry: polygon([[-84.5, 46.5], [-80.0, 46.5], [-80.0, 43.0], [-84.5, 43.0], [-84.5, 46.5]]) },
  { id: "erieško-jezero", name: "Erieško jezero", categories: ["lake", "north-america"], geometry: polygon([[-83.5, 42.9], [-78.8, 42.9], [-78.8, 41.3], [-83.5, 41.3], [-83.5, 42.9]]) },
  { id: "ontarijsko-jezero", name: "Ontarijsko jezero", categories: ["lake", "north-america"], geometry: polygon([[-79.8, 44.3], [-76.0, 44.3], [-76.0, 43.2], [-79.8, 43.2], [-79.8, 44.3]]) },
  { id: "veliko-medvedje-jezero", name: "Veliko medvedje jezero", categories: ["lake", "north-america"], geometry: polygon([[-124.0, 66.5], [-116.0, 66.5], [-116.0, 64.5], [-124.0, 64.5], [-124.0, 66.5]]) },
  { id: "veliko-suzenjsko-jezero", name: "Veliko suženjsko jezero", categories: ["lake", "north-america"], geometry: polygon([[-118.0, 62.5], [-109.0, 62.5], [-109.0, 61.0], [-118.0, 61.0], [-118.0, 62.5]]) },

  // ─── Južna Amerika ───
  { id: "titicaca", name: "Titicaca", categories: ["lake", "south-america"], geometry: polygon([[-70.0, -15.5], [-68.5, -15.5], [-68.5, -16.5], [-70.0, -16.5], [-70.0, -15.5]]) },
];