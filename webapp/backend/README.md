# Backend

Zaledje igre Meridiani v Node.js in TypeScriptu. Podatki so v bazi PostgreSQL, do katere dostopamo z [Drizzle ORM](https://orm.drizzle.team). Vsebuje bazo s tabelama uporabnikov in vprašanj ter API na vratih 8080.

## Zagon baze

Potrebuješ Docker Desktop in Node.js 20.9 ali novejši.

V korenu repozitorija zaženi bazo:

```bash
docker compose up -d db
```

Baza teče na vratih **5434**, ker so privzeta vrata 5432 pogosto zasedena z lokalno namestitvijo PostgreSQL. Če želiš druga vrata, jih nastavi z `DB_PORT` (npr. `DB_PORT=5440 docker compose up -d db`) in popravi `DATABASE_URL` v `.env`.

Nato v mapi `backend`:

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run db:check
```

V ukazni vrstici Windows (cmd) namesto `cp` uporabi `copy .env.example .env`.

Če je vse v redu, `db:check` izpiše:

```text
Povezava deluje: PostgreSQL 17.9
Tabela users obstaja, uporabnikov: 0
```

## Zagon API-ja

Ko baza teče in so migracije ter seed izvedeni, v mapi `backend` zaženi:

```bash
npm run dev
```

API je na voljo na `http://localhost:8080/api`.

| Endpoint | Kaj naredi |
| --- | --- |
| `POST /api/auth/register` | Ustvari račun in vrne žeton ter uporabnika |
| `POST /api/auth/login` | Preveri e-pošto in geslo ter vrne žeton in uporabnika |
| `GET /api/auth/me` | Vrne prijavljenega uporabnika, potreben je žeton |
| `GET /api/challenges/geo-objects?search=...` | Poišče geografske objekte za vprašanja izziva, potreben je žeton |
| `GET /api/challenges/mine` | Vrne uporabnikove izzive in število vprašanj, potreben je žeton |
| `POST /api/challenges` | Ustvari izziv z vprašanji v eni transakciji, potreben je žeton |
| `GET /api/challenges/:id` | Vrne izziv za urejanje, skupaj s pravilnimi odgovori, potreben je žeton lastnika |
| `PATCH /api/challenges/:id` | Zamenja podatke in celoten urejen seznam vprašanj, potreben je žeton lastnika |
| `DELETE /api/challenges/:id` | Izbriše izziv in njegova vprašanja, potreben je žeton lastnika |
| `GET /api/challenges/:id/play` | Vrne vprašanja brez pravilnih odgovorov, potreben je žeton lastnika |
| `POST /api/challenges/:id/questions/:questionId/answer` | Preveri odgovor samo za vprašanje tega izziva, potreben je žeton lastnika |
| `GET /api/questions?type=capitals\|cities\|countries\|rivers` | Vrne do 10 naključnih vprašanj brez pravilnega odgovora |
| `POST /api/questions/check` | Preveri odgovor ter vrne točke, točko za prikaz (`correctAnswer`), ime objekta (`locationName`), njegovo geometrijo (`geometry`) in odgovoru najbližjo točko na njej (`nearestPoint`) |
| `GET /api/leaderboard?gameModeId=1` | Za zdaj vrne prazen seznam, ker rezultatov še ne shranjujemo |
| `POST /api/country-guess/games` | Ustvari igro Ugotovi državo z 10 naključnimi državami |
| `POST /api/country-guess/games/:id/guess` | Preveri odgovor za trenutno državo, ime razkrije šele pri pravilnem odgovoru |
| `POST /api/country-guess/games/:id/skip` | Preskoči trenutno državo in razkrije njeno ime |
| `POST /api/country-guess/games/:id/pause`, `/resume` | Ustavi in nadaljuje merjenje časa |
| `POST /api/country-guess/games/:id/finish` | Konča igro, tudi predčasno, in vrne zadetke, čas in odigrane države |

Primeri zahtev so v `frontend/ui/api-examples.http`. Frontend lahko API kliče z naslova v `CORS_ORIGIN`, privzeto `http://localhost:3000`.

## Prijava in registracija

Registracija sprejme e-pošto, uporabniško ime in geslo:

```http
POST /api/auth/register
Content-Type: application/json

{ "email": "ucenec@primer.si", "username": "ucenec", "password": "dolgogeslo" }
```

Prijava sprejme samo `email` in `password`. Oba endpointa vrneta enak odgovor:

```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": "6f1c1f0e-...",
    "email": "ucenec@primer.si",
    "username": "ucenec",
    "createdAt": "2026-11-05T10:00:00.000Z"
  }
}
```

Žeton velja 7 dni. Pri zaščitenih endpointih ga pošlješ v glavi, na frontendu za to skrbi `addAuthorization`:

```http
Authorization: Bearer eyJhbGciOi...
```

Zahteve za vnos:

- e-pošta mora biti veljavna, shrani se z malimi črkami,
- uporabniško ime ima od 3 do 50 znakov: črke, številke, pike, vezaji in podčrtaji,
- geslo ima od 8 do 128 znakov, v bazi je shranjen samo njegov hash (argon2).

| Status | Kdaj |
| --- | --- |
| `400` | Neveljaven vnos, opis je v polju `error` |
| `401` | Napačna e-pošta ali geslo, manjkajoč ali neveljaven žeton |
| `409` | E-pošta ali uporabniško ime že obstaja |

Nov endpoint zaščitiš z middlewarom `requireAuth` iz `src/auth.ts`, id uporabnika je nato v `res.locals.userId`.

Za podpisovanje žetonov je potrebna nastavitev `JWT_SECRET` z vsaj 32 znaki, brez nje se strežnik ne zažene. Vrednost za razvoj je v `.env.example`.

## Uporabniški izzivi

Izzivi so ločeni od seedanih tabel `questions`, `multiple_choice_questions` in `text_answer_questions`. Seed teh tabel ne upravlja z uporabniškimi izzivi.

| Tabela | Kaj hrani |
| --- | --- |
| `challenges` | Lastnika, naslov in opis izziva |
| `challenge_questions` | Urejena vprašanja (`position`), vrsto odgovora, besedilo in neobvezni objekt za kontekst na zemljevidu |
| `challenge_question_options` | Možnosti za vprašanja z izbiro; natanko ena je pravilna |
| `challenge_question_accepted_answers` | Vse sprejete različice prostega odgovora |

Podprte vrste vprašanj so:

- `map_click`: uporabnik poda ciljno koordinato, po želji tudi obstoječi ciljni geografski objekt. Igralni endpoint cilja ne razkrije pred odgovorom.
- `choice`: od 2 do 10 možnosti, natanko ena pravilna.
- `text`: od 1 do 20 sprejetih odgovorov. Primerjava ne razlikuje velikih črk, šumnikov in odvečnih presledkov.

Vsaka vrsta lahko vsebuje `mapContextGeoObjectId`; ta geografski objekt je v igralnem odgovoru vrnjen kot kontekst zemljevida. Če polje izpustiš, lahko frontend zemljevid prikaže samo kot neinteraktivno ozadje. Pri `map_click` je cilj ločen od konteksta in ni poslan pred odgovorom.

Vsi izzivi so trenutno zasebni in dostopni samo njihovemu lastniku. Ustvarjanje in urejanje zahtevata vsaj eno vprašanje; `PATCH` zamenja celoten seznam vprašanj, položaji pa se dodelijo po vrstnem redu v poslanem polju. Vse povezane vrstice se zapišejo oziroma zamenjajo transakcijsko.

Primer telesa za ustvarjanje:

```json
{
  "title": "Evropa",
  "description": "Kratek geografski kviz",
  "questions": [
    {
      "type": "map_click",
      "prompt": "Označi Ljubljano",
      "target": { "lng": 14.5058, "lat": 46.0569 },
      "targetGeoObjectId": "ljubljana"
    },
    {
      "type": "choice",
      "prompt": "Katera država meji na Slovenijo?",
      "mapContextGeoObjectId": "slovenia",
      "options": [
        { "value": "Avstrija", "isCorrect": true },
        { "value": "Španija", "isCorrect": false }
      ]
    },
    {
      "type": "text",
      "prompt": "Kako se imenuje glavno mesto Francije?",
      "acceptedAnswers": ["Pariz"]
    }
  ]
}
```

`GET /api/challenges/:id` je namenjen urejanju in zato vrne pravilne odgovore lastniku. Za igranje uporabi `/play`, ki vrne samo možnosti in javne podatke, nato pa pošlji odgovor na pot z `:questionId`. Klic odgovora preveri, da vprašanje pripada izzivu in da je izziv last uporabnika.

## Ukazi

| Ukaz | Kaj naredi |
| --- | --- |
| `npm run dev` | Zažene API in ga ob spremembi kode znova naloži |
| `npm start` | Zažene API brez samodejnega nalaganja |
| `npm run db:seed` | V bazo vnese vprašanja in obstoječa posodobi, zato ga lahko poženeš večkrat |
| `npm run db:migrate` | Izvede migracije, ki v bazi še niso izvedene |
| `npm run db:generate -- --name=opis` | Iz sprememb v `src/db/schema.ts` ustvari novo migracijo v mapi `drizzle` |
| `npm run db:studio` | Odpre Drizzle Studio, pregledovalnik baze v brskalniku |
| `npm run db:check` | Preveri povezavo z bazo in tabelo `users` |
| `npm run typecheck` | Preveri tipe v TypeScriptu |
| `npm test` | Požene teste računanja razdalj in točkovanja |

## Sprememba sheme

1. Uredi `src/db/schema.ts`.
2. Ustvari migracijo, npr. `npm run db:generate -- --name=dodaj-vloge`.
3. Preglej nastali SQL v mapi `drizzle`.
4. Izvedi jo z `npm run db:migrate`.
5. Spremembo sheme in nove datoteke v `drizzle` commitaj skupaj, da imajo vsi enako bazo.

Že izvedenih migracij ne spreminjaj, vedno dodaj novo.

## Tabela `users`

| Stolpec | Tip | Opomba |
| --- | --- | --- |
| `id` | uuid | Ustvari ga baza |
| `email` | varchar(255) | Unikaten, ne glede na velike in male črke |
| `username` | varchar(50) | Unikaten, ne glede na velike in male črke |
| `password_hash` | text | Samo hash gesla, ki ga naredi API, nikoli geslo |
| `created_at` | timestamptz | Čas registracije |
| `updated_at` | timestamptz | Čas zadnje spremembe |

## Tabela `questions`

| Stolpec | Tip | Opomba |
| --- | --- | --- |
| `id` | integer | Stalna številka, ki jo določi seed |
| `category` | enum | Razdelek iz dokumenta z vprašanji, glej spodaj |
| `prompt` | text | Besedilo vprašanja |
| `hint` | text | Namig, lahko je prazen |
| `fact` | text | Zanimivost, prikazana po odgovoru, pri `guess_country` je prazna |
| `answer` | text | Besedilni odgovor, samo pri `guess_country` |
| `lng`, `lat` | double precision | Pravilni odgovor, API ga razkrije šele po oddaji |
| `country` | text | Ime v `src/data/europe.geo.json`, ko je odgovor država |

Vprašanja so v `src/db/seedQuestions.ts`. Zemljevid ponuja načine `capitals`, `cities`, `countries` in `rivers` (glej spodaj). Polje `category` vprašanja ostaja za vprašanja z izbiro in besedilnim odgovorom ter za izločanje vprašanj `guess_country`. Pri rekah, gorstvih, morjih in povodjih so koordinate le približna točka, zato bodo te kategorije za točkovanje potrebovale prave oblike.

Šteje razdalja od klika do najbližjega dela objekta: do točke, črte ali roba območja. Klik znotraj območja ima razdaljo 0. Do 25 km igralec dobi vse točke, odgovor je pravilen do 50 km in delno pravilen do 250 km.

## Igra Ugotovi državo

Strežnik vodi celotno igro: izbere države, preverja odgovore, šteje zadetke in meri čas brez pavz. Štoparica na frontendu je samo prikaz, končni čas pride iz `finish`.

| Tabela | Kaj hrani |
| --- | --- |
| `guess_countries` | Države za ugibanje: `name`, sprejeta druga imena `aliases` in imena v zemljevidu `map_countries`. Seznam je v `src/db/seedGuessCountries.ts` |
| `country_guess_games` | Ena igra: začetek, konec in čas pavz |
| `country_guess_rounds` | Države posamezne igre po vrsti, njihov status (`pending`, `correct`, `skipped`) in zadnji odgovor |

Pri preverjanju se ne upoštevajo velike črke, strešice in odvečni presledki. Igralec lahko odgovarja samo na trenutno državo, drugače API vrne 409.

## Geografski objekti in kategorije

| Tabela | Kaj hrani |
| --- | --- |
| `geo_objects` | Objekt na zemljevidu: `id`, `name` in GeoJSON `geometry`. Seznam je v `src/db/seedGeoObjects.ts` |
| `categories` | Kategorije v skupinah `type` (vrsta) in `region` (regija). Seznam je v `src/db/seedCategories.ts` |
| `geo_object_categories` | Povezave med objekti in kategorijami, objekt jih ima lahko več |

Vsako vprašanje v `questions` s stolpcem `geo_object_id` kaže na svoj objekt. API točkuje po geometriji objekta, `lng` in `lat` vprašanja pa sta samo točka za prikaz odgovora.

Države imajo obris iz `europe.geo.json`, Sava ima grobo testno črto, ostali objekti pa za zdaj samo približno točko.

Načini igre so določeni v `src/gameModes.ts`. Vsak vzame vprašanja objektov iz svoje kategorije, zato so glavna mesta tudi v načinu `cities`. Način `rivers` za zdaj ponudi samo reke s pravo obliko (testno Savo).

## Dodajanje objektov in vprašanj

Podatki igre so v datotekah v `src/db`. Seed ob vsakem zagonu backenda bazo uskladi z njimi: nove vrstice doda, obstoječe posodobi, tiste, ki jih v datotekah ni več, pa **izbriše**. Zato objektov in vprašanj ne dodajaj neposredno v bazo, npr. v Drizzle Studiu. Računov uporabnikov seed ne spreminja.

### Prava oblika za obstoječ objekt

Veliko rek, jezer, morij in gorstev je že vpisanih, vendar samo s približno točko, zato najprej preveri, ali objekt že obstaja. V `seedGeoObjects.ts` mu zamenjaj `geometry`, kot ima Sava `savaTestLine`. Primer z grobimi koordinatami:

```ts
const socaLine: LineString = {
  type: "LineString",
  coordinates: [
    [13.72, 46.41],
    [13.55, 46.34],
    [13.73, 46.18],
    [13.65, 45.96],
    [13.54, 45.72],
  ],
};
```

```ts
{ id: "soca", name: "Soča", categories: ["river", "europe", "slovenia"], geometry: socaLine },
```

- Koordinate so v vrstnem redu `[lng, lat]`, torej najprej zemljepisna dolžina.
- Za reke uporabi `LineString` ali `MultiLineString`, za območja `Polygon` ali `MultiPolygon`. Pri območju je zadnja točka vsakega obroča enaka prvi. Tip, ki ga potrebuješ, dodaj v `import type` na vrhu datoteke.
- Obris države dobiš s `countryGeometry("Slovenia")`, ime mora biti enako kot v `src/data/europe.geo.json`.
- Obliko lahko narišeš na [geojson.io](https://geojson.io) in prekopiraš del `geometry`.

### Nov objekt in vprašanje

1. V `seedGeoObjects.ts` dodaj objekt v seznam `seedGeoObjects`. `id` mora biti enkraten (male črke brez šumnikov, besede ločene z vezaji), `name` pa je v imenovalniku in se prikaže po odgovoru.

```ts
{ id: "bohinjsko-jezero", name: "Bohinjsko jezero", categories: ["lake", "europe", "slovenia"], geometry: point(13.865, 46.283) },
```

2. V `seedQuestions.ts` dodaj vprašanje, ki kaže nanj:

```ts
{ id: 7012, category: "lakes", prompt: "Poišči Bohinjsko jezero", hint: "", fact: "Je največje stalno naravno jezero v Sloveniji.", answer: null, lng: 13.865, lat: 46.283, country: null, geoObjectId: "bohinjsko-jezero" },
```

| Polje | Kaj vpišeš |
| --- | --- |
| `id` | Enkratna številka. Vsaka kategorija ima svojo tisočico (1000 `capitals`, 2000 `countries`, 3000 `cities`, 4000 `landforms`, 5000 `seas`, 6000 `islands`, 7000 `lakes`, 8000 `rivers`, 9000 `basins`), vzemi naslednjo prosto |
| `category` | Ena od vrednosti `question_category` v `schema.ts`. Vprašanja `guess_country` se na zemljevidu ne prikažejo |
| `prompt`, `fact` | Besedilo naloge in zanimivost, prikazana po odgovoru |
| `geoObjectId` | `id` objekta. Vedno ga vpiši, sicer se vprašanje v igri ne pojavi |
| `lng`, `lat` | Točka za prikaz. Pri točki naj bo enaka geometriji, ker se tam prikaže pin, pri črti ali območju naj leži na njem |
| `hint`, `answer`, `country` | Za nova vprašanja `""`, `null` in `null` |

V eni igri je največ eno vprašanje na objekt. V katerih načinih se pojavi, določajo kategorije **objekta**, ne polje `category` vprašanja.

### Nova kategorija

Dodaj jo v `seedCategories.ts`, npr. `{ id: "glacier", kind: "type", name: "Ledeniki" }`, in jo vpiši objektom. Za novo skupino, npr. celine, v `schema.ts` pri `kind` dopolni tip, npr. `$type<"type" | "region" | "continent">()`. Migracija ni potrebna, ker je stolpec besedilni.

### Nov način igre

Primer za jezera. Spremeniti je treba štiri datoteke:

1. `backend/src/gameModes.ts`, v `gameModes`. Z `shapesOnly: true` bi način uporabil samo objekte s pravo obliko:

```ts
lakes: { category: "lake", quizCategories: ["lakes"] },
```

2. `frontend/ui/api/types.ts`, v `QuestionType`. Vrednost mora biti enaka imenu v `gameModes`:

```ts
LAKES = 'lakes',
```

3. `frontend/ui/app/gameText.ts`, v `modes`:

```ts
lakes: {
  name: 'Jezera',
  description: 'Poišči evropska jezera.',
  icon: '💧',
},
```

4. `frontend/ui/app/useGame.ts`, v `GAME_MODES`. `id` mora biti nov, ker določa lestvico, vrstni red v seznamu pa je vrstni red v meniju:

```ts
{
  id: 6,
  kind: "map",
  ...gameText.modes.lakes,
  type: QuestionType.LAKES,
  display: { country: true },
},
```

### Vprašanja z izbiro in besedilnim odgovorom

Ta so v `seedMultipleChoiceQuestions.ts` in `seedTextAnswerQuestions.ts`. `id` mora biti enkraten znotraj datoteke, `category` pa mora biti med `quizCategories` načina igre. Pri vprašanju z izbiro mora biti `answer` enak eni od možnosti v `options`.

### Uveljavitev in preverjanje

- Ob zagonu z `docker compose up --build --watch` se spremembe uveljavijo same, ob spremembi v `src/db` se backend ponovno zažene in požene seed. Sicer v korenu repozitorija zaženi `docker compose -f docker-compose.yml up -d --build`.
- Pred commitom v mapi `backend` zaženi `npm run typecheck`, ki opazi tudi neobstoječo kategorijo objekta.
- Če seed ne uspe, `docker compose logs backend` izpiše `Seed ni uspel:` in baza ostane nespremenjena. Najpogostejša vzroka sta podvojen `id` in `geoObjectId`, ki ne obstaja. Če se backend po popravku ne zažene sam, znova zaženi `docker compose up --build --watch`.

## Ponastavitev baze

Ta ukaz v korenu repozitorija ustavi bazo in **izbriše vse podatke**:

```bash
docker compose down -v
```

Po tem bazo znova zaženeš in izvedeš migracije, kot je opisano zgoraj.
