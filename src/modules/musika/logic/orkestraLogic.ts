import type { AudioInstrumentId } from '../audio/soundCatalog';
import type { Language } from '../types/music';

export type OrchestraFamilyId = 'strings' | 'woodwind' | 'brass' | 'percussion';

export interface OrchestraSeat {
  id: string;
  instrumentId: AudioInstrumentId;
  family: OrchestraFamilyId;
  name: Record<Language, string>;
  shortLabel: Record<Language, string>;
  description: Record<Language, string>;
  /** Concentric arc ring: 0 = front (strings), 1 = middle (woodwinds), 2 = back (brass/percussion) */
  ring: 0 | 1 | 2;
  /** Angle in degrees from left (-78) to right (+78) on the semi-circular amphitheater stage */
  angleDeg: number;
  /** Signature solo preview phrase (MIDI or pitch strings) */
  previewNotes: string[];
  /** Suggested pitch range label */
  register: Record<Language, string>;
}

export interface OrchestraPartEvent {
  beat: number;
  note: string;
  durationBeats: number;
  velocity?: number;
}

export interface OrchestraPiece {
  id: string;
  title: Record<Language, string>;
  composer: string;
  bpm: number;
  totalBeats: number;
  timeSignature: '4/4' | '3/4';
  parts: Record<string, OrchestraPartEvent[]>;
}

export interface OrchestraQuizQuestion {
  seatId: string;
  instrumentId: AudioInstrumentId;
  correctFamily: OrchestraFamilyId;
  mode: 'family' | 'instrument';
  optionIds: string[];
  previewNotes: string[];
}

export const ORCHESTRA_FAMILIES: {
  id: OrchestraFamilyId;
  name: Record<Language, string>;
  colorHex: string;
  description: Record<Language, string>;
}[] = [
  {
    id: 'strings',
    name: { es: 'Cuerdas', eu: 'Harizkoak', en: 'Strings' },
    colorHex: '#B4691E',
    description: {
      es: 'Producen sonido al frotar con arco o pulsar sus cuerdas tensadas.',
      eu: 'Arkuarekin igurtziz edo hariak pultsatuz sortzen dute soinua.',
      en: 'Produce sound by bowing or plucking taut strings.',
    },
  },
  {
    id: 'woodwind',
    name: { es: 'Viento madera', eu: 'Haize-zura', en: 'Woodwinds' },
    colorHex: '#2F6E5D',
    description: {
      es: 'Suenan al vibrar una columna de aire con bisel o lengüeta.',
      eu: 'Aire-zutabe bat bisel edo mihi baten bidez bibratuz jotzen dira.',
      en: 'Sound through a vibrating air column via embouchure or reed.',
    },
  },
  {
    id: 'brass',
    name: { es: 'Viento metal', eu: 'Haize-metala', en: 'Brass' },
    colorHex: '#C25A28',
    description: {
      es: 'La vibración de los labios en la boquilla metálica crea su timbre brillante.',
      eu: 'Ezpainen bibrazioak metalezko ahokoan tinbre distiratsua sortzen du.',
      en: 'Lip vibration in a metal mouthpiece creates a bold, resonant timbre.',
    },
  },
  {
    id: 'percussion',
    name: { es: 'Percusión', eu: 'Perkusioa', en: 'Percussion' },
    colorHex: '#6D4C8C',
    description: {
      es: 'Marcan el pulso, el color rítmico y los acentos al ser golpeados.',
      eu: 'Kolpatuz pultsua, kolore erritmikoa eta azentuak markatzen dituzte.',
      en: 'Drive pulse, rhythmic texture, and accents when struck.',
    },
  },
];

export const ORCHESTRA_SEATS: OrchestraSeat[] = [
  // Front arc: Strings (ring 0)
  {
    id: 'violin',
    instrumentId: 'violin',
    family: 'strings',
    name: { es: 'Violín', eu: 'Biolina', en: 'Violin' },
    shortLabel: { es: 'Violín', eu: 'Biol.', en: 'Violin' },
    description: {
      es: 'La voz más aguda y ágil de las cuerdas; suele llevar la melodía principal.',
      eu: 'Harizkoen ahotsik altuena eta arinena; melodia nagusia darama sarri.',
      en: 'Highest and most agile string voice, often leading the main melody.',
    },
    ring: 0,
    angleDeg: -62,
    previewNotes: ['E5', 'F5', 'G5', 'C6'],
    register: { es: 'Agudo', eu: 'Altua', en: 'High' },
  },
  {
    id: 'viola',
    instrumentId: 'viola',
    family: 'strings',
    name: { es: 'Viola', eu: 'Biola', en: 'Viola' },
    shortLabel: { es: 'Viola', eu: 'Biola', en: 'Viola' },
    description: {
      es: 'Más cálida y grave que el violín; llena la armonía interior de la orquesta.',
      eu: 'Biolina baino beroagoa eta baxuagoa; orkestraren barne-armonia betetzen du.',
      en: 'Warmer and deeper than the violin; enriches the inner harmony.',
    },
    ring: 0,
    angleDeg: -22,
    previewNotes: ['C4', 'E4', 'G4', 'A4'],
    register: { es: 'Medio', eu: 'Ertaina', en: 'Mid' },
  },
  {
    id: 'cello',
    instrumentId: 'cello',
    family: 'strings',
    name: { es: 'Violonchelo', eu: 'Biolontxeloa', en: 'Cello' },
    shortLabel: { es: 'Chelo', eu: 'Txeloa', en: 'Cello' },
    description: {
      es: 'Timbre expresivo y profundo que sostiene bajos cantables y contramelodías.',
      eu: 'Tinbre adierazkor eta sakona; baxu kantagarriak eta kontramelodiak eusten ditu.',
      en: 'Expressive, resonant timbre anchoring singing bass lines and countermelodies.',
    },
    ring: 0,
    angleDeg: 22,
    previewNotes: ['C3', 'G3', 'E3', 'C3'],
    register: { es: 'Medio-grave', eu: 'Ertain-baxua', en: 'Mid-low' },
  },
  {
    id: 'contrabass',
    instrumentId: 'contrabass',
    family: 'strings',
    name: { es: 'Contrabajo', eu: 'Kontrabaxua', en: 'Double Bass' },
    shortLabel: { es: 'Contrab.', eu: 'Kontrab.', en: 'Bass' },
    description: {
      es: 'El cimiento grave de toda la familia de cuerdas.',
      eu: 'Harizko familia osoaren oinarri baxua.',
      en: 'Deep harmonic foundation of the entire string section.',
    },
    ring: 0,
    angleDeg: 62,
    previewNotes: ['C2', 'G2', 'A2', 'G2'],
    register: { es: 'Grave', eu: 'Baxua', en: 'Low' },
  },

  // Middle arc: Woodwinds + Harp (ring 1)
  {
    id: 'harp',
    instrumentId: 'harp',
    family: 'strings',
    name: { es: 'Arpa', eu: 'Harpa', en: 'Harp' },
    shortLabel: { es: 'Arpa', eu: 'Harpa', en: 'Harp' },
    description: {
      es: 'Cuerda pulsada de sonido cristalino ideal para arpegios luminosos.',
      eu: 'Hari pultsatu kristalinoa, arpegio argitsuak sortzeko bikaina.',
      en: 'Plucked string instrument producing shimmering arpeggios.',
    },
    ring: 1,
    angleDeg: -68,
    previewNotes: ['C4', 'E4', 'G4', 'C5', 'E5'],
    register: { es: 'Amplio', eu: 'Zabala', en: 'Wide' },
  },
  {
    id: 'flute',
    instrumentId: 'flute',
    family: 'woodwind',
    name: { es: 'Flauta travesera', eu: 'Zeharkako flauta', en: 'Flute' },
    shortLabel: { es: 'Flauta', eu: 'Flauta', en: 'Flute' },
    description: {
      es: 'Aire puro y luminoso en el registro agudo, muy ágil en pasajes rápidos.',
      eu: 'Soinu argi eta arina erregistro altuan, pasarte azkarretan bizkorra.',
      en: 'Bright, airy high register capable of nimble lyrical lines.',
    },
    ring: 1,
    angleDeg: -34,
    previewNotes: ['G5', 'A5', 'B5', 'C6'],
    register: { es: 'Agudo', eu: 'Altua', en: 'High' },
  },
  {
    id: 'oboe',
    instrumentId: 'oboe',
    family: 'woodwind',
    name: { es: 'Oboe', eu: 'Oboea', en: 'Oboe' },
    shortLabel: { es: 'Oboe', eu: 'Oboea', en: 'Oboe' },
    description: {
      es: 'Lengüeta doble de timbre penetrante y cantabile; da el La para afinar la orquesta.',
      eu: 'Mihi bikoitzeko tinbre argia; orkestra afinatzeko La nota ematen du.',
      en: 'Double-reed woodwind with a clear, lyrical tone that tunes the orchestra.',
    },
    ring: 1,
    angleDeg: 0,
    previewNotes: ['A4', 'C5', 'B4', 'A4'],
    register: { es: 'Medio-agudo', eu: 'Ertain-altua', en: 'Mid-high' },
  },
  {
    id: 'clarinet',
    instrumentId: 'clarinet',
    family: 'woodwind',
    name: { es: 'Clarinete', eu: 'Klarinetea', en: 'Clarinet' },
    shortLabel: { es: 'Clarin.', eu: 'Klarin.', en: 'Clarin.' },
    description: {
      es: 'Lengüeta simple de registro muy amplio, dulce en el grave y brillante arriba.',
      eu: 'Mihi bakarrekoa eta erregistro zabalekoa, gozoa baxuan eta distiratsua goian.',
      en: 'Single-reed voice with a warm low register and bright upper range.',
    },
    ring: 1,
    angleDeg: 34,
    previewNotes: ['E4', 'G4', 'C5', 'G4'],
    register: { es: 'Amplio', eu: 'Zabala', en: 'Wide' },
  },
  {
    id: 'bassoon',
    instrumentId: 'bassoon',
    family: 'woodwind',
    name: { es: 'Fagot', eu: 'Fagota', en: 'Bassoon' },
    shortLabel: { es: 'Fagot', eu: 'Fagota', en: 'Bassoon' },
    description: {
      es: 'El bajo expresivo y juguetón de los vientos madera.',
      eu: 'Haize-zuraren baxu adierazkor eta jostaria.',
      en: 'Expressive bass voice of the woodwind family.',
    },
    ring: 1,
    angleDeg: 68,
    previewNotes: ['C3', 'D3', 'E3', 'G3'],
    register: { es: 'Grave', eu: 'Baxua', en: 'Low' },
  },

  // Back arc: Brass & Percussion (ring 2)
  {
    id: 'french_horn',
    instrumentId: 'french_horn',
    family: 'brass',
    name: { es: 'Trompa', eu: 'Tronpa', en: 'French Horn' },
    shortLabel: { es: 'Trompa', eu: 'Tronpa', en: 'Horn' },
    description: {
      es: 'Metal noble y aterciopelado que enlaza el timbre de maderas y metales.',
      eu: 'Metal noble eta leuna, haize-zura eta metalak lotzen dituena.',
      en: 'Noble, velvety brass tone bridging woodwinds and brass.',
    },
    ring: 2,
    angleDeg: -56,
    previewNotes: ['C4', 'E4', 'G4', 'C5'],
    register: { es: 'Medio', eu: 'Ertaina', en: 'Mid' },
  },
  {
    id: 'trumpet',
    instrumentId: 'trumpet',
    family: 'brass',
    name: { es: 'Trompeta', eu: 'Tronpeta', en: 'Trumpet' },
    shortLabel: { es: 'Tromp.', eu: 'Tronp.', en: 'Trumpet' },
    description: {
      es: 'Sonido heroico y luminoso capaz de destacar sobre toda la orquesta.',
      eu: 'Soinu heroiko eta distiratsua, orkestra osoaren gainetik nabarmenduz.',
      en: 'Bright, heroic brass voice shining over the full ensemble.',
    },
    ring: 2,
    angleDeg: -20,
    previewNotes: ['G4', 'C5', 'E5', 'G5'],
    register: { es: 'Agudo', eu: 'Altua', en: 'High' },
  },
  {
    id: 'trombone',
    instrumentId: 'trombone',
    family: 'brass',
    name: { es: 'Trombón', eu: 'Tronboia', en: 'Trombone' },
    shortLabel: { es: 'Tromb.', eu: 'Tronb.', en: 'Tromb.' },
    description: {
      es: 'Metal de varas con gran potencia armónica en los registros medios y graves.',
      eu: 'Haga-metala, indar armoniko handikoa erregistro ertain eta baxuetan.',
      en: 'Slide brass instrument delivering rich mid-low power.',
    },
    ring: 2,
    angleDeg: 18,
    previewNotes: ['C3', 'G3', 'F3', 'E3'],
    register: { es: 'Medio-grave', eu: 'Ertain-baxua', en: 'Mid-low' },
  },
  {
    id: 'timpani',
    instrumentId: 'timpani',
    family: 'percussion',
    name: { es: 'Timbales', eu: 'Tinbalak', en: 'Timpani' },
    shortLabel: { es: 'Timbal', eu: 'Tinbal.', en: 'Timpani' },
    description: {
      es: 'Percusión afinada que subraya los puntos culminantes y la armonía.',
      eu: 'Perkusio afinatua, momentu gorenak eta armonia azpimarratzen dituena.',
      en: 'Tuned kettle drums punctuating climaxes and tonal foundations.',
    },
    ring: 2,
    angleDeg: 52,
    previewNotes: ['C3', 'G2', 'C3', 'G2'],
    register: { es: 'Grave afinado', eu: 'Baxu afinatua', en: 'Pitched low' },
  },
  {
    id: 'xylophone',
    instrumentId: 'xylophone',
    family: 'percussion',
    name: { es: 'Xilófono', eu: 'Xilofonoa', en: 'Xylophone' },
    shortLabel: { es: 'Xilóf.', eu: 'Xilof.', en: 'Xylo.' },
    description: {
      es: 'Láminas de madera de ataque chispeante para detalles rítmicos y melódicos.',
      eu: 'Zurezko xafla biziak, detaile erritmiko eta melodikoetarako.',
      en: 'Crisp wooden bars adding sparkling melodic and rhythmic accents.',
    },
    ring: 2,
    angleDeg: 76,
    previewNotes: ['C5', 'E5', 'G5', 'C6'],
    register: { es: 'Agudo brillante', eu: 'Altu distiratsua', en: 'Bright high' },
  },
];

/**
 * 3 curated multi-instrument orchestral excerpts (16 beats = 4 bars in 4/4)
 * so every single seat has a real, harmonically aligned musical part.
 */
export const ORCHESTRA_PIECES: OrchestraPiece[] = [
  {
    id: 'ode-to-joy',
    title: {
      es: 'Oda a la Alegría (Sinfonía n.º 9)',
      eu: 'Alaitasunaren Oda (9. Sinfonia)',
      en: 'Ode to Joy (Symphony No. 9)',
    },
    composer: 'L. van Beethoven',
    bpm: 108,
    totalBeats: 16,
    timeSignature: '4/4',
    parts: {
      violin: [
        { beat: 0, note: 'E5', durationBeats: 1 },
        { beat: 1, note: 'E5', durationBeats: 1 },
        { beat: 2, note: 'F5', durationBeats: 1 },
        { beat: 3, note: 'G5', durationBeats: 1 },
        { beat: 4, note: 'G5', durationBeats: 1 },
        { beat: 5, note: 'F5', durationBeats: 1 },
        { beat: 6, note: 'E5', durationBeats: 1 },
        { beat: 7, note: 'D5', durationBeats: 1 },
        { beat: 8, note: 'C5', durationBeats: 1 },
        { beat: 9, note: 'C5', durationBeats: 1 },
        { beat: 10, note: 'D5', durationBeats: 1 },
        { beat: 11, note: 'E5', durationBeats: 1 },
        { beat: 12, note: 'E5', durationBeats: 1.5 },
        { beat: 13.5, note: 'D5', durationBeats: 0.5 },
        { beat: 14, note: 'D5', durationBeats: 2 },
      ],
      viola: [
        { beat: 0, note: 'C4', durationBeats: 2 },
        { beat: 2, note: 'D4', durationBeats: 2 },
        { beat: 4, note: 'E4', durationBeats: 2 },
        { beat: 6, note: 'B3', durationBeats: 2 },
        { beat: 8, note: 'C4', durationBeats: 2 },
        { beat: 10, note: 'G4', durationBeats: 2 },
        { beat: 12, note: 'C4', durationBeats: 2 },
        { beat: 14, note: 'B3', durationBeats: 2 },
      ],
      cello: [
        { beat: 0, note: 'C3', durationBeats: 2 },
        { beat: 2, note: 'G3', durationBeats: 2 },
        { beat: 4, note: 'C3', durationBeats: 2 },
        { beat: 6, note: 'G3', durationBeats: 2 },
        { beat: 8, note: 'A3', durationBeats: 2 },
        { beat: 10, note: 'E3', durationBeats: 2 },
        { beat: 12, note: 'F3', durationBeats: 2 },
        { beat: 14, note: 'G3', durationBeats: 2 },
      ],
      contrabass: [
        { beat: 0, note: 'C2', durationBeats: 4 },
        { beat: 4, note: 'G2', durationBeats: 4 },
        { beat: 8, note: 'A2', durationBeats: 4 },
        { beat: 12, note: 'G2', durationBeats: 4 },
      ],
      harp: [
        { beat: 0, note: 'C4', durationBeats: 1 },
        { beat: 1, note: 'E4', durationBeats: 1 },
        { beat: 2, note: 'G4', durationBeats: 1 },
        { beat: 3, note: 'C5', durationBeats: 1 },
        { beat: 4, note: 'G4', durationBeats: 1 },
        { beat: 5, note: 'B4', durationBeats: 1 },
        { beat: 6, note: 'D5', durationBeats: 1 },
        { beat: 7, note: 'G4', durationBeats: 1 },
        { beat: 8, note: 'A4', durationBeats: 1 },
        { beat: 9, note: 'C5', durationBeats: 1 },
        { beat: 10, note: 'E5', durationBeats: 1 },
        { beat: 11, note: 'C5', durationBeats: 1 },
        { beat: 12, note: 'G4', durationBeats: 2 },
        { beat: 14, note: 'B4', durationBeats: 2 },
      ],
      flute: [
        { beat: 0, note: 'E5', durationBeats: 1 },
        { beat: 1, note: 'E5', durationBeats: 1 },
        { beat: 2, note: 'F5', durationBeats: 1 },
        { beat: 3, note: 'G5', durationBeats: 1 },
        { beat: 4, note: 'G5', durationBeats: 1 },
        { beat: 5, note: 'F5', durationBeats: 1 },
        { beat: 6, note: 'E5', durationBeats: 1 },
        { beat: 7, note: 'D5', durationBeats: 1 },
        { beat: 8, note: 'C5', durationBeats: 1 },
        { beat: 9, note: 'C5', durationBeats: 1 },
        { beat: 10, note: 'D5', durationBeats: 1 },
        { beat: 11, note: 'E5', durationBeats: 1 },
        { beat: 12, note: 'E5', durationBeats: 1.5 },
        { beat: 13.5, note: 'D5', durationBeats: 0.5 },
        { beat: 14, note: 'D5', durationBeats: 2 },
      ],
      oboe: [
        { beat: 0, note: 'G4', durationBeats: 2 },
        { beat: 2, note: 'A4', durationBeats: 2 },
        { beat: 4, note: 'B4', durationBeats: 2 },
        { beat: 6, note: 'G4', durationBeats: 2 },
        { beat: 8, note: 'E4', durationBeats: 2 },
        { beat: 10, note: 'F4', durationBeats: 2 },
        { beat: 12, note: 'G4', durationBeats: 4 },
      ],
      clarinet: [
        { beat: 0, note: 'E4', durationBeats: 2 },
        { beat: 2, note: 'F4', durationBeats: 2 },
        { beat: 4, note: 'G4', durationBeats: 2 },
        { beat: 6, note: 'D4', durationBeats: 2 },
        { beat: 8, note: 'E4', durationBeats: 2 },
        { beat: 10, note: 'G4', durationBeats: 2 },
        { beat: 12, note: 'G4', durationBeats: 2 },
        { beat: 14, note: 'F4', durationBeats: 2 },
      ],
      bassoon: [
        { beat: 0, note: 'C3', durationBeats: 2 },
        { beat: 2, note: 'D3', durationBeats: 2 },
        { beat: 4, note: 'E3', durationBeats: 2 },
        { beat: 6, note: 'G3', durationBeats: 2 },
        { beat: 8, note: 'A3', durationBeats: 2 },
        { beat: 10, note: 'G3', durationBeats: 2 },
        { beat: 12, note: 'F3', durationBeats: 2 },
        { beat: 14, note: 'G3', durationBeats: 2 },
      ],
      french_horn: [
        { beat: 0, note: 'G4', durationBeats: 4 },
        { beat: 4, note: 'G4', durationBeats: 4 },
        { beat: 8, note: 'E4', durationBeats: 4 },
        { beat: 12, note: 'D4', durationBeats: 4 },
      ],
      trumpet: [
        { beat: 0, note: 'C5', durationBeats: 1.5 },
        { beat: 2, note: 'G4', durationBeats: 1.5 },
        { beat: 4, note: 'B4', durationBeats: 2 },
        { beat: 8, note: 'C5', durationBeats: 2 },
        { beat: 12, note: 'G4', durationBeats: 1.5 },
        { beat: 14, note: 'G4', durationBeats: 2 },
      ],
      trombone: [
        { beat: 0, note: 'C3', durationBeats: 4 },
        { beat: 4, note: 'G3', durationBeats: 4 },
        { beat: 8, note: 'E3', durationBeats: 4 },
        { beat: 12, note: 'G3', durationBeats: 4 },
      ],
      timpani: [
        { beat: 0, note: 'C3', durationBeats: 1 },
        { beat: 2, note: 'G2', durationBeats: 1 },
        { beat: 4, note: 'C3', durationBeats: 1 },
        { beat: 6, note: 'G2', durationBeats: 1 },
        { beat: 8, note: 'C3', durationBeats: 1 },
        { beat: 10, note: 'G2', durationBeats: 1 },
        { beat: 12, note: 'G2', durationBeats: 1 },
        { beat: 14, note: 'G2', durationBeats: 1.5 },
      ],
      xylophone: [
        { beat: 0, note: 'E5', durationBeats: 0.5 },
        { beat: 2, note: 'F5', durationBeats: 0.5 },
        { beat: 4, note: 'G5', durationBeats: 0.5 },
        { beat: 6, note: 'E5', durationBeats: 0.5 },
        { beat: 8, note: 'C5', durationBeats: 0.5 },
        { beat: 10, note: 'D5', durationBeats: 0.5 },
        { beat: 12, note: 'E5', durationBeats: 0.5 },
        { beat: 14, note: 'D5', durationBeats: 0.5 },
      ],
    },
  },
  {
    id: 'canon-in-c',
    title: {
      es: 'Canon Barroco (Arreglo en Do)',
      eu: 'Kanon Barrokoa (Do moldaketa)',
      en: 'Baroque Canon (in C)',
    },
    composer: 'J. Pachelbel (arr.)',
    bpm: 92,
    totalBeats: 16,
    timeSignature: '4/4',
    parts: {
      violin: [
        { beat: 0, note: 'E5', durationBeats: 2 },
        { beat: 2, note: 'D5', durationBeats: 2 },
        { beat: 4, note: 'C5', durationBeats: 2 },
        { beat: 6, note: 'B4', durationBeats: 2 },
        { beat: 8, note: 'A4', durationBeats: 2 },
        { beat: 10, note: 'G4', durationBeats: 2 },
        { beat: 12, note: 'A4', durationBeats: 2 },
        { beat: 14, note: 'B4', durationBeats: 2 },
      ],
      viola: [
        { beat: 0, note: 'G4', durationBeats: 2 },
        { beat: 2, note: 'G4', durationBeats: 2 },
        { beat: 4, note: 'E4', durationBeats: 2 },
        { beat: 6, note: 'E4', durationBeats: 2 },
        { beat: 8, note: 'C4', durationBeats: 2 },
        { beat: 10, note: 'C4', durationBeats: 2 },
        { beat: 12, note: 'C4', durationBeats: 2 },
        { beat: 14, note: 'D4', durationBeats: 2 },
      ],
      cello: [
        { beat: 0, note: 'C3', durationBeats: 2 },
        { beat: 2, note: 'G2', durationBeats: 2 },
        { beat: 4, note: 'A2', durationBeats: 2 },
        { beat: 6, note: 'E2', durationBeats: 2 },
        { beat: 8, note: 'F2', durationBeats: 2 },
        { beat: 10, note: 'C3', durationBeats: 2 },
        { beat: 12, note: 'F2', durationBeats: 2 },
        { beat: 14, note: 'G2', durationBeats: 2 },
      ],
      contrabass: [
        { beat: 0, note: 'C2', durationBeats: 2 },
        { beat: 2, note: 'G2', durationBeats: 2 },
        { beat: 4, note: 'A2', durationBeats: 2 },
        { beat: 6, note: 'E2', durationBeats: 2 },
        { beat: 8, note: 'F2', durationBeats: 2 },
        { beat: 10, note: 'C2', durationBeats: 2 },
        { beat: 12, note: 'F2', durationBeats: 2 },
        { beat: 14, note: 'G2', durationBeats: 2 },
      ],
      harp: [
        { beat: 0, note: 'C4', durationBeats: 0.5 },
        { beat: 0.5, note: 'E4', durationBeats: 0.5 },
        { beat: 1, note: 'G4', durationBeats: 0.5 },
        { beat: 1.5, note: 'C5', durationBeats: 0.5 },
        { beat: 2, note: 'G3', durationBeats: 0.5 },
        { beat: 2.5, note: 'B3', durationBeats: 0.5 },
        { beat: 3, note: 'D4', durationBeats: 0.5 },
        { beat: 3.5, note: 'G4', durationBeats: 0.5 },
        { beat: 4, note: 'A3', durationBeats: 0.5 },
        { beat: 4.5, note: 'C4', durationBeats: 0.5 },
        { beat: 5, note: 'E4', durationBeats: 0.5 },
        { beat: 5.5, note: 'A4', durationBeats: 0.5 },
        { beat: 6, note: 'E3', durationBeats: 0.5 },
        { beat: 6.5, note: 'G3', durationBeats: 0.5 },
        { beat: 7, note: 'B3', durationBeats: 0.5 },
        { beat: 7.5, note: 'E4', durationBeats: 0.5 },
        { beat: 8, note: 'F3', durationBeats: 0.5 },
        { beat: 8.5, note: 'A3', durationBeats: 0.5 },
        { beat: 9, note: 'C4', durationBeats: 0.5 },
        { beat: 9.5, note: 'F4', durationBeats: 0.5 },
        { beat: 10, note: 'C4', durationBeats: 0.5 },
        { beat: 10.5, note: 'E4', durationBeats: 0.5 },
        { beat: 11, note: 'G4', durationBeats: 0.5 },
        { beat: 11.5, note: 'C5', durationBeats: 0.5 },
        { beat: 12, note: 'F3', durationBeats: 0.5 },
        { beat: 12.5, note: 'A3', durationBeats: 0.5 },
        { beat: 13, note: 'C4', durationBeats: 0.5 },
        { beat: 13.5, note: 'F4', durationBeats: 0.5 },
        { beat: 14, note: 'G3', durationBeats: 0.5 },
        { beat: 14.5, note: 'B3', durationBeats: 0.5 },
        { beat: 15, note: 'D4', durationBeats: 0.5 },
        { beat: 15.5, note: 'G4', durationBeats: 0.5 },
      ],
      flute: [
        { beat: 0, note: 'G5', durationBeats: 1 },
        { beat: 1, note: 'E5', durationBeats: 1 },
        { beat: 2, note: 'D5', durationBeats: 1 },
        { beat: 3, note: 'G5', durationBeats: 1 },
        { beat: 4, note: 'E5', durationBeats: 1 },
        { beat: 5, note: 'C5', durationBeats: 1 },
        { beat: 6, note: 'B4', durationBeats: 1 },
        { beat: 7, note: 'E5', durationBeats: 1 },
        { beat: 8, note: 'C5', durationBeats: 1 },
        { beat: 9, note: 'A4', durationBeats: 1 },
        { beat: 10, note: 'G4', durationBeats: 1 },
        { beat: 11, note: 'C5', durationBeats: 1 },
        { beat: 12, note: 'A4', durationBeats: 1 },
        { beat: 13, note: 'C5', durationBeats: 1 },
        { beat: 14, note: 'B4', durationBeats: 1 },
        { beat: 15, note: 'D5', durationBeats: 1 },
      ],
      oboe: [
        { beat: 0, note: 'C5', durationBeats: 2 },
        { beat: 2, note: 'B4', durationBeats: 2 },
        { beat: 4, note: 'A4', durationBeats: 2 },
        { beat: 6, note: 'G4', durationBeats: 2 },
        { beat: 8, note: 'F4', durationBeats: 2 },
        { beat: 10, note: 'E4', durationBeats: 2 },
        { beat: 12, note: 'F4', durationBeats: 2 },
        { beat: 14, note: 'G4', durationBeats: 2 },
      ],
      clarinet: [
        { beat: 0, note: 'E4', durationBeats: 2 },
        { beat: 2, note: 'D4', durationBeats: 2 },
        { beat: 4, note: 'C4', durationBeats: 2 },
        { beat: 6, note: 'B3', durationBeats: 2 },
        { beat: 8, note: 'A3', durationBeats: 2 },
        { beat: 10, note: 'G3', durationBeats: 2 },
        { beat: 12, note: 'A3', durationBeats: 2 },
        { beat: 14, note: 'B3', durationBeats: 2 },
      ],
      bassoon: [
        { beat: 0, note: 'C3', durationBeats: 2 },
        { beat: 2, note: 'G2', durationBeats: 2 },
        { beat: 4, note: 'A2', durationBeats: 2 },
        { beat: 6, note: 'E2', durationBeats: 2 },
        { beat: 8, note: 'F2', durationBeats: 2 },
        { beat: 10, note: 'C3', durationBeats: 2 },
        { beat: 12, note: 'F2', durationBeats: 2 },
        { beat: 14, note: 'G2', durationBeats: 2 },
      ],
      french_horn: [
        { beat: 0, note: 'G4', durationBeats: 4 },
        { beat: 4, note: 'E4', durationBeats: 4 },
        { beat: 8, note: 'C4', durationBeats: 4 },
        { beat: 12, note: 'D4', durationBeats: 4 },
      ],
      trumpet: [
        { beat: 0, note: 'G4', durationBeats: 2 },
        { beat: 4, note: 'E4', durationBeats: 2 },
        { beat: 8, note: 'A4', durationBeats: 2 },
        { beat: 14, note: 'G4', durationBeats: 2 },
      ],
      trombone: [
        { beat: 0, note: 'C3', durationBeats: 4 },
        { beat: 4, note: 'A2', durationBeats: 4 },
        { beat: 8, note: 'F2', durationBeats: 4 },
        { beat: 12, note: 'G2', durationBeats: 4 },
      ],
      timpani: [
        { beat: 0, note: 'C3', durationBeats: 1 },
        { beat: 4, note: 'A2', durationBeats: 1 },
        { beat: 8, note: 'F2', durationBeats: 1 },
        { beat: 14, note: 'G2', durationBeats: 1.5 },
      ],
      xylophone: [
        { beat: 0, note: 'C5', durationBeats: 0.5 },
        { beat: 2, note: 'D5', durationBeats: 0.5 },
        { beat: 4, note: 'E5', durationBeats: 0.5 },
        { beat: 6, note: 'B4', durationBeats: 0.5 },
        { beat: 8, note: 'A4', durationBeats: 0.5 },
        { beat: 10, note: 'G4', durationBeats: 0.5 },
        { beat: 12, note: 'A4', durationBeats: 0.5 },
        { beat: 14, note: 'B4', durationBeats: 0.5 },
      ],
    },
  },
  {
    id: 'valley-fanfare',
    title: {
      es: 'Fanfarria del Valle',
      eu: 'Haraneko Fanfarria',
      en: 'Fanfare of the Valley',
    },
    composer: 'Doinu Studio',
    bpm: 116,
    totalBeats: 16,
    timeSignature: '4/4',
    parts: {
      violin: [
        { beat: 0, note: 'C5', durationBeats: 1 },
        { beat: 1, note: 'E5', durationBeats: 1 },
        { beat: 2, note: 'G5', durationBeats: 2 },
        { beat: 4, note: 'A5', durationBeats: 1 },
        { beat: 5, note: 'G5', durationBeats: 1 },
        { beat: 6, note: 'E5', durationBeats: 2 },
        { beat: 8, note: 'F5', durationBeats: 1 },
        { beat: 9, note: 'E5', durationBeats: 1 },
        { beat: 10, note: 'D5', durationBeats: 1 },
        { beat: 11, note: 'E5', durationBeats: 1 },
        { beat: 12, note: 'C5', durationBeats: 4 },
      ],
      viola: [
        { beat: 0, note: 'G4', durationBeats: 2 },
        { beat: 2, note: 'E4', durationBeats: 2 },
        { beat: 4, note: 'F4', durationBeats: 2 },
        { beat: 6, note: 'C4', durationBeats: 2 },
        { beat: 8, note: 'D4', durationBeats: 2 },
        { beat: 10, note: 'G4', durationBeats: 2 },
        { beat: 12, note: 'E4', durationBeats: 4 },
      ],
      cello: [
        { beat: 0, note: 'C3', durationBeats: 2 },
        { beat: 2, note: 'G3', durationBeats: 2 },
        { beat: 4, note: 'F3', durationBeats: 2 },
        { beat: 6, note: 'C3', durationBeats: 2 },
        { beat: 8, note: 'D3', durationBeats: 2 },
        { beat: 10, note: 'G3', durationBeats: 2 },
        { beat: 12, note: 'C3', durationBeats: 4 },
      ],
      contrabass: [
        { beat: 0, note: 'C2', durationBeats: 4 },
        { beat: 4, note: 'F2', durationBeats: 4 },
        { beat: 8, note: 'G2', durationBeats: 4 },
        { beat: 12, note: 'C2', durationBeats: 4 },
      ],
      harp: [
        { beat: 0, note: 'C4', durationBeats: 1 },
        { beat: 1, note: 'G4', durationBeats: 1 },
        { beat: 2, note: 'C5', durationBeats: 1 },
        { beat: 3, note: 'E5', durationBeats: 1 },
        { beat: 4, note: 'F4', durationBeats: 1 },
        { beat: 5, note: 'A4', durationBeats: 1 },
        { beat: 6, note: 'C5', durationBeats: 2 },
        { beat: 8, note: 'G4', durationBeats: 1 },
        { beat: 9, note: 'B4', durationBeats: 1 },
        { beat: 10, note: 'D5', durationBeats: 2 },
        { beat: 12, note: 'C5', durationBeats: 4 },
      ],
      flute: [
        { beat: 2, note: 'G5', durationBeats: 0.5 },
        { beat: 2.5, note: 'A5', durationBeats: 0.5 },
        { beat: 3, note: 'C6', durationBeats: 1 },
        { beat: 6, note: 'G5', durationBeats: 0.5 },
        { beat: 6.5, note: 'E5', durationBeats: 0.5 },
        { beat: 7, note: 'C5', durationBeats: 1 },
        { beat: 10, note: 'D5', durationBeats: 1 },
        { beat: 11, note: 'G5', durationBeats: 1 },
        { beat: 12, note: 'C6', durationBeats: 4 },
      ],
      oboe: [
        { beat: 0, note: 'E4', durationBeats: 2 },
        { beat: 4, note: 'F4', durationBeats: 2 },
        { beat: 8, note: 'G4', durationBeats: 2 },
        { beat: 12, note: 'E4', durationBeats: 4 },
      ],
      clarinet: [
        { beat: 0, note: 'G4', durationBeats: 2 },
        { beat: 2, note: 'C5', durationBeats: 2 },
        { beat: 4, note: 'A4', durationBeats: 2 },
        { beat: 6, note: 'G4', durationBeats: 2 },
        { beat: 8, note: 'F4', durationBeats: 2 },
        { beat: 10, note: 'B4', durationBeats: 2 },
        { beat: 12, note: 'C5', durationBeats: 4 },
      ],
      bassoon: [
        { beat: 0, note: 'C3', durationBeats: 1 },
        { beat: 2, note: 'G2', durationBeats: 1 },
        { beat: 4, note: 'F2', durationBeats: 1 },
        { beat: 6, note: 'C3', durationBeats: 1 },
        { beat: 8, note: 'G2', durationBeats: 2 },
        { beat: 10, note: 'B2', durationBeats: 2 },
        { beat: 12, note: 'C3', durationBeats: 4 },
      ],
      french_horn: [
        { beat: 0, note: 'G4', durationBeats: 1.5 },
        { beat: 1.5, note: 'G4', durationBeats: 0.5 },
        { beat: 2, note: 'C5', durationBeats: 2 },
        { beat: 4, note: 'A4', durationBeats: 2 },
        { beat: 6, note: 'G4', durationBeats: 2 },
        { beat: 8, note: 'D4', durationBeats: 2 },
        { beat: 10, note: 'G4', durationBeats: 2 },
        { beat: 12, note: 'C5', durationBeats: 4 },
      ],
      trumpet: [
        { beat: 0, note: 'C5', durationBeats: 0.5 },
        { beat: 0.5, note: 'C5', durationBeats: 0.5 },
        { beat: 1, note: 'G4', durationBeats: 1 },
        { beat: 2, note: 'C5', durationBeats: 2 },
        { beat: 8, note: 'D5', durationBeats: 1 },
        { beat: 9, note: 'D5', durationBeats: 1 },
        { beat: 10, note: 'G5', durationBeats: 2 },
        { beat: 12, note: 'C5', durationBeats: 4 },
      ],
      trombone: [
        { beat: 0, note: 'C3', durationBeats: 2 },
        { beat: 2, note: 'G3', durationBeats: 2 },
        { beat: 4, note: 'F3', durationBeats: 2 },
        { beat: 6, note: 'E3', durationBeats: 2 },
        { beat: 8, note: 'G3', durationBeats: 4 },
        { beat: 12, note: 'C3', durationBeats: 4 },
      ],
      timpani: [
        { beat: 0, note: 'C3', durationBeats: 1 },
        { beat: 1, note: 'C3', durationBeats: 1 },
        { beat: 2, note: 'G2', durationBeats: 2 },
        { beat: 4, note: 'F2', durationBeats: 2 },
        { beat: 8, note: 'G2', durationBeats: 1 },
        { beat: 9, note: 'G2', durationBeats: 1 },
        { beat: 10, note: 'G2', durationBeats: 2 },
        { beat: 12, note: 'C3', durationBeats: 2 },
      ],
      xylophone: [
        { beat: 0, note: 'C5', durationBeats: 0.5 },
        { beat: 1, note: 'E5', durationBeats: 0.5 },
        { beat: 2, note: 'G5', durationBeats: 0.5 },
        { beat: 3, note: 'C6', durationBeats: 0.5 },
        { beat: 8, note: 'G5', durationBeats: 0.5 },
        { beat: 10, note: 'B5', durationBeats: 0.5 },
        { beat: 12, note: 'C6', durationBeats: 1 },
      ],
    },
  },
];

