/**
 * PLAATSHOUDER: stockfoto's van Unsplash (gratis Unsplash-licentie, commercieel gebruik toegestaan, vermelding niet verplicht).
 * Ze worden rechtstreeks van images.unsplash.com geladen. Vervang ze zodra er eigen foto's zijn:
 * zet dan een bestand in src/assets/ en gebruik <Image> van Astro, of vervang hier de id.
 * Stockfoto's tonen nooit als "ons werk" (dus niet op /realisaties/).
 * Bron van elke foto: https://unsplash.com/photos/<id van de pagina> (zie README).
 */
export interface Foto { id: string; alt: string }

export const fotos = {
  hero: { id: '1761312834150-4beefff097a7', alt: 'Zwarte wagen vol actief schuim tijdens een handwas' },
  'exterieur-handwas': { id: '1694678505383-676d78ea3b96', alt: 'Wagen wordt met de hand gewassen met een spons en schuim' },
  interieurreiniging: { id: '1732357624591-f2137085659b', alt: 'Stuur wordt gereinigd met een zachte microvezeldoek' },
  'volledige-detailing': { id: '1607860115477-7b3700e055b6', alt: 'Detailer droogt een glanzende zwarte sportwagen in een garage' },
  polijsten: { id: '1658244546876-d82cbf1a1c9e', alt: 'Zwarte wagen wordt met een polijstmachine gepolijst' },
  'keramische-coating': { id: '1567808291548-fc3ee04dbcf0', alt: 'Glanzende zwarte wagen onder tl-licht in een donkere garage' },
  'leasewagen-inleveren': { id: '1708805282683-50a060eba80f', alt: 'Band wordt gereinigd met een zachte borstel' },
  overOns: { id: '1771491237218-cbd4a707497e', alt: 'Detailer reinigt het dashboard van een klassieke wagen met een fijn penseel' },
} satisfies Record<string, Foto>;

/**
 * URL van een Unsplash-foto in een bepaalde breedte (en optioneel hoogte, bijgesneden).
 * Kwaliteit 60 (was 70): PageSpeed toonde 90 tot 230 KiB besparing per pagina, zonder zichtbaar verschil.
 */
export const fotoUrl = (id: string, w: number, h?: number, q = 60) =>
  `https://images.unsplash.com/photo-${id}?w=${w}${h ? `&h=${h}&fit=crop` : ''}&q=${q}&auto=format`;
