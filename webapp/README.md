# Meridiani

Učna igra iz geografije in zgodovine za 7., 8. in 9. razred osnovne šole. Učenec dobi nalogo, klikne na zemljevid Evrope in vidi pravilni odgovor, točke in zanimivost iz učne snovi.

| Mapa | Vsebina |
| --- | --- |
| `frontend` | Aplikacija (Next.js) in knjižnica komponent |
| `backend` | API (Express) in baza (PostgreSQL z Drizzle) |
| `mock` | Prvi prototip, ni del Dockerja |

## Zagon z Dockerjem

### Uporaba Dockerja za razvoj

Za to potrebujemo ukaz:
``` bash
docker compose up --build --watch
```
Ob vsaki posodobitvi se naša slika ponovno zažene

### Izgradnja celotne aplikacije

Potrebuješ samo Docker Desktop. V korenu repozitorija zaženi:

```bash
docker compose -f docker-compose.yml up -d
```

Prvi zagon traja nekaj minut, ker se gradita sliki. Ukaz se konča, ko sta baza in API pripravljena. Backend ob vsakem zagonu sam izvede migracije in napolni vprašanja, datotek `.env` ni treba ustvarjati.

| Storitev | Naslov |
| --- | --- |
| Aplikacija | [http://localhost:3000](http://localhost:3000) |
| API | [http://localhost:8080/api](http://localhost:8080/api/questions?type=cities) |
| Baza | `localhost:5434` |

Po `git pull` isti ukaz zaženi znova, da se sliki posodobita.

## Uporabni ukazi

| Ukaz | Kaj naredi |
| --- | --- |
| `docker compose ps` | Pokaže stanje storitev |
| `docker compose logs -f backend` | Sproti izpisuje dnevnik backenda |
| `docker compose down` | Ustavi vse, podatki v bazi ostanejo |
| `docker compose down -v` | Ustavi vse in **izbriše podatke v bazi** |


## Dodajanje igralnega načina (preset)

Igralni načini so **preseti**, ki so shranjeni v bazi in jih doda samo razvijalec s seedom. Spreminjanje kode aplikacije ni potrebno.

Preset sestavljajo:

| Polje | Pomen |
| --- | --- |
| `id` | Enolična oznaka, npr. `preset-5` |
| `name`, `description`, `icon` | Besedilo in ikona na kartici |
| `categories` | Seznam kategorij: **tipi** (`capital`, `city`, `country`, `river`, …) in **regije** (`europe`, `slovenia`, …). Tipi se združujejo z ALI, regije prav tako, med tipi in regijami pa velja IN |
| `kinds` | Kako se odgovarja: `map` (klik na zemljevid) in `name` (vpiši ime označene države). Če jih je več, so v isti igri pomešani |
| `shownByDefault` | `true` pokaže karto takoj, `false` jo je mogoče najti samo z iskanjem |

V modalu se hkrati prikaže največ 5 presetov in karta »Generiraj svoj izziv«, ostale najdeš z iskanjem.

### Koraki

1. Odpri seznam presetov v `backend/src/db/seed.ts` in dodaj nov vnos:

   ```ts
   {
     id: "preset-6",
     name: "Evropske reke",
     description: "Poišči največje evropske reke.",
     icon: "🌊",
     shownByDefault: false,
     kinds: ["map"],
     categories: ["river", "europe"],
   }
   ```

2. Vsaka kategorija mora že obstajati v `categories.ts` (`backend/src/db/seeding/data`). Za nov tip ali novo regijo dodaj vnos tudi tam.
3. Objekti (države, mesta, reke, …) morajo imeti pri sebi pripisano kategorijo, sicer preset nima iz česa sestaviti vprašanj. Za nov tip dodaj datoteko z objekti v `backend/src/db/seeding/objects`.
4. Ponovno zaženi z `docker compose up --build --watch`. Seed teče ob vsakem zagonu in preset samodejno posodobi ali doda. Če si preset izbrisal iz seeda, ga ob naslednjem zagonu odstrani tudi iz baze. Migracija ni potrebna, razen če spreminjaš shemo.
5. Preveri v brskalniku ali z `curl "localhost:8080/api/challenges?preset=preset-6"`.

Napake se pokažejo ob seedu. Primer: linije in območja (npr. `river`) morajo imeti geometrijo, ki ni točka.

Vrsti `choice` in `text` za zdaj nista podprti, ker še ni vprašanj, povezanih s kategorijami.


## Nastavitve

Privzete vrednosti so primerne za razvoj. Če jih želiš spremeniti, jih zapiši v datoteko `.env` v korenu repozitorija.

| Spremenljivka | Privzeto | Opomba |
| --- | --- | --- |
| `FRONTEND_PORT` | `3000` | Ob spremembi prilagodi tudi `CORS_ORIGIN` |
| `BACKEND_PORT` | `8080` | Ob spremembi prilagodi tudi `PUBLIC_API_URL` |
| `DB_PORT` | `5434` | Vrata baze na tvojem računalniku |
| `PUBLIC_API_URL` | `http://localhost:8080/api` | Naslov API-ja, ki ga kliče brskalnik. Zapeče se ob gradnji, zato je po spremembi potreben `--build` |
| `CORS_ORIGIN` | `http://localhost:3000` | Naslov aplikacije, ki sme klicati API |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `meridiani` | Veljajo ob prvem ustvarjanju baze. Na strežniku nastavi svoje geslo |
| `JWT_SECRET` | Vrednost za razvoj | Ključ za podpisovanje žetonov, vsaj 32 znakov. Na strežniku nastavi svojo naključno vrednost |