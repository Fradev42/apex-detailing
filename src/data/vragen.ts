import { prijzen, site } from '../config';

/** Algemene vragen op Home en Prijzen. PLAATSHOUDER: controleer elk antwoord. */
export const algemeneVragen = [
  { vraag: 'Komen jullie echt bij mij thuis?', antwoord: `Ja. We werken volledig mobiel: bij jou thuis, op je werk of op een andere plek die je kiest, in ${site.regioTekst}. Een eigen werkplaats hebben we nog niet.` },
  { vraag: 'Wat hebben jullie van mij nodig?', antwoord: 'Een plek waar de wagen kan staan en waar we rondom kunnen werken. Liefst een buitenkraan en een stopcontact. Voor polijsten en coating: een garage of carport.' },
  { vraag: 'Hoe maak ik een afspraak?', antwoord: `Via "Plan je beurt": kies je dienst, je wagen en een vrij moment. Je afspraak staat meteen vast. Past je beurt niet meer in de dag, dan kies je zelf: doorwerken na 18 uur (aan ${prijzen.buitenWerkuren * 100} % van het tarief) of opsplitsen over meerdere momenten.` },
  { vraag: 'Moet ik thuis zijn?', antwoord: 'Enkel bij het begin, om de sleutel te geven en kort te overlopen wat je wilt, en op het einde, om het resultaat te bekijken.' },
  { vraag: 'Wat als het regent?', antwoord: 'Een interieurbeurt kan altijd. Voor buitenwerk zonder overdekte plek verplaatsen we de afspraak kosteloos naar een droge dag.' },
  { vraag: 'Rekenen jullie verplaatsingskosten aan?', antwoord: `Binnen ${prijzen.gratisKm} km van onze ploeg niet. Daarbuiten rekenen we € ${prijzen.perKmDaarna.toFixed(2).replace('.', ',')} per km, en dat zeggen we je altijd vooraf.` },
  { vraag: 'Wanneer komen jullie?', antwoord: `${site.werkurenTekst}. Kan het enkel 's avonds of in het weekend? Dat kan ook, aan ${prijzen.buitenWerkuren * 100} % van het gewone tarief.` },
  { vraag: 'Hoe betaal ik?', antwoord: 'Na afloop met Payconiq, een kaart of via overschrijving. Je krijgt altijd een factuur.' },
];
