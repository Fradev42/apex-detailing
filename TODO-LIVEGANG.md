# Te doen voor de livegang

Alles hieronder is in de code gemarkeerd met `PLAATSHOUDER` (zoek erop).

## 1. Te beslissen of te bevestigen

- [x] **Merknaam**: "APEX Detailing", voorlopig goedgekeurd.
- [ ] **Domein**: `apexdetailing.be`, voorlopig goedgekeurd, maar nog niet gecontroleerd of geregistreerd. Staat enkel in `src/config.ts` (`site.url`).
- [ ] **Telefoon, WhatsApp en e-mail**: voorlopig leeg (beslist 8 december 2026). Bezoekers gebruiken enkel het formulier. Invullen in `src/config.ts`; de knoppen verschijnen dan vanzelf. Zet het nummer ook als variabele `TELEFOON` in Cloudflare.
- [ ] **Prijzen**: vanaf-prijzen herzien op 8 december 2026 na concurrentieonderzoek (handwas 65, interieur 109, volledig 189, polijsten 299/449, coating 549, leasewagen 199). Prijzen zijn incl. 21 % btw. Nog te bevestigen: duurtijden, toeslagen en de verplaatsingsregel (gratis binnen 25 km, daarna € 0,50/km). Prijsplan met bezettingsregels: prijsplan-apex-detailing.pdf in de projectbestanden.
- [x] **Werkuren**: maandag tot vrijdag, 8 tot 18 uur. Daarbuiten kan het aan 200 % van het uurtarief.
- [ ] **Vertrekpunten**: de gratis zone van 25 km wordt gemeten vanaf Sint-Eloois-Winkel (Ledegem) en Zwijnaarde (Gent), `site.vertrekpunten` in `src/config.ts`. Klopt dat?
- [ ] **Contact**: zolang e-mail en telefoon leeg zijn, verwijst de site naar het vak "Nog iets dat we moeten weten?" in de planner en naar "antwoord op deze mail" in de bevestiging. Vul je `site.email` in, dan wordt het overal "mail naar …".
- [ ] **Betaalmiddelen**: Payconiq, kaart of overschrijving (vraag "Hoe betaal ik?").
- [ ] **Water en stroom**: kan de ploeg zonder (eigen watertank, generator)? Pas de vragen aan.
- [ ] **Stadspagina's**: teksten nalezen. De tekst voor Roeselare zegt dat de ploeg vanuit Sint-Eloois-Winkel vertrekt. Sinds 8 december 2026 zijn er 13 stadspagina's (nieuw: Izegem, Tielt, Ieper, Torhout, Waregem, Menen, Knokke-Heist, Deinze). Izegem zegt "geen verplaatsing"; klopt dat met de echte vertrekplaats?
- [ ] **Tips** (/tips/, `src/data/tips.ts`): zes artikels nalezen. Nieuwe artikels toevoegen kan in hetzelfde bestand.
- [x] **Aanspreekvorm**: "je" (jonger publiek).
- [ ] **Privacyverklaring** laten nalezen.

## 2. Inhoud aanleveren

- [ ] **Eigen foto's**: de stockfoto's (zie `src/data/fotos.ts`) vervangen door eigen werk. **Voor- en na-foto's** per dienst (zelfde hoek en licht, nummerplaat onleesbaar, toestemming klant). Nu staan er lege vakken "Foto volgt" op /realisaties/.
- [ ] Een foto van het team of de bestelwagen voor Over ons.
- [ ] Echte reviews (met toestemming) in `reviews` in `src/config.ts`.
- [ ] Deelafbeelding (Open Graph) voor sociale media.

## 3. Technisch

### Afsprakenplanner
- [x] Cloudflare D1-database `apex-detailing` aangemaakt en gekoppeld aan het Pages-project als binding **`DB`** (de tabel maakt zichzelf aan).
- [ ] In Cloudflare (Pages → apex-detailing → Settings → Variables and Secrets) twee **secrets** zetten, zelf gekozen:
  - `BEHEER_WACHTWOORD`: wachtwoord voor de planning op `/beheer/` (gebruikersnaam `apex`).
  - `AGENDA_SLEUTEL`: lange willekeurige tekst. Abonneer daarna in je agenda-app op `https://<site>/api/agenda?sleutel=<AGENDA_SLEUTEL>`.
- [ ] Duur per dienst en planningsregels nakijken in `src/lib/planning.js` (PLAATSHOUDER: o.a. 30 min verplaatsing tussen klanten, doorwerken tot 22 uur, boeken vanaf morgen tot 6 weken vooruit, één ploeg tegelijk).
- [ ] Mails bij een boeking (naar het team en de klant, met agenda-bijlage) werken pas als Resend is ingesteld (zie hieronder). Zonder Resend staat de boeking wel in de planning.

### Overige

- [ ] Domein registreren en een nieuw **Cloudflare Pages**-project koppelen aan deze repository (build: `npm run build`, map: `dist`).
- [ ] In Resend het nieuwe domein verifiëren; in Cloudflare de variabelen `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO` (verplicht) en eventueel `MAIL_BEVESTIGING=1` en `TELEFOON` zetten.
- [ ] Formulier live testen.
- [ ] Optioneel: online agenda (Cal.com of Calendly). Link in `formulier.agendaUrl` en domein in `public/_headers`.

## 4. Lokaal gevonden worden (SEO)

In volgorde van impact. 🔑 = vraagt jouw eigen account of handeling; 🤖 = kan Claude doen.

- [ ] 🔑 **Eigen domein**: `apexdetailing.be` registreren en koppelen aan het Cloudflare Pages-project. Op een pages.dev-adres rank je amper; dit is stap één. Daarna `site.url` in `src/config.ts` nakijken.
- [ ] 🔑 **Google Bedrijfsprofiel** als servicegebied-bedrijf rond Roeselare (adres verbergen, werkgebied West- en Oost-Vlaanderen), met foto's, diensten en prijzen. Bepaalt of je in Google Maps verschijnt. Link daarna in `site.profielen`.
- [ ] 🔑 **Reviews**: elke tevreden klant om een Google-review vragen. 🤖 Zodra het profiel bestaat: vaste reviewlink in de bevestigingsmail en op de site.
- [ ] 🔑🤖 **Google Search Console en Bing Webmaster Tools** instellen (zoals bij Collection Care) en `/sitemap.xml` indienen. Jij verifieert het domein, Claude helpt met de rest.
- [ ] 🔑🤖 **Eigen foto's**: echte voor-en-na's (zelfde hoek en licht, nummerplaat onleesbaar, toestemming klant), met beschrijvende bestandsnamen (bv. `polijsten-zwarte-bmw-roeselare.jpg`) en goede alt-teksten. Jij levert de foto's aan; Claude comprimeert ze, vervangt de stockfoto's en zet Realisaties weer aan in /beheer/.
- [ ] 🔑 **Vermeldingen en links**: link vanaf www.apexcollectioncare.be, vermeldingen in lokale gidsen (Gouden Gids, ondernemersverenigingen in Roeselare), samenwerkingen met garages of leasebedrijven. Overal dezelfde naam en hetzelfde werkgebied gebruiken.
- [ ] 🔑 Instagram en TikTok aanmaken; links in `site.profielen`.
- [ ] 🤖 **Snelheid en techniek**: Astro is al snel. Blijft zo zolang elke nieuwe foto gecomprimeerd wordt (WebP/AVIF, max. ± 200 kB). Na de livegang één keer meten met PageSpeed Insights.