/**
 * Computes (x, y) coordinates on the 640x360 semi-circular orchestral amphitheater SVG.
 */
export function getSeatCoordinates(seat: OrchestraSeat): { x: number; y: number } {
  const cx = 320;
  const cy = 322;
  const radii = [128, 202, 272] as const;
  const r = radii[seat.ring];
  const rad = (seat.angleDeg * Math.PI) / 180;
  return {
    x: Math.round((cx + Math.sin(rad) * r) * 10) / 10,
    y: Math.round((cy - Math.cos(rad) * r) * 10) / 10,
  };
}

/**
 * Toggles a single seat inside the active ensemble set.
 */
export function toggleSeatSelection(activeSeatIds: string[], seatId: string): string[] {
  if (activeSeatIds.includes(seatId)) {
    return activeSeatIds.filter((id) => id !== seatId);
  }
  return [...activeSeatIds, seatId];
}

/**
 * Solos a seat (or restores all seats if that seat was already the sole active instrument).
 */
export function soloSeatSelection(activeSeatIds: string[], seatId: string): string[] {
  if (activeSeatIds.length === 1 && activeSeatIds[0] === seatId) {
    return ORCHESTRA_SEATS.map((s) => s.id);
  }
  return [seatId];
}

/**
 * Toggles an entire orchestral family on or off.
 */
export function toggleFamilySelection(
  activeSeatIds: string[],
  family: OrchestraFamilyId
): string[] {
  const familyIds = ORCHESTRA_SEATS.filter((s) => s.family === family).map((s) => s.id);
  const allActive = familyIds.every((id) => activeSeatIds.includes(id));
  if (allActive) {
    return activeSeatIds.filter((id) => !familyIds.includes(id));
  }
  const merged = new Set([...activeSeatIds, ...familyIds]);
  return Array.from(merged);
}

/**
 * Returns all events scheduled inside the beat window [fromBeat, toBeat) for active seats.
 */
export function getScheduledEventsInWindow(
  piece: OrchestraPiece,
  activeSeatIds: string[],
  fromBeat: number,
  toBeat: number
): { seatId: string; instrumentId: AudioInstrumentId; event: OrchestraPartEvent }[] {
  const activeSet = new Set(activeSeatIds);
  const seatMap = new Map(ORCHESTRA_SEATS.map((s) => [s.id, s]));
  const result: { seatId: string; instrumentId: AudioInstrumentId; event: OrchestraPartEvent }[] = [];

  for (const seatId of activeSet) {
    const seat = seatMap.get(seatId);
    const events = piece.parts[seatId];
    if (!seat || !events) continue;
    for (const ev of events) {
      if (ev.beat >= fromBeat - 1e-6 && ev.beat < toBeat - 1e-6) {
        result.push({ seatId, instrumentId: seat.instrumentId, event: ev });
      }
    }
  }
  return result;
}

/**
 * Generates a deterministic-friendly or random family/instrument recognition quiz question.
 */
export function generateOrchestraQuizQuestion(
  mode: 'family' | 'instrument',
  previousSeatId?: string,
  rng: () => number = Math.random
): OrchestraQuizQuestion {
  const pool = previousSeatId
    ? ORCHESTRA_SEATS.filter((s) => s.id !== previousSeatId)
    : ORCHESTRA_SEATS;
  const target = pool[Math.floor(rng() * pool.length)] ?? ORCHESTRA_SEATS[0];

  if (mode === 'family') {
    return {
      seatId: target.id,
      instrumentId: target.instrumentId,
      correctFamily: target.family,
      mode: 'family',
      optionIds: ORCHESTRA_FAMILIES.map((f) => f.id),
      previewNotes: target.previewNotes,
    };
  }

  // Pick 3 distractors preferring different families first for clear ear discrimination
  const others = ORCHESTRA_SEATS.filter((s) => s.id !== target.id);
  const shuffled = [...others].sort(() => rng() - 0.5);
  const distractors = shuffled.slice(0, 3).map((s) => s.id);
  const optionIds = [target.id, ...distractors].sort(() => rng() - 0.5);

  return {
    seatId: target.id,
    instrumentId: target.instrumentId,
    correctFamily: target.family,
    mode: 'instrument',
    optionIds,
    previewNotes: target.previewNotes,
  };
}
