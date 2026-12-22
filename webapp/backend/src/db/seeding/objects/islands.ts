import { polygon } from "../../../geometry.js";
import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";

export const islands: (NewGeoObject & { categories: Category[] })[] = [
  // ─── Evropa ───
  { id: "velika-britanija", name: "Velika Britanija", categories: ["island", "europe"], geometry: polygon([[-6.0, 58.5], [1.5, 58.5], [1.5, 50.0], [-6.0, 50.0], [-6.0, 58.5]]) },
  { id: "irska-otok", name: "Irska", categories: ["island", "europe"], geometry: polygon([[-10.5, 55.5], [-5.5, 55.5], [-5.5, 51.5], [-10.5, 51.5], [-10.5, 55.5]]) },
  { id: "sicilija", name: "Sicilija", categories: ["island", "europe"], geometry: polygon([[12.5, 38.3], [15.5, 38.3], [15.5, 36.7], [12.5, 36.7], [12.5, 38.3]]) },
  { id: "sardinija", name: "Sardinija", categories: ["island", "europe"], geometry: polygon([[8.0, 41.3], [10.0, 41.3], [10.0, 38.8], [8.0, 38.8], [8.0, 41.3]]) },
  { id: "korzika", name: "Korzika", categories: ["island", "europe"], geometry: polygon([[8.5, 43.0], [9.5, 43.0], [9.5, 41.3], [8.5, 41.3], [8.5, 43.0]]) },
  { id: "kreta", name: "Kreta", categories: ["island", "europe"], geometry: polygon([[23.5, 35.7], [26.5, 35.7], [26.5, 34.8], [23.5, 34.8], [23.5, 35.7]]) },
  { id: "evia", name: "Evia", categories: ["island", "europe"], geometry: polygon([[22.8, 39.0], [24.5, 39.0], [24.5, 38.0], [22.8, 38.0], [22.8, 39.0]]) },
  { id: "mallorca", name: "Mallorca", categories: ["island", "europe"], geometry: polygon([[2.3, 40.0], [3.5, 40.0], [3.5, 39.3], [2.3, 39.3], [2.3, 40.0]]) },
  { id: "rodos", name: "Rodos", categories: ["island", "europe"], geometry: polygon([[27.7, 36.5], [28.3, 36.5], [28.3, 35.8], [27.7, 35.8], [27.7, 36.5]]) },
  { id: "krk", name: "Krk", categories: ["island", "europe"], geometry: polygon([[14.4, 45.3], [14.8, 45.3], [14.8, 44.9], [14.4, 44.9], [14.4, 45.3]]) },
  { id: "cres", name: "Cres", categories: ["island", "europe"], geometry: polygon([[14.2, 45.2], [14.5, 45.2], [14.5, 44.7], [14.2, 44.7], [14.2, 45.2]]) },
  { id: "islandija-otok", name: "Islandija", categories: ["island", "europe"], geometry: polygon([[-24.5, 66.5], [-13.5, 66.5], [-13.5, 63.3], [-24.5, 63.3], [-24.5, 66.5]]) },

  // ─── Afrika ───
  { id: "madagaskar-otok", name: "Madagaskar", categories: ["island", "africa"], geometry: polygon([[43.0, -12.0], [50.5, -12.0], [50.5, -25.5], [43.0, -25.5], [43.0, -12.0]]) },

  // ─── Azija ───
  { id: "honshu", name: "Honshu", categories: ["island", "asia"], geometry: polygon([[131.0, 41.5], [142.0, 41.5], [142.0, 34.0], [131.0, 34.0], [131.0, 41.5]]) },
  { id: "hokkaido", name: "Hokkaido", categories: ["island", "asia"], geometry: polygon([[139.5, 45.5], [145.5, 45.5], [145.5, 41.5], [139.5, 41.5], [139.5, 45.5]]) },
  { id: "srilanka-otok", name: "Šrilanka", categories: ["island", "asia"], geometry: polygon([[79.5, 9.8], [81.8, 9.8], [81.8, 5.9], [79.5, 5.9], [79.5, 9.8]]) },
  { id: "java", name: "Java", categories: ["island", "asia"], geometry: polygon([[105.0, -5.5], [114.5, -5.5], [114.5, -8.5], [105.0, -8.5], [105.0, -5.5]]) },
  { id: "sumatra", name: "Sumatra", categories: ["island", "asia"], geometry: polygon([[95.0, 5.5], [106.0, 5.5], [106.0, -6.0], [95.0, -6.0], [95.0, 5.5]]) },
  { id: "borneo", name: "Borneo", categories: ["island", "asia"], geometry: polygon([[108.5, 7.0], [119.5, 7.0], [119.5, -4.5], [108.5, -4.5], [108.5, 7.0]]) },

  // ─── Severna Amerika ───
  { id: "grenlandija", name: "Grenlandija", categories: ["island", "north-america"], geometry: polygon([[-73.0, 83.5], [-12.0, 83.5], [-12.0, 59.5], [-73.0, 59.5], [-73.0, 83.5]]) },
  { id: "kuba-otok", name: "Kuba", categories: ["island", "north-america"], geometry: polygon([[-85.0, 23.5], [-74.0, 23.5], [-74.0, 19.8], [-85.0, 19.8], [-85.0, 23.5]]) },
  { id: "hispaniola", name: "Hispaniola", categories: ["island", "north-america"], geometry: polygon([[-74.5, 20.0], [-68.3, 20.0], [-68.3, 17.5], [-74.5, 17.5], [-74.5, 20.0]]) },

  // ─── Južna Amerika ───
  { id: "ognjena-zemlja", name: "Ognjena zemlja", categories: ["island", "south-america"], geometry: polygon([[-75.0, -52.0], [-65.0, -52.0], [-65.0, -56.0], [-75.0, -56.0], [-75.0, -52.0]]) },

  // ─── Oceanija ───
  { id: "nova-gvineja", name: "Nova Gvineja", categories: ["island", "oceania"], geometry: polygon([[130.0, -1.0], [151.0, -1.0], [151.0, -10.5], [130.0, -10.5], [130.0, -1.0]]) },
  { id: "tasmacija", name: "Tasmacija", categories: ["island", "oceania"], geometry: polygon([[144.5, -40.5], [148.5, -40.5], [148.5, -43.5], [144.5, -43.5], [144.5, -40.5]]) },
  { id: "severni-otok-nz", name: "Severni otok", categories: ["island", "oceania"], geometry: polygon([[172.5, -34.5], [178.5, -34.5], [178.5, -41.5], [172.5, -41.5], [172.5, -34.5]]) },
  { id: "juzni-otok-nz", name: "Južni otok", categories: ["island", "oceania"], geometry: polygon([[166.0, -40.5], [174.5, -40.5], [174.5, -47.0], [166.0, -47.0], [166.0, -40.5]]) },

  // ─── Antarktika ───
  { id: "rossov-otok", name: "Rossov otok", categories: ["island", "antarctica"], geometry: polygon([[166.0, -77.0], [169.0, -77.0], [169.0, -78.0], [166.0, -78.0], [166.0, -77.0]]) },
];