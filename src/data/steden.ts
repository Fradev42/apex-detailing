/**
 * Stadspagina's op /werkgebied/<slug>/. West-Vlaanderen eerst, daarna Oost-Vlaanderen.
 * Elke pagina heeft eigen tekst: Google waardeert geen kopieën met enkel een andere stadsnaam.
 * Een stad toevoegen = hier een blok toevoegen; de pagina, het overzicht en de sitemap volgen vanzelf.
 */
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
    tekst: ['Rond Brugge staan veel wagens buiten, onder de bomen in Sint-Andries of Assebroek. Hars, stuifmeel en vogeluitwerpselen bijten in de lak als ze te lang blijven liggen. Een handwas om de paar weken met een beschermlaag houdt de lak mooi; wil je dat minder vaak doen, dan is een keramische coating de oplossing.'],
    tips: ['keramische-coating-of-wax', 'krassen-wasstraat-verwijderen'],
    vragen: [
      { vraag: 'Kunnen jullie in de Brugse binnenstad werken?', antwoord: 'Op straat niet, op een privéparking, binnenkoer of in een garage meestal wel. Laat bij je afspraak weten waar de wagen staat, dan kijken we of het past.' },
      { vraag: 'Komen jullie ook naar Oostkamp, Jabbeke en Damme?', antwoord: 'Ja, ook naar Sint-Andries, Sint-Michiels, Assebroek, Sint-Kruis, Oostkamp, Jabbeke, Zedelgem, Beernem en Damme. Plan online en vul je adres in.' },
    ],
    lokaal: 'Woon je in de binnenstad zonder eigen oprit? Laat het ons weten. We kijken samen of het op een privéparking of bij jou op het werk kan.',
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
      { vraag: 'Kunnen jullie meerdere bedrijfswagens in Kortrijk op één dag doen?', antwoord: 'Ja. We werken op je bedrijfsparking terwijl je medewerkers aan het werk zijn. Voor meerdere wagens op dezelfde dag of een vaste dag per maand maken we graag een prijs.' },
      { vraag: 'Komen jullie ook naar Kuurne, Harelbeke en Wevelgem?', antwoord: 'Ja, ook naar Heule, Bissegem, Marke, Kuurne, Harelbeke, Wevelgem, Zwevegem en Deerlijk. Plan online en vul je adres in.' },
    ],
    lokaal: 'Heb je in de regio Kortrijk meerdere bedrijfswagens? Vraag naar een vaste dag per maand voor je vloot.',
  },
  {
    slug: 'roeselare',
    naam: 'Roeselare',
    provincie: 'West-Vlaanderen',
    intro: 'Roeselare ligt centraal in ons werkgebied, dichtbij onze ploeg in Sint-Eloois-Winkel. Voor Roeselare en de dorpen errond rekenen we dus zelden verplaatsingskosten aan.',
    omgeving: ['Rumbeke', 'Beveren', 'Oekene', 'Izegem', 'Ledegem', 'Moorslede', 'Hooglede', 'Staden', 'Lichtervelde'],
    tekst: ['Rond Roeselare rijden veel wagens over landelijke wegen, achter tractoren en langs akkers. Dat zand en die modder werken als schuurpapier als je ze in de wasstraat met borstels wegwrijft. Bij onze handwas weken we het vuil eerst los met een voorwas, zodat er geen krasjes bijkomen.'],
    tips: ['krassen-wasstraat-verwijderen', 'auto-strooizout-winter'],
    vragen: [
      { vraag: 'Betaal ik verplaatsingskosten in Roeselare?', antwoord: 'Zelden. Roeselare ligt dicht bij onze ploeg in Sint-Eloois-Winkel, dus voor Roeselare en de dorpen errond rekenen we normaal geen verplaatsing aan.' },
      { vraag: 'Wat hebben jullie nodig om bij mij thuis te werken?', antwoord: 'Een plek waar de wagen kan staan en waar we rond kunnen lopen. Een kraan en een stopcontact in de buurt helpen; is dat er niet, laat het ons dan weten bij je afspraak.' },
    ],
    lokaal: 'Veel klanten rond Roeselare combineren een volledige beurt in het voorjaar met een handwas om de maand.',
  },
  {
    slug: 'oostende',
    naam: 'Oostende',
    provincie: 'West-Vlaanderen',
    intro: 'Aan zee krijg je wagen het zwaarder te verduren: zout in de lucht, zand in het interieur, en vogels. Een goede beschermlaag of keramische coating maakt aan de kust echt een verschil.',
    omgeving: ['Mariakerke', 'Stene', 'Zandvoorde', 'Bredene', 'Middelkerke', 'De Haan', 'Gistel', 'Oudenburg'],
    tekst: ['Zout in de zeelucht zet zich als een fijne laag op de lak, de ramen en de velgen. Spoel je wagen aan de kust vaker af dan in het binnenland, en kies voor een beschermlaag die zout en zand minder laat hechten. Zand in de koffer en de matten pakken we aan met een grondige interieurreiniging.'],
    tips: ['keramische-coating-of-wax', 'auto-strooizout-winter'],
    vragen: [
      { vraag: 'Hoe vaak was je een wagen aan de kust best?', antwoord: 'Vaker dan in het binnenland: om de twee tot drie weken, en zeker na een storm of in de winter. Zout en zand dat blijft liggen tast de lak en de velgen aan.' },
      { vraag: 'Komen jullie ook naar Bredene, De Haan en Middelkerke?', antwoord: 'Ja, ook naar Mariakerke, Stene, Zandvoorde, Bredene, Middelkerke, De Haan, Gistel en Oudenburg. Plan online en vul je adres in.' },
    ],
    lokaal: 'Heb je een tweede verblijf aan de kust? We kunnen de wagen ook daar onder handen nemen, terwijl je op het strand zit.',
  },
  {
    slug: 'gent',
    naam: 'Gent',
    provincie: 'Oost-Vlaanderen',
    intro: 'Vanuit Zwijnaarde werken we ook in Gent en omgeving. Ideaal voor wie in de stad woont en geen tijd of plek heeft om zelf de wagen te poetsen.',
    omgeving: ['Zwijnaarde', 'Gentbrugge', 'Ledeberg', 'Sint-Martens-Latem', 'De Pinte', 'Merelbeke', 'Melle', 'Destelbergen', 'Lochristi'],
    tekst: ['In Gent staan veel wagens op straat of in een ondergrondse garage, en rijden ze kort en vaak. Daardoor bouwt vuil zich snel op, terwijl je zelf geen plek hebt om te poetsen. Wij werken op een privéparking, in je garage of op het werk, met eigen materiaal.'],
    tips: ['wat-kost-auto-laten-poetsen', 'auto-verkoopklaar-maken'],
    vragen: [
      { vraag: 'Kunnen jullie in een ondergrondse garage in Gent werken?', antwoord: 'Voor interieurwerk vaak wel, als er stroom is en de beheerder het toelaat. Voor een handwas hebben we water en afvoer nodig; laat bij je afspraak weten hoe het er staat.' },
      { vraag: 'Komen jullie ook naar Merelbeke, De Pinte en Destelbergen?', antwoord: 'Ja, ook naar Zwijnaarde, Gentbrugge, Ledeberg, Sint-Martens-Latem, De Pinte, Merelbeke, Melle, Destelbergen en Lochristi. Plan online en vul je adres in.' },
    ],
    lokaal: 'In de Gentse binnenstad werken we enkel op een privéparking of in een garage. Laat bij je aanvraag weten waar de wagen staat.',
  },
  {
    slug: 'izegem',
    naam: 'Izegem',
    provincie: 'West-Vlaanderen',
    intro: 'Izegem ligt op een boogscheut van Roeselare, dus voor ons is het bijna thuis. Of je nu in het centrum woont, in Emelgem of in Kachtem: we komen naar je oprit of naar de parking van je werk, met eigen materiaal.',
    omgeving: ['Emelgem', 'Kachtem', 'Ingelmunster', 'Lendelede', 'Rumbeke', 'Oostrozebeke', 'Ardooie', 'Hulste'],
    lokaal: 'Izegem ligt dicht bij onze ploeg, dus je betaalt hier geen verplaatsing.',
    tekst: [
      'Veel mensen uit Izegem pendelen elke dag naar Roeselare of Kortrijk. Een wagen die zoveel kilometers maakt, krijgt veel te verduren: vliegjes en teer op de voorkant, remstof op de velgen, kruimels en zand in het interieur. Een volledige detailing een of twee keer per jaar, met tussendoor een handwas, houdt hem in topvorm.',
      'Werk je thuis of op een bedrijf in Izegem? Dan poetsen we de wagen terwijl jij aan het werk bent. Je hoeft nergens naartoe te rijden en geen uur in de wachtrij van de wasstraat te staan.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar een bedrijfsterrein in Izegem?', antwoord: 'Ja. Laat bij je afspraak weten waar de wagen staat en of er een kraan en een stopcontact in de buurt zijn. Voor meerdere wagens op dezelfde dag maken we graag een prijs.' },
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
    lokaal: 'Woon je verder in de Westhoek, zoals in Poperinge of Heuvelland? Kies dan liefst een grotere beurt, zodat de verplaatsing de moeite loont. Een kleine verplaatsingskost is mogelijk; je ziet die vooraf.',
    tekst: [
      'In de Westhoek is de winter nat en modderig, en de wegen worden flink gestrooid. Zout en modder blijven hangen in de wielkasten, op de dorpels en aan de onderkant van de wagen. Wacht niet tot de lente om ze weg te wassen: hoe langer zout blijft zitten, hoe meer schade het doet.',
      'Een volledige detailing voor of na de winter, met een beschermlaag op de lak, maakt het verschil. Vuil hecht minder en de volgende wasbeurt gaat veel makkelijker.',
    ],
    vragen: [
      { vraag: 'Komen jullie ook naar Poperinge of Heuvelland?', antwoord: 'Ja. Voor de verste dorpen in de Westhoek kan een kleine verplaatsingskost gelden. Die zie je vooraf, zodat je niet verrast wordt.' },
    ],
    tips: ['auto-strooizout-winter', 'wat-kost-auto-laten-poetsen'],
  },
  {
    slug: 'torhout',
    naam: 'Torhout',
    provincie: 'West-Vlaanderen',
    intro: 'Torhout ligt tussen Brugge en Roeselare, met het bos van Wijnendale aan de rand van de stad. We komen naar Torhout, Wijnendale en de gemeenten errond, bij jou thuis of op het werk.',
    omgeving: ['Wijnendale', 'Lichtervelde', 'Kortemark', 'Ichtegem', 'Aartrijke', 'Zedelgem', 'Wingene', 'Koolskamp'],
    lokaal: 'Wil je een vaste afspraak, bijvoorbeeld een handwas om de zes weken? Vraag ernaar: zo kunnen we onze ritten in de regio Torhout slim combineren.',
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
    lokaal: 'Heb je meerdere bedrijfswagens in Waregem? Vraag naar een vaste dag per maand: dan poetsen we de hele vloot op je parking in één ronde.',
    tekst: [
      'Een bedrijfswagen of leasewagen maakt veel kilometers en wordt aan het einde van het contract streng nagekeken. Een vuil interieur, vlekken in de zetels of een doffe lak kunnen dan extra kosten opleveren. Met onze beurt leasewagen inleverklaar is de wagen binnen en buiten klaar voor de inspectie.',
      'Voor particulieren in Waregem komen we gewoon aan huis. Wij brengen alles mee wat we nodig hebben, jij hoeft niets te doen.',
    ],
    vragen: [
      { vraag: 'Kan je een leasewagen in Waregem op het werk laten reinigen?', antwoord: 'Ja. We werken op de bedrijfsparking terwijl jij aan het werk bent. Plan een paar dagen voor de inspectie, zodat de zetels zeker droog zijn.' },
    ],
    tips: ['leasewagen-inleveren-tips', 'wat-kost-auto-laten-poetsen'],
  },
  {
    slug: 'menen',
    naam: 'Menen',
    provincie: 'West-Vlaanderen',
    intro: 'Menen ligt aan de Leie, tegen de Franse grens, met Lauwe en Rekkem als deelgemeenten. We komen naar je toe in Menen en de gemeenten errond, thuis of op het werk.',
    omgeving: ['Lauwe', 'Rekkem', 'Wevelgem', 'Gullegem', 'Moorsele', 'Wervik', 'Geluwe', 'Ledegem'],
    lokaal: 'Woon je in een appartement zonder eigen kraan of stopcontact? Laat het ons weten bij je afspraak. Vaak vinden we samen een oplossing, bijvoorbeeld op de parking van je werk.',
    tekst: [
      'Rond Menen en Wevelgem rijden veel mensen dagelijks naar Kortrijk, Rijsel of verder. Een wagen die zoveel rijdt, verzamelt vliegjes, teer en remstof. Bij een volledige detailing halen we dat ook van de lak, met een ontsmetting en een kleibehandeling, zodat de lak weer glad aanvoelt.',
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
    lokaal: 'Knokke-Heist ligt verder van onze ploeg. We plannen er bij voorkeur grotere beurten, zoals een volledige detailing, polijsten of een coating, en combineren afspraken op dezelfde dag.',
    tekst: [
      'Zout in de zeelucht zet zich als een fijne laag op de lak, de ramen en de velgen. Op een donkere lak zie je die waas snel, en op termijn tast hij de glans aan. Een keramische coating is aan de kust de beste bescherming: zout en zand hechten minder en spoelen er bij elke wasbeurt makkelijk af.',
      'Staat je wagen in een ondergrondse garage van een appartement? Daar is vaak geen kraan of stopcontact. Laat het ons vooraf weten, dan bekijken we samen hoe we het aanpakken.',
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
    lokaal: 'Deinze ligt tussen onze twee werkgebieden in. Plan gewoon online; je ziet meteen wanneer we in de buurt zijn.',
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
