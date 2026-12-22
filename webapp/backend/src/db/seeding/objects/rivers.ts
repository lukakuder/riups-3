import { point } from "../../../geometry.js";
import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";
import type { LineString } from "geojson";
import { circle, line } from "../../../geometry.js"

// Ročno narisan, grob potek Save za preizkus točkovanja po črti, dokler ne uvozimo pravih oblik
const savaTestLine: LineString = {
  type: "LineString",
  coordinates: [
    [13.78, 46.49],
    [14.06, 46.43],
    [14.18, 46.34],
    [14.36, 46.24],
    [14.41, 46.14],
    [14.54, 46.09],
    [14.83, 46.06],
    [15.17, 46.08],
    [15.49, 45.96],
    [15.6, 45.9],
    [15.98, 45.79],
    [16.38, 45.48],
    [16.91, 45.27],
    [17.25, 45.15],
    [18.01, 45.14],
    [18.7, 45.04],
    [19.61, 44.97],
    [19.7, 44.77],
    [20.2, 44.67],
    [20.45, 44.82],
  ],
};

// TODO: poteki rek so zelo približni (nekaj točk ob glavnih mestih); zamenjati s pravimi geometrijami
export const rivers: (NewGeoObject & { categories: Category[] })[] = [
    // ─── Slovenija ───
    { id: "sava", name: "Sava", categories: ["river", "europe", "slovenia"], geometry: savaTestLine },
    { id: "drava", name: "Drava", categories: ["river", "europe", "slovenia"], geometry: line([12.2, 46.75], [11.4, 47.27], [12.5, 47.4], [13.5, 47.3], [14.5, 46.9], [15.02, 46.59], [15.65, 46.55], [15.87, 46.42], [16.4, 46.3], [17.5, 45.9], [18.7, 45.55]) },
    { id: "mura", name: "Mura", categories: ["river", "europe", "slovenia"], geometry: line([13.6, 47.1], [14.5, 47.05], [15.4, 47.07], [16.0, 46.68], [16.16, 46.66], [16.5, 46.5], [16.9, 46.3]) },
    { id: "soca", name: "Soča", categories: ["river", "europe", "slovenia"], geometry: line([13.75, 46.38], [13.55, 46.34], [13.58, 46.25], [13.73, 46.18], [13.65, 45.96], [13.55, 45.75]) },
    { id: "ljubljanica", name: "Ljubljanica", categories: ["river", "europe", "slovenia"], geometry: line([14.3, 45.96], [14.45, 46.0], [14.52, 46.05], [14.6, 46.1]) },
    { id: "krka", name: "Krka", categories: ["river", "europe", "slovenia"], geometry: line([14.85, 45.88], [15.0, 45.85], [15.17, 45.8], [15.3, 45.82], [15.5, 45.87]) },
    { id: "savinja", name: "Savinja", categories: ["river", "europe", "slovenia"], geometry: line([14.85, 46.4], [15.0, 46.35], [15.26, 46.23], [15.28, 46.15], [15.3, 46.1]) },
    { id: "kolpa", name: "Kolpa", categories: ["river", "europe", "slovenia"], geometry: line([14.68, 45.6], [14.9, 45.55], [15.06, 45.48], [15.4, 45.5], [15.8, 45.5], [16.4, 45.5]) },
    { id: "idrijca", name: "Idrijca", categories: ["river", "europe", "slovenia"], geometry: line([13.9, 46.09], [13.95, 46.04], [14.03, 46.0], [13.9, 45.99], [13.7, 45.98]) },
    { id: "vipava", name: "Vipava", categories: ["river", "europe", "slovenia"], geometry: line([14.15, 45.85], [14.05, 45.85], [13.96, 45.85], [13.85, 45.85], [13.7, 45.85]) },
    { id: "sotla", name: "Sotla", categories: ["river", "europe", "slovenia"], geometry: line([15.7, 46.1], [15.68, 46.0], [15.62, 45.9], [15.6, 45.85]) },

    // ─── Evropa ───
    { id: "donava", name: "Donava", categories: ["river", "europe"], geometry: line([8.5, 47.95], [10.0, 48.5], [12.1, 49.0], [14.3, 48.3], [16.4, 48.2], [17.5, 47.9], [19.05, 47.5], [19.85, 45.25], [20.45, 44.82], [22.5, 44.6], [25.95, 43.85], [28.05, 45.45], [29.6, 45.2]) },
    { id: "volga", name: "Volga", categories: ["river", "europe"], geometry: line([32.5, 57.25], [37.0, 55.7], [39.9, 57.6], [44.0, 56.3], [49.1, 55.8], [50.1, 53.2], [46.0, 51.5], [44.5, 48.7], [46.0, 46.3], [49.0, 45.8]) },
    { id: "ren", name: "Ren", categories: ["river", "europe"], geometry: line([9.5, 47.5], [7.6, 47.6], [7.8, 48.6], [8.3, 50.0], [7.6, 50.35], [6.95, 50.94], [6.75, 51.45], [5.9, 51.85], [4.0, 52.0]) },
    { id: "loara", name: "Loara", categories: ["river", "europe"], geometry: line([4.2, 44.85], [3.15, 47.0], [1.9, 47.9], [0.7, 47.4], [-0.55, 47.45], [-1.55, 47.2], [-2.2, 47.28]) },
    { id: "pad", name: "Pad", categories: ["river", "europe"], geometry: line([7.1, 44.7], [7.7, 45.05], [8.65, 45.0], [9.2, 45.15], [9.7, 45.05], [10.0, 45.12], [11.6, 44.9], [12.5, 44.95]) },
    { id: "dnjeper", name: "Dnjeper", categories: ["river", "europe"], geometry: line([32.9, 55.9], [32.05, 54.8], [30.35, 53.9], [30.5, 50.4], [33.4, 49.07], [35.05, 48.45], [35.15, 47.85], [33.4, 46.75], [32.6, 46.65]) },
    { id: "don", name: "Don", categories: ["river", "europe"], geometry: line([38.3, 54.0], [39.2, 51.65], [40.1, 50.45], [42.7, 49.6], [43.5, 48.7], [41.5, 47.6], [39.7, 47.2]) },
    { id: "dnester", name: "Dnester", categories: ["river", "europe"], geometry: line([23.0, 49.2], [25.7, 48.65], [27.8, 48.45], [28.2, 48.15], [29.6, 46.85], [30.3, 46.2]) },
    { id: "odra", name: "Odra", categories: ["river", "europe"], geometry: line([17.6, 49.65], [17.0, 51.1], [15.5, 52.0], [14.55, 52.35], [14.55, 53.4], [14.3, 53.9]) },
    { id: "visla", name: "Visla", categories: ["river", "europe"], geometry: line([19.0, 49.6], [19.95, 50.05], [21.75, 50.68], [21.0, 52.2], [19.7, 52.55], [18.6, 53.0], [18.95, 54.35]) },
    { id: "laba", name: "Laba", categories: ["river", "europe"], geometry: line([15.55, 50.75], [15.85, 50.2], [14.5, 50.35], [13.7, 51.05], [11.65, 52.12], [9.95, 53.55], [8.7, 53.9]) },
    { id: "rona", name: "Rona", categories: ["river", "europe"], geometry: line([8.4, 46.6], [6.9, 46.4], [6.15, 46.2], [4.85, 45.75], [4.9, 44.95], [4.8, 43.95], [4.6, 43.7], [4.8, 43.35]) },
    { id: "sena", name: "Sena", categories: ["river", "europe"], geometry: line([4.7, 47.5], [4.08, 48.3], [2.35, 48.86], [1.1, 49.4], [0.1, 49.45]) },
    { id: "ebro", name: "Ebro", categories: ["river", "europe"], geometry: line([-4.2, 43.0], [-2.45, 42.45], [-0.9, 41.65], [0.3, 41.35], [0.5, 40.8], [0.85, 40.7]) },
    { id: "tajo", name: "Tajo", categories: ["river", "europe"], geometry: line([-1.7, 40.35], [-3.6, 40.03], [-4.0, 39.85], [-4.83, 39.96], [-6.4, 39.65], [-7.0, 39.65], [-9.15, 38.7]) },
    { id: "temza", name: "Temza", categories: ["river", "europe"], geometry: line([-2.0, 51.7], [-1.25, 51.75], [-0.97, 51.45], [-0.13, 51.5], [0.8, 51.5]) },
    { id: "douro", name: "Douro", categories: ["river", "europe"], geometry: line([-3.5, 42.0], [-5.0, 41.5], [-6.5, 41.15], [-7.5, 41.15], [-8.65, 41.15]) },
    { id: "gvadalkivir", name: "Gvadalkivir", categories: ["river", "europe"], geometry: line([-2.0, 38.0], [-3.5, 37.9], [-5.0, 37.6], [-6.0, 37.4], [-6.35, 36.8]) },
    { id: "garonna", name: "Garonna", categories: ["river", "europe"], geometry: line([0.8, 42.7], [1.44, 43.6], [0.5, 44.2], [-0.57, 44.84]) },
    { id: "weser", name: "Weser", categories: ["river", "europe"], geometry: line([10.2, 51.2], [9.6, 51.85], [9.3, 52.4], [8.8, 53.08], [8.5, 53.55]) },
    { id: "ems", name: "Ems", categories: ["river", "europe"], geometry: line([7.8, 51.9], [7.6, 52.3], [7.35, 52.6], [7.2, 53.0], [7.2, 53.33]) },
    { id: "selda", name: "Šelda", categories: ["river", "europe"], geometry: line([3.5, 49.9], [3.9, 50.6], [4.4, 51.22], [4.0, 51.35], [3.5, 51.4]) },
    { id: "meuse", name: "Meuse", categories: ["river", "europe"], geometry: line([5.5, 48.0], [5.4, 49.1], [5.57, 50.63], [5.0, 51.3], [4.0, 51.85]) },
    { id: "mozela", name: "Mozela", categories: ["river", "europe"], geometry: line([6.7, 47.9], [6.4, 48.5], [6.18, 49.12], [6.9, 49.75], [7.6, 50.36]) },
    { id: "main", name: "Main", categories: ["river", "europe"], geometry: line([11.5, 50.0], [10.2, 50.05], [9.5, 49.8], [8.7, 50.1], [8.3, 50.0]) },


    ///////////
    { id: "neckar", name: "Neckar", categories: ["river", "europe"], geometry: line([8.8, 48.0], [9.1, 48.4], [9.2, 48.78], [9.0, 49.1], [8.6, 49.35]) },
    { id: "inn", name: "Inn", categories: ["river", "europe"], geometry: line([9.7, 46.4], [10.5, 46.9], [11.4, 47.27], [12.2, 47.6], [13.0, 48.0], [13.4, 48.57]) },
    { id: "salzach", name: "Salzach", categories: ["river", "europe"], geometry: line([12.5, 47.1], [12.9, 47.5], [13.05, 47.8], [13.3, 48.05], [13.5, 48.27]) },
    { id: "enns", name: "Enns", categories: ["river", "europe"], geometry: line([13.6, 47.3], [14.0, 47.6], [14.3, 48.0], [14.47, 48.23]) },
    { id: "morava", name: "Morava", categories: ["river", "europe"], geometry: line([16.7, 50.1], [16.6, 49.6], [16.6, 49.2], [16.9, 48.7], [16.9, 48.16]) },
    { id: "vah", name: "Váh", categories: ["river", "europe"], geometry: line([19.8, 49.0], [19.2, 49.1], [18.75, 49.22], [18.2, 48.6], [18.15, 47.75]) },
    { id: "tisa", name: "Tisa", categories: ["river", "europe"], geometry: line([24.0, 48.2], [22.5, 47.8], [21.5, 47.0], [20.15, 46.25], [20.3, 45.15]) },
    { id: "prut", name: "Prut", categories: ["river", "europe"], geometry: line([24.5, 48.2], [26.5, 47.6], [27.6, 47.16], [28.2, 46.0], [28.2, 45.47]) },
    { id: "siret", name: "Siret", categories: ["river", "europe"], geometry: line([24.8, 48.0], [26.0, 47.2], [26.9, 46.9], [27.9, 45.8], [27.9, 45.4]) },
    { id: "nisa", name: "Nisa", categories: ["river", "europe"], geometry: line([15.0, 50.85], [14.85, 51.5], [14.72, 52.07]) },
    { id: "warta", name: "Warta", categories: ["river", "europe"], geometry: line([19.5, 50.6], [18.0, 52.0], [16.9, 52.4], [15.5, 52.5], [14.55, 52.6]) },

    // // ─── Afrika ───
    { id: "nil", name: "Nil", categories: ["river", "africa"], geometry: line([33.0, -1.0], [32.5, 5.0], [32.5, 15.5], [31.5, 22.0], [31.2, 30.0], [31.0, 31.5]) },
    { id: "kongo", name: "Kongo", categories: ["river", "africa"], geometry: line([30.0, -9.0], [27.0, -5.0], [25.2, 0.5], [21.0, -2.5], [17.0, -4.0], [15.3, -4.3], [12.2, -6.0]) },
    // { id: "niger", name: "Niger", categories: ["river", "africa"], geometry: line([-10.5, 9.5], [-8.0, 13.0], [-3.0, 16.7], [2.1, 13.5], [3.5, 10.0], [5.5, 5.0]) },
    { id: "zambezi", name: "Zambezi", categories: ["river", "africa"], geometry: line([23.0, -11.5], [25.0, -14.5], [25.8, -17.9], [29.0, -17.0], [33.0, -17.5], [36.3, -18.6]) },
    { id: "limpopo", name: "Limpopo", categories: ["river", "africa"], geometry: line([28.0, -26.0], [30.0, -25.5], [32.0, -25.2], [33.5, -25.2]) },
    { id: "oranje", name: "Oranje", categories: ["river", "africa"], geometry: line([28.0, -29.5], [25.0, -29.0], [21.0, -28.5], [18.0, -28.5], [16.45, -28.6]) },

    // // ─── Južna Amerika ───
    { id: "amazonka", name: "Amazonka", categories: ["river", "south-america"], geometry: line([-77.5, -5.0], [-73.25, -3.75], [-68.0, -4.0], [-60.0, -3.1], [-55.0, -2.5], [-50.0, -0.5]) },
    { id: "parana", name: "Paraná", categories: ["river", "south-america"], geometry: line([-49.0, -20.0], [-54.0, -24.0], [-58.0, -27.5], [-58.0, -31.0], [-58.3, -34.0]) },
    { id: "orinoko", name: "Orinoko", categories: ["river", "south-america"], geometry: line([-65.5, 3.0], [-64.5, 6.0], [-63.0, 8.0], [-61.5, 8.6]) },

    // // ─── Severna Amerika ───
    { id: "mississippi", name: "Mississippi", categories: ["river", "north-america"], geometry: line([-95.2, 47.2], [-91.0, 44.0], [-90.2, 38.6], [-90.05, 35.15], [-91.0, 32.0], [-89.9, 29.95]) },
    { id: "missouri", name: "Missouri", categories: ["river", "north-america"], geometry: line([-111.5, 45.7], [-105.0, 47.0], [-100.8, 46.8], [-95.9, 41.26], [-92.0, 39.0], [-90.18, 38.8]) },
    { id: "colorado", name: "Colorado", categories: ["river", "north-america"], geometry: line([-105.7, 40.2], [-109.0, 39.0], [-112.0, 36.1], [-114.5, 33.5], [-114.8, 31.8]) },
    { id: "rio-grande", name: "Rio Grande", categories: ["river", "north-america"], geometry: line([-106.5, 37.8], [-106.5, 31.8], [-104.0, 29.5], [-100.5, 27.5], [-97.5, 25.95]) },
    { id: "mackenzie", name: "Mackenzie", categories: ["river", "north-america"], geometry: line([-114.0, 61.9], [-121.0, 64.5], [-125.0, 66.5], [-130.0, 68.0], [-134.9, 69.35]) },
    { id: "yukon", name: "Yukon", categories: ["river", "north-america"], geometry: line([-134.0, 60.5], [-135.05, 60.7], [-140.0, 63.0], [-150.0, 64.5], [-164.8, 62.6]) },

    // ─── Azija ───
    { id: "jangce", name: "Jangce", categories: ["river", "asia"], geometry: line([90.9, 33.4], [97.0, 31.5], [100.5, 28.5], [106.5, 29.6], [110.5, 30.5], [114.3, 30.6], [118.0, 31.5], [121.8, 31.4]) },
    { id: "rumena-reka", name: "Rumena reka", categories: ["river", "asia"], geometry: line([96.0, 35.0], [100.0, 35.5], [103.8, 36.06], [108.0, 34.5], [112.0, 34.8], [116.0, 37.5], [119.0, 37.8]) },
    { id: "ganges", name: "Ganges", categories: ["river", "asia"], geometry: line([79.08, 30.99], [81.0, 27.5], [85.14, 25.6], [87.5, 25.0], [89.0, 23.5], [90.5, 22.5]) },
    { id: "ind", name: "Ind", categories: ["river", "asia"], geometry: line([81.3, 31.0], [76.0, 33.5], [72.0, 34.0], [70.5, 29.5], [68.5, 25.5], [67.5, 24.0]) },
    { id: "brahmaputra", name: "Brahmaputra", categories: ["river", "asia"], geometry: line([82.0, 30.5], [88.0, 28.5], [91.7, 26.2], [92.0, 24.0], [90.5, 23.5]) },
    { id: "mekong", name: "Mekong", categories: ["river", "asia"], geometry: line([94.7, 33.5], [98.5, 28.0], [100.5, 20.3], [102.5, 17.5], [104.0, 14.0], [104.9, 11.5], [106.5, 10.3]) },
    { id: "ob", name: "Ob", categories: ["river", "asia"], geometry: line([85.0, 52.5], [83.5, 54.0], [82.9, 55.0], [78.0, 58.0], [73.5, 63.0], [73.5, 66.6]) },
    { id: "jenisej", name: "Jenisej", categories: ["river", "asia"], geometry: line([92.0, 51.5], [93.5, 54.0], [92.9, 56.0], [89.0, 60.0], [85.0, 66.0], [82.5, 71.5]) },
    { id: "lena", name: "Lena", categories: ["river", "asia"], geometry: line([107.5, 54.0], [115.0, 58.0], [124.0, 61.0], [129.7, 62.0], [126.0, 72.4]) },
    { id: "amur", name: "Amur", categories: ["river", "asia"], geometry: line([108.5, 49.9], [118.0, 52.5], [127.0, 50.0], [135.1, 48.5], [140.7, 53.0]) },

    // ─── Oceanija ───
    { id: "murray", name: "Murray", categories: ["river", "oceania"], geometry: line([148.0, -36.5], [144.5, -36.0], [142.0, -34.5], [139.5, -35.0], [138.8, -35.5]) },
    { id: "darling", name: "Darling", categories: ["river", "oceania"], geometry: line([150.0, -28.0], [146.5, -31.0], [144.0, -32.5], [142.0, -34.2]) },
];