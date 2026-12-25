# Gedeelde huisstijl van APEX

Eén bron voor kleuren, maten, bedrijfsgegevens, formuliercontrole en ontwerpregels van alle APEX-applicaties.
Deze map stuurt drie repo's aan. APEX Workshop is een apart merk met eigen kleuren en krijgt enkel de woordenlijst en de afspraken over notatie.

| Applicatie | Repo | Naam in het script |
|---|---|---|
| APEX Detailing (site, `/beheer/`, klantmails) | apex-detailing | `detailing` |
| APEX Collection Care | TJFleet | `collection-care` |
| APEX Market Reader | apexmarketreader | `market-reader` |

## Iets aanpassen

1. Wijzig `bron.mjs` (kleuren, adres, telefoon ...) of een bestand in `deel/`.
2. Genereer elke applicatie, met de andere repo's naast deze:

```bash
npm run huisstijl
npm run huisstijl -- collection-care ../TJFleet
npm run huisstijl -- market-reader ../apexmarketreader
```

3. Maak in elke gewijzigde repo een pull request.

Alles tussen `huisstijl:begin` en `huisstijl:eind` is gegenereerd. De tests van elke repo falen als iemand zo'n blok met de hand aanpast.
De tests zien niet of een andere repo een oudere versie heeft: dat toont `npm run huisstijl -- collection-care ../TJFleet --controle`.

Deze repo is openbaar: zet hier geen geheimen of interne tarieven.

## Wat waar hoort

- `bron.mjs`: kleuren en maten per palet, onderneming, e-mail en site per merk.
- `deel/DESIGN-basis.md`: ontwerpregels, wordt `DESIGN.md` in elke repo.
- `deel/formulier-basis.js`: controle van telefoon, e-mail en spam, in de browser en op de server.
- `deel/mail.js`: opmaak van elke mail (logo, kaart, knoppen); `bouw.mjs` zet er de kleuren en merknaam bij.
- `deel/formulier-server.js`: antwoorden, foutpagina en verzending van elke formulierfunctie.
- `deel/bezoekbron.js`: script dat bijhoudt via welk kanaal iemand binnenkomt, met dezelfde namen op beide sites.
- `deel/schema.js`: gegevens voor Google over de onderneming en de site.
- `deel/controle-code.mjs`: test van die gedeelde code, draait in beide sites.
- `deel/controle.mjs`: de controle op handmatige wijzigingen.
- `WOORDENLIJST.md`: welke woorden, notaties en statussen we gebruiken.
