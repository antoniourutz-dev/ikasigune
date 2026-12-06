import type { LocalizedText } from '../types/music';

/** Shared, versioned editorial metadata; recordings are not virtual instruments.
 * Sources are unmodified Wikimedia Commons files. No third-party requests are
 * made by the catalog itself. Browser playback must be confirmed before release.
 */
export const HERITAGE_CATALOG_VERSION = 2;
export interface HeritageRecording {
  id: string;
  name: LocalizedText;
  family: 'wind' | 'percussion';
  durationSec: number;
  kind: 'audio' | 'video';
  format: 'mp3' | 'ogg' | 'webm' | 'ogv';
  sourceTitle: string;
  sourceUrl: string;
  mediaUrl?: string;
  credit: string;
  license?: 'CC BY-SA 4.0' | 'CC BY 2.0' | 'CC BY 4.0';
  licenseUrl?: string;
  delivery: 'external_preview' | 'pending_review';
  description: LocalizedText;
  prompt: LocalizedText;
  reflection: LocalizedText;
}

export const HERITAGE_RECORDINGS: readonly HeritageRecording[] = [
  {
    id: 'txistu-fandango',
    name: { es: 'Txistu', eu: 'Txistua', en: 'Txistu' },
    family: 'wind', durationSec: 53, kind: 'video', format: 'webm',
    sourceTitle: 'TXISTUA eta DANBOLINA (Soinuenea JMBA bilduma 114-1065).webmhd.webm',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:TXISTUA_eta_DANBOLINA_(Soinuenea_JMBA_bilduma_114-1065).webmhd.webm',
    mediaUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/TXISTUA_eta_DANBOLINA_%28Soinuenea_JMBA_bilduma_114-1065%29.webmhd.webm',
    credit: 'Soinuenea · Juan Mari Beltran (interpretación) · 2022',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    delivery: 'external_preview',
    description: { es: 'Un fandango interpretado con txistu y tamboril.', eu: 'Txistuarekin eta danbolinarekin jotako fandangoa.', en: 'A fandango played on the txistu and a small drum.' },
    prompt: { es: 'Escucha la melodía. ¿Puedes marcar el pulso con la mano mientras suena?', eu: 'Entzun melodia. Pultsua eskuarekin markatu al dezakezu?', en: 'Listen to the melody. Can you tap the steady beat with your hand?' },
    reflection: { es: 'Intenta mantener el pulso incluso cuando cambie la melodía. Pulso y ritmo no son lo mismo.', eu: 'Saiatu pultsuari eusten, melodia aldatzen denean ere. Pultsua eta erritmoa ez dira gauza bera.', en: 'Keep tapping the beat even when the tune changes. Beat and rhythm are different.' },
  },
  {
    id: 'tobera-oiartzun',
    name: { es: 'Tobera', eu: 'Tobera', en: 'Tobera' },
    family: 'percussion', durationSec: 22, kind: 'video', format: 'webm',
    sourceTitle: 'Tobera joaldia - Soinuenea Fundazioa.webm',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tobera_joaldia_-_Soinuenea_Fundazioa.webm',
    mediaUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Tobera_joaldia_-_Soinuenea_Fundazioa.webm',
    credit: 'Soinuenea Fundazioa · Juan Mari Beltran, Iñigo Monreal · 1995',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    delivery: 'external_preview',
    description: { es: 'Grabación de la tobera, instrumento de percusión de metal, en Oiartzun.', eu: 'Toberaren grabazioa Oiartzunen; metalezko perkusio-tresna da.', en: 'A recording of the tobera, a metal percussion instrument, in Oiartzun.' },
    prompt: { es: 'Escucha qué ocurre después de cada golpe. ¿El sonido desaparece inmediatamente o sigue resonando?', eu: 'Entzun kolpe bakoitzaren ondoren. Soinua berehala desagertzen da ala erresonatzen jarraitzen du?', en: 'Listen after each strike. Does the sound stop immediately or keep ringing?' },
    reflection: { es: 'La resonancia del metal es una pista para reconocer su timbre. Compara los golpes fuertes y suaves.', eu: 'Metalaren erresonantziak tinbrea ezagutzen laguntzen du. Alderatu kolpe sendoak eta leunak.', en: 'Metal resonance is a clue to its timbre. Compare stronger and softer strikes.' },
  },
  {
    id: 'txalaparta-donostia',
    name: { es: 'Txalaparta', eu: 'Txalaparta', en: 'Txalaparta' },
    family: 'percussion', durationSec: 32, kind: 'video', format: 'ogv',
    sourceTitle: 'Txalaparta 0002.ogv',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Txalaparta_0002.ogv',
    mediaUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Txalaparta_0002.ogv',
    credit: 'José María Mateos · Donostia · 2009',
    license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    delivery: 'external_preview',
    description: { es: 'Una interpretación de txalaparta grabada en Donostia.', eu: 'Donostian grabatutako txalaparta-saioa.', en: 'A txalaparta performance recorded in Donostia.' },
    prompt: { es: 'Observa y escucha cómo se alternan los golpes. Intenta imitar un pequeño patrón sobre la mesa.', eu: 'Begiratu eta entzun kolpeak nola txandakatzen diren. Saiatu mahai gainean eredu labur bat imitatzen.', en: 'Watch and listen to how the strikes alternate. Try copying a short pattern on a table.' },
    reflection: { es: 'Puedes explorar el diálogo rítmico con otra persona: cada una propone y responde con un patrón.', eu: 'Beste pertsona batekin elkarrizketa erritmikoa egin dezakezu: bakoitzak eredu bat proposatu eta besteari erantzun.', en: 'Explore a rhythmic conversation with a partner: take turns proposing and answering patterns.' },
  },
  {
    id: 'kaskamelan-1999',
    name: { es: 'Kaskamelan', eu: 'Kaskamelana', en: 'Kaskamelan' },
    family: 'percussion', durationSec: 24, kind: 'audio', format: 'ogg',
    sourceTitle: 'Kaskamelan hotsa.ogg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kaskamelan_hotsa.ogg',
    credit: 'Soinuenea (Wikimedia Commons collection)',
    delivery: 'pending_review',
    description: { es: 'El kaskamelan es un pequeño instrumento sonoro tradicional. Su grabación está pendiente de revisión.', eu: 'Kaskamelana soinu-tresna tradizional txiki bat da. Grabazioa berrikusteko dago.', en: 'The kaskamelan is a small traditional sound-making instrument. Its recording is pending review.' },
    prompt: { es: '¿Los sonidos se parecen a los de la tobera? Fíjate en el ataque y en lo que dura cada sonido.', eu: 'Toberaren antzeko soinuak al dira? Erreparatu hasierari eta soinu bakoitzaren iraupenari.', en: 'Does it sound like the tobera? Listen to the start and duration of each sound.' },
    reflection: { es: 'Aunque dos instrumentos pertenezcan a la percusión, pueden tener timbres muy diferentes.', eu: 'Bi tresna perkusiozkoak izan arren, tinbre oso desberdinak izan ditzakete.', en: 'Two percussion instruments can have very different timbres.' },
  },
];

export const heritageText = {
  tab: { es: 'Música vasca', eu: 'Euskal musika', en: 'Basque music' },
  heading: { es: 'Los sonidos de Euskal Herria', eu: 'Euskal Herriko soinuak', en: 'Sounds of the Basque Country' },
  intro: { es: 'Descubre instrumentos tradicionales con grabaciones documentadas. Escucha, observa y prueba los pequeños retos de Doinu.', eu: 'Ezagutu tresna tradizionalak grabazio dokumentatuen bidez. Entzun, begiratu eta egin Doinuren erronka txikiak.', en: 'Discover traditional instruments through documented recordings. Listen, observe and try Doinu’s short challenges.' },
  real: { es: 'Grabación real', eu: 'Benetako grabazioa', en: 'Real recording' },
  pending: { es: 'Grabación pendiente de revisión editorial', eu: 'Grabazioa argitalpen-berrikuspenaren zain', en: 'Recording pending editorial review' },
  wind: { es: 'Viento', eu: 'Haizea', en: 'Wind' },
  percussion: { es: 'Percusión', eu: 'Perkusioa', en: 'Percussion' },
  listen: { es: 'Abrir reproductor', eu: 'Ireki erreproduzigailua', en: 'Open player' },
  close: { es: 'Cerrar reproductor', eu: 'Itxi erreproduzigailua', en: 'Close player' },
  external: { es: 'El reproductor carga el archivo original desde Wikimedia Commons. No se carga hasta que lo abras.', eu: 'Erreproduzigailuak Wikimedia Commons-eko jatorrizko fitxategia kargatzen du. Ez da kargatuko ireki arte.', en: 'The player loads the original file from Wikimedia Commons only after you open it.' },
  challenge: { es: 'Reto de escucha', eu: 'Entzuteko erronka', en: 'Listening challenge' },
  reflection: { es: 'Pista de Doinu', eu: 'Doinuren pista', en: 'Doinu’s hint' },
  credits: { es: 'Fuente y licencia', eu: 'Iturria eta lizentzia', en: 'Source and license' },
  original: { es: 'Ficha original (sitio externo)', eu: 'Jatorrizko fitxa (kanpoko webgunea)', en: 'Original file page (external site)' },
  unchanged: { es: 'Archivo original sin modificaciones.', eu: 'Jatorrizko fitxategia, aldaketarik gabe.', en: 'Original file, unmodified.' },
  error: { es: 'No se ha podido reproducir en este navegador. Prueba de nuevo o consulta la ficha original.', eu: 'Ezin izan da arakatzaile honetan erreproduzitu. Saiatu berriro edo kontsultatu jatorrizko fitxa.', en: 'This recording could not play in your browser. Try again or consult the original file page.' },
  muted: { es: 'El sonido de MusikaLab está silenciado.', eu: 'MusikaLabeko soinua isilduta dago.', en: 'MusikaLab sound is muted.' },
} satisfies Record<string, LocalizedText>;
