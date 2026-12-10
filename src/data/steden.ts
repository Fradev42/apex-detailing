/**
 * Stadspagina's op /werkgebied/<slug>/. West-Vlaanderen eerst, daarna Oost-Vlaanderen.
 * Elke pagina heeft eigen tekst: Google waardeert geen kopieën met enkel een andere stadsnaam.
 * Een stad toevoegen = hier een blok toevoegen; de pagina, het overzicht en de sitemap volgen vanzelf.
 */
import { prijzen, vraagHetTekst, kmTekst as km } from '../config';

export interface Stad {
  slug: string;
  naam: string;
  provincie: 'West-Vlaanderen' | 'Oost-Vlaanderen';
  intro: string;
  omgeving: string[];
  lokaal: string;
  /** Extra alinea's met lokale uitleg (wat speelt er in deze stad, welke dienst past). */
  tekst?: string[];
  /** Vragen die mensen uit deze stad stellen. Worden ook als FAQ-schema getoond. */
  vragen?: { vraag: string; antwoord: string }[];
  /** Slugs van tips op /tips/ die hier passen. */
  tips?: string[];
}

export const steden: Stad[] = [
  {
    slug: 'brugge',
    naam: 'Brugge',
    provincie: 'West-Vlaanderen',
    intro: 'In Brugge is een wasstraat niet altijd om de hoek, en in de binnenstad parkeer je zelden voor de deur. Daarom komen wij naar jou: naar je oprit in Sint-Kruis of Assebroek, of naar de parking van je werk.',
    omgeving: ['Sint-Andries', 'Sint-Michiels', 'Assebroek', 'Sint-Kruis', 'Oostkamp', 'Jabbeke', 'Zedelgem', 'Beernem', 'Damme'],
    tekst: ['In Brugge rijd je vaak korte ritten over kasseien en staat de wagen in een smalle straat of een ondergrondse parking. Remstof en straatvuil zetten zich vast op de velgen en onderaan de deuren. Bij onze handwas reinigen we velgen en dorpels met aparte borstels en emmers, zodat dat vuil nooit op de lak terechtkomt. Wil je minder vaak wassen, dan is een keramische coating de oplossing.'],
    tips: ['keramische-coating-of-wax', 'krassen-wasstraat-verwijderen'],
    vragen: [
      { vraag: 'Kunnen jullie in de Brugse binnenstad werken?', antwoord: 'Op de openbare weg werken we niet. Op een privéparking, binnenkoer of in een garage meestal wel. Zet bij je afspraak in het vak “Nog iets dat we moeten weten?” waar de wagen staat, dan kijken we of het past.' },
      { vraag: 'Betaal ik verplaatsingskosten in Brugge?', antwoord: `Ja. Brugge ligt buiten onze gratis zone van ${prijzen.gratisKm} km rond Sint-Eloois-Winkel: voor de kilometers daarbuiten rekenen we ${km}. Dat zeggen we je vooraf.` },
      { vraag: 'Komen jullie ook naar Oostkamp, Jabbeke en Damme?', antwoord: 'Ja, ook naar Sint-Andries, Sint-Michiels, Assebroek, Sint-Kruis, Oostkamp, Jabbeke, Zedelgem, Beernem en Damme. Plan online en vul je adres in.' },
    ],
    lokaal: `Woon je in de binnenstad zonder eigen oprit? ${vraagHetTekst}, dan kijken we samen of het op een privéparking of bij jou op het werk kan.`,
  },
  {
    slug: 'kortrijk',
    naam: 'Kortrijk',
    provincie: 'West-Vlaanderen',
    intro: 'In en rond Kortrijk werken we voor particulieren en voor bedrijven met bedrijfswagens. Een interieurbeurt op de bedrijfsparking terwijl je aan het werk bent: je merkt er niets van, tot je instapt.',
    omgeving: ['Heule', 'Bissegem', 'Marke', 'Kuurne', 'Harelbeke', 'Wevelgem', 'Zwevegem', 'Deerlijk', 'Menen'],
    tekst: ['Veel bedrijven rond Kortrijk werken met leasewagens. Aan het einde van het contract wordt de wagen streng nagekeken, en een vuil interieur of doffe lak kan een flinke factuur opleveren. Wij maken leasewagens inleverklaar op de parking van het bedrijf, zonder dat je medewerker een halve dag kwijt is.'],
    tips: ['leasewagen-inleveren-tips', 'wat-kost-auto-laten-poetsen'],
    vragen: [
      { vraag: 'Kunnen jullie meerdere bedrijfswagens in Kortrijk op één dag doen?', antwoord: 'Ja. We werken op je bedrijfsparking terwijl je medewerkers aan het werk zijn. Voor meerdere wagens op dezelfde dag of een vaste dag per maand spreken we graag vooraf een prijs af.' },
      { vraag: 'Komen jullie ook naar Kuurne, Harelbeke en Wevelgem?', antwoord: 'Ja, ook naar Heule, Bissegem, Marke, Kuurne, Harelbeke, Wevelgem, Zwevegem en Deerlijk. Plan online en vul je adres in.' },
    ],
    lokaal: `Heb je in de regio Kortrijk meerdere bedrijfswagens? ${vraagHetTekst}, dan spreken we een vaste dag per maand af voor je vloot.`,
  },
  {
    slug: 'roeselare',
    naam: 'Roeselare',
    provincie: 'West-Vlaanderen',
    intro: `Roeselare ligt centraal in ons werkgebied, dicht bij ons vertrekpunt in Sint-Eloois-Winkel. Roeselare en de meeste dorpen errond liggen binnen de gratis zone van ${prijzen.gratisKm} km.`,
    omgeving: ['Rumbeke', 'Beveren (Roeselare)', 'Oekene', 'Izegem', 'Ledegem', 'Moorslede', 'Hooglede', 'Staden', 'Lichtervelde'],
    tekst: ['Omdat we vlak bij Roeselare vertrekken, plannen we hier makkelijk een kortere beurt in, zoals een handwas van een tot anderhalf uur of een interieurbeurt na de vakantie. Zo hoef je niet te wachten tot je wagen echt vuil is: een korte beurt om de paar weken voorkomt dat vuil zich vastzet in de lak en de zetels.'],
    tips: ['krassen-wasstraat-verwijderen', 'auto-strooizout-winter'],
    vragen: [
      { vraag: 'Betaal ik verplaatsingskosten in Roeselare?', antwoord: `Zelden. Roeselare ligt dicht bij ons vertrekpunt in Sint-Eloois-Winkel, dus de stad en de meeste dorpen errond liggen binnen de gratis zone van ${prijzen.gratisKm} km.` },
      { vraag: 'Wat hebben jullie nodig om bij mij thuis te werken?', antwoord: 'Een plek waar de wagen kan staan en waar we rond kunnen lopen. Een kraan en een stopcontact in de buurt helpen; is dat er niet, zet het dan bij je afspraak in het vak “Nog iets dat we moeten weten?”.' },
    ],
    lokaal: 'Een handig ritme: een volledige beurt in het voorjaar en tussendoor om de maand een handwas.',
  },
  {
    slug: 'oostende',
    naam: 'Oostende',
    provincie: 'West-Vlaanderen',
    intro: 'Aan zee krijg je wagen het zwaarder te verduren: zout in de lucht, zand in het interieur en meeuwen die je lak niet sparen. Een goede beschermlaag of keramische coating maakt aan de kust echt een verschil.',
    omgeving: ['Mariakerke (Oostende)', 'Stene', 'Zandvoorde', 'Bredene', 'Middelkerke', 'De Haan', 'Gistel', 'Oudenburg'],
    tekst: ['Na een dag aan het strand zit het zand overal: in de matten, tussen de zetels en in de koffer. Dat fijne zand schuurt bij elke instap aan de stof en het leder. Bij een interieurreiniging zuigen we het ook uit de naden en de geleiders van de zetels. Buiten geven we de lak een beschermlaag, zodat zout uit de zeelucht minder hecht.'],
    tips: ['keramische-coating-of-wax', 'auto-strooizout-winter'],
    vragen: [
      { vraag: 'Hoe vaak was je een wagen aan de kust best?', antwoord: 'Vaker dan in het binnenland: om de twee tot drie weken, en zeker na een storm of in de winter. Zout en zand dat blijft liggen tast de lak en de velgen aan.' },
      { vraag: 'Betaal ik verplaatsingskosten aan de kust?', antwoord: `Ja. Oostende ligt buiten onze gratis zone van ${prijzen.gratisKm} km rond Sint-Eloois-Winkel: voor de kilometers daarbuiten rekenen we ${km}. Dat zeggen we je vooraf.` },
      { vraag: 'Komen jullie ook naar Bredene, De Haan en Middelkerke?', antwoord: 'Ja, ook naar Mariakerke, Stene, Zandvoorde, Bredene, Middelkerke, De Haan, Gistel en Oudenburg. Plan online en vul je adres in.' },
    ],
    lokaal: 'Heb je een tweede verblijf aan de kust? We kunnen de wagen ook daar onder handen nemen, terwijl je op het strand zit.',
  },
  {
    slug: 'gent',
    naam: 'Gent',
    provincie: 'Oost-Vlaanderen',
    intro: `We werken ook in Gent en omgeving. Ideaal voor wie in de stad woont en geen tijd of plek heeft om zelf de wagen te poetsen. Gent ligt buiten onze gratis zone van ${prijzen.gratisKm} km rond Sint-Eloois-Winkel: voor de kilometers daarbuiten rekenen we ${km}, en dat zeggen we je vooraf.`,
    omgeving: ['Zwijnaarde', 'Gentbrugge', 'Ledeberg', 'Sint-Martens-Latem', 'De Pinte', 'Merelbeke', 'Melle', 'Destelbergen', 'Lochristi'],
    tekst: ['In Gent staan veel wagens op straat of in een ondergrondse garage, en rijden ze kort en vaak. Daardoor bouwt vuil zich snel op, terwijl je zelf geen plek hebt om te poetsen. Wij werken op een privéparking, in je garage of op het werk, met eigen materiaal.'],
    tips: ['wat-kost-auto-laten-poetsen', 'auto-verkoopklaar-maken'],
    vragen: [
      { vraag: 'Kunnen jullie in een ondergrondse garage in Gent werken?', antwoord: 'Voor interieurwerk vaak wel, als er stroom is en de beheerder het toelaat. Voor een handwas hebben we water en afvoer nodig; zet bij je afspraak in het vak “Nog iets dat we moeten weten?” hoe het er staat.' },
      { vraag: 'Komen jullie ook naar Merelbeke, De Pinte en Destelbergen?', antwoord: 'Ja, ook naar Zwijnaarde, Gentbrugge, Ledeberg, Sint-Martens-Latem, De Pinte, Merelbeke, Melle, Destelbergen en Lochristi. Plan online en vul je adres in.' },
    ],
    lokaal: 'In de Gentse binnenstad werken we enkel op een privéparking of in een garage. Zet bij je afspraak in het vak “Nog iets dat we moeten weten?” waar de wagen staat.',
  },
  {
    slug: 'izegem',
    naam: 'Izegem',
    provincie: 'West-Vlaanderen',
    intro: 'Izegem ligt op een boogscheut van ons vertrekpunt in Sint-Eloois-Winkel, dus voor ons is het bijna thuis. Of je nu in het centrum woont, in Emelgem of in Kachtem: we komen naar je oprit of naar de parking van je werk, met eigen materiaal.',
    omgeving: ['Emelgem', 'Kachtem', 'Ingelmunster', 'Lendelede', 'Rumbeke', 'Oostrozebeke', 'Ardooie', 'Hulste'],
    lokaal: `Izegem ligt op minder dan ${prijzen.gratisKm} km van ons vertrekpunt in Sint-Eloois-Winkel, dus je betaalt hier geen verplaatsing.`,
    tekst: [
      'Veel mensen uit Izegem pendelen elke dag naar Roeselare of Kortrijk. Een wagen die zoveel kilometers maakt, krijgt veel te verduren: vliegjes en teer op de voorkant, remstof op de velgen, kruimels en zand in het interieur. Een volledige detailing een of twee keer per jaar, met tussendoor een handwas, houdt hem in topvorm.',
      'Werk je thuis of op een bedrijf in Izegem? Dan poetsen we de wagen terwijl jij aan het werk bent. Je hoeft nergens naartoe te rijden en geen uur in de wachtrij van de wasstraat te staan.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar een bedrijfsterrein in Izegem?', antwoord: 'Ja. Laat bij je afspraak weten waar de wagen staat en of er een kraan en een stopcontact in de buurt zijn. Voor meerdere wagens op dezelfde dag spreken we graag vooraf een prijs af.' },
    ],
    tips: ['wat-kost-auto-laten-poetsen', 'krassen-wasstraat-verwijderen'],
  },
  {
    slug: 'tielt',
    naam: 'Tielt',
    provincie: 'West-Vlaanderen',
    intro: 'Tielt ligt in het hart van West-Vlaanderen, tussen Roeselare en Gent. Sinds 2025 hoort ook Meulebeke bij de stad. We komen naar Tielt, Aarsele, Kanegem, Schuiferskapelle en Meulebeke, en naar de dorpen errond.',
    omgeving: ['Aarsele', 'Kanegem', 'Schuiferskapelle', 'Meulebeke', 'Pittem', 'Wingene', 'Ruiselede', 'Dentergem', 'Oostrozebeke'],
    lokaal: 'Woon je buiten het centrum, op een hoeve of aan een veldweg? Geen probleem: we hebben alleen een plek nodig waar de wagen kan staan, liefst met een kraan en een stopcontact in de buurt.',
    tekst: [
      'Rond Tielt rijd je vaak achter een tractor of over een modderige veldweg. Dat zand en die modder werken als schuurpapier als je ze in de wasstraat met borstels wegwrijft. Bij onze handwas weken we het vuil eerst los met actief schuim en spoelen we de wielkasten grondig uit, zodat er geen nieuwe krasjes bijkomen.',
      'Zit je lak al vol fijne cirkelkrasjes? Dan haalt een polijstbeurt de glans terug. Zie je ze vooral in de zon, dan is een eenstapsbeurt meestal genoeg.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar Meulebeke en Wingene?', antwoord: 'Ja, ook naar Meulebeke, Wingene, Ruiselede, Pittem en Dentergem. Plan gewoon online en vul je adres in.' },
    ],
    tips: ['krassen-wasstraat-verwijderen', 'auto-strooizout-winter'],
  },
  {
    slug: 'ieper',
    naam: 'Ieper',
    provincie: 'West-Vlaanderen',
    intro: 'In Ieper en de Westhoek rijd je veel: naar het werk in Kortrijk of Roeselare, over landelijke wegen en soms over de grens. Wij komen naar je toe in Ieper, de deelgemeenten en de dorpen errond.',
    omgeving: ['Zillebeke', 'Dikkebus', 'Vlamertinge', 'Boezinge', 'Zonnebeke', 'Langemark-Poelkapelle', 'Wervik', 'Heuvelland', 'Poperinge'],
    lokaal: `Woon je verder in de Westhoek, zoals in Poperinge of Heuvelland? Kies dan liefst een grotere beurt, zodat de verplaatsing de moeite loont. Ligt je adres verder dan ${prijzen.gratisKm} km over de weg van Sint-Eloois-Winkel, dan rekenen we voor de kilometers daarbuiten ${km}. Dat zeggen we je vooraf.`,
    tekst: [
      'In de Westhoek is de winter nat en modderig, en de wegen worden flink gestrooid. Zout en modder blijven hangen in de wielkasten, op de dorpels en aan de onderkant van de wagen. Wacht niet tot de lente om ze weg te wassen: hoe langer zout blijft zitten, hoe meer schade het doet.',
      'Een volledige detailing voor of na de winter, met een beschermlaag op de lak, maakt het verschil. Vuil hecht minder en de volgende wasbeurt gaat veel makkelijker.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar Poperinge of Heuvelland?', antwoord: `Ja. Voor de dorpen verder dan ${prijzen.gratisKm} km over de weg van Sint-Eloois-Winkel rekenen we voor de kilometers daarbuiten ${km}. Dat zeggen we je vooraf, zodat je niet verrast wordt.` },
    ],
    tips: ['auto-strooizout-winter', 'wat-kost-auto-laten-poetsen'],
  },
  {
    slug: 'torhout',
    naam: 'Torhout',
    provincie: 'West-Vlaanderen',
    intro: 'Torhout ligt tussen Brugge en Roeselare, met het bos van Wijnendale aan de rand van de stad. We komen naar Torhout, Wijnendale en de gemeenten errond, bij jou thuis of op het werk.',
    omgeving: ['Wijnendale', 'Lichtervelde', 'Kortemark', 'Ichtegem', 'Aartrijke', 'Zedelgem', 'Wingene', 'Koolskamp'],
    lokaal: `Wil je een vaste afspraak, bijvoorbeeld een handwas om de zes weken? ${vraagHetTekst}: zo kunnen we onze ritten in de regio Torhout slim combineren.`,
    tekst: [
      'Parkeer je onder bomen, in Wijnendale of in een groene straat, dan krijg je hars, stuifmeel en vogeluitwerpselen op de lak. Laat die niet te lang liggen: ze bijten in de blanke lak, zeker in de zomerzon, en laten doffe vlekken achter.',
      'Een keramische coating helpt: vuil hecht minder en vogeluitwerpselen spoel je er makkelijk af. Vlekken die al in de lak zitten, kunnen we vaak wegpolijsten.',
    ],
    vragen: [
      { vraag: 'Krijgen jullie vlekken van vogeluitwerpselen weg?', antwoord: 'Liggen ze nog op de lak, dan wel. Hebben ze al een doffe vlek in de lak gebeten, dan polijsten we die meestal grotendeels weg. We zeggen je vooraf eerlijk wat haalbaar is.' },
    ],
    tips: ['keramische-coating-of-wax', 'krassen-wasstraat-verwijderen'],
  },
  {
    slug: 'waregem',
    naam: 'Waregem',
    provincie: 'West-Vlaanderen',
    intro: 'Waregem is een ondernemende stad met veel bedrijven langs de E17. We werken er voor particulieren en voor bedrijven, in Waregem zelf en in Desselgem, Sint-Eloois-Vijve en Beveren-Leie.',
    omgeving: ['Desselgem', 'Sint-Eloois-Vijve', 'Beveren-Leie', 'Zulte', 'Anzegem', 'Wielsbeke', 'Harelbeke', 'Kruisem'],
    lokaal: `Heb je meerdere bedrijfswagens in Waregem? ${vraagHetTekst}, dan spreken we een vaste dag per maand af en poetsen we de hele vloot op je parking in één ronde.`,
    tekst: [
      'Een bedrijfswagen of leasewagen maakt veel kilometers en wordt aan het einde van het contract streng nagekeken. Een vuil interieur, vlekken in de zetels of een doffe lak kunnen dan extra kosten opleveren. Met onze beurt leasewagen inleverklaar is de wagen binnen en buiten klaar voor de inspectie.',
      'Voor particulieren in Waregem komen we gewoon aan huis. Wij brengen al het materiaal mee. Jij zorgt enkel voor een plek voor de wagen, liefst met een kraan en een stopcontact in de buurt.',
    ],
    vragen: [
      { vraag: 'Kan je een leasewagen in Waregem op het werk laten reinigen?', antwoord: 'Ja. We werken op de bedrijfsparking terwijl jij aan het werk bent. Plan een tot drie dagen voor de inspectie, dan is alles zeker droog en nog proper.' },
    ],
    tips: ['leasewagen-inleveren-tips', 'wat-kost-auto-laten-poetsen'],
  },
  {
    slug: 'menen',
    naam: 'Menen',
    provincie: 'West-Vlaanderen',
    intro: 'Menen ligt aan de Leie, tegen de Franse grens, met Lauwe en Rekkem als deelgemeenten. We komen naar je toe in Menen en de gemeenten errond, thuis of op het werk.',
    omgeving: ['Lauwe', 'Rekkem', 'Wevelgem', 'Gullegem', 'Moorsele', 'Wervik', 'Geluwe', 'Ledegem'],
    lokaal: 'Woon je in een appartement zonder eigen kraan of stopcontact? Zet het bij je afspraak in het vak “Nog iets dat we moeten weten?”. Vaak vinden we samen een oplossing, bijvoorbeeld op de parking van je werk.',
    tekst: [
      'Rond Menen en Wevelgem rijden veel mensen dagelijks naar Kortrijk, Rijsel of verder. Een wagen die zoveel rijdt, verzamelt vliegjes, teer en remstof. Bij een volledige detailing halen we dat ook van de lak: we decontamineren de lak (vliegroest en teer eraf) en geven een kleibehandeling, zodat hij weer glad aanvoelt.',
      'Wil je je wagen verkopen of inruilen? Een verzorgde wagen verkoopt sneller en beter. Met een volledige beurt en eventueel een polijstbeurt maak je het meeste indruk op de foto’s.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar Wevelgem en Wervik?', antwoord: 'Ja, ook naar Wevelgem, Gullegem, Moorsele, Wervik en Geluwe. Plan online en vul je adres in.' },
    ],
    tips: ['auto-verkoopklaar-maken', 'wat-kost-auto-laten-poetsen'],
  },
  {
    slug: 'knokke-heist',
    naam: 'Knokke-Heist',
    provincie: 'West-Vlaanderen',
    intro: 'In Knokke-Heist staan veel mooie wagens, en de zeelucht, het zand en het zout maken het die wagens niet makkelijk. We komen naar je toe in Knokke, Heist, Duinbergen, Westkapelle en Ramskapelle.',
    omgeving: ['Het Zoute', 'Albertstrand', 'Duinbergen', 'Heist', 'Westkapelle', 'Ramskapelle', 'Damme', 'Blankenberge', 'Zeebrugge'],
    lokaal: `Knokke-Heist ligt buiten onze gratis zone: voor de kilometers boven ${prijzen.gratisKm} km rekenen we ${km}, en dat zeggen we je vooraf. Daarom plannen we er bij voorkeur grotere beurten, zoals een volledige detailing, polijsten of een coating, en combineren we afspraken op dezelfde dag.`,
    tekst: [
      'Zout in de zeelucht zet zich als een fijne laag op de lak, de ramen en de velgen. Op een donkere lak zie je die waas snel, en op termijn tast hij de glans aan. Een keramische coating is aan de kust de beste bescherming: zout en zand hechten minder en spoelen er bij elke wasbeurt makkelijk af.',
      'Staat je wagen in een ondergrondse garage van een appartement? Daar is vaak geen kraan of stopcontact. Zet het bij je afspraak in het vak “Nog iets dat we moeten weten?”, dan bekijken we samen hoe we het aanpakken.',
    ],
    vragen: [
      { vraag: 'Kunnen jullie in een ondergrondse garage werken?', antwoord: 'Voor interieurwerk en polijsten vaak wel, als er stroom is en de beheerder het toelaat. Voor een handwas hebben we water nodig; we zoeken samen een oplossing.' },
      { vraag: 'Is een coating aan zee echt nodig?', antwoord: 'Nodig niet, maar het scheelt veel werk. Zonder bescherming was je aan de kust best vaker, want zout dat blijft zitten tast de lak en de velgen aan.' },
    ],
    tips: ['keramische-coating-of-wax', 'krassen-wasstraat-verwijderen'],
  },
  {
    slug: 'deinze',
    naam: 'Deinze',
    provincie: 'Oost-Vlaanderen',
    intro: 'Deinze ligt aan de Leie, tussen Gent en Tielt. Sinds 2019 hoort ook Nevele erbij. We komen naar Deinze, Petegem, Astene, Nevele en de andere deelgemeenten, en naar de dorpen langs de Leie.',
    omgeving: ['Petegem', 'Astene', 'Bachte-Maria-Leerne', 'Zeveren', 'Vinkt', 'Nevele', 'Landegem', 'Zulte', 'Aalter', 'Sint-Martens-Latem'],
    lokaal: `Deinze ligt buiten onze gratis zone van ${prijzen.gratisKm} km rond Sint-Eloois-Winkel: voor de kilometers daarbuiten rekenen we ${km}, en dat zeggen we je vooraf. Plan gewoon online en vul je adres in.`,
    tekst: [
      'Langs de Leie, van Deinze tot Sint-Martens-Latem, staan veel wagens die hun eigenaars graag mooi houden. Voor wie de glans wil terugbrengen, is polijsten de beste stap: we halen wasstraatkrasjes en doffe plekken uit de lak. Wil je dat resultaat jaren houden, dan sluiten we af met een keramische coating.',
      'Voor een gezinswagen vol kruimels, zand en hondenhaar is een interieurreiniging de snelste winst. We stofzuigen, shampooën en extraheren de zetels en matten, bij jou voor de deur.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar Nevele en Aalter?', antwoord: 'Ja, ook naar Nevele, Landegem, Aalter, Zulte en Sint-Martens-Latem. Plan online en vul je adres in.' },
    ],
    tips: ['keramische-coating-of-wax', 'krassen-wasstraat-verwijderen'],
  },
];
