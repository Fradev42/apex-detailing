import { prijzen, site } from '../config';

/** Algemene vragen op Home en Prijzen. PLAATSHOUDER: controleer elk antwoord. */
export const algemeneVragen = [
  { vraag: 'Komen jullie echt bij mij thuis?', antwoord: `Ja. We werken volledig mobiel: bij u thuis, op uw werk of op een andere plek die u kiest, in ${site.regioTekst}. Een eigen werkplaats hebben we nog niet.` },
  { vraag: 'Wat hebben jullie van mij nodig?', antwoord: 'Een plek waar de wagen kan staan en waar we rondom kunnen werken. Liefst een buitenkraan en een stopcontact. Voor polijsten en coating: een garage of carport.' },
  { vraag: 'Moet ik thuis zijn?', antwoord: 'Enkel bij het begin, om de sleutel te geven en kort te overlopen wat u wilt, en op het einde, om het resultaat te bekijken.' },
  { vraag: 'Wat als het regent?', antwoord: 'Een interieurbeurt kan altijd. Voor buitenwerk zonder overdekte plek verplaatsen we de afspraak kosteloos naar een droge dag.' },
  { vraag: 'Rekenen jullie verplaatsingskosten aan?', antwoord: `Binnen ${prijzen.gratisKm} km van onze ploeg niet. Daarbuiten rekenen we € ${prijzen.perKmDaarna.toFixed(2).replace('.', ',')} per km, en dat zeggen we u altijd vooraf.` },
  { vraag: 'Hoe betaal ik?', antwoord: 'Na afloop met Payconiq, een kaart of via overschrijving. U krijgt altijd een factuur.' },
];
