/**
 * Landingspagina /bedrijven/: vaste poetsbeurten voor bedrijfswagens en bestelwagens op het bedrijfsterrein.
 * Doelgroep en zoektermen: zie het overzicht "Klantgroepen en zoektermen APEX Detailing" (14 december 2026).
 *
 * Prijzen en richttijden verhoogd op 24 december 2026 (vorige prijzen bevestigd door Simon op 14 december 2026).
 * Bedrijfsprijzen staan EXCLUSIEF btw (zo vergelijken bedrijven), per wagen, per beurt.
 * Rekenregel (zoals bij de particuliere prijzen): minstens € 35 per uur incl. btw, dus ca. € 29 excl. btw,
 * met minder verplaatsing en opstarttijd per wagen omdat we meerdere wagens op één plek doen.
 */
export interface Formule {
  slug: string;
  titel: string;
  kort: string;
  /** Vanaf-prijs per wagen excl. btw. */
  personenwagen: number;
  bestelwagen: number;
  /** Richttijd per wagen, enkel voor onze planning: niet tonen op de site. */
  duur: string;
  inbegrepen: string[];
  ritme: string;
}

export const vloot = {
  /** Minimum aantal wagens per ronde op hetzelfde adres. Minder wagens = gewone particuliere prijzen. */
  minimumWagens: 3,
  /** Gratis verplaatsing geldt zoals op de rest van de site (prijzen.gratisKm vanaf site.vertrekpunt); daarbuiten één keer per ronde, niet per wagen. */
  formules: [
    {
      slug: 'buitenwas',
      titel: 'Onderhoudswas buiten',
      kort: 'De wagen weer representatief: carrosserie, velgen en ramen.',
      personenwagen: 45,
      bestelwagen: 55,
      duur: 'ca. 1 uur per wagen',
      inbegrepen: ['Voorwas met actief schuim', 'Handwas, geen borstels', 'Velgen en banden', 'Ramen en spiegels buiten', 'Drogen, geen kalkvlekken'],
      ritme: 'Wekelijks, om de twee weken of maandelijks',
    },
    {
      slug: 'binnen-buiten',
      titel: 'Binnen en buiten',
      kort: 'Onze populairste formule voor bedrijven: handwas plus een snelle interieurbeurt.',
      personenwagen: 59,
      bestelwagen: 69,
      duur: 'ca. 1,5 uur per wagen',
      inbegrepen: ['Alles van de onderhoudswas', 'Stofzuigen van zetels, matten en koffer of laadruimte', 'Dashboard, stuur en deurpanelen afnemen', 'Ramen binnen', 'Rubberen matten reinigen'],
      ritme: 'Om de twee weken of maandelijks',
    },
    {
      slug: 'grondig',
      titel: 'Grondige beurt',
      kort: 'Eén keer per kwartaal alles dieptereinigen, zodat de wagen zijn waarde houdt.',
      personenwagen: 129,
      bestelwagen: 149,
      duur: 'ca. 3,5 uur per wagen',
      inbegrepen: ['Alles van binnen en buiten', 'Zetels en tapijten shampooën en extraheren', 'Teer en vliegroest van de lak', 'Beschermlaag (sealant) op de lak', 'Korte nota per wagen met schade of slijtage die we zien'],
      ritme: 'Per kwartaal of per halfjaar, of eenmalig',
    },
  ] satisfies Formule[],
  /** Rekenvoorbeeld op de pagina: zoveel bestelwagens, deze formule, zo vaak per maand. */
  voorbeeld: { wagens: 6, formule: 'binnen-buiten', perMaand: 1 },
};

/** Sectoren op de pagina. Woorden die Belgen intypen ("kuisen", "camionette") staan er bewust in. */
export const sectoren = [
  { titel: 'Aannemers en installateurs', tekst: 'Bestelwagens en camionettes van elektriciens, loodgieters, schilders en dakwerkers. Werfstof en modder eraf, laadruimte uitgekuist.' },
  { titel: 'Bedrijven met salaris- of leasewagens', tekst: 'We poetsen de wagens van je medewerkers op de bedrijfsparking terwijl zij werken. Een personeelsvoordeel dat ze elke week zien.' },
  { titel: 'Koeriers, thuiszorg en service', tekst: 'Wagens die de hele dag bij klanten voor de deur staan. Een propere wagen is je eerste indruk.' },
  { titel: 'Taxi, rijscholen en deelwagens', tekst: 'Wagens met veel verschillende inzittenden. Een vast ritme houdt het interieur fris en verzorgd.' },
];

export const bedrijfsVragen = [
  { vraag: 'Moeten we water of stroom voorzien?', antwoord: 'Nee. We brengen eigen water en stroom mee. We hebben enkel een plek op je eigen terrein of een privéparking nodig; op de openbare weg werken we niet.' },
  { vraag: 'Hoeveel wagens moeten het minstens zijn?', antwoord: `Vanaf ${vloot.minimumWagens} wagens op hetzelfde adres gelden de bedrijfsprijzen. Voor één of twee wagens kan je gewoon een afspraak plannen aan de gewone prijzen.` },
  { vraag: 'Moeten de wagens de hele dag stilstaan?', antwoord: 'Nee. We spreken een vaste dag en volgorde af, bijvoorbeeld de wagens die op dinsdagvoormiddag op het terrein staan. Rijdt er een weg, dan nemen we hem de volgende ronde mee.' },
  { vraag: 'Hoe wordt er gefactureerd?', antwoord: 'Eén factuur per maand op naam van je bedrijf, met het btw-bedrag apart, per wagen en per beurt. Betalen kan met een overschrijving of Payconiq.' },
  { vraag: 'Zitten we vast aan een contract?', antwoord: 'Nee. We starten met een proefronde. Daarna spreken we een ritme af dat je per maand kan aanpassen of stopzetten.' },
  { vraag: 'Wat als het regent of vriest?', antwoord: 'Bij lichte regen werken we gewoon door, het resultaat blijft goed. Bij vorst of storm verplaatsen we de ronde naar de eerstvolgende goede dag en laten we je dat vooraf weten.' },
  { vraag: 'Kunnen jullie ook leasewagens inleverklaar maken?', antwoord: 'Ja. Komt een leasecontract ten einde, dan maken we die wagen tijdens de ronde volledig inleverklaar. Zie onze beurt leasewagen inleverklaar.' },
];
