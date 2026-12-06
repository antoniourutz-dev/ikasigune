import type { Language } from '../types/music';

export type AudioInstrumentId =
  // Keyboards (8)
  | 'piano'
  | 'harpsichord'
  | 'church_organ'
  | 'celesta'
  | 'electric_piano'
  | 'cp80_electric_grand'
  | 'wurlitzer_ep200'
  | 'mellotron_choir'
  // Strings (11)
  | 'violin'
  | 'viola'
  | 'cello'
  | 'contrabass'
  | 'smolken_bass_arco'
  | 'smolken_bass_pizz'
  | 'mellotron_strings'
  | 'harp'
  | 'guitar'
  | 'steel_guitar'
  | 'pizzicato'
  // Woodwinds (9)
  | 'piccolo'
  | 'flute'
  | 'recorder'
  | 'ocarina'
  | 'oboe'
  | 'english_horn'
  | 'clarinet'
  | 'bassoon'
  | 'alto_sax'
  // Brass (5)
  | 'trumpet'
  | 'muted_trumpet'
  | 'french_horn'
  | 'trombone'
  | 'tuba'
  // Percussion (10)
  | 'xylophone'
  | 'metallophone'
  | 'carillon'
  | 'marimba'
  | 'glockenspiel'
  | 'timpani'
  | 'woodblock'
  | 'steel_drums'
  | 'taiko_drum'
  | 'drums'
  // Traditional & World (9)
  | 'balafon'
  | 'accordion'
  | 'kalimba'
  | 'koto'
  | 'sitar'
  | 'pan_flute'
  | 'txistu'
  | 'alboka'
  | 'txalaparta';

export type SampleDriver =
  | 'SplendidGrandPiano'
  | 'ElectricPiano'
  | 'Mellotron'
  | 'Smolken'
  | 'Mallet'
  | 'Soundfont'
  | 'DrumMachine'
  | 'unavailable';

export type InstrumentFamilyKey =
  | 'keyboard'
  | 'strings'
  | 'woodwind'
  | 'brass'
  | 'percussion'
  | 'traditional';

export type ResourceOriginKind = 'sampled_instrument' | 'midi_performance' | 'real_recording';

export interface SoundCatalogEntry {
  id: AudioInstrumentId;
  name: Record<Language, string>;
  family: InstrumentFamilyKey;
  driver: SampleDriver;
  /** Exact verified instrument identifier inside the `smplr` library */
  smplrInstrument: string;
  smplrKit?: 'MusyngKite' | 'FluidR3_GM';
  /** Standard General MIDI program number (0-127) when applicable */
  gmProgram?: number;
  minMidi: number;
  maxMidi: number;
  referenceMidi: number;
  /** Exact frequency in Hz at standard A4 = 440 Hz */
  referenceFrequencyHz: number;
  velocityRange: { min: number; max: number; default: number };
  /** Whether the sample bank includes multi-velocity dynamic layers */
  supportsDynamicLayers: boolean;
  articulations: string[];
  sampleDescriptor: string;
  author: string;
  sourceName: string;
  sourceUrl: string;
  license: string;
  availability: 'available' | 'unavailable';
  unavailableReason?: Record<Language, string>;
}

export const DEFAULT_A4_HZ = 440;

/**
 * Computes exact detune offset in cents relative to standard A4 = 440 Hz.
 */
export function computeTuningDetuneCents(a4Hz: number): number {
  if (!Number.isFinite(a4Hz) || a4Hz <= 0) return 0;
  return Math.round(1200 * Math.log2(a4Hz / DEFAULT_A4_HZ) * 100) / 100;
}

/**
 * Computes frequency in Hz for any MIDI note given a reference A4 tuning (default 440 Hz).
 */
export function midiToTunedFrequency(midi: number, a4Hz = DEFAULT_A4_HZ): number {
  return Math.round(a4Hz * Math.pow(2, (midi - 69) / 12) * 100) / 100;
}

function sfEntry(spec: {
  id: AudioInstrumentId;
  name: Record<Language, string>;
  family: InstrumentFamilyKey;
  smplrInstrument: string;
  gmProgram: number;
  minMidi: number;
  maxMidi: number;
  referenceMidi: number;
  defaultVelocity?: number;
  articulations: string[];
}): SoundCatalogEntry {
  return {
    id: spec.id,
    name: spec.name,
    family: spec.family,
    driver: 'Soundfont',
    smplrInstrument: spec.smplrInstrument,
    smplrKit: 'MusyngKite',
    gmProgram: spec.gmProgram,
    minMidi: spec.minMidi,
    maxMidi: spec.maxMidi,
    referenceMidi: spec.referenceMidi,
    referenceFrequencyHz: midiToTunedFrequency(spec.referenceMidi, DEFAULT_A4_HZ),
    velocityRange: { min: 1, max: 127, default: spec.defaultVelocity ?? 90 },
    supportsDynamicLayers: false,
    articulations: spec.articulations,
    sampleDescriptor: `smplr Soundfont · MusyngKite ${spec.smplrInstrument}`,
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  };
}

/**
 * 52 catalog entries. Available means configured, not independently auditioned or rights-certified.
 * See the editorial musicSourceRegistry for separate source and audio QA.
 */
export const SOUND_CATALOG: SoundCatalogEntry[] = [
  // ==================== 1. KEYBOARDS (5) ====================
  {
    id: 'piano',
    name: {
      es: 'Piano de cola (Steinway)',
      eu: 'Isats-pianoa (Steinway)',
      en: 'Concert Grand Piano (Steinway)',
    },
    family: 'keyboard',
    driver: 'SplendidGrandPiano',
    smplrInstrument: 'SplendidGrandPiano',
    gmProgram: 0,
    minMidi: 21,
    maxMidi: 108,
    referenceMidi: 69,
    referenceFrequencyHz: 440,
    velocityRange: { min: 1, max: 127, default: 94 },
    supportsDynamicLayers: true,
    articulations: ['sustain', 'staccato', 'multi-velocity'],
    sampleDescriptor: 'smplr SplendidGrandPiano (multi-velocity OGG/M4A real recordings)',
    author: 'AKAI samples; kinwie SFZ mapping; smpldsnds conversion',
    sourceName: 'Splendid Grand Piano sample distributor',
    sourceUrl: 'https://github.com/smpldsnds/sfzinstruments-splendid-grand-piano',
    license: 'Public Domain (distributor declaration)',
    availability: 'available',
  },
  sfEntry({
    id: 'harpsichord',
    name: { es: 'Clave (Clavecín)', eu: 'Klabezina', en: 'Harpsichord' },
    family: 'keyboard',
    smplrInstrument: 'harpsichord',
    gmProgram: 6,
    minMidi: 36,
    maxMidi: 89,
    referenceMidi: 69,
    defaultVelocity: 88,
    articulations: ['plucked quill', 'baroque'],
  }),
  sfEntry({
    id: 'church_organ',
    name: { es: 'Órgano de tubos', eu: 'Hodi-organoa', en: 'Pipe Organ' },
    family: 'keyboard',
    smplrInstrument: 'church_organ',
    gmProgram: 19,
    minMidi: 36,
    maxMidi: 96,
    referenceMidi: 60,
    defaultVelocity: 86,
    articulations: ['sustained principal'],
  }),
  sfEntry({
    id: 'celesta',
    name: { es: 'Celesta', eu: 'Zelesta', en: 'Celesta' },
    family: 'keyboard',
    smplrInstrument: 'celesta',
    gmProgram: 8,
    minMidi: 60,
    maxMidi: 108,
    referenceMidi: 72,
    defaultVelocity: 90,
    articulations: ['struck steel plate', 'bell-like'],
  }),
  sfEntry({
    id: 'electric_piano',
    name: { es: 'Piano eléctrico (GM EP-1)', eu: 'Piano elektrikoa (GM EP-1)', en: 'Electric Piano (GM EP-1)' },
    family: 'keyboard',
    smplrInstrument: 'electric_piano_1',
    gmProgram: 4,
    minMidi: 28,
    maxMidi: 103,
    referenceMidi: 60,
    defaultVelocity: 90,
    articulations: ['tine sustain', 'warm'],
  }),

  // ==================== 2. STRINGS (8) ====================
  sfEntry({
    id: 'violin',
    name: { es: 'Violín', eu: 'Biolina', en: 'Violin' },
    family: 'strings',
    smplrInstrument: 'violin',
    gmProgram: 40,
    minMidi: 55,
    maxMidi: 96,
    referenceMidi: 69,
    defaultVelocity: 88,
    articulations: ['arco sustain'],
  }),
  sfEntry({
    id: 'viola',
    name: { es: 'Viola', eu: 'Biola', en: 'Viola' },
    family: 'strings',
    smplrInstrument: 'viola',
    gmProgram: 41,
    minMidi: 48,
    maxMidi: 88,
    referenceMidi: 60,
    defaultVelocity: 88,
    articulations: ['arco sustain', 'alto clef'],
  }),
  sfEntry({
    id: 'cello',
    name: { es: 'Violonchelo', eu: 'Biolontxeloa', en: 'Cello' },
    family: 'strings',
    smplrInstrument: 'cello',
    gmProgram: 42,
    minMidi: 36,
    maxMidi: 76,
    referenceMidi: 48,
    defaultVelocity: 90,
    articulations: ['arco sustain', 'bass clef'],
  }),
  sfEntry({
    id: 'contrabass',
    name: { es: 'Contrabajo', eu: 'Kontrabaxua', en: 'Double Bass' },
    family: 'strings',
    smplrInstrument: 'contrabass',
    gmProgram: 43,
    minMidi: 28,
    maxMidi: 60,
    referenceMidi: 40,
    defaultVelocity: 92,
    articulations: ['arco low register'],
  }),
  sfEntry({
    id: 'harp',
    name: { es: 'Arpa de orquesta', eu: 'Orkestrako harpa', en: 'Orchestral Harp' },
    family: 'strings',
    smplrInstrument: 'orchestral_harp',
    gmProgram: 46,
    minMidi: 36,
    maxMidi: 96,
    referenceMidi: 60,
    defaultVelocity: 90,
    articulations: ['plucked', 'arpeggio', 'resonant'],
  }),
  sfEntry({
    id: 'guitar',
    name: { es: 'Guitarra clásica (nylon)', eu: 'Gitarra klasikoa (nylona)', en: 'Classical Guitar (Nylon)' },
    family: 'strings',
    smplrInstrument: 'acoustic_guitar_nylon',
    gmProgram: 24,
    minMidi: 40,
    maxMidi: 84,
    referenceMidi: 64,
    defaultVelocity: 92,
    articulations: ['plucked', 'arpeggio'],
  }),
  sfEntry({
    id: 'steel_guitar',
    name: { es: 'Guitarra acústica (acero)', eu: 'Gitarra akustikoa (altzairua)', en: 'Acoustic Guitar (Steel)' },
    family: 'strings',
    smplrInstrument: 'acoustic_guitar_steel',
    gmProgram: 25,
    minMidi: 40,
    maxMidi: 84,
    referenceMidi: 64,
    defaultVelocity: 92,
    articulations: ['bright plucked', 'strumming'],
  }),
  sfEntry({
    id: 'pizzicato',
    name: { es: 'Cuerdas en pizzicato', eu: 'Harizkoak pizzicatoan', en: 'Pizzicato Strings' },
    family: 'strings',
    smplrInstrument: 'pizzicato_strings',
    gmProgram: 45,
    minMidi: 36,
    maxMidi: 88,
    referenceMidi: 60,
    defaultVelocity: 94,
    articulations: ['pizzicato', 'short pluck'],
  }),

  // ==================== 3. WOODWINDS (8) ====================
  sfEntry({
    id: 'piccolo',
    name: { es: 'Flautín (Piccolo)', eu: 'Flautina (Piccolo)', en: 'Piccolo' },
    family: 'woodwind',
    smplrInstrument: 'piccolo',
    gmProgram: 72,
    minMidi: 74,
    maxMidi: 108,
    referenceMidi: 81,
    defaultVelocity: 84,
    articulations: ['bright high register'],
  }),
  sfEntry({
    id: 'flute',
    name: { es: 'Flauta travesera', eu: 'Zeharkako flauta', en: 'Concert Flute' },
    family: 'woodwind',
    smplrInstrument: 'flute',
    gmProgram: 73,
    minMidi: 60,
    maxMidi: 96,
    referenceMidi: 72,
    defaultVelocity: 88,
    articulations: ['legato sustain'],
  }),
  sfEntry({
    id: 'recorder',
    name: { es: 'Flauta dulce', eu: 'Txirula / Flauta gozoa', en: 'Recorder' },
    family: 'woodwind',
    smplrInstrument: 'recorder',
    gmProgram: 74,
    minMidi: 60,
    maxMidi: 88,
    referenceMidi: 72,
    defaultVelocity: 88,
    articulations: ['sustained breath'],
  }),
  sfEntry({
    id: 'oboe',
    name: { es: 'Oboe', eu: 'Oboea', en: 'Oboe' },
    family: 'woodwind',
    smplrInstrument: 'oboe',
    gmProgram: 68,
    minMidi: 58,
    maxMidi: 91,
    referenceMidi: 69,
    defaultVelocity: 88,
    articulations: ['double reed sustain'],
  }),
  sfEntry({
    id: 'english_horn',
    name: { es: 'Corno inglés', eu: 'Adar ingelesa', en: 'English Horn' },
    family: 'woodwind',
    smplrInstrument: 'english_horn',
    gmProgram: 69,
    minMidi: 52,
    maxMidi: 81,
    referenceMidi: 64,
    defaultVelocity: 88,
    articulations: ['warm double reed'],
  }),
  sfEntry({
    id: 'clarinet',
    name: { es: 'Clarinete en Si♭', eu: 'Klarinetea (Si♭)', en: 'B♭ Clarinet' },
    family: 'woodwind',
    smplrInstrument: 'clarinet',
    gmProgram: 71,
    minMidi: 50,
    maxMidi: 90,
    referenceMidi: 69,
    defaultVelocity: 88,
    articulations: ['single reed sustain'],
  }),
  sfEntry({
    id: 'bassoon',
    name: { es: 'Fagot', eu: 'Fagota', en: 'Bassoon' },
    family: 'woodwind',
    smplrInstrument: 'bassoon',
    gmProgram: 70,
    minMidi: 34,
    maxMidi: 72,
    referenceMidi: 48,
    defaultVelocity: 90,
    articulations: ['low double reed'],
  }),
  sfEntry({
    id: 'alto_sax',
    name: { es: 'Saxofón alto', eu: 'Saxofoi altua', en: 'Alto Saxophone' },
    family: 'woodwind',
    smplrInstrument: 'alto_sax',
    gmProgram: 65,
    minMidi: 49,
    maxMidi: 81,
    referenceMidi: 69,
    defaultVelocity: 88,
    articulations: ['expressive sustain'],
  }),

  // ==================== 4. BRASS (5) ====================
  sfEntry({
    id: 'trumpet',
    name: { es: 'Trompeta', eu: 'Tronpeta', en: 'Trumpet' },
    family: 'brass',
    smplrInstrument: 'trumpet',
    gmProgram: 56,
    minMidi: 55,
    maxMidi: 86,
    referenceMidi: 69,
    defaultVelocity: 90,
    articulations: ['sustained', 'marcato'],
  }),
  sfEntry({
    id: 'muted_trumpet',
    name: { es: 'Trompeta con sordina', eu: 'Tronpeta sordinarekin', en: 'Muted Trumpet' },
    family: 'brass',
    smplrInstrument: 'muted_trumpet',
    gmProgram: 59,
    minMidi: 55,
    maxMidi: 84,
    referenceMidi: 69,
    defaultVelocity: 86,
    articulations: ['harmon mute', 'bright nasal'],
  }),
  sfEntry({
    id: 'french_horn',
    name: { es: 'Trompa (Corno francés)', eu: 'Tronpa', en: 'French Horn' },
    family: 'brass',
    smplrInstrument: 'french_horn',
    gmProgram: 60,
    minMidi: 41,
    maxMidi: 77,
    referenceMidi: 60,
    defaultVelocity: 88,
    articulations: ['warm brass sustain'],
  }),
  sfEntry({
    id: 'trombone',
    name: { es: 'Trombón de varas', eu: 'Tronboia', en: 'Trombone' },
    family: 'brass',
    smplrInstrument: 'trombone',
    gmProgram: 57,
    minMidi: 40,
    maxMidi: 72,
    referenceMidi: 53,
    defaultVelocity: 90,
    articulations: ['slide brass sustain'],
  }),
  sfEntry({
    id: 'tuba',
    name: { es: 'Tuba', eu: 'Tuba', en: 'Tuba' },
    family: 'brass',
    smplrInstrument: 'tuba',
    gmProgram: 58,
    minMidi: 29,
    maxMidi: 58,
    referenceMidi: 41,
    defaultVelocity: 94,
    articulations: ['deep bass brass'],
  }),

  // ==================== 5. PERCUSSION (8) ====================
  {
    id: 'xylophone',
    name: { es: 'Xilófono de concierto', eu: 'Kontzertuko xilofonoa', en: 'Concert Xylophone' },
    family: 'percussion',
    driver: 'Mallet',
    smplrInstrument: 'Xylophone - Medium Mallets',
    gmProgram: 13,
    minMidi: 53,
    maxMidi: 96,
    referenceMidi: 72,
    referenceFrequencyHz: 523.25,
    velocityRange: { min: 1, max: 127, default: 96 },
    supportsDynamicLayers: true,
    articulations: ['medium mallets', 'percussive'],
    sampleDescriptor: 'smplr Mallet · Versilian VCSL Xylophone - Medium Mallets',
    author: 'Versilian Studios (Sam Gossner)',
    sourceName: 'Versilian Community Sample Library (VCSL) via smplr',
    sourceUrl: 'https://versilian-studios.com/vcsl/',
    license: 'CC0 1.0 Public Domain',
    availability: 'available',
  },
  {
    id: 'metallophone',
    name: { es: 'Metalófono / Vibráfono', eu: 'Metalofonoa / Bibrafonoa', en: 'Metallophone / Vibraphone' },
    family: 'percussion',
    driver: 'Mallet',
    smplrInstrument: 'Vibraphone - Soft Mallets',
    gmProgram: 11,
    minMidi: 53,
    maxMidi: 89,
    referenceMidi: 69,
    referenceFrequencyHz: 440,
    velocityRange: { min: 1, max: 127, default: 90 },
    supportsDynamicLayers: true,
    articulations: ['soft mallets', 'resonant sustain'],
    sampleDescriptor: 'smplr Mallet · Versilian VCSL Vibraphone - Soft Mallets',
    author: 'Versilian Studios (Sam Gossner)',
    sourceName: 'Versilian Community Sample Library (VCSL) via smplr',
    sourceUrl: 'https://versilian-studios.com/vcsl/',
    license: 'CC0 1.0 Public Domain',
    availability: 'available',
  },
  {
    id: 'carillon',
    name: { es: 'Carillón / Campanas tubulares', eu: 'Kariloia / Kanpai tubularrak', en: 'Carillon / Tubular Bells' },
    family: 'percussion',
    driver: 'Mallet',
    smplrInstrument: 'Tubular Bells 1',
    gmProgram: 14,
    minMidi: 60,
    maxMidi: 79,
    referenceMidi: 69,
    referenceFrequencyHz: 440,
    velocityRange: { min: 1, max: 127, default: 92 },
    supportsDynamicLayers: true,
    articulations: ['struck bell', 'long decay'],
    sampleDescriptor: 'smplr Mallet · Versilian VCSL Tubular Bells 1',
    author: 'Versilian Studios (Sam Gossner)',
    sourceName: 'Versilian Community Sample Library (VCSL) via smplr',
    sourceUrl: 'https://versilian-studios.com/vcsl/',
    license: 'CC0 1.0 Public Domain',
    availability: 'available',
  },
  sfEntry({
    id: 'marimba',
    name: { es: 'Marimba acústica', eu: 'Marinba akustikoa', en: 'Acoustic Marimba' },
    family: 'percussion',
    smplrInstrument: 'marimba',
    gmProgram: 12,
    minMidi: 48,
    maxMidi: 84,
    referenceMidi: 60,
    defaultVelocity: 94,
    articulations: ['warm wooden mallet'],
  }),
  sfEntry({
    id: 'glockenspiel',
    name: { es: 'Glockenspiel (Lira)', eu: 'Glockenspiela (Lira)', en: 'Glockenspiel' },
    family: 'percussion',
    smplrInstrument: 'glockenspiel',
    gmProgram: 9,
    minMidi: 72,
    maxMidi: 108,
    referenceMidi: 81,
    defaultVelocity: 88,
    articulations: ['bright metallic strike'],
  }),
  sfEntry({
    id: 'timpani',
    name: { es: 'Timbales sinfónicos', eu: 'Tinbal sinfonikoak', en: 'Symphonic Timpani' },
    family: 'percussion',
    smplrInstrument: 'timpani',
    gmProgram: 47,
    minMidi: 36,
    maxMidi: 60,
    referenceMidi: 48,
    defaultVelocity: 96,
    articulations: ['kettle drum strike', 'pitched bass'],
  }),
  sfEntry({
    id: 'woodblock',
    name: { es: 'Caja china (Woodblock)', eu: 'Zurezko kaxa (Woodblock)', en: 'Woodblock' },
    family: 'percussion',
    smplrInstrument: 'woodblock',
    gmProgram: 115,
    minMidi: 48,
    maxMidi: 84,
    referenceMidi: 67,
    defaultVelocity: 96,
    articulations: ['crisp wooden strike'],
  }),
  {
    id: 'drums',
    name: {
      es: 'Kit de percusión muestreado (LM-2)',
      eu: 'Perkusio-kit lagindua (LM-2)',
      en: 'Sampled Percussion Kit (LM-2)',
    },
    family: 'percussion',
    driver: 'DrumMachine',
    smplrInstrument: 'LM-2',
    minMidi: 36,
    maxMidi: 56,
    referenceMidi: 36,
    referenceFrequencyHz: 65.41,
    velocityRange: { min: 1, max: 127, default: 100 },
    supportsDynamicLayers: false,
    articulations: ['kick', 'snare', 'hihat', 'clave/rim'],
    sampleDescriptor: 'smplr DrumMachine · LM-2 real hardware drum samples',
    author: 'Danigb / smplr DrumMachine archive',
    sourceName: 'smplr (DrumMachine LM-2)',
    sourceUrl: 'https://github.com/smpldsnds/drum-machines',
    license: 'Public Domain (distributor declaration)',
    availability: 'available',
  },

  // ==================== 6. TRADITIONAL & WORLD (6) ====================
  {
    id: 'balafon',
    name: { es: 'Balafón tradicional', eu: 'Balafon tradizionala', en: 'Traditional Balafon' },
    family: 'traditional',
    driver: 'Mallet',
    smplrInstrument: 'Balafon - Traditional Mallet',
    minMidi: 53,
    maxMidi: 84,
    referenceMidi: 60,
    referenceFrequencyHz: 261.63,
    velocityRange: { min: 1, max: 127, default: 94 },
    supportsDynamicLayers: true,
    articulations: ['traditional gourd resonator', 'wooden mallet'],
    sampleDescriptor: 'smplr Mallet · Versilian VCSL Balafon - Traditional Mallet',
    author: 'Versilian Studios (Sam Gossner)',
    sourceName: 'Versilian Community Sample Library (VCSL) via smplr',
    sourceUrl: 'https://versilian-studios.com/vcsl/',
    license: 'CC0 1.0 Public Domain',
    availability: 'available',
  },
  sfEntry({
    id: 'accordion',
    name: { es: 'Acordeón', eu: 'Akordeoia', en: 'Accordion' },
    family: 'traditional',
    smplrInstrument: 'accordion',
    gmProgram: 21,
    minMidi: 48,
    maxMidi: 84,
    referenceMidi: 69,
    defaultVelocity: 88,
    articulations: ['free reed bellows'],
  }),
  sfEntry({
    id: 'kalimba',
    name: { es: 'Kalimba (Mbira)', eu: 'Kalimba (Mbira)', en: 'Kalimba' },
    family: 'traditional',
    smplrInstrument: 'kalimba',
    gmProgram: 108,
    minMidi: 55,
    maxMidi: 88,
    referenceMidi: 67,
    defaultVelocity: 92,
    articulations: ['plucked lamellophone'],
  }),
  {
    id: 'txistu',
    name: { es: 'Txistu vasco', eu: 'Txistua', en: 'Basque Txistu' },
    family: 'traditional',
    driver: 'unavailable',
    smplrInstrument: 'unavailable',
    minMidi: 65,
    maxMidi: 89,
    referenceMidi: 65,
    referenceFrequencyHz: 349.23,
    velocityRange: { min: 1, max: 127, default: 90 },
    supportsDynamicLayers: false,
    articulations: ['traditional 3-hole fipple flute'],
    sampleDescriptor: 'Pendiente de banco de muestras real con licencia abierta (importable vía Administrador)',
    author: '—',
    sourceName: 'Soinuenea - documentary reference, not a licensed bank',
    sourceUrl: 'https://www.soinuenea.eus/index.php?id=es',
    license: 'Requiere licencia abierta verificada (CC0 / CC-BY)',
    availability: 'unavailable',
    unavailableReason: {
      es: 'Grabación real de txistu no incorporada todavía. MusikaLab no lo simula con osciladores; puedes importar muestras reales desde el Administrador multimedia.',
      eu: 'Txistuaren benetako grabazioa ez dago oraindik gehituta. MusikaLabek ez du osziladoreekin simulatzen; multimedia-kudeatzailetik lagin errealak inporta ditzakezu.',
      en: 'Real multi-sampled txistu recordings are not bundled yet. MusikaLab does not fake it with oscillators; import verified samples via the Media Manager.',
    },
  },
  {
    id: 'alboka',
    name: { es: 'Alboka tradicional', eu: 'Alboka tradizionala', en: 'Basque Alboka' },
    family: 'traditional',
    driver: 'unavailable',
    smplrInstrument: 'unavailable',
    minMidi: 64,
    maxMidi: 76,
    referenceMidi: 69,
    referenceFrequencyHz: 440,
    velocityRange: { min: 1, max: 127, default: 90 },
    supportsDynamicLayers: false,
    articulations: ['double single-reed hornpipe'],
    sampleDescriptor: 'Pendiente de banco de muestras real con licencia abierta (importable vía Administrador)',
    author: '—',
    sourceName: 'Soinuenea - documentary reference, not a licensed bank',
    sourceUrl: 'https://www.soinuenea.eus/index.php?id=es',
    license: 'Requiere licencia abierta verificada (CC0 / CC-BY)',
    availability: 'unavailable',
    unavailableReason: {
      es: 'Grabación real de alboka no incorporada todavía. MusikaLab no lo simula con osciladores; puedes importar muestras reales desde el Administrador multimedia.',
      eu: 'Albokaren benetako grabazioa ez dago oraindik gehituta. MusikaLabek ez du osziladoreekin simulatzen; multimedia-kudeatzailetik lagin errealak inporta ditzakezu.',
      en: 'Real multi-sampled alboka recordings are not bundled yet. MusikaLab does not fake it with oscillators; import verified samples via the Media Manager.',
    },
  },
  {
    id: 'txalaparta',
    name: { es: 'Txalaparta', eu: 'Txalaparta', en: 'Basque Txalaparta' },
    family: 'traditional',
    driver: 'unavailable',
    smplrInstrument: 'unavailable',
    minMidi: 48,
    maxMidi: 72,
    referenceMidi: 60,
    referenceFrequencyHz: 261.63,
    velocityRange: { min: 1, max: 127, default: 96 },
    supportsDynamicLayers: false,
    articulations: ['wooden plank percussion', 'ttakun / herrena'],
    sampleDescriptor: 'Pendiente de banco de muestras real con licencia abierta (importable vía Administrador)',
    author: '—',
    sourceName: 'Soinuenea - documentary reference, not a licensed bank',
    sourceUrl: 'https://www.soinuenea.eus/index.php?id=es',
    license: 'Requiere licencia abierta verificada (CC0 / CC-BY)',
    availability: 'unavailable',
    unavailableReason: {
      es: 'Grabación real de txalaparta no incorporada todavía. MusikaLab no la sustituye por un xilófono ni osciladores; impórtala desde el Administrador multimedia.',
      eu: 'Txalapartaren benetako grabazioa ez dago oraindik gehituta. MusikaLabek ez du xilofono edo osziladoreekin ordezkatzen; inportatu multimedia-kudeatzailetik.',
      en: 'Real txalaparta plank recordings are not bundled yet. MusikaLab does not fake it with xylophone or oscillators; import verified samples via the Media Manager.',
    },
  },

  // === ADDITIONAL VERIFIED REAL SAMPLE BANKS (12 NEW SOURCES -> 52 TOTAL) ===
  {
    id: 'cp80_electric_grand',
    name: { es: 'Piano eléctrico de cola (CP80)', eu: 'Piano elektriko handia (CP80)', en: 'Electric Grand Piano (CP80)' },
    family: 'keyboard',
    driver: 'ElectricPiano',
    smplrInstrument: 'CP80',
    gmProgram: 5,
    minMidi: 28,
    maxMidi: 103,
    referenceMidi: 60,
    referenceFrequencyHz: 261.63,
    velocityRange: { min: 1, max: 127, default: 96 },
    supportsDynamicLayers: false,
    articulations: ['electro-acoustic grand', 'chorused sustain'],
    sampleDescriptor: 'Greg Sullivan CP80 dedicated sample bank',
    author: 'Greg Sullivan; SFZ mapping by kinwie',
    sourceName: 'Greg Sullivan E-Pianos browser port',
    sourceUrl: 'https://github.com/smpldsnds/sfzinstruments-greg-sullivan-e-pianos',
    license: 'CC-BY 3.0',
    availability: 'available',
  },
  {
    id: 'wurlitzer_ep200',
    name: { es: 'Piano eléctrico Wurlitzer EP200', eu: 'Wurlitzer EP200 piano elektrikoa', en: 'Wurlitzer EP200 Electric Piano' },
    family: 'keyboard',
    driver: 'ElectricPiano',
    smplrInstrument: 'WurlitzerEP200',
    gmProgram: 4,
    minMidi: 33,
    maxMidi: 96,
    referenceMidi: 60,
    referenceFrequencyHz: 261.63,
    velocityRange: { min: 1, max: 127, default: 94 },
    supportsDynamicLayers: false,
    articulations: ['tine electric piano', 'warm bell decay'],
    sampleDescriptor: 'Greg Sullivan WurlitzerEP200 dedicated sample bank',
    author: 'Greg Sullivan; SFZ mapping by kinwie',
    sourceName: 'Greg Sullivan E-Pianos browser port',
    sourceUrl: 'https://github.com/smpldsnds/sfzinstruments-greg-sullivan-e-pianos',
    license: 'CC-BY 3.0',
    availability: 'available',
  },
  {
    id: 'mellotron_choir',
    name: { es: 'Coro Mellotron (8 Voces)', eu: 'Mellotron Abesbatza (8 Ahots)', en: 'Mellotron 8-Voice Choir' },
    family: 'keyboard',
    driver: 'unavailable',
    smplrInstrument: 'unavailable',
    gmProgram: 52,
    minMidi: 48,
    maxMidi: 84,
    referenceMidi: 60,
    referenceFrequencyHz: 261.63,
    velocityRange: { min: 1, max: 127, default: 92 },
    supportsDynamicLayers: false,
    articulations: ['magnetic tape vocal choir', 'sustain'],
    sampleDescriptor: 'Mellotron archive - original sample rights not established',
    author: 'Original recording rights holder not established',
    sourceName: 'smpldsnds Mellotron archive',
    sourceUrl: 'https://github.com/smpldsnds/archiveorg-mellotron',
    license: 'Unknown - pending rights verification',
    availability: 'unavailable',
    unavailableReason: {
      es: 'La licencia de las muestras originales no está acreditada. No se cargarán hasta verificar los derechos.',
      eu: 'Jatorrizko laginen lizentzia ez dago egiaztatuta. Eskubideak egiaztatu arte ez dira kargatuko.',
      en: 'Original sample rights are not established. Playback is disabled pending verification.',
    },
  },
  {
    id: 'mellotron_strings',
    name: { es: 'Cuerdas Mellotron MKII', eu: 'Mellotron MKII Harizkoak', en: 'Mellotron MKII Tape Violins' },
    family: 'strings',
    driver: 'unavailable',
    smplrInstrument: 'unavailable',
    gmProgram: 48,
    minMidi: 48,
    maxMidi: 84,
    referenceMidi: 69,
    referenceFrequencyHz: 440,
    velocityRange: { min: 1, max: 127, default: 92 },
    supportsDynamicLayers: false,
    articulations: ['analog tape ensemble strings'],
    sampleDescriptor: 'Mellotron archive - original sample rights not established',
    author: 'Original recording rights holder not established',
    sourceName: 'smpldsnds Mellotron archive',
    sourceUrl: 'https://github.com/smpldsnds/archiveorg-mellotron',
    license: 'Unknown - pending rights verification',
    availability: 'unavailable',
    unavailableReason: {
      es: 'La licencia de las muestras originales no está acreditada. No se cargarán hasta verificar los derechos.',
      eu: 'Jatorrizko laginen lizentzia ez dago egiaztatuta. Eskubideak egiaztatu arte ez dira kargatuko.',
      en: 'Original sample rights are not established. Playback is disabled pending verification.',
    },
  },
  {
    id: 'smolken_bass_arco',
    name: { es: 'Contrabajo Solista Arco (CC0)', eu: 'Kontrabaxu Bakarlari Arku (CC0)', en: 'Solo Double Bass Arco (Karoryfer CC0)' },
    family: 'strings',
    driver: 'Smolken',
    smplrInstrument: 'Arco',
    gmProgram: 43,
    minMidi: 28,
    maxMidi: 67,
    referenceMidi: 45,
    referenceFrequencyHz: 110,
    velocityRange: { min: 1, max: 127, default: 96 },
    supportsDynamicLayers: true,
    articulations: ['bowed solo arco', 'deep acoustic resonance'],
    sampleDescriptor: 'Karoryfer Samples — Smolken Solo Double Bass (Arco) CC0 via smplr',
    author: 'D. Smolken / Karoryfer Samples',
    sourceName: 'Karoryfer Smolken via smplr',
    sourceUrl: 'https://shop.karoryfer.com/pages/d-smolkens-double-bass',
    license: 'CC0 1.0 Public Domain',
    availability: 'available',
  },
  {
    id: 'smolken_bass_pizz',
    name: { es: 'Contrabajo Pizzicato Jazz (CC0)', eu: 'Kontrabaxu Pizzicato Jazz (CC0)', en: 'Solo Double Bass Pizzicato (Karoryfer CC0)' },
    family: 'strings',
    driver: 'Smolken',
    smplrInstrument: 'Pizzicato',
    gmProgram: 32,
    minMidi: 28,
    maxMidi: 67,
    referenceMidi: 45,
    referenceFrequencyHz: 110,
    velocityRange: { min: 1, max: 127, default: 100 },
    supportsDynamicLayers: true,
    articulations: ['plucked jazz pizzicato', 'woody attack'],
    sampleDescriptor: 'Karoryfer Samples — Smolken Solo Double Bass (Pizzicato) CC0 via smplr',
    author: 'D. Smolken / Karoryfer Samples',
    sourceName: 'Karoryfer Smolken via smplr',
    sourceUrl: 'https://shop.karoryfer.com/pages/d-smolkens-double-bass',
    license: 'CC0 1.0 Public Domain',
    availability: 'available',
  },
  {
    id: 'ocarina',
    name: { es: 'Ocarina', eu: 'Okarina', en: 'Ocarina' },
    family: 'woodwind',
    driver: 'Soundfont',
    smplrInstrument: 'ocarina',
    smplrKit: 'MusyngKite',
    gmProgram: 79,
    minMidi: 60,
    maxMidi: 96,
    referenceMidi: 72,
    referenceFrequencyHz: 523.25,
    velocityRange: { min: 1, max: 127, default: 92 },
    supportsDynamicLayers: false,
    articulations: ['vessel flute', 'pure breath tone'],
    sampleDescriptor: 'MusyngKite SoundFont — Ocarina',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  },
  {
    id: 'steel_drums',
    name: { es: 'Steelpan (Tambor Metálico)', eu: 'Steelpan (Danbor Metalikoa)', en: 'Caribbean Steel Drums' },
    family: 'percussion',
    driver: 'Soundfont',
    smplrInstrument: 'steel_drums',
    smplrKit: 'MusyngKite',
    gmProgram: 114,
    minMidi: 48,
    maxMidi: 88,
    referenceMidi: 67,
    referenceFrequencyHz: 392,
    velocityRange: { min: 1, max: 127, default: 98 },
    supportsDynamicLayers: false,
    articulations: ['tuned steel percussion', 'bright shimmer'],
    sampleDescriptor: 'MusyngKite SoundFont — Steel Drums',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  },
  {
    id: 'taiko_drum',
    name: { es: 'Tambor Taiko', eu: 'Taiko Danborra', en: 'Japanese Taiko Drum' },
    family: 'percussion',
    driver: 'Soundfont',
    smplrInstrument: 'taiko_drum',
    smplrKit: 'MusyngKite',
    gmProgram: 116,
    minMidi: 36,
    maxMidi: 72,
    referenceMidi: 48,
    referenceFrequencyHz: 130.81,
    velocityRange: { min: 1, max: 127, default: 108 },
    supportsDynamicLayers: false,
    articulations: ['ceremonial barrel drum strike'],
    sampleDescriptor: 'MusyngKite SoundFont — Taiko Drum',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  },
  {
    id: 'koto',
    name: { es: 'Koto Japonés', eu: 'Japoniako Kotoa', en: 'Japanese Koto' },
    family: 'traditional',
    driver: 'Soundfont',
    smplrInstrument: 'koto',
    smplrKit: 'MusyngKite',
    gmProgram: 107,
    minMidi: 48,
    maxMidi: 88,
    referenceMidi: 64,
    referenceFrequencyHz: 329.63,
    velocityRange: { min: 1, max: 127, default: 96 },
    supportsDynamicLayers: false,
    articulations: ['plucked silk zither'],
    sampleDescriptor: 'MusyngKite SoundFont — Koto',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  },
  {
    id: 'sitar',
    name: { es: 'Sitar Indio', eu: 'Indiako Sitarra', en: 'Indian Sitar' },
    family: 'traditional',
    driver: 'Soundfont',
    smplrInstrument: 'sitar',
    smplrKit: 'MusyngKite',
    gmProgram: 104,
    minMidi: 48,
    maxMidi: 84,
    referenceMidi: 60,
    referenceFrequencyHz: 261.63,
    velocityRange: { min: 1, max: 127, default: 96 },
    supportsDynamicLayers: false,
    articulations: ['sympathetic plucked lute'],
    sampleDescriptor: 'MusyngKite SoundFont — Sitar',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  },
  {
    id: 'pan_flute',
    name: { es: 'Zampoña / Flauta de Pan', eu: 'Pan Txirula / Zampoña', en: 'Andean Pan Flute' },
    family: 'traditional',
    driver: 'Soundfont',
    smplrInstrument: 'pan_flute',
    smplrKit: 'MusyngKite',
    gmProgram: 75,
    minMidi: 55,
    maxMidi: 91,
    referenceMidi: 67,
    referenceFrequencyHz: 392,
    velocityRange: { min: 1, max: 127, default: 94 },
    supportsDynamicLayers: false,
    articulations: ['airy cane pipes'],
    sampleDescriptor: 'MusyngKite SoundFont — Pan Flute',
    author: 'MusyngKite / Benjamin Gleitzman midi-js-soundfonts',
    sourceName: 'MusyngKite SoundFont via smplr',
    sourceUrl: 'https://gleitz.github.io/midi-js-soundfonts/',
    license: 'CC-BY-SA 3.0',
    availability: 'available',
  },
];

export function getCatalogEntry(id: AudioInstrumentId): SoundCatalogEntry {
  return SOUND_CATALOG.find((item) => item.id === id) ?? SOUND_CATALOG[0];
}

export function getAvailableMelodicInstruments(): SoundCatalogEntry[] {
  return SOUND_CATALOG.filter(
    (item) => item.availability === 'available' && item.driver !== 'DrumMachine'
  );
}

/**
 * Maps any General MIDI program number (0..127) to the closest configured sampled
 * instrument inside SOUND_CATALOG.
 */
export function gmProgramToInstrumentId(program: number, isPercussionChannel = false): AudioInstrumentId {
  if (isPercussionChannel) return 'drums';
  const exact = SOUND_CATALOG.find(
    (e) => e.availability === 'available' && e.gmProgram === program
  );
  if (exact) return exact.id;

  if (program <= 3) return 'piano';
  if (program <= 5) return 'electric_piano';
  if (program === 6 || program === 7) return 'harpsichord';
  if (program === 8) return 'celesta';
  if (program === 9 || program === 10) return 'glockenspiel';
  if (program === 11) return 'metallophone';
  if (program === 12) return 'marimba';
  if (program === 13) return 'xylophone';
  if (program === 14 || program === 15) return 'carillon';
  if (program <= 20) return 'church_organ';
  if (program <= 23) return 'accordion';
  if (program === 24) return 'guitar';
  if (program <= 31) return 'steel_guitar';
  if (program <= 39) return 'contrabass';
  if (program === 40) return 'violin';
  if (program === 41) return 'viola';
  if (program === 42) return 'cello';
  if (program === 43) return 'contrabass';
  if (program === 45) return 'pizzicato';
  if (program === 46) return 'harp';
  if (program === 47) return 'timpani';
  if (program <= 55) return 'violin';
  if (program === 56) return 'trumpet';
  if (program === 57) return 'trombone';
  if (program === 58) return 'tuba';
  if (program === 59) return 'muted_trumpet';
  if (program <= 63) return 'french_horn';
  if (program <= 67) return 'alto_sax';
  if (program === 68) return 'oboe';
  if (program === 69) return 'english_horn';
  if (program === 70) return 'bassoon';
  if (program === 71) return 'clarinet';
  if (program === 72) return 'piccolo';
  if (program === 73) return 'flute';
  if (program <= 79) return 'recorder';
  if (program === 108) return 'kalimba';
  if (program === 115) return 'woodblock';
  return 'piano';
}
