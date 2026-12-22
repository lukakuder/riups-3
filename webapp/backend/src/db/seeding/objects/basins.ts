import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";
import { polygon, line } from "../../../geometry.js";

// NOTE: polygon() should be exported from geometry.js alongside circle() and line().
// If it is not, use this local helper instead:
// const polygon = (coords: [number, number][]): GeoJSON.Polygon => ({
//   type: "Polygon",
//   coordinates: [[...coords, coords[0]]],
// });

export const basins: (NewGeoObject & { categories: Category[] })[] = [
  // ─── Slovenija in Evropa ───
  {
    id: "crnomorsko-povodje",
    name: "Črnomorsko povodje",
    categories: ["basin", "europe", "slovenia"],
    geometry: polygon([
      [22.0, 44.0], [24.0, 41.0], [28.0, 41.0], [30.0, 43.0], [31.0, 46.0],
      [30.0, 48.0], [28.0, 50.0], [25.0, 51.0], [23.0, 50.0], [21.0, 48.0],
      [20.0, 46.0], [20.5, 44.5], [22.0, 44.0]
    ])
  },
  {
    id: "jadransko-povodje",
    name: "Jadransko povodje",
    categories: ["basin", "europe", "slovenia"],
    geometry: polygon([
      [12.0, 45.5], [14.0, 46.0], [16.0, 46.2], [18.0, 45.5], [18.5, 44.0],
      [17.0, 42.5], [15.0, 41.5], [13.0, 41.5], [11.0, 43.0], [10.5, 44.5],
      [11.0, 45.0], [12.0, 45.5]
    ])
  },
  {
    id: "baltsko-povodje",
    name: "Baltsko povodje",
    categories: ["basin", "europe"],
    geometry: polygon([
      [12.0, 54.0], [14.0, 56.0], [17.0, 58.0], [20.0, 60.0], [25.0, 61.0],
      [30.0, 60.0], [32.0, 58.0], [31.0, 55.0], [28.0, 53.0], [24.0, 52.0],
      [20.0, 52.0], [16.0, 52.5], [12.0, 54.0]
    ])
  },
  {
    id: "povodje-severnega-morja",
    name: "Povodje Severnega morja",
    categories: ["basin", "europe"],
    geometry: polygon([
      [-1.0, 51.0], [2.0, 52.0], [5.0, 54.0], [7.0, 56.0], [6.0, 58.0],
      [3.0, 59.0], [0.0, 58.0], [-2.0, 56.0], [-3.0, 54.0], [-2.0, 52.0],
      [-1.0, 51.0]
    ])
  },
  {
    id: "atlantsko-povodje",
    name: "Atlantsko povodje",
    categories: ["basin", "europe"],
    geometry: polygon([
      [-10.0, 44.0], [-8.0, 47.0], [-5.0, 49.0], [-2.0, 50.0], [0.0, 49.0],
      [-1.0, 47.0], [-4.0, 45.0], [-7.0, 43.5], [-10.0, 44.0]
    ])
  },
  {
    id: "povodje-zahodnega-sredozemlja",
    name: "Povodje zahodnega Sredozemlja",
    categories: ["basin", "europe"],
    geometry: polygon([
      [-5.0, 44.0], [-2.0, 46.0], [2.0, 47.0], [5.0, 46.0], [6.0, 44.0],
      [4.0, 42.0], [1.0, 41.0], [-2.0, 41.5], [-5.0, 44.0]
    ])
  },
  {
    id: "kaspijsko-povodje",
    name: "Kaspijsko povodje",
    categories: ["basin", "europe"],
    geometry: polygon([
      [37.0, 47.0], [40.0, 50.0], [45.0, 54.0], [50.0, 57.0], [55.0, 56.0],
      [57.0, 52.0], [56.0, 48.0], [52.0, 45.0], [48.0, 43.0], [42.0, 42.0],
      [38.0, 44.0], [37.0, 47.0]
    ])
  },
  {
    id: "povodje-barentsovega-in-belega-morja",
    name: "Povodje Barentsovega in Belega morja",
    categories: ["basin", "europe"],
    geometry: polygon([
      [30.0, 64.0], [35.0, 67.0], [40.0, 69.0], [45.0, 70.0], [50.0, 68.0],
      [55.0, 66.0], [58.0, 63.0], [55.0, 60.0], [50.0, 58.0], [45.0, 58.0],
      [40.0, 60.0], [35.0, 61.0], [30.0, 64.0]
    ])
  },
  {
    id: "evropsko-razvodje-med-crnim-in-jadranskim-morjem",
    name: "Evropsko razvodje med Črnim in Jadranskim morjem",
    categories: ["basin", "europe", "slovenia"],
    geometry: line([14.0, 46.0], [14.3, 45.9], [14.6, 45.65])
  },

  // ─── Afrika ───
  {
    id: "nilsko-povodje",
    name: "Nilsko povodje",
    categories: ["basin", "africa"],
    geometry: polygon([
      [24.0, 32.0], [30.0, 33.0], [35.0, 30.0], [38.0, 20.0], [40.0, 10.0],
      [38.0, 0.0], [34.0, -5.0], [30.0, -3.0], [25.0, 0.0], [20.0, 5.0],
      [15.0, 10.0], [12.0, 15.0], [18.0, 20.0], [22.0, 28.0], [24.0, 32.0]
    ])
  },
  {
    id: "kongovsko-povodje",
    name: "Kongovsko povodje",
    categories: ["basin", "africa"],
    geometry: polygon([
      [12.0, 4.0], [18.0, 6.0], [25.0, 5.0], [30.0, 0.0], [30.0, -8.0],
      [25.0, -12.0], [20.0, -10.0], [15.0, -5.0], [12.0, 4.0]
    ])
  },
  {
    id: "nigersko-povodje",
    name: "Nigersko povodje",
    categories: ["basin", "africa"],
    geometry: polygon([
      [-12.0, 16.0], [-8.0, 18.0], [-2.0, 17.0], [5.0, 15.0], [10.0, 12.0],
      [12.0, 8.0], [8.0, 5.0], [3.0, 5.0], [-5.0, 8.0], [-10.0, 12.0],
      [-12.0, 16.0]
    ])
  },
  {
    id: "zambezijsko-povodje",
    name: "Zambezijsko povodje",
    categories: ["basin", "africa"],
    geometry: polygon([
      [22.0, -10.0], [28.0, -8.0], [34.0, -10.0], [38.0, -16.0], [36.0, -22.0],
      [30.0, -22.0], [24.0, -18.0], [22.0, -14.0], [22.0, -10.0]
    ])
  },

  // ─── Južna Amerika ───
  {
    id: "amazonsko-povodje",
    name: "Amazonsko povodje",
    categories: ["basin", "south-america"],
    geometry: polygon([
      [-78.0, 2.0], [-72.0, 6.0], [-65.0, 8.0], [-58.0, 5.0], [-50.0, 0.0],
      [-48.0, -8.0], [-52.0, -15.0], [-60.0, -18.0], [-68.0, -16.0],
      [-74.0, -10.0], [-78.0, -4.0], [-78.0, 2.0]
    ])
  },
  {
    id: "paransko-povodje",
    name: "Povodje Parane",
    categories: ["basin", "south-america"],
    geometry: polygon([
      [-52.0, -14.0], [-48.0, -18.0], [-46.0, -24.0], [-48.0, -30.0],
      [-52.0, -34.0], [-58.0, -34.0], [-60.0, -28.0], [-56.0, -22.0],
      [-52.0, -14.0]
    ])
  },
  {
    id: "orinoksko-povodje",
    name: "Orinoksko povodje",
    categories: ["basin", "south-america"],
    geometry: polygon([
      [-68.0, 2.0], [-64.0, 8.0], [-60.0, 10.0], [-56.0, 8.0], [-56.0, 4.0],
      [-60.0, 2.0], [-64.0, 1.0], [-68.0, 2.0]
    ])
  },

  // ─── Severna Amerika ───
  {
    id: "mississippijsko-povodje",
    name: "Mississippijsko povodje",
    categories: ["basin", "north-america"],
    geometry: polygon([
      [-112.0, 48.0], [-100.0, 50.0], [-90.0, 48.0], [-85.0, 42.0],
      [-88.0, 35.0], [-90.0, 30.0], [-95.0, 30.0], [-100.0, 32.0],
      [-105.0, 38.0], [-112.0, 42.0], [-112.0, 48.0]
    ])
  },
  {
    id: "mackenzijsko-povodje",
    name: "Mackenzijsko povodje",
    categories: ["basin", "north-america"],
    geometry: polygon([
      [-130.0, 62.0], [-120.0, 68.0], [-110.0, 70.0], [-100.0, 68.0],
      [-105.0, 62.0], [-115.0, 58.0], [-130.0, 62.0]
    ])
  },

  // ─── Azija ───
  {
    id: "obsko-povodje",
    name: "Obsko povodje",
    categories: ["basin", "asia"],
    geometry: polygon([
      [62.0, 56.0], [68.0, 60.0], [75.0, 64.0], [82.0, 66.0], [88.0, 64.0],
      [90.0, 58.0], [85.0, 54.0], [78.0, 52.0], [70.0, 52.0], [62.0, 56.0]
    ])
  },
  {
    id: "jenisejsko-povodje",
    name: "Jenisejsko povodje",
    categories: ["basin", "asia"],
    geometry: polygon([
      [85.0, 52.0], [90.0, 58.0], [95.0, 64.0], [100.0, 68.0], [105.0, 66.0],
      [110.0, 60.0], [108.0, 54.0], [100.0, 50.0], [92.0, 50.0], [85.0, 52.0]
    ])
  },
  {
    id: "lensko-povodje",
    name: "Lensko povodje",
    categories: ["basin", "asia"],
    geometry: polygon([
      [105.0, 58.0], [112.0, 62.0], [120.0, 68.0], [128.0, 72.0], [135.0, 72.0],
      [140.0, 68.0], [135.0, 60.0], [128.0, 56.0], [118.0, 54.0], [105.0, 58.0]
    ])
  },
  {
    id: "gangesko-povodje",
    name: "Gangesko povodje",
    categories: ["basin", "asia"],
    geometry: polygon([
      [78.0, 30.0], [82.0, 32.0], [88.0, 30.0], [92.0, 26.0], [92.0, 22.0],
      [88.0, 20.0], [82.0, 22.0], [78.0, 26.0], [78.0, 30.0]
    ])
  },
  {
    id: "jangcejsko-povodje",
    name: "Jangcejsko povodje",
    categories: ["basin", "asia"],
    geometry: polygon([
      [96.0, 34.0], [102.0, 36.0], [108.0, 34.0], [114.0, 32.0], [120.0, 30.0],
      [122.0, 26.0], [118.0, 24.0], [112.0, 24.0], [106.0, 26.0], [100.0, 28.0],
      [96.0, 34.0]
    ])
  },

  // ─── Oceanija ───
  {
    id: "murray-darling-povodje",
    name: "Povodje Murray-Darling",
    categories: ["basin", "oceania"],
    geometry: polygon([
      [148.0, -28.0], [152.0, -30.0], [152.0, -36.0], [146.0, -38.0],
      [140.0, -36.0], [138.0, -32.0], [142.0, -28.0], [148.0, -28.0]
    ])
  }
];