import type { Language, LocalizedText } from '../types/music';

export type EnvironmentalCategory =
  | 'natural'
  | 'animal'
  | 'urban'
  | 'body'
  | 'everyday'
  | 'educational';

export type SoundQualityDimension = 'pitch' | 'duration' | 'intensity' | 'timbre';

export interface EnvironmentalSoundEntry {
  id: string;
  category: EnvironmentalCategory;
  name: LocalizedText;
  description: LocalizedText;
  /** Verified `smplr` MusyngKite Soundfont entry name when available */
  smplrSoundfontName?: string;
  defaultMidi: number;
  defaultDurationSec: number;
  /** Acoustic profile used in Qualities of Sound educational exercises */
  qualities: {
    pitchClass: 'low' | 'mid' | 'high';
    durationClass: 'short' | 'long';
    typicalDynamic: 'soft' | 'loud';
  };
  availability: 'available' | 'pending_upload';
  author: string;
  sourceName: string;
  sourceUrl: string;
  license: string;
  /** Optional IndexedDB asset ID attached via Media Manager */
  uploadedAssetId?: string;
}

/**
 * Environmental Sound Bank classified into 6 pedagogical categories:
 * natural, animal, urban, body, everyday, and educational effects.
 *
 * Entries configured to use `smplr` MusyngKite samples are marked
 * `available`. Additional Freesound CC0 slots are transparently marked `pending_upload`
 * so educators can import real CC0 WAV/MP3/OGG recordings via the Media Resource Manager.
 */
export const ENVIRONMENTAL_SOUND_CATALOG: EnvironmentalSoundEntry[] = [
  {
    id: 'env-seashore',
    category: 'natural',
    name: { es: 'Olas del mar', eu: 'Itsasoko olatuak', en: 'Ocean Waves (Seashore)' },
    description: {
      es: 'Rompiente continua de agua con envolvente suave y larga duración.',
      eu: 'Uraren mugimendu jarraitua, iraupen luzekoa eta leuna.',
      en: 'Continuous ocean surf with gentle swell and long duration.',
    },
    smplrSoundfontName: 'seashore',
    defaultMidi: 60,
    defaultDurationSec: 2.6,
    qualities: { pitchClass: 'low', durationClass: 'long', typicalDynamic: 'soft' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-rain-cc0',
    category: 'natural',
    name: { es: 'Lluvia suave (CC0)', eu: 'Euri leuna (CC0)', en: 'Gentle Rain (CC0 Slot)' },
    description: {
      es: 'Ranura lista para grabación real CC0 de lluvia desde Freesound.',
      eu: 'Freesoundeko CC0 euri-grabazio erreala gehitzeko prest.',
      en: 'Ready slot for a verified Freesound CC0 rain recording.',
    },
    defaultMidi: 60,
    defaultDurationSec: 3.0,
    qualities: { pitchClass: 'mid', durationClass: 'long', typicalDynamic: 'soft' },
    availability: 'pending_upload',
    author: 'Pendiente de importación CC0',
    sourceName: 'Freesound (CC0 Search)',
    sourceUrl: 'https://freesound.org/search/?q=rain&f=license:%22Creative+Commons+0%22',
    license: 'CC0 1.0 (requiere subir archivo)',
  },
  {
    id: 'env-bird-tweet',
    category: 'animal',
    name: { es: 'Canto de pájaros', eu: 'Txorien kantua', en: 'Bird Tweet' },
    description: {
      es: 'Trino agudo y articulado ideal para trabajar registro agudo y timbre natural.',
      eu: 'Txio altu eta artikulatua, erregistro altua eta tinbre naturala lantzeko.',
      en: 'High-pitched articulated chirping ideal for exploring high pitch and natural timbre.',
    },
    smplrSoundfontName: 'bird_tweet',
    defaultMidi: 72,
    defaultDurationSec: 1.6,
    qualities: { pitchClass: 'high', durationClass: 'short', typicalDynamic: 'soft' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-helicopter',
    category: 'urban',
    name: { es: 'Helicóptero (motor urbano)', eu: 'Helikopteroa (hiriko motorra)', en: 'Helicopter Rotor' },
    description: {
      es: 'Sonido mecánico rítmico de registro grave e intensidad sostenida.',
      eu: 'Soinu mekaniko erritmikoa, erregistro baxukoa eta iraunkorra.',
      en: 'Rhythmic low-register mechanical pulse with sustained loudness.',
    },
    smplrSoundfontName: 'helicopter',
    defaultMidi: 48,
    defaultDurationSec: 2.4,
    qualities: { pitchClass: 'low', durationClass: 'long', typicalDynamic: 'loud' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-applause',
    category: 'body',
    name: { es: 'Aplausos / Palmas en grupo', eu: 'Txaloak taldean', en: 'Group Applause' },
    description: {
      es: 'Percusión corporal colectiva con textura densa y ataque difuso.',
      eu: 'Taldeko gorputz-perkusioa, ehundura trinkokoa.',
      en: 'Collective body percussion with rich broadband texture.',
    },
    smplrSoundfontName: 'applause',
    defaultMidi: 60,
    defaultDurationSec: 2.2,
    qualities: { pitchClass: 'mid', durationClass: 'long', typicalDynamic: 'loud' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-whistle',
    category: 'body',
    name: { es: 'Silbido melódico', eu: 'Txistu-txistuka (txistua ahoz)', en: 'Melodic Whistle' },
    description: {
      es: 'Sonido corporal afinado y claro en registro agudo.',
      eu: 'Ahozko gorputz-soinu afinatua eta argia erregistro altuan.',
      en: 'Clear pitched human whistle in high register.',
    },
    smplrSoundfontName: 'whistle',
    defaultMidi: 76,
    defaultDurationSec: 1.5,
    qualities: { pitchClass: 'high', durationClass: 'long', typicalDynamic: 'soft' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-telephone',
    category: 'everyday',
    name: { es: 'Timbre de teléfono', eu: 'Telefonoaren txirrina', en: 'Telephone Ring' },
    description: {
      es: 'Objeto cotidiano con pulsación intermitente aguda y timbre metálico.',
      eu: 'Eguneroko objektua, txirrin metaliko altu eta aldizkakoarekin.',
      en: 'Everyday metallic intermittent ring in bright high register.',
    },
    smplrSoundfontName: 'telephone_ring',
    defaultMidi: 67,
    defaultDurationSec: 1.6,
    qualities: { pitchClass: 'high', durationClass: 'short', typicalDynamic: 'loud' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-woodblock',
    category: 'educational',
    name: { es: 'Caja china educativa', eu: 'Zurezko kaxa didaktikoa', en: 'Classroom Woodblock' },
    description: {
      es: 'Golpe seco y muy corto de madera para discriminar duración breve y pulso.',
      eu: 'Zurezko kolpe labur eta lehorra, iraupen laburra eta pultsua bereizteko.',
      en: 'Crisp short wooden click ideal for short duration and steady pulse drills.',
    },
    smplrSoundfontName: 'woodblock',
    defaultMidi: 67,
    defaultDurationSec: 0.35,
    qualities: { pitchClass: 'mid', durationClass: 'short', typicalDynamic: 'loud' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-tinkle-bell',
    category: 'educational',
    name: { es: 'Campanilla de aula', eu: 'Gelako kanpaitxoa', en: 'Classroom Tinkle Bell' },
    description: {
      es: 'Timbre metálico cristalino y agudo para ejercicios de altura y resonancia.',
      eu: 'Tinbre metaliko garden eta altua, altuera eta erresonantzia lantzeko.',
      en: 'Bright crystalline metallic chime for pitch height and decay listening.',
    },
    smplrSoundfontName: 'tinkle_bell',
    defaultMidi: 84,
    defaultDurationSec: 1.4,
    qualities: { pitchClass: 'high', durationClass: 'short', typicalDynamic: 'soft' },
    availability: 'available',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
  },
  {
    id: 'env-footsteps-cc0',
    category: 'everyday',
    name: { es: 'Pasos sobre grava (CC0)', eu: 'Urratsak hartxintxarrean (CC0)', en: 'Footsteps on Gravel (CC0 Slot)' },
    description: {
      es: 'Ranura preparada para importar grabación CC0 de pasos rítmicos.',
      eu: 'Urrats erritmikoen CC0 grabazioa inportatzeko prestatua.',
      en: 'Ready slot to import a CC0 footsteps audio file from Freesound.',
    },
    defaultMidi: 60,
    defaultDurationSec: 2.0,
    qualities: { pitchClass: 'low', durationClass: 'short', typicalDynamic: 'soft' },
    availability: 'pending_upload',
    author: 'Pendiente de importación CC0',
    sourceName: 'Freesound (CC0 Search)',
    sourceUrl: 'https://freesound.org/search/?q=footsteps+gravel&f=license:%22Creative+Commons+0%22',
    license: 'CC0 1.0 (requiere subir archivo)',
  },
];

export function getEnvironmentalCategoryLabel(
  cat: EnvironmentalCategory,
  lang: Language
): string {
  const labels: Record<EnvironmentalCategory, Record<Language, string>> = {
    natural: { es: 'Naturales', eu: 'Naturalak', en: 'Natural' },
    animal: { es: 'Animales', eu: 'Animaliak', en: 'Animals' },
    urban: { es: 'Urbanos', eu: 'Hirikoak', en: 'Urban' },
    body: { es: 'Corporales', eu: 'Gorputzekoak', en: 'Body Sounds' },
    everyday: { es: 'Objetos cotidianos', eu: 'Eguneroko objektuak', en: 'Everyday Objects' },
    educational: { es: 'Efectos educativos', eu: 'Efektu didaktikoak', en: 'Educational Effects' },
  };
  return labels[cat][lang];
}
