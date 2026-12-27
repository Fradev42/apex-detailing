# Te doen voor de livegang

Alles hieronder is in de code gemarkeerd met `PLAATSHOUDER` (zoek erop).

## 0. Eerst te doen (Simon, 8 december 2026)

**Uit de funnelaudit van 10 december 2026** (rapport: https://claude.ai/artifact/XrftoW9Q6VgNHBEiTixKmC). Belangrijkste eerst:

- [x] **Meldingen van boekingen** werken sinds 10 december 2026: bij elke boeking krijgt info@apexdetailing.be een mail en de klant een bevestiging met agenda-bijlage (verzonden via Resend, afzender `boekingen@send.apexdetailing.be`, antwoorden komen in info@). Getest met een echte boeking: beide mails kwamen aan in Zoho.
- [ ] 🔑 **`SITE_URL` in Cloudflare** (Production) op `https://apexdetailing.be` zetten, of leeg laten (de code gebruikt dat adres nu standaard). Staat er nog `https://www.apexdetailing.be`, pas het dan aan en doe **Retry deployment**: anders wijzen canonical en sitemap naar www, terwijl www doorstuurt.
- [ ] 🔑 **Google Search Console**: apexdetailing.be toevoegen als domeineigendom (verificatie via Cloudflare-DNS, één klik) en `https://apexdetailing.be/sitemap.xml` indienen.
- [ ] 🔑 **Google Bedrijfsprofiel voor APEX Detailing** aanmaken (zie deel 4). Als website: `https://apexdetailing.be/?bron=google-profiel`, zodat je in /beheer/?herkomst ziet wat het oplevert.
- [ ] 🔑 **Visitekaartjes**: de QR op het Detailing-kaartje gaat nu naar `apexdetailing.be/afspraak/?bron=kaart` (nieuwe PDF in de projectbestanden, visitekaartjes/). Laat die versie drukken.
- [ ] 🔑 **Reviews vragen** na elke beurt (via WhatsApp, met de reviewlink van het bedrijfsprofiel). Bij 3 echte reviews: in `reviews` in `src/config.ts`, dan verschijnt het blok vanzelf.
- [ ] 🔑 **Keramische coating** staat uit in /beheer/ > Onderdelen, maar veel teksten en een tipartikel gaan erover. De startpagina en de tips passen zich nu aan; beslis of coating weer aan mag. Wie nu over coating leest, krijgt een knop "Vraag het via WhatsApp".
  - Simon, 10 december 2026: coating blijft voorlopig uit.
- [ ] Optioneel: **Cloudflare Web Analytics** voor apexdetailing.be aanzetten (gratis, zonder cookies; Cloudflare → Analytics & Logs → Web Analytics → Add a site, automatische injectie). Dan zie je ook bezoekersaantallen per pagina. Pas daarna de privacyverklaring aan.
- [x] Gebouwd (10 december 2026): bron per boeking (`?bron=`, zoekmachine of website waar de bezoeker vandaan kwam, plus eerste pagina), vraag "Hoe ken je ons?" in de planner, teller voor klikken op WhatsApp/bellen/mailen, overzicht in **/beheer/?herkomst**. Knop midden in elk tipartikel, gemeente vooraf ingevuld vanuit de stadspagina's, WhatsApp-bericht met het onderwerp van de pagina, WhatsApp-knop in de kop op desktop.

- [x] **Domein**: apexdetailing.be gekocht en gekoppeld (9 december 2026). Search Console: zie hierboven.
- [x] **E-mailadres**: info@apexdetailing.be staat op de site (Simon, 10 december 2026), in `src/config.ts` (`site.email`).
- [x] **Resend** (10 december 2026): apart Resend-account "apexdetailing" (gratis plan, EU-regio), subdomein `send.apexdetailing.be` geverifieerd. DNS in Cloudflare (alles DNS only): TXT `resend._domainkey.send`, CNAME `rsend.send` en `send.send`, plus `_dmarc` (`v=DMARC1; p=none;`) op het hoofddomein. Zoho-mail (MX/SPF op apexdetailing.be) is niet gewijzigd. Bij verplaatsen of annuleren in /beheer/ krijgt de klant ook een mail (vinkje staat standaard aan).

## 1. Te beslissen of te bevestigen

- [x] **Merknaam**: "APEX Detailing", voorlopig goedgekeurd.
- [ ] **Domein**: `apexdetailing.be`, voorlopig goedgekeurd, nog niet geregistreerd (zie deel 0). Het adres van de site staat op één plek: de Cloudflare-variabele `SITE_URL` (zonder die variabele geldt `site.url` in `src/config.ts`). Zie "Domein wisselen" in deel 3.
- [x] **Telefoon en WhatsApp**: 0495 81 60 07, hetzelfde nummer als op het visitekaartje en het enige nummer op de site (9 december 2026). Staat in `src/config.ts`; ook de mails en foutmeldingen nemen het daar over. E-mail is nog leeg.
- [ ] **Prijzen**: prijslijst "Apex-Prijzen-Binnen-Buiten-v5" overgenomen op 27 december 2026 (Simon), per wagenformaat, in `src/lib/beurten.js`. Leasewagen inleverklaar kost evenveel als volledige detailing (keuze van Simon). Koplampen, ozon, dashcam, lakcheck en de bedrijfsprijzen staan niet in die lijst en bleven gelijk. Rekenregel: minstens € 35 per uur bij de duur in de planner. Prijzen zijn incl. 21 % btw. Nog te bevestigen: duurtijden, vooral van de nieuwe beurten. Verplaatsingsregel bevestigd door Simon (10 december 2026): gratis binnen 25 km over de weg, daarna € 0,50 per extra km, heen en terug. Niet op de openbare weg. Prijsplan met bezettingsregels: prijsplan-apex-detailing.pdf in de projectbestanden (de tarieven daarin zijn van 8 december en dus verouderd).
- [x] **Werkuren**: maandag tot vrijdag, 8 tot 18 uur. Daarbuiten kan het aan 200 % van het uurtarief.
- [x] **Vertrekpunt**: de gratis zone van 25 km wordt gemeten vanaf Sint-Eloois-Winkel, Kapelstraat 38 (bevestigd door Simon, 8 december 2026; straat 16 december 2026), `site.vertrekpunt` in `src/config.ts`.
- [x] **Contact**: de teksten zeggen nu "mail naar info@apexdetailing.be of stuur een WhatsApp of bel naar 0495 81 60 07" (10 december 2026).
- [x] **Betaalmiddelen**: overschrijving en Payconiq, geen kaart (Simon, 10 december 2026; vraag "Hoe betaal ik?").
- [x] **Water en stroom**: de ploeg brengt eigen water en stroom mee (Simon, 10 december 2026). De vraag naar kraan en stopcontact is uit de planner gehaald; de teksten zeggen dat we het zelf meebrengen.
- [ ] **Stadspagina's**: teksten nalezen. De tekst voor Roeselare zegt dat de ploeg vanuit Sint-Eloois-Winkel vertrekt. Sinds 8 december 2026 zijn er 13 stadspagina's (nieuw: Izegem, Tielt, Ieper, Torhout, Waregem, Menen, Knokke-Heist, Deinze). Izegem zegt "geen verplaatsing"; klopt dat met de echte vertrekplaats?
- [ ] **Tips** (/tips/, `src/data/tips.ts`): zes artikels nalezen. Nieuwe artikels toevoegen kan in hetzelfde bestand.
- [x] **Aanspreekvorm**: "je" (jonger publiek).
- [x] **Pagina voor bedrijven** (/bedrijven/, live 14 december 2026, prijzen bevestigd door Simon): prijzen per wagen **exclusief btw** (onderhoudswas 45/55, binnen en buiten 69/79, grondige beurt 139/159, personenwagen/bestelwagen), minimum 3 wagens per ronde, maandelijks opzegbaar, proefronde, één maandfactuur. Aanpassen in `src/data/bedrijven.ts`. Offertes komen per mail binnen op MAIL_TO (zelfde Resend-instellingen, geen nieuwe variabelen). Overzicht klantgroepen en zoektermen: https://claude.ai/artifact/GbCnYcy8YtsX42W9goMogq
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
- [ ] Tijdsloten uit Workshop: na publicatie van de functie `service-timings` in APEX Workshop hetzelfde geheim (minstens 32 tekens) zetten als `SERVICE_TIMINGS_KEY` in Workshop en als secret `WORKSHOP_TIJDEN_SLEUTEL` in Cloudflare. In Workshop ook `SERVICE_TIMINGS_WORKSHOP_ID` zetten. Overzicht: `/beheer/?tijden`. Tot dan, en bij minder dan 5 metingen per dienst, gelden de schattingen in `src/lib/planning.js` (`DUUR`).
- [ ] Planningsregels nakijken in `src/lib/planning.js` (PLAATSHOUDER: o.a. 30 min verplaatsing tussen klanten, doorwerken tot 22 uur, boeken vanaf morgen tot 6 weken vooruit, één ploeg tegelijk).
- [x] Mails bij een boeking (naar het team en de klant, met agenda-bijlage) werken (Resend ingesteld op 10 december 2026).

### Beveiliging van /beheer/
- [ ] 🔑 **Cloudflare Access** (Zero Trust, gratis tot 50 gebruikers) voor `/beheer/*` (niet voor `/api/agenda`, want agenda-apps kunnen niet inloggen): Zero Trust → Access → Applications → Add → Self-hosted, domein van de site met pad `beheer`, beleid "Allow" voor je eigen e-mailadres (inloggen met een code per mail). Het wachtwoord blijft als tweede slot. Zonder Access: minstens een rate-limitregel (Security → WAF → Rate limiting) op `/beheer/`, bv. 10 verzoeken per minuut per IP.
- [ ] `BEHEER_WACHTWOORD` van minstens 16 tekens.

### Domein wisselen
Alle canonical-links, de sitemap, robots.txt, schema.org en de deelafbeelding gebruiken één adres. Zo zet je het om:
1. Cloudflare → Workers & Pages → apex-detailing → Settings → Variables and Secrets → bij **Production** de variabele `SITE_URL` toevoegen of aanpassen (nu `https://apexdetailing.be`, zonder `/` op het einde).
2. Deployments → laatste deploy → ⋯ → **Retry deployment** (de waarde wordt bij het bouwen ingelezen).
3. Staat `SITE_URL` (of anders `site.url`) op een eigen domein, dan stuurt de site `apex-detailing-6xm.pages.dev` en de andere variant (met of zonder `www`) vanzelf met een 301 door naar dat domein (voorbeeldversies per branch niet). Het domein moet dus eerst als **Custom domain** gekoppeld zijn (Pages → Custom domains), anders wordt de site onbereikbaar.

### Overige

- [x] Resend-domein geverifieerd; in Cloudflare (Production) staan `RESEND_API_KEY` (secret), `MAIL_FROM` = `APEX Detailing <boekingen@send.apexdetailing.be>`, `MAIL_TO` = `info@apexdetailing.be` en `MAIL_BEVESTIGING=1`.
- [x] Planner live getest op 10 december 2026 (testboeking 23 december 16:00, "TEST Claude": annuleren in /beheer/ als dat nog niet gebeurd is).
- [ ] Optioneel: online agenda (Cal.com of Calendly). Link in `formulier.agendaUrl` en domein in `public/_headers`.

## 4. Lokaal gevonden worden (SEO)

In volgorde van impact. 🔑 = vraagt jouw eigen account of handeling; 🤖 = kan Claude doen.

- [x] **Eigen domein**: `apexdetailing.be` live sinds 9 december 2026 (www stuurt door naar het adres zonder www).
- [ ] 🔑 **Google Bedrijfsprofiel** als servicegebied-bedrijf rond Roeselare (adres verbergen, werkgebied West- en Oost-Vlaanderen), met foto's, diensten en prijzen. Bepaalt of je in Google Maps verschijnt. Link daarna in `site.profielen`.
- [ ] 🔑 **Reviews**: elke tevreden klant om een Google-review vragen. 🤖 Zodra het profiel bestaat: vaste reviewlink in de bevestigingsmail en op de site.
- [ ] 🔑🤖 **Google Search Console en Bing Webmaster Tools** (zie deel 0) instellen (zoals bij Collection Care) en `/sitemap.xml` indienen. Jij verifieert het domein, Claude helpt met de rest.
- [ ] 🔑🤖 **Eigen foto's**: echte voor-en-na's (zelfde hoek en licht, nummerplaat onleesbaar, toestemming klant), met beschrijvende bestandsnamen (bv. `polijsten-zwarte-bmw-roeselare.jpg`) en goede alt-teksten. Jij levert de foto's aan; Claude comprimeert ze, vervangt de stockfoto's en zet Realisaties weer aan in /beheer/.
- [ ] 🔑 **Vermeldingen en links**: link vanaf www.apexcollectioncare.be, vermeldingen in lokale gidsen (Gouden Gids, ondernemersverenigingen in Roeselare), samenwerkingen met garages of leasebedrijven. Overal dezelfde naam en hetzelfde werkgebied gebruiken.
- [ ] 🔑 Instagram en TikTok aanmaken; links in `site.profielen`.
- [ ] 🤖 **Snelheid en techniek**: Astro is al snel. Blijft zo zolang elke nieuwe foto gecomprimeerd wordt (WebP/AVIF, max. ± 200 kB). Na de livegang één keer meten met PageSpeed Insights.

## Kennismakingen van APEX Collection Care in deze agenda (16 december 2026)

- www.apexcollectioncare.be/afspraak/ plant kennismakingen via `/api/cc/beschikbaarheid` en `/api/cc/boeken` in dezelfde D1-agenda. Ze staan bruin in /beheer/ en heten "Collection Care: …". Verplaatsen en annuleren werkt zoals gewoonlijk; de klant krijgt dan een mail in Collection Care-stijl.
- Instellingen staan in `src/lib/merken.js` (duur, vanaf 9 uur, eerste boekbare dag twee werkdagen later, toegelaten websites). Geen nieuwe Cloudflare-variabelen nodig.
- Bezoeken bij bestaande klanten plan je zelf in op /beheer/ ("Bezoek inplannen"). Dat moment is dan bezet voor beide websites. De klant krijgt geen mail; verplaatsen en annuleren werkt zoals bij elke afspraak.
- [ ] 🔑 Duur van een kennismaking nakijken (nu 90 min; een kennismaking is altijd in persoon).
- Er loopt voorlopig nooit meer dan één afspraak tegelijk. Dubbel boeken komt er pas met een loods: dan één mobiele detailing en één detailing in de loods (Simon, 24 december 2026).
- Turnstile (als u het ooit aanzet) geldt niet voor deze kennismakingen; de limieten per bezoeker en per telefoonnummer wel.

## Afspraken bevestigen (24 december 2026)

- Een klant vraagt een moment aan. Dat moment is meteen vrijgehouden, maar de afspraak is pas definitief als jullie ze bevestigen in **/beheer/** (lijst "Te bevestigen" bovenaan, of de knop in de mail aan het team).
- De klant krijgt twee mails: eerst "nog te bevestigen", na jullie bevestiging "bevestigd" met de agendaknoppen. Bij weigeren krijgt de klant een mail dat het niet lukt.
- Verplaats je een aanvraag voor je ze bevestigt, dan staat in de bevestiging dat het moment anders is dan gevraagd.
- De site belooft een antwoord **binnen één werkdag**. Haal je dat niet, pas dan de tekst aan (zoek op "één werkdag").
- De prijs voor het gekozen wagenformaat wordt bij de aanvraag bewaard: een latere prijswijziging verandert niets voor wie al aanvroeg.
- Het e-mailadres is nu verplicht in de planner, anders kan de klant de bevestiging niet krijgen.
- Voorlopig niet aangeboden: keramische coating, ozonbehandeling en koplampen polijsten (Simon, 27 december 2026). Terug aanzetten: /beheer/ > Onderdelen. Ze staan standaard uit via `STANDAARD_UIT` in `src/lib/onderdelen.js`; haal een dienst daar ook weg als hij blijvend terugkomt.
- Vragen per dienst (bv. "Welke geur moet weg?" bij ozon) staan in `src/lib/extra-velden.js`.
- Hetzelfde geldt voor de kennismakingen van APEX Collection Care.
