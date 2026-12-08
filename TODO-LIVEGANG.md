# Te doen voor de livegang

Alles hieronder is in de code gemarkeerd met `PLAATSHOUDER` (zoek erop).

## 0. Eerst te doen (Simon, 8 december 2026)

- [ ] 🔑 **Domein kopen** (`apexdetailing.be` of een ander) en laten weten welk. 🤖 Claude koppelt het daarna (Custom domain in Cloudflare Pages, `SITE_URL`, zie "Domein wisselen" in deel 3) en zet **Google Search Console** en **Bing Webmaster Tools** op met de sitemap. Jij bevestigt enkel de eigendom van het domein.
- [ ] 🔑 **E-mailadres en eventueel telefoonnummer** voor op de site doorgeven (bv. een adres op het nieuwe domein). 🤖 Claude zet ze in `src/config.ts`; de knoppen en vermeldingen verschijnen dan vanzelf.
- [ ] 🔑 **Resend**: na het domein een gratis account aanmaken op resend.com en het domein daar verifiëren (Claude helpt met de DNS-records). Daarna werken de bevestigingsmails naar klanten en de meldingen naar jou. 🤖 Daarna bouwt Claude ook de mail naar de klant bij verplaatsen of annuleren in /beheer/ (nu nog niet).

## 1. Te beslissen of te bevestigen

- [x] **Merknaam**: "APEX Detailing", voorlopig goedgekeurd.
- [ ] **Domein**: `apexdetailing.be`, voorlopig goedgekeurd, nog niet geregistreerd (zie deel 0). Het adres van de site staat op één plek: de Cloudflare-variabele `SITE_URL` (zonder die variabele geldt `site.url` in `src/config.ts`). Zie "Domein wisselen" in deel 3.
- [ ] **Telefoon, WhatsApp en e-mail**: voorlopig leeg (beslist 8 december 2026; aanleveren, zie deel 0). Bezoekers gebruiken enkel het formulier. Invullen in `src/config.ts`; de knoppen verschijnen dan vanzelf. Zet het nummer ook als variabele `TELEFOON` in Cloudflare.
- [ ] **Prijzen**: vanaf-prijzen herzien op 8 december 2026 na concurrentieonderzoek (handwas 65, interieur 109, volledig 189, polijsten 299/449, coating 549, leasewagen 199). Prijzen zijn incl. 21 % btw. Nog te bevestigen: duurtijden, toeslagen en de verplaatsingsregel (gratis binnen 25 km, daarna € 0,50/km). Prijsplan met bezettingsregels: prijsplan-apex-detailing.pdf in de projectbestanden.
- [x] **Werkuren**: maandag tot vrijdag, 8 tot 18 uur. Daarbuiten kan het aan 200 % van het uurtarief.
- [x] **Vertrekpunt**: de gratis zone van 25 km wordt gemeten vanaf Sint-Eloois-Winkel (bevestigd door Simon, 8 december 2026), `site.vertrekpunt` in `src/config.ts`.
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
- [x] Deelafbeelding (Open Graph) voor sociale media: `public/deel/apex-detailing.jpg` (logo en tekst, 8 december 2026). Later eventueel vervangen door een eigen foto.

## 3. Technisch

### Afsprakenplanner
- [x] Cloudflare D1-database `apex-detailing` aangemaakt en gekoppeld aan het Pages-project als binding **`DB`** (de tabel maakt zichzelf aan).
- [ ] In Cloudflare (Pages → apex-detailing → Settings → Variables and Secrets) twee **secrets** zetten, zelf gekozen:
  - `BEHEER_WACHTWOORD`: wachtwoord voor de planning op `/beheer/` (gebruikersnaam `apex`).
  - `AGENDA_SLEUTEL`: lange willekeurige tekst. Abonneer daarna in je agenda-app op `https://<site>/api/agenda?sleutel=<AGENDA_SLEUTEL>`.
- [ ] Duur per dienst en planningsregels nakijken in `src/lib/planning.js` (PLAATSHOUDER: o.a. 30 min verplaatsing tussen klanten, doorwerken tot 22 uur, boeken vanaf morgen tot 6 weken vooruit, één ploeg tegelijk).
- [ ] Mails bij een boeking (naar het team en de klant, met agenda-bijlage) werken pas als Resend is ingesteld (zie hieronder). Zonder Resend staat de boeking wel in de planning.

### Beveiliging van /beheer/
- [ ] 🔑 **Cloudflare Access** (Zero Trust, gratis tot 50 gebruikers) voor `/beheer/*` (niet voor `/api/agenda`, want agenda-apps kunnen niet inloggen): Zero Trust → Access → Applications → Add → Self-hosted, domein van de site met pad `beheer`, beleid "Allow" voor je eigen e-mailadres (inloggen met een code per mail). Het wachtwoord blijft als tweede slot. Zonder Access: minstens een rate-limitregel (Security → WAF → Rate limiting) op `/beheer/`, bv. 10 verzoeken per minuut per IP.
- [ ] `BEHEER_WACHTWOORD` van minstens 16 tekens.

### Domein wisselen
Alle canonical-links, de sitemap, robots.txt, schema.org en de deelafbeelding gebruiken één adres. Zo zet je het om:
1. Cloudflare → Workers & Pages → apex-detailing → Settings → Variables and Secrets → bij **Production** de variabele `SITE_URL` toevoegen of aanpassen (bv. `https://www.apexdetailing.be`, zonder `/` op het einde).
2. Deployments → laatste deploy → ⋯ → **Retry deployment** (de waarde wordt bij het bouwen ingelezen).
3. Staat `SITE_URL` op een eigen domein, dan stuurt de site `apex-detailing-6xm.pages.dev` en het adres zonder `www` vanzelf met een 301 door naar dat domein (voorbeeldversies per branch niet). Het domein moet dus eerst als **Custom domain** gekoppeld zijn (Pages → Custom domains), anders wordt de site onbereikbaar.

### Overige

- [ ] In Resend het nieuwe domein verifiëren (zie deel 0); in Cloudflare de variabelen `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO` (verplicht) en eventueel `MAIL_BEVESTIGING=1` en `TELEFOON` zetten.
- [ ] Formulier live testen.
- [ ] Optioneel: online agenda (Cal.com of Calendly). Link in `formulier.agendaUrl` en domein in `public/_headers`.

## 4. Lokaal gevonden worden (SEO)

In volgorde van impact. 🔑 = vraagt jouw eigen account of handeling; 🤖 = kan Claude doen.

- [ ] 🔑 **Eigen domein** (zie deel 0): `apexdetailing.be` registreren en koppelen aan het Cloudflare Pages-project. Op een pages.dev-adres rank je amper; dit is stap één. Daarna `SITE_URL` zetten (zie "Domein wisselen" in deel 3).
- [ ] 🔑 **Google Bedrijfsprofiel** als servicegebied-bedrijf rond Roeselare (adres verbergen, werkgebied West- en Oost-Vlaanderen), met foto's, diensten en prijzen. Bepaalt of je in Google Maps verschijnt. Link daarna in `site.profielen`.
- [ ] 🔑 **Reviews**: elke tevreden klant om een Google-review vragen. 🤖 Zodra het profiel bestaat: vaste reviewlink in de bevestigingsmail en op de site.
- [ ] 🔑🤖 **Google Search Console en Bing Webmaster Tools** (zie deel 0) instellen (zoals bij Collection Care) en `/sitemap.xml` indienen. Jij verifieert het domein, Claude helpt met de rest.
- [ ] 🔑🤖 **Eigen foto's**: echte voor-en-na's (zelfde hoek en licht, nummerplaat onleesbaar, toestemming klant), met beschrijvende bestandsnamen (bv. `polijsten-zwarte-bmw-roeselare.jpg`) en goede alt-teksten. Jij levert de foto's aan; Claude comprimeert ze, vervangt de stockfoto's en zet Realisaties weer aan in /beheer/.
- [ ] 🔑 **Vermeldingen en links**: link vanaf www.apexcollectioncare.be, vermeldingen in lokale gidsen (Gouden Gids, ondernemersverenigingen in Roeselare), samenwerkingen met garages of leasebedrijven. Overal dezelfde naam en hetzelfde werkgebied gebruiken.
- [ ] 🔑 Instagram en TikTok aanmaken; links in `site.profielen`.
- [ ] 🤖 **Snelheid en techniek**: Astro is al snel. Blijft zo zolang elke nieuwe foto gecomprimeerd wordt (WebP/AVIF, max. ± 200 kB). Na de livegang één keer meten met PageSpeed Insights.
