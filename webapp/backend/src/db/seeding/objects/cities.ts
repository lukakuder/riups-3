import { point } from "../../../geometry.js";
import { NewGeoObject } from "../../schema.js";
import { Category } from "../categories.js";
import { readFileSync } from "node:fs";
import { capitals } from "./capitals.js";
import { countries } from "./countries.js";


export const cities: (NewGeoObject & { categories: Category[] })[] = [
    { id: "maribor", name: "Maribor", categories: ["city", "europe", "slovenia"], geometry: point(15.6459, 46.5547) },
    { id: "kranj", name: "Kranj", categories: ["city", "europe", "slovenia"], geometry: point(14.3556, 46.2389) },
    { id: "celje", name: "Celje", categories: ["city", "europe", "slovenia"], geometry: point(15.2604, 46.2309) },
    { id: "koper", name: "Koper", categories: ["city", "europe", "slovenia"], geometry: point(13.7294, 45.5469) },
    { id: "velenje", name: "Velenje", categories: ["city", "europe", "slovenia"], geometry: point(15.1103, 46.3592) },
    { id: "novo-mesto", name: "Novo mesto", categories: ["city", "europe", "slovenia"], geometry: point(15.1689, 45.804) },
    { id: "ptuj", name: "Ptuj", categories: ["city", "europe", "slovenia"], geometry: point(15.8702, 46.4201) },
    { id: "kamnik", name: "Kamnik", categories: ["city", "europe", "slovenia"], geometry: point(14.6121, 46.2259) },
    { id: "jesenice", name: "Jesenice", categories: ["city", "europe", "slovenia"], geometry: point(14.0669, 46.4306) },
    { id: "trbovlje", name: "Trbovlje", categories: ["city", "europe", "slovenia"], geometry: point(15.0533, 46.155) },
    { id: "domzale", name: "Domžale", categories: ["city", "europe", "slovenia"], geometry: point(14.5937, 46.1377) },
    { id: "nova-gorica", name: "Nova Gorica", categories: ["city", "europe", "slovenia"], geometry: point(13.6484, 45.956) },
    { id: "skofja-loka", name: "Škofja Loka", categories: ["city", "europe", "slovenia"], geometry: point(14.3063, 46.1655) },
    { id: "izola", name: "Izola", categories: ["city", "europe", "slovenia"], geometry: point(13.6619, 45.5369) },
    { id: "murska-sobota", name: "Murska Sobota", categories: ["city", "europe", "slovenia"], geometry: point(16.1664, 46.6625) },
    { id: "logatec", name: "Logatec", categories: ["city", "europe", "slovenia"], geometry: point(14.2258, 45.9144) },
    { id: "postojna", name: "Postojna", categories: ["city", "europe", "slovenia"], geometry: point(14.2153, 45.7743) },
    { id: "vrhnika", name: "Vrhnika", categories: ["city", "europe", "slovenia"], geometry: point(14.2948, 45.9635) },
    { id: "slovenska-bistrica", name: "Slovenska Bistrica", categories: ["city", "europe", "slovenia"], geometry: point(15.5744, 46.3928) },
    { id: "kocevje", name: "Kočevje", categories: ["city", "europe", "slovenia"], geometry: point(14.8633, 45.6433) },
    { id: "grosuplje", name: "Grosuplje", categories: ["city", "europe", "slovenia"], geometry: point(14.6589, 45.9556) },
    { id: "slovenj-gradec", name: "Slovenj Gradec", categories: ["city", "europe", "slovenia"], geometry: point(15.0806, 46.5103) },
    { id: "menges", name: "Mengeš", categories: ["city", "europe", "slovenia"], geometry: point(14.575, 46.1669) },
    { id: "ravne-na-koroskem", name: "Ravne na Koroškem", categories: ["city", "europe", "slovenia"], geometry: point(14.9692, 46.5431) },
    { id: "ajdovscina", name: "Ajdovščina", categories: ["city", "europe", "slovenia"], geometry: point(13.9095, 45.886) },
    { id: "brezice", name: "Brežice", categories: ["city", "europe", "slovenia"], geometry: point(15.5911, 45.9033) },
    { id: "krsko", name: "Krško", categories: ["city", "europe", "slovenia"], geometry: point(15.4917, 45.9592) },
    { id: "litija", name: "Litija", categories: ["city", "europe", "slovenia"], geometry: point(14.8225, 46.0586) },
    { id: "sezana", name: "Sežana", categories: ["city", "europe", "slovenia"], geometry: point(13.8733, 45.7092) },
    { id: "radovljica", name: "Radovljica", categories: ["city", "europe", "slovenia"], geometry: point(14.1744, 46.3444) },
    { id: "zagorje-ob-savi", name: "Zagorje ob Savi", categories: ["city", "europe", "slovenia"], geometry: point(14.9969, 46.1318) },
    { id: "idrija", name: "Idrija", categories: ["city", "europe", "slovenia"], geometry: point(14.0306, 46.0028) },
    { id: "crnomelj", name: "Črnomelj", categories: ["city", "europe", "slovenia"], geometry: point(15.1889, 45.5711) },
    { id: "medvode", name: "Medvode", categories: ["city", "europe", "slovenia"], geometry: point(14.4111, 46.1422) },
    { id: "bled", name: "Bled", categories: ["city", "europe", "slovenia"], geometry: point(14.1136, 46.3692) },
    { id: "rogaska-slatina", name: "Rogaška Slatina", categories: ["city", "europe", "slovenia"], geometry: point(15.6397, 46.2375) },
    { id: "slovenske-konjice", name: "Slovenske Konjice", categories: ["city", "europe", "slovenia"], geometry: point(15.4258, 46.3367) },
    { id: "sentjur", name: "Šentjur", categories: ["city", "europe", "slovenia"], geometry: point(15.3975, 46.2172) },
    { id: "zalec", name: "Žalec", categories: ["city", "europe", "slovenia"], geometry: point(15.1648, 46.2515) },
    { id: "hrastnik", name: "Hrastnik", categories: ["city", "europe", "slovenia"], geometry: point(15.0814, 46.1461) },
    { id: "prevalje", name: "Prevalje", categories: ["city", "europe", "slovenia"], geometry: point(14.9208, 46.5469) },
    { id: "sevnica", name: "Sevnica", categories: ["city", "europe", "slovenia"], geometry: point(15.3156, 46.0078) },
    { id: "ilirska-bistrica", name: "Ilirska Bistrica", categories: ["city", "europe", "slovenia"], geometry: point(14.2457, 45.5676) },
    { id: "ruse", name: "Ruše", categories: ["city", "europe", "slovenia"], geometry: point(15.5158, 46.5394) },
    { id: "cerknica", name: "Cerknica", categories: ["city", "europe", "slovenia"], geometry: point(14.3625, 45.7931) },
    { id: "trebnje", name: "Trebnje", categories: ["city", "europe", "slovenia"], geometry: point(15.0217, 45.9042) },
    { id: "trzic", name: "Tržič", categories: ["city", "europe", "slovenia"], geometry: point(14.3105, 46.3636) },
    { id: "piran", name: "Piran", categories: ["city", "europe", "slovenia"], geometry: point(13.5706, 45.5278) },
    { id: "ribnica", name: "Ribnica", categories: ["city", "europe", "slovenia"], geometry: point(14.7275, 45.7386) },
];

const slug = (name: string) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/ı/g, "i").replace(/ł/g, "l").replace(/ø/g, "o").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const usedIds = new Set([...cities, ...capitals, ...countries].map(({ id }) => id));

const [, ...rows] = readFileSync(new URL("../data/world_cities_geoname.csv", import.meta.url), "utf-8").trim().split(/\r?\n/);

for (const row of rows) {
    const columns = row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((column) => column.replace(/^"|"$/g, ""));
    const [, , name, countryCode, , lat, lng, , , continent] = columns;

    const id = slug(name);
    if (usedIds.has(id)) continue;
    usedIds.add(id);

    const categories: Category[] = ["city", continent.toLowerCase().replace(" ", "-") as Category];

    if (countryCode === "SI") categories.push("slovenia");

    cities.push({ id, name, categories, geometry: point(Number(lng), Number(lat)) });
}