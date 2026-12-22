import { polygon } from "../../../geometry.js";
import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";

export const seas: (NewGeoObject & { categories: Category[] })[] = [
  // ─── Evropa ───
  { id: "sredozemsko-morje", name: "Sredozemsko morje", categories: ["sea", "europe"], geometry: polygon([[-5.0, 46.0], [36.0, 46.0], [36.0, 31.0], [-5.0, 31.0], [-5.0, 46.0]]) },
  { id: "jadransko-morje", name: "Jadransko morje", categories: ["sea", "europe", "slovenia"], geometry: polygon([[12.0, 46.0], [20.0, 46.0], [20.0, 40.0], [12.0, 40.0], [12.0, 46.0]]) },
  { id: "jonsko-morje", name: "Jonsko morje", categories: ["sea", "europe"], geometry: polygon([[15.0, 40.0], [21.0, 40.0], [21.0, 36.0], [15.0, 36.0], [15.0, 40.0]]) },
  { id: "egejsko-morje", name: "Egejsko morje", categories: ["sea", "europe"], geometry: polygon([[22.0, 41.0], [28.0, 41.0], [28.0, 35.0], [22.0, 35.0], [22.0, 41.0]]) },
  { id: "tirensko-morje", name: "Tirensko morje", categories: ["sea", "europe"], geometry: polygon([[9.0, 43.0], [16.0, 43.0], [16.0, 38.0], [9.0, 38.0], [9.0, 43.0]]) },
  { id: "crno-morje", name: "Črno morje", categories: ["sea", "europe"], geometry: polygon([[27.0, 47.0], [42.0, 47.0], [42.0, 41.0], [27.0, 41.0], [27.0, 47.0]]) },
  { id: "azovsko-morje", name: "Azovsko morje", categories: ["sea", "europe"], geometry: polygon([[34.0, 47.5], [39.0, 47.5], [39.0, 45.0], [34.0, 45.0], [34.0, 47.5]]) },
  { id: "baltsko-morje", name: "Baltsko morje", categories: ["sea", "europe"], geometry: polygon([[10.0, 66.0], [30.0, 66.0], [30.0, 54.0], [10.0, 54.0], [10.0, 66.0]]) },
  { id: "severno-morje", name: "Severno morje", categories: ["sea", "europe"], geometry: polygon([[-4.0, 62.0], [10.0, 62.0], [10.0, 51.0], [-4.0, 51.0], [-4.0, 62.0]]) },
  { id: "norvesko-morje", name: "Norveško morje", categories: ["sea", "europe"], geometry: polygon([[-5.0, 75.0], [20.0, 75.0], [20.0, 62.0], [-5.0, 62.0], [-5.0, 75.0]]) },
  { id: "barentsovo-morje", name: "Barentsovo morje", categories: ["sea", "europe"], geometry: polygon([[15.0, 80.0], [60.0, 80.0], [60.0, 68.0], [15.0, 68.0], [15.0, 80.0]]) },
  { id: "irsko-morje", name: "Irsko morje", categories: ["sea", "europe"], geometry: polygon([[-6.5, 55.0], [-3.0, 55.0], [-3.0, 51.0], [-6.5, 51.0], [-6.5, 55.0]]) },
  { id: "biskajski-zaliv", name: "Biskajski zaliv", categories: ["sea", "europe"], geometry: polygon([[-10.0, 48.0], [-1.0, 48.0], [-1.0, 43.0], [-10.0, 43.0], [-10.0, 48.0]]) },
  { id: "atlantski-ocean", name: "Atlantski ocean", categories: ["sea", "europe"], geometry: polygon([[-50.0, 60.0], [-5.0, 60.0], [-5.0, 30.0], [-50.0, 30.0], [-50.0, 60.0]]) },
  { id: "rokavski-preliv", name: "Rokavski preliv", categories: ["sea", "europe"], geometry: polygon([[-5.0, 51.0], [2.0, 51.0], [2.0, 49.0], [-5.0, 49.0], [-5.0, 51.0]]) },
  { id: "gibraltarska-ozina", name: "Gibraltarska ožina", categories: ["sea", "europe"], geometry: polygon([[-6.0, 36.2], [-5.0, 36.2], [-5.0, 35.5], [-6.0, 35.5], [-6.0, 36.2]]) },
  { id: "bosporska-ozina", name: "Bosporska ožina", categories: ["sea", "europe"], geometry: polygon([[28.8, 41.3], [29.2, 41.3], [29.2, 40.9], [28.8, 40.9], [28.8, 41.3]]) },

  // ─── Afrika ───
  { id: "rdece-morje", name: "Rdeče morje", categories: ["sea", "africa"], geometry: polygon([[32.0, 30.0], [44.0, 30.0], [44.0, 12.0], [32.0, 12.0], [32.0, 30.0]]) },

  // ─── Azija ───
  { id: "arabsko-morje", name: "Arabsko morje", categories: ["sea", "asia"], geometry: polygon([[50.0, 25.0], [75.0, 25.0], [75.0, 5.0], [50.0, 5.0], [50.0, 25.0]]) },
  { id: "bengalski-zaliv", name: "Bengalski zaliv", categories: ["sea", "asia"], geometry: polygon([[80.0, 22.0], [95.0, 22.0], [95.0, 5.0], [80.0, 5.0], [80.0, 22.0]]) },
  { id: "japonsko-morje", name: "Japonsko morje", categories: ["sea", "asia"], geometry: polygon([[125.0, 50.0], [140.0, 50.0], [140.0, 35.0], [125.0, 35.0], [125.0, 50.0]]) },
  { id: "ohotsko-morje", name: "Ohotsko morje", categories: ["sea", "asia"], geometry: polygon([[135.0, 60.0], [160.0, 60.0], [160.0, 45.0], [135.0, 45.0], [135.0, 60.0]]) },

  // ─── Severna Amerika ───
  { id: "karibsko-morje", name: "Karibsko morje", categories: ["sea", "north-america"], geometry: polygon([[-89.0, 22.0], [-60.0, 22.0], [-60.0, 9.0], [-89.0, 9.0], [-89.0, 22.0]]) },
  { id: "sargascko-morje", name: "Sargaško morje", categories: ["sea", "north-america"], geometry: polygon([[-80.0, 35.0], [-50.0, 35.0], [-50.0, 20.0], [-80.0, 20.0], [-80.0, 35.0]]) },

  // ─── Oceanija ───
  { id: "koraljno-morje", name: "Koraljno morje", categories: ["sea", "oceania"], geometry: polygon([[145.0, -10.0], [165.0, -10.0], [165.0, -25.0], [145.0, -25.0], [145.0, -10.0]]) },
  { id: "taskmanovo-morje", name: "Tasmanovo morje", categories: ["sea", "oceania"], geometry: polygon([[150.0, -30.0], [175.0, -30.0], [175.0, -45.0], [150.0, -45.0], [150.0, -30.0]]) },
];