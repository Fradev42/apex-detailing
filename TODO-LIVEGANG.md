# Te doen voor de livegang

Alles hieronder is in de code gemarkeerd met `PLAATSHOUDER` (zoek erop).

## 1. Te beslissen of te bevestigen

- [ ] **Merknaam**: "APEX Detailing" is een voorstel.
- [ ] **Domein**: `apexdetailing.be` is een voorstel, nog niet gecontroleerd of geregistreerd. Staat enkel in `src/config.ts` (`site.url`).
- [ ] **Telefoon en WhatsApp**: nu het nummer van APEX Collection Care. Eigen nummer of hetzelfde?
- [ ] **E-mail**: `info@apexdetailing.be` bestaat nog niet (ook in `functions/api/afspraak.js`).
- [ ] **Prijzen**: alle vanaf-prijzen, duurtijden, toeslagen en de verplaatsingsregel (gratis binnen 25 km, daarna € 0,50/km) zijn voorstellen op basis van € 35 tot € 50 per uur. Inclusief of exclusief btw?
- [ ] **Werkuren**: nu maandag tot zaterdag, 8 tot 18 uur.
- [ ] **Betaalmiddelen**: Payconiq, kaart of overschrijving (vraag "Hoe betaal ik?").
- [ ] **Water en stroom**: kan de ploeg zonder (eigen watertank, generator)? Pas de vragen aan.
- [ ] **Stadspagina's**: teksten nalezen. De tekst voor Roeselare zegt dat de ploeg vanuit Sint-Eloois-Winkel vertrekt.
- [ ] **Aanspreekvorm**: de site gebruikt "u", zoals Collection Care. "Je" kan ook voor een jonger publiek.
- [ ] **Privacyverklaring** laten nalezen.

## 2. Inhoud aanleveren

- [ ] **Voor- en na-foto's** per dienst (zelfde hoek en licht, nummerplaat onleesbaar, toestemming klant). Nu staan er lege vakken "Foto volgt" op de dienstpagina's en op /realisaties/.
- [ ] Een foto van het team of de bestelwagen voor Over ons.
- [ ] Echte reviews (met toestemming) in `reviews` in `src/config.ts`.
- [ ] Deelafbeelding (Open Graph) voor sociale media.

## 3. Technisch

- [ ] Domein registreren en een nieuw **Cloudflare Pages**-project koppelen aan deze repository (build: `npm run build`, map: `dist`).
- [ ] In Resend het nieuwe domein verifiëren; in Cloudflare de variabelen `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO` (en eventueel `MAIL_BEVESTIGING=1`) zetten.
- [ ] Formulier live testen.
- [ ] Optioneel: online agenda (Cal.com of Calendly). Link in `formulier.agendaUrl` en domein in `public/_headers`.

## 4. Lokaal gevonden worden

- [ ] Apart **Google Bedrijfsprofiel** als servicegebied-bedrijf (adres verbergen, werkgebied West- en Oost-Vlaanderen). Elke tevreden klant om een review vragen.
- [ ] Site toevoegen aan Google Search Console en de sitemap indienen.
- [ ] Instagram en TikTok aanmaken; links in `site.profielen`.
- [ ] Op www.apexcollectioncare.be een link naar deze site.
