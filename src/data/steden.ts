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
}

export const steden: Stad[] = [
  {
    slug: 'brugge',
    naam: 'Brugge',
    provincie: 'West-Vlaanderen',
    intro: 'In Brugge is een wasstraat niet altijd om de hoek, en in de binnenstad parkeer je zelden voor de deur. Daarom komen wij naar jou: naar je oprit in Sint-Kruis of Assebroek, of naar de parking van je werk.',
    omgeving: ['Sint-Andries', 'Sint-Michiels', 'Assebroek', 'Sint-Kruis', 'Oostkamp', 'Jabbeke', 'Zedelgem', 'Beernem', 'Damme'],
    lokaal: 'Woon je in de binnenstad zonder eigen oprit? Laat het ons weten. We kijken samen of het op een privéparking of bij jou op het werk kan.',
  },
  {
    slug: 'kortrijk',
    naam: 'Kortrijk',
    provincie: 'West-Vlaanderen',
    intro: 'In en rond Kortrijk werken we voor particulieren en voor bedrijven met bedrijfswagens. Een interieurbeurt op de bedrijfsparking terwijl je aan het werk bent: je merkt er niets van, tot je instapt.',
    omgeving: ['Heule', 'Bissegem', 'Marke', 'Kuurne', 'Harelbeke', 'Wevelgem', 'Zwevegem', 'Deerlijk', 'Menen'],
    lokaal: 'Heb je in de regio Kortrijk meerdere bedrijfswagens? Vraag naar een vaste dag per maand voor je vloot.',
  },
  {
    slug: 'roeselare',
    naam: 'Roeselare',
    provincie: 'West-Vlaanderen',
    intro: 'Roeselare ligt centraal in ons werkgebied, dichtbij onze ploeg in Sint-Eloois-Winkel. Voor Roeselare en de dorpen errond rekenen we dus zelden verplaatsingskosten aan.',
    omgeving: ['Rumbeke', 'Beveren', 'Oekene', 'Izegem', 'Ledegem', 'Moorslede', 'Hooglede', 'Staden', 'Lichtervelde'],
    lokaal: 'Veel klanten rond Roeselare combineren een volledige beurt in het voorjaar met een handwas om de maand.',
  },
  {
    slug: 'oostende',
    naam: 'Oostende',
    provincie: 'West-Vlaanderen',
    intro: 'Aan zee krijg jew wagen het zwaarder te verduren: zout in de lucht, zand in het interieur, en vogels. Een goede beschermlaag of keramische coating maakt aan de kust echt een verschil.',
    omgeving: ['Mariakerke', 'Stene', 'Zandvoorde', 'Bredene', 'Middelkerke', 'De Haan', 'Gistel', 'Oudenburg'],
    lokaal: 'Heb je een tweede verblijf aan de kust? We kunnen de wagen ook daar onder handen nemen, terwijl je op het strand zit.',
  },
  {
    slug: 'gent',
    naam: 'Gent',
    provincie: 'Oost-Vlaanderen',
    intro: 'Vanuit Zwijnaarde werken we ook in Gent en omgeving. Ideaal voor wie in de stad woont en geen tijd of plek heeft om zelf de wagen te poetsen.',
    omgeving: ['Zwijnaarde', 'Gentbrugge', 'Ledeberg', 'Sint-Martens-Latem', 'De Pinte', 'Merelbeke', 'Melle', 'Destelbergen', 'Lochristi'],
    lokaal: 'In de Gentse binnenstad werken we enkel op een privéparking of in een garage. Laat bij je aanvraag weten waar de wagen staat.',
  },
];
