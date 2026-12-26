import { site, prijsbelofte, verplaatsingTekst } from '../config';

/** Algemene vragen op Home en Prijzen. PLAATSHOUDER: controleer elk antwoord. */
export const algemeneVragen = [
  { vraag: 'Komen jullie echt bij mij thuis?', antwoord: `Ja. We werken volledig mobiel: bij jou thuis, op je werk of op een andere plek die je kiest, in ${site.regioTekst}. Een eigen werkplaats hebben we nog niet.` },
  { vraag: 'Wat hebben jullie van mij nodig?', antwoord: 'Een plek waar de wagen kan staan en waar we rondom kunnen werken. Water en stroom brengen we zelf mee. Voor polijsten en coating: een garage of carport.' },
  { vraag: 'Hoe maak ik een afspraak?', antwoord: `Via "Plan je beurt": kies je dienst, je wagen en een vrij moment. Je krijgt meteen een mail dat we je aanvraag ontvingen. Binnen één werkdag bevestigen we je afspraak met een tweede mail: dan ligt ze vast. Past je beurt niet meer in de dag, dan kies je zelf: doorwerken na 18 uur (het dubbele uurtarief voor de uren na 18 uur) of opsplitsen over meerdere momenten.` },
  { vraag: 'Ligt de prijs vooraf vast?', antwoord: prijsbelofte },
  { vraag: 'Moet ik thuis zijn?', antwoord: 'Enkel bij het begin, om de sleutel te geven en kort te overlopen wat je wilt, en op het einde, om het resultaat te bekijken.' },
  { vraag: 'Hoe lang duurt een beurt?', antwoord: 'Dat hangt af van de dienst, de grootte en de staat van je wagen. We reserveren ruim de tijd, zodat we niet hoeven te haasten, en laten je weten wanneer je wagen klaar is.' },
  { vraag: 'Wat als het regent?', antwoord: 'Een interieurbeurt kan altijd. Voor buitenwerk zonder overdekte plek verplaatsen we de afspraak kosteloos naar een droge dag.' },
  { vraag: 'Rekenen jullie verplaatsingskosten aan?', antwoord: `${verplaatsingTekst} Dat zeggen we je altijd vooraf.` },
  { vraag: 'Wanneer komen jullie?', antwoord: `${site.werkurenTekst}. Kan het enkel ’s avonds? In de planner kun je doorwerken tot uiterlijk 22 uur. Voor de uren na 18 uur rekenen we het dubbele uurtarief.` },
  { vraag: 'Hoe betaal ik?', antwoord: 'Na afloop met Payconiq of via overschrijving. Je krijgt altijd een factuur.' },
];

const vraag = (begin: string) => algemeneVragen.find((v) => v.vraag.startsWith(begin))!;
/** Vragen op de prijzenpagina: enkel wat met de prijs te maken heeft. */
export const prijsVragen = [
  vraag('Ligt de prijs vooraf vast'),
  { vraag: 'Welk formaat is mijn wagen?', antwoord: 'Klein is een stadswagen zoals een Polo, Corsa of Fiat 500. Middelgroot is een wagen zoals een Golf, A3 of BMW 1 Reeks. Groot is een ruime berline, break of SUV zoals een BMW 5, XC90 of Touareg. Twijfel je? Geef merk en model op bij je afspraak, dan bevestigen wij het juiste formaat en de prijs.' },
  { vraag: 'Zijn de prijzen inclusief btw?', antwoord: 'Ja, alle prijzen op deze pagina zijn inclusief 21 % btw. Enkel de prijzen voor bedrijven staan exclusief btw.' },
  vraag('Rekenen jullie verplaatsingskosten'),
  vraag('Hoe betaal ik'),
];
