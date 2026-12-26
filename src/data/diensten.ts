/**
 * Diensten. Elke dienst krijgt een eigen pagina op /diensten/<slug>/.
 * Prijzen en duur staan in src/lib/beurten.js: `vanaf` wordt daar afgeleid (kleine wagen).
 * De duur staat bewust nergens voor klanten (Simon, 24 december 2026).
 */
import { vanafVoor, prijsVan, bedragTekst } from '../lib/beurten.js';

const v = (dienst: string) => bedragTekst(vanafVoor(dienst));
const klein = (beurt: string) => bedragTekst(prijsVan(beurt, 'klein')!.bedrag);

export interface Dienst {
  slug: string;
  titel: string;
  /** Titel voor Google (± 50 tekens, merknaam komt er automatisch achter). */
  seoTitel: string;
  beschrijving: string;
  kort: string;
  /** Laagste prijs op de pagina, voor een kleine wagen. */
  vanaf: number;
  intro: string;
  inbegrepen: string[];
  voorWie: string[];
  vragen: { vraag: string; antwoord: string }[];
  /** Kleinere dienst die we apart tonen onder "Extra's" (koplampen, ozon, dashcam, lakcheck). */
  extra?: boolean;
}

export const diensten: Dienst[] = [
  {
    slug: 'exterieur-handwas',
    titel: 'Exterieur handwas',
    seoTitel: 'Mobiele handwas aan huis',
    beschrijving: `Veilige handwas bij jou thuis of op het werk in West- en Oost-Vlaanderen, van onderhoudswas tot dieptereiniging. Velgen en ramen inbegrepen. Vanaf ${v('exterieur-handwas')}.`,
    kort: 'Van onderhoudswas tot dieptereiniging van de lak, altijd met velgen, banden en ramen.',
    vanaf: vanafVoor('exterieur-handwas'),
    intro: 'Een wasstraat doet je lak geen goed: borstels laten fijne krasjes achter die je in de zon ziet als spinnenwebben. Wij wassen met de hand, met de twee-emmermethode en schone microvezel, bij jou voor de deur.',
    inbegrepen: [
      'Voorwas en handwas met CARPRO Reset',
      'Drogen met zachte droogdoeken',
      'Deurstijlen en deursponningen reinigen',
      'Velgen reinigen aan de zichtbare kant',
      'Banden reinigen en dressing aanbrengen',
      'Ramen apart gereinigd, streeploos',
      'Premium handwas: afwerking met HydrO2 Lite, water parelt van de lak',
      'Dieptereiniging: teer en vliegroest verwijderen, kleien waar nodig en Reload 2.0',
    ],
    voorWie: ['Wagens die regelmatig gewassen worden', 'Wie geen tijd heeft voor de wasstraat', 'Gecoate wagens die een veilige onderhoudswas nodig hebben'],
    vragen: [
      { vraag: 'Heb je water en stroom nodig?', antwoord: 'Nee. We hebben eigen water en stroom bij, dus een buitenkraan of stopcontact is niet nodig.' },
      { vraag: 'Mag dat op straat of op een parking?', antwoord: 'Op je oprit, een privéparking of de parking van je werk zeker. Op de openbare weg werken we niet.' },
    ],
  },
  {
    slug: 'interieurreiniging',
    titel: 'Interieurreiniging',
    seoTitel: 'Interieurreiniging van je wagen, aan huis',
    beschrijving: `Interieur van je wagen laten reinigen bij jou thuis: een gewone interieurkuis vanaf ${v('interieurreiniging')} of een dieptereiniging van zetels, tapijten en matten vanaf ${klein('interieurreiniging')}.`,
    kort: 'Een gewone interieurkuis, of een dieptereiniging van zetels, tapijten en matten.',
    vanaf: vanafVoor('interieurreiniging'),
    intro: 'Kruimels, vlekken, hondenhaar of gewoon een interieur dat weer fris moet ruiken. Kies een gewone interieurkuis om het bij te houden, of een dieptereiniging tot in de naden en kieren.',
    inbegrepen: [
      'Zetels, vloer, matten en lege koffer stofzuigen',
      'Dashboard, middenconsole en deurpanelen reinigen',
      'Ramen aan de binnenzijde',
      'Dieptereiniging: bekleding, tapijten en matten grondig gereinigd',
      'Dieptereiniging: naden en kieren met zachte borstels',
      'Dieptereiniging: vlekken gericht behandeld, afgestemd op stof of leder',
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
    beschrijving: `Volledige detailing aan huis: handwas, decontaminatie, interieur dieptereinigen en een beschermlaag. Mobiel in West- en Oost-Vlaanderen, vanaf ${v('volledige-detailing')}.`,
    kort: 'Binnen en buiten: handwas, lak decontamineren, interieur dieptereinigen en beschermen.',
    vanaf: vanafVoor('volledige-detailing'),
    intro: 'Onze populairste beurt. De wagen wordt binnen en buiten volledig aangepakt, inclusief het verwijderen van vastzittend vuil op de lak dat met wassen alleen niet weggaat.',
    inbegrepen: [
      'Handwas met velgen, banden, deurstijlen en ramen',
      'Interieur: stofzuigen en dieptereiniging van bekleding, tapijten en matten',
      'Lak decontamineren: vliegroest en teer van de lak halen',
      'Kleibehandeling waar nodig, voor een gladde lak',
      'Bescherming met Reload 2.0, tot 3 maanden',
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
    beschrijving: `Je wagen laten polijsten aan huis: wasstraatkrassen, hologrammen en doffe lak aangepakt in 1, 2 of 3 stappen. West- en Oost-Vlaanderen, vanaf ${v('polijsten')}.`,
    kort: 'Krassen van de wasstraat, hologrammen en doffe lak wegpolijsten.',
    vanaf: vanafVoor('polijsten'),
    intro: 'In de zon zie je ze: fijne cirkelkrasjes, doffe plekken, waas. Met de machine polijsten we een flinterdun laagje lak weg, zodat de lak weer diep glanst. We meten eerst de laagdikte, zodat er genoeg lak overblijft.',
    inbegrepen: [
      'Volledige handwas en decontaminatie',
      'Laagdiktemeting van de lak',
      'Afplakken van rubbers en kunststof',
      'Polijsten in 1, 2 of 3 stappen, naargelang de staat van de lak',
      'Bescherming met Reload 2.0 na het polijsten, tot 3 maanden',
      'Foto’s voor en na',
    ],
    voorWie: ['Donkere wagens met zichtbare krasjes', 'Wagens die je wilt verkopen', 'Als voorbereiding op een keramische coating'],
    vragen: [
      { vraag: 'Is polijsten hetzelfde als simoniseren of polieren?', antwoord: 'Polieren is een ander woord voor polijsten. Met simoniseren bedoelt men meestal de lak in de was zetten, vaak na het polijsten. Bij ons zit het allebei in de beurt: we polijsten de krasjes weg en sluiten af met een beschermlaag.' },
      { vraag: 'Gaan diepe krassen ook weg?', antwoord: 'Een kras waar je nagel in blijft haken, zit meestal door de blanke lak. Die wordt minder zichtbaar maar verdwijnt niet altijd. We tonen het je vooraf.' },
      { vraag: 'Hebben jullie een overdekte plek nodig?', antwoord: 'Ja, polijsten doen we liefst in een garage of carport, uit de felle zon en de regen.' },
    ],
  },
  {
    slug: 'keramische-coating',
    titel: 'Keramische coating',
    seoTitel: 'Keramische coating voor je wagen',
    beschrijving: `Keramische coating aan huis: jarenlange bescherming, diepe glans en makkelijker wassen. Inclusief polijstbeurt. West- en Oost-Vlaanderen, vanaf ${v('keramische-coating')}.`,
    kort: 'Polijsten en een harde, glanzende beschermlaag die jaren meegaat.',
    vanaf: vanafVoor('keramische-coating'),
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
    beschrijving: `Leasewagen inleveren zonder dure schadefactuur: wij reinigen binnen en buiten en polijsten lichte krasjes weg. Aan huis of op het werk, vanaf ${v('leasewagen-inleveren')}.`,
    kort: 'Binnen en buiten proper, lichte krasjes weg: zo vermijd je kosten bij het inleveren.',
    vanaf: vanafVoor('leasewagen-inleveren'),
    intro: 'Bij het inleveren van een leasewagen wordt hij nagekeken op vuil, vlekken en krassen. Een vuil interieur of een doffe plek kan een stevige factuur opleveren. Wij maken de wagen inleverklaar, bij jou thuis of op de parking van je werk.',
    inbegrepen: [
      'Volledige interieurreiniging, ook vlekken en geurtjes',
      'Handwas en decontaminatie',
      'Lichte krasjes op plekken die opvallen wegpolijsten',
      'Velgen grondig reinigen',
      'Foto’s van de staat na de beurt, handig bij de inspectie',
    ],
    voorWie: ['Bedrijfswagens aan het einde van het contract', 'Werkgevers met meerdere wagens'],
    vragen: [
      { vraag: 'Herstellen jullie ook deuken of steenslag?', antwoord: 'Nee, dat doen we niet zelf. We zeggen je wel wat we zien, zodat je het tijdig kunt laten herstellen.' },
    ],
  },
  // Extra's (14 december 2026, Simon): kleinere diensten met weinig investering, apart getoond onder "Extra's".
  // Zoektermen uit Google-autocomplete (nl, BE) op 14 december 2026; zie de PR voor het onderzoek.
  {
    slug: 'koplampen-polijsten',
    extra: true,
    titel: 'Koplampen polijsten',
    seoTitel: 'Koplampen laten polijsten aan huis',
    beschrijving: `Doffe, gele koplampen weer helder bij jou thuis: schuren, polijsten en een UV-coating tegen nieuwe vergeling. West- en Oost-Vlaanderen, vanaf ${v('koplampen-polijsten')} per paar.`,
    kort: 'Doffe, gele koplampen weer helder, met een UV-coating die ze zo houdt.',
    vanaf: vanafVoor('koplampen-polijsten'),
    intro: 'Doffe, gele koplampen maken een wagen ouder dan hij is en geven \'s avonds merkbaar minder licht. De oorzaak is de beschermlaag van het kunststof, die verweert door zon, strooizout en wasstraten. Wij schuren die laag weg, polijsten de koplampen weer helder en zetten er een nieuwe UV-coating op. Bij jou thuis.',
    inbegrepen: [
      'Rond de koplampen afplakken, zodat lak en rubbers veilig zijn',
      'De verweerde laag nat wegschuren, van grof naar fijn',
      'Machinaal polijsten tot de koplampen weer helder zijn',
      'UV-coating tegen nieuwe vergeling',
      'Foto voor en na, zodat je het verschil ziet',
    ],
    voorWie: ['Wagens van een jaar of vijf en ouder met gele of doffe koplampen', 'Voor de verkoop: een goedkope manier om je wagen jonger te laten ogen', 'Wie \'s avonds slecht ziet met de lichten aan'],
    vragen: [
      { vraag: 'Wat kost koplampen polijsten?', antwoord: `Vanaf ${v('koplampen-polijsten')} voor twee koplampen, inclusief UV-coating en btw. Combineer je het met een andere beurt, dan komen we in één keer langs.` },
      { vraag: 'Werkt koplampen polijsten met tandpasta of WD-40?', antwoord: 'Even. Tandpasta schuurt een beetje van de doffe laag weg, maar laat het kunststof onbeschermd achter, zodat het binnen enkele maanden opnieuw vergeelt. Wij zetten na het polijsten een UV-coating, zodat het resultaat veel langer blijft.' },
      { vraag: 'Krijgen jullie elke koplamp weer helder?', antwoord: 'De buitenkant bijna altijd. Zit er vocht of vuil aan de binnenkant van de koplamp, dan kunnen we daar niet bij. Dat zien we vooraf en dan zeggen we het je eerlijk.' },
    ],
  },
  {
    slug: 'ozonbehandeling-auto',
    extra: true,
    titel: 'Ozonbehandeling',
    seoTitel: 'Ozonbehandeling auto: rookgeur verwijderen',
    beschrijving: `Rookgeur, hondengeur of een muffe geur uit je auto met een ozonbehandeling aan huis. We breken de geur af in plaats van ze te maskeren. Vanaf ${v('ozonbehandeling-auto')}.`,
    kort: 'Rook-, dieren- of muffe geur echt weg, niet overgeparfumeerd.',
    vanaf: vanafVoor('ozonbehandeling-auto'),
    intro: 'Een luchtverfrisser verbergt een geur, ozon pakt ze aan. Ozon dringt door in de bekleding, de hemel en de luchtkanalen en breekt de geurdeeltjes daar af. Na de behandeling verluchten we de wagen tot er geen ozon meer in hangt. Het werkt het best na een grondige interieurreiniging: waar het vuil blijft zitten, komt de geur terug.',
    inbegrepen: [
      'Nakijken waar de geur vandaan komt',
      'Ozonbehandeling met de ventilatie op circulatie, zodat ook de luchtkanalen meedoen',
      'Niemand in de wagen tijdens de behandeling, ook geen dieren',
      'Grondig verluchten tot er geen ozon meer in hangt',
      'Advies als de geur een oorzaak heeft die ozon niet oplost, zoals vocht of een oude interieurfilter',
    ],
    voorWie: ['Een tweedehandswagen van een roker', 'Wagens met honden- of dierengeur', 'Een muffe geur na een lek of natte matten', 'Na een interieurreiniging, voor een volledig fris resultaat'],
    vragen: [
      { vraag: 'Is een ozonbehandeling in de auto gevaarlijk?', antwoord: 'Ozon is schadelijk om in te ademen. Daarom zit er tijdens de behandeling niemand in de wagen, en verluchten we hem grondig voor je instapt. Daarna is de ozon weg en rij je gewoon verder.' },
      { vraag: 'Kan ik een ozonbehandeling zelf doen?', antwoord: 'Je kan een ozonapparaat kopen of huren, maar de juiste tijd hangt af van de wagen en de geur. Te kort helpt niet, te lang is niet goed voor rubber en kunststof. Wij kennen de juiste instelling en verluchten goed na.' },
      { vraag: 'Wat kost een ozonbehandeling voor de auto?', antwoord: `Vanaf ${v('ozonbehandeling-auto')}, inclusief btw. Bij een sterke rookgeur raden we er een interieurreiniging bij aan, want de geur zit vooral in het vuil in de stof. Dan doen we beide in één bezoek.` },
      { vraag: 'Is de geur in één keer weg?', antwoord: 'Meestal wel. In een wagen waarin jaren gerookt is, kan een tweede behandeling nodig zijn. Dat zeggen we je eerlijk na de eerste.' },
    ],
  },
  {
    slug: 'dashcam-inbouwen',
    extra: true,
    titel: 'Dashcam inbouwen',
    seoTitel: 'Dashcam laten inbouwen aan huis',
    beschrijving: `Je dashcam vast ingebouwd bij jou thuis: kabels onzichtbaar weggewerkt en aangesloten op de zekeringkast, ook voor parkeerbewaking. Montage vanaf ${v('dashcam-inbouwen')}.`,
    kort: 'Kabels onzichtbaar weggewerkt en vast aangesloten, met parkeerbewaking.',
    vanaf: vanafVoor('dashcam-inbouwen'),
    intro: 'Een dashcam met een kabel naar de sigarettenaansteker hangt los en filmt niet als je wagen geparkeerd staat. Wij bouwen hem vast in: de kabel loopt onzichtbaar langs de hemel en de stijl naar de zekeringkast. Zo start hij vanzelf met de wagen en bewaakt hij ook als je geparkeerd staat, zonder je accu leeg te trekken.',
    inbegrepen: [
      'Plaats kiezen achter de binnenspiegel, buiten je zicht en binnen het bereik van de ruitenwissers',
      'Kabels wegwerken langs de hemel en de stijl, zonder iets te beschadigen',
      'Vaste aansluiting op de zekeringkast met een hardwire-kit',
      'Parkeerbewaking instellen, met beveiliging tegen een lege accu',
      'Alles testen en uitleggen hoe je de beelden terugvindt',
      'Achtercamera mee aansluiten als je dashcam er een heeft (kleine meerprijs)',
    ],
    voorWie: ['Wie bewijs wil bij een ongeval of aanrijding', 'Wagens die op straat of op een publieke parking staan', 'Wie al een dashcam kocht maar de kabels niet zelf wil wegwerken', 'Bedrijfswagens en taxi\'s'],
    vragen: [
      { vraag: 'Wat kost een dashcam laten inbouwen?', antwoord: `De montage kost vanaf ${v('dashcam-inbouwen')}, inclusief btw. De dashcam zelf zit er niet in. Heb je er al een, dan bouwen we die in. Heb je er nog geen, dan raden we je vooraf een goed model aan of brengen we er een mee, aan een prijs die we vooraf afspreken. Heeft je dashcam geen hardwire-kit, dan brengen we de juiste mee (meestal € 20 à € 30).` },
      { vraag: 'Mag een dashcam in België?', antwoord: 'Ja, voor eigen gebruik, bijvoorbeeld als bewijs bij een ongeval. De beelden vallen wel onder de privacyregels: bewaar ze niet langer dan nodig en zet ze niet online met herkenbare personen of nummerplaten. Een sticker op de wagen is niet verplicht.' },
      { vraag: 'Trekt de parkeerbewaking mijn accu leeg?', antwoord: 'Nee. De hardwire-kit zet de dashcam uit als de accuspanning te laag wordt, zodat je wagen altijd start.' },
      { vraag: 'Kan dat in elke wagen?', antwoord: 'Bijna altijd. Zit er achter de binnenspiegel al een camera of sensor van de wagen, dan zoeken we een plek die die niet stoort. Geef bij het boeken merk en model op, dan kijken we het vooraf na.' },
    ],
  },
  {
    slug: 'tweedehands-auto-checken',
    extra: true,
    titel: 'Lakcheck tweedehandswagen',
    seoTitel: 'Tweedehands auto laten checken: lakdikte meten',
    beschrijving: `Een tweedehandswagen op het oog? Wij meten de lakdikte van elk paneel, zoeken sporen van schadeherstel en lezen foutcodes uit. Ter plaatse, vanaf ${v('tweedehands-auto-checken')}.`,
    kort: 'Elk paneel gemeten: weet vóór je koopt of de wagen overgespoten of hersteld is.',
    vanaf: vanafVoor('tweedehands-auto-checken'),
    intro: 'Een glanzende advertentie zegt weinig over het verleden van een wagen. Met een lakdiktemeter meten we elk paneel: is de lak ergens dikker, dan is dat deel overgespoten of hersteld, vaak na een aanrijding. We komen naar de wagen, bij jou of bij de verkoper, en je krijgt een kort verslag met foto\'s. Zo weet je waar je aan toe bent voor je de prijs afspreekt.',
    inbegrepen: [
      'Lakdikte meten op elk paneel, ook dorpels, stijlen en dak',
      'Zoeken naar kleurverschil, ongelijke spleten, overspuitranden en vervangen ruiten',
      'Banden (profiel en ouderdom), velgen en lichten nakijken',
      'Foutcodes uitlezen via de diagnosestekker',
      'Staat van het interieur: slijtage, geur en vocht',
      'Kort verslag met metingen en foto\'s, dezelfde dag',
    ],
    voorWie: ['Wie een occasie koopt bij een particulier', 'Een tweedehandswagen bij een handelaar, voor je tekent', 'Een leasewagen die je overneemt'],
    vragen: [
      { vraag: 'Is dit een aankoopkeuring?', antwoord: 'Nee. We controleren carrosserie, lak, banden en interieur en lezen de foutcodes uit, maar we testen motor, remmen en ophanging niet op een brug. Een volledige technische aankoopkeuring doe je in een keuringscentrum of garage. Onze lakcheck is sneller, goedkoper en komt naar de wagen toe.' },
      { vraag: 'Wat kost het om een tweedehands auto te laten checken?', antwoord: `Vanaf ${v('tweedehands-auto-checken')}, inclusief btw. Staat de wagen verder weg, dan geldt de gewone verplaatsingsregel van onze prijzenpagina.` },
      { vraag: 'Kunnen jullie bij de verkoper langsgaan?', antwoord: 'Ja, als de verkoper akkoord gaat. Spreek een moment af en geef het adres van de wagen op bij het boeken. Je mag erbij zijn, maar het hoeft niet: je krijgt het verslag met foto\'s.' },
      { vraag: 'Wat betekent een dikkere lak?', antwoord: 'Fabriekslak is meestal ongeveer 80 tot 180 micron dik. Ligt een paneel duidelijk hoger, dan is het overgespoten. Vanaf ongeveer 300 micron zit er vaak plamuur onder, een teken van schadeherstel. Een overgespoten deel is niet altijd erg, maar je wil het weten voor je de prijs afspreekt.' },
    ],
  },
];

/** De zes hoofdbeurten (zonder extra's). */
export const pakketten = diensten.filter((d) => !d.extra);
/** Kleinere extra diensten. */
export const extras = diensten.filter((d) => d.extra);

export const vindDienst = (slug: string) => diensten.find((d) => d.slug === slug);
