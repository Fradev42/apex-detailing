# APEX Detailing: website

Website van **APEX Detailing**, de mobiele detailingtak van het team achter APEX Collection Care (Frades BV).
Handwas, interieurreiniging, polijsten en keramische coating bij de klant thuis of op het werk, in West- en Oost-Vlaanderen.

Zelfde techniek als www.apexcollectioncare.be, met een modernere, jongere stijl (zie `DESIGN.md`): **Astro** (statische HTML), **Cloudflare Pages**, en een
afspraakformulier dat via een **Pages Function** en **Resend** als e-mail binnenkomt. Geen cookies, geen database.

## Waar staat wat

| Wat | Bestand |
|---|---|
| Gedeeld met de andere APEX-applicaties: kleuren, adres, btw, telefoon, formuliercontrole | `huisstijl/` (zie `huisstijl/README.md`) |
| Prijzen en tijdsloten per beurt en wagenformaat | `src/lib/beurten.js` |
| Toeslagen, verplaatsing, WhatsApp, reviews | `src/config.ts` |
| Diensten (tekst, inbegrepen, vragen) | `src/data/diensten.ts` |
| Stadspagina's (Brugge, Kortrijk, Roeselare, Oostende, Gent) | `src/data/steden.ts` |
| Algemene vragen | `src/data/vragen.ts` |
| Afspraakformulier (pagina, controle, e-mail) | `src/components/Afspraakformulier.astro`, `src/lib/afspraak-logica.js`, `functions/api/afspraak.js` |
| Afsprakenplanner: vragen per dienst | `src/lib/extra-velden.js` |
| Tijdsloten uit Workshop-werkorders | `src/lib/gemeten-tijden.js`, overzicht op `/beheer/?tijden` |
| Afsprakenplanner: aanvraag, bevestiging en mails | `functions/api/boeken.js`, `functions/beheer/index.js`, `src/lib/boekingen.js` |
| Kleuren en typografie | `huisstijl/bron.mjs` (waarden), `src/styles/global.css` (toepassing), `DESIGN.md` |

Een dienst of stad toevoegen = een blok toevoegen in het databestand. De pagina, de menu's in de footer en de sitemap volgen vanzelf.
Voeg een nieuwe dienst ook toe aan `DIENSTEN` in `src/lib/afspraak-logica.js` (de test controleert dat).

## Lokaal werken

```bash
npm install
npm run dev            # site op http://localhost:4321
npm test               # test van de formulierlogica
npm run build          # bouwt naar dist/
npm run dev:functions  # site + formulier lokaal, zonder echt te mailen
```

## Wat nog moet voor de livegang

Zie [TODO-LIVEGANG.md](TODO-LIVEGANG.md). Alles wat nog een voorstel is, staat in de code gemarkeerd met `PLAATSHOUDER`.

## Foto's

Voorlopig stockfoto's van [Unsplash](https://unsplash.com/license) (gratis, ook commercieel, vermelding niet verplicht),
rechtstreeks geladen van images.unsplash.com. Lijst en uitleg om ze te vervangen: `src/data/fotos.ts`.
Op /realisaties/ staan bewust geen stockfoto's: daar komen enkel echte voor- en na-foto's.
