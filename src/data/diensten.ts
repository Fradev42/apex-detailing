/**
 * Diensten. Elke dienst krijgt een eigen pagina op /diensten/<slug>/.
 * Vanaf-prijzen herzien op 8 december 2026 na concurrentieonderzoek (zie prijsplan-apex-detailing.pdf):
 * elke dienst levert minstens ca. € 37 per uur op bij de duur in src/lib/planning.js (DUUR).
 * PLAATSHOUDER: duurtijden blijven schattingen; pas prijs en DUUR samen aan.
 */
export interface Dienst {
  slug: string;
  titel: string;
  /** Titel voor Google (± 50 tekens, merknaam komt er automatisch achter). */
  seoTitel: string;
  beschrijving: string;
  kort: string;
  vanaf: number;
  duur: string;
  intro: string;
  inbegrepen: string[];
  voorWie: string[];
  vragen: { vraag: string; antwoord: string }[];
}

export const diensten: Dienst[] = [
  {
    slug: 'exterieur-handwas',
    titel: 'Exterieur handwas',
    seoTitel: 'Mobiele handwas aan huis',
    beschrijving: 'Veilige handwas van je wagen bij jou thuis of op het werk in West- en Oost-Vlaanderen. Velgen, ramen en een beschermlaag inbegrepen. Vanaf € 65.',
    kort: 'Grondige, krasvrije handwas met velgen, ramen en een beschermlaag.',
    vanaf: 65,
    duur: '1 tot 1,5 uur',
    intro: 'Een wasstraat doet je lak geen goed: borstels laten fijne krasjes achter die je in de zon ziet als spinnenwebben. Wij wassen met de hand, met de twee-emmermethode en schone microvezel, bij jou voor de deur.',
    inbegrepen: [
      'Voorwas met actief schuim',
      'Handwas met twee emmers en schone washandschoenen',
      'Velgen, banden en wielkasten reinigen',
      'Drogen met zachte droogdoeken en lucht',
      'Ramen binnen en buiten streepvrij',
      'Snelle beschermlaag (sealant) voor glans en waterafstoting',
      'Banden zwarten',
    ],
    voorWie: ['Wagens die regelmatig gewassen worden', 'Wie geen tijd heeft voor de wasstraat', 'Gecoate wagens die een veilige onderhoudswas nodig hebben'],
    vragen: [
      { vraag: 'Heb je water en stroom nodig?', antwoord: 'Liefst wel: een buitenkraan en een stopcontact binnen 25 meter. Heb je die niet, zeg het ons bij de aanvraag, dan zoeken we samen een oplossing.' },
      { vraag: 'Mag dat op straat of op een parking?', antwoord: 'Op je oprit of op een privéparking zeker. Op de openbare weg hangt het af van de gemeente; we bekijken het vooraf met jou.' },
    ],
  },
  {
    slug: 'interieurreiniging',
    titel: 'Interieurreiniging',
    seoTitel: 'Interieurreiniging van je wagen, aan huis',
    beschrijving: 'Interieur van je wagen dieptereinigen bij jou thuis: stofzuigen, zetels en tapijten shampooën, leder reinigen en verzorgen. West- en Oost-Vlaanderen, vanaf € 109.',
    kort: 'Stofzuigen, zetels en matten shampooën, leder en kunststof reinigen en verzorgen.',
    vanaf: 109,
    duur: '2 tot 3 uur',
    intro: 'Kruimels, vlekken, hondenhaar of gewoon een interieur dat weer fris moet ruiken. Wij reinigen elk hoekje, van de naden van de zetels tot de luchtroosters.',
    inbegrepen: [
      'Grondig stofzuigen, ook onder de zetels en in de koffer',
      'Stoffen zetels en tapijten shampooën en extraheren',
      'Leder reinigen en voeden',
      'Dashboard, deurpanelen en middenconsole reinigen, mat afgewerkt',
      'Luchtroosters, naden en knoppen met zachte borstels',
      'Ramen binnen streepvrij',
      'Deurstijlen en dorpels',
    ],
    voorWie: ['Gezinswagens met kinderen of huisdieren', 'Wagens die je wilt verkopen', 'Iedereen die het interieur weer als nieuw wil'],
    vragen: [
      { vraag: 'Hoe lang moeten de zetels drogen?', antwoord: 'Na het extraheren zijn stoffen zetels meestal binnen enkele uren droog. Laat bij mooi weer de ramen even op een kier.' },
      { vraag: 'Krijgen jullie elke vlek weg?', antwoord: 'De meeste wel. Oude vlekken van koffie, inkt of verf soms niet volledig. We zeggen je vooraf eerlijk wat haalbaar is.' },
    ],
  },
  {
    slug: 'volledige-detailing',
    titel: 'Volledige detailing',
    seoTitel: 'Volledige detailing binnen en buiten',
    beschrijving: 'Volledige detailing aan huis: handwas, decontaminatie, interieur dieptereinigen en een beschermlaag. Mobiel in West- en Oost-Vlaanderen, vanaf € 189.',
    kort: 'Binnen en buiten: handwas, lak ontsmetten, interieur dieptereinigen en beschermen.',
    vanaf: 189,
    duur: '4 tot 5 uur',
    intro: 'Onze populairste beurt. De wagen wordt binnen en buiten volledig aangepakt, inclusief het verwijderen van vastzittend vuil op de lak dat met wassen alleen niet weggaat.',
    inbegrepen: [
      'Alles van de exterieur handwas',
      'Alles van de interieurreiniging',
      'Lak ontsmetten: vliegroest en teer verwijderen',
      'Kleibehandeling voor een gladde lak',
      'Beschermlaag die tot 3 maanden meegaat',
      'Motorruimte afstoffen (op vraag)',
    ],
    voorWie: ['Een jaarlijkse grote beurt', 'Voor de verkoop van je wagen', 'Na de winter of voor de vakantie'],
    vragen: [
      { vraag: 'Is dit hetzelfde als polijsten?', antwoord: 'Nee. Bij een volledige detailing reinigen en beschermen we. Polijsten haalt krassen en doffe plekken uit de lak; dat is een aparte dienst.' },
    ],
  },
  {
    slug: 'polijsten',
    titel: 'Polijsten en lakcorrectie',
    seoTitel: 'Wagen laten polijsten, aan huis',
    beschrijving: 'Je wagen laten polijsten aan huis: wasstraatkrassen, hologrammen en doffe lak verwijderen. Een- of tweestaps lakcorrectie in West- en Oost-Vlaanderen, vanaf € 299.',
    kort: 'Krassen van de wasstraat, hologrammen en doffe lak wegpolijsten.',
    vanaf: 299,
    duur: '6 tot 12 uur, soms over twee dagen',
    intro: 'In de zon zie je ze: fijne cirkelkrasjes, doffe plekken, waas. Met de machine polijsten we een flinterdun laagje lak weg, zodat de lak weer diep glanst. We meten eerst de laagdikte, zodat er genoeg lak overblijft.',
    inbegrepen: [
      'Volledige handwas en decontaminatie',
      'Laagdiktemeting van de lak',
      'Afplakken van rubbers en kunststof',
      'Eenstaps polijstbeurt (vanaf € 299) of tweestaps correctie (vanaf € 449)',
      'Beschermlaag of wax na het polijsten',
      'Foto’s voor en na',
    ],
    voorWie: ['Donkere wagens met zichtbare krasjes', 'Wagens die je wilt verkopen', 'Als voorbereiding op een keramische coating'],
    vragen: [
      { vraag: 'Gaan diepe krassen ook weg?', antwoord: 'Een kras waar je nagel in blijft haken, zit meestal door de blanke lak. Die wordt minder zichtbaar maar verdwijnt niet altijd. We tonen het je vooraf.' },
      { vraag: 'Hebben jullie een overdekte plek nodig?', antwoord: 'Ja, polijsten doen we liefst in een garage of carport, uit de felle zon en de regen.' },
    ],
  },
  {
    slug: 'keramische-coating',
    titel: 'Keramische coating',
    seoTitel: 'Keramische coating voor je wagen',
    beschrijving: 'Keramische coating aan huis: jarenlange bescherming, diepe glans en makkelijker wassen. Inclusief polijstbeurt. West- en Oost-Vlaanderen, vanaf € 549.',
    kort: 'Polijsten en een harde, glanzende beschermlaag die jaren meegaat.',
    vanaf: 549,
    duur: '1 à 2 dagen',
    intro: 'Een keramische coating is een harde, glasachtige laag op de lak. Vuil hecht minder, water parelt eraf en de glans blijft jaren. Omdat de coating alles vastzet wat eronder zit, polijsten we de lak er altijd eerst voor.',
    inbegrepen: [
      'Volledige handwas en decontaminatie',
      'Eenstaps polijstbeurt (tweestaps tegen meerprijs)',
      'Lak ontvetten zodat de coating goed hecht',
      'Keramische coating op lak (velgen en ramen als optie)',
      'Uithardingstijd en uitleg over het onderhoud',
      'Certificaat met datum en product',
    ],
    voorWie: ['Nieuwe of pas gepolijste wagens', 'Wie minder tijd wil steken in wassen', 'Leasewagens die mooi ingeleverd moeten worden'],
    vragen: [
      { vraag: 'Hoe lang gaat een coating mee?', antwoord: 'Afhankelijk van het product en het onderhoud 2 tot 5 jaar. Een onderhoudswas om de 4 tot 6 weken helpt het meest.' },
      { vraag: 'Moet de wagen binnen staan?', antwoord: 'De eerste 12 tot 24 uur liefst wel, droog en uit de regen. Daarna kan hij gewoon buiten.' },
    ],
  },
  {
    slug: 'leasewagen-inleveren',
    titel: 'Leasewagen inleverklaar',
    seoTitel: 'Leasewagen inleverklaar maken',
    beschrijving: 'Leasewagen inleveren zonder dure schadefactuur: wij reinigen binnen en buiten en polijsten lichte krasjes weg. Aan huis of op het werk, vanaf € 199.',
    kort: 'Binnen en buiten proper, lichte krasjes weg: zo vermijd je kosten bij het inleveren.',
    vanaf: 199,
    duur: '4 tot 6 uur',
    intro: 'Bij het inleveren van een leasewagen wordt hij nagekeken op vuil, vlekken en krassen. Een vuil interieur of een doffe plek kan een stevige factuur opleveren. Wij maken de wagen inleverklaar, bij jou thuis of op de parking van je werk.',
    inbegrepen: [
      'Volledige interieurreiniging, ook vlekken en geurtjes',
      'Handwas en decontaminatie',
      'Lichte krasjes op plekken die opvallen wegpolijsten',
      'Velgen grondig reinigen',
      'Foto’s van de staat na de beurt, handig bij de inspectie',
    ],
    voorWie: ['Bedrijfswagens aan het einde van het contract', 'Werkgevers met meerdere wagens (vraag een prijs per vloot)'],
    vragen: [
      { vraag: 'Herstellen jullie ook deuken of steenslag?', antwoord: 'Nee, dat doen we niet zelf. We zeggen je wel wat we zien, zodat je het tijdig kunt laten herstellen.' },
    ],
  },
];

export const vindDienst = (slug: string) => diensten.find((d) => d.slug === slug);
