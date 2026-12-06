import * as ToneMidiModule from '@tonejs/midi';
import type { Language, LocalizedText } from '../types/music';
import type { AudioInstrumentId } from '../audio/soundCatalog';
import { PILOT_REPERTOIRE } from './pilotRepertoire';

const Midi =
  ToneMidiModule.Midi ??
  (ToneMidiModule as unknown as { default: { Midi: typeof ToneMidiModule.Midi } }).default.Midi;

export type MusicalEra = 'baroque' | 'classical' | 'romantic' | 'traditional';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface EducationalFragment {
  id: string;
  title: LocalizedText;
  startMeasure: number; // 1-indexed
  endMeasure: number; // 1-indexed inclusive
  focusConcept: LocalizedText;
}

export interface MusicogramSection {
  id: string;
  label: string; // e.g. 'A', "A'", 'B', 'Coda'
  title: LocalizedText;
  startMeasure: number;
  endMeasure: number;
  colorClass: string;
  dynamics: string; // e.g. 'p', 'mf', 'f'
  contour: number[]; // relative visual height 1..5 for musicogram blocks
  instrumentationNote: LocalizedText;
}

export interface ClassicalWorkTrackBlueprint {
  name: string;
  gmProgram: number;
  defaultInstrument: AudioInstrumentId;
  notes: { midi: number; startBeat: number; durationBeats: number; velocity?: number }[];
}

export interface ClassicalWork {
  id: string;
  title: LocalizedText;
  composer: string;
  era: MusicalEra;
  year: string;
  genre: LocalizedText;
  keySignature: string;
  timeSignature: { numerator: number; denominator: number };
  defaultBpm: number;
  totalMeasures: number;
  instrumentation: LocalizedText;
  durationLabel: string;
  difficulty: DifficultyLevel;
  concepts: LocalizedText[];
  fragments: EducationalFragment[];
  musicogram: MusicogramSection[];
  /** Multi-track Standard MIDI data blueprint compiled via @tonejs/midi */
  midiAvailable: boolean;
  /** Optional custom uploaded MIDI bytes (for Media Manager imports) */
  customMidiBytes?: Uint8Array;
  /** Honest status of real stereo audio recording (never invented) */
  audioRecording: {
    status: 'not_bundled' | 'uploaded';
    mediaAssetId?: string;
    performerNote: LocalizedText;
  };
  /** Honest status of MusicXML score */
  musicXml: {
    status: 'not_bundled' | 'uploaded' | 'bundled';
    mediaAssetId?: string;
    url?: string;
    note: LocalizedText;
  };
  sourceName: string;
  sourceUrl: string;
  performer: LocalizedText;
  licenses: {
    composition: string;
    edition: string;
    recording: string;
  };
  /** Built-in tracks compiled into real Standard MIDI bytes with @tonejs/midi */
  trackBlueprints?: ClassicalWorkTrackBlueprint[];
  /** Explicit review candidate; do not promote to production until cleared. */
  pilot?: boolean;
  /** True if created/imported by user via Media Manager */
  isUserAdded?: boolean;
  published?: boolean;
}

/**
 * Compiles a classical work's authentic multi-track blueprint into a real binary
 * Standard MIDI File (SMF Format 1) using `@tonejs/midi`.
 */
export function buildClassicalMidiBytes(work: ClassicalWork): Uint8Array | null {
  if (work.customMidiBytes && work.customMidiBytes.byteLength > 0) {
    return work.customMidiBytes;
  }
  if (!work.trackBlueprints || work.trackBlueprints.length === 0) {
    return null;
  }

  const midi = new Midi();
  midi.header.name = work.title.en;
  midi.header.setTempo(work.defaultBpm);
  midi.header.timeSignatures = [
    {
      ticks: 0,
      timeSignature: [work.timeSignature.numerator, work.timeSignature.denominator],
    },
  ];

  const secPerBeat = 60 / work.defaultBpm;

  for (const bp of work.trackBlueprints) {
    const track = midi.addTrack();
    track.name = bp.name;
    track.instrument.number = bp.gmProgram;
    for (const n of bp.notes) {
      track.addNote({
        midi: n.midi,
        time: n.startBeat * secPerBeat,
        duration: Math.max(0.08, n.durationBeats * secPerBeat * 0.94),
        velocity: (n.velocity ?? 90) / 127,
      });
    }
  }

  return midi.toArray();
}

/**
 * Curated initial classical library (6 public-domain masterpieces across Baroque, Classical, and Romantic eras).
 * Each work provides authentic multi-track MIDI playable with real `smplr` samples, educational fragments,
 * and synchronized musicograms. Stereo recordings and MusicXML can be attached via the Media Manager.
 */
export const CLASSICAL_WORKS: ClassicalWork[] = [
  // 1. Minuet in G Major, BWV Anh. 114 (Petzold / Notebook for Anna Magdalena Bach)
  {
    id: 'minuet-g-bwv114',
    title: {
      es: 'Minueto en Sol mayor, BWV Anh. 114',
      eu: 'Minuetoa Sol maiorrean, BWV Anh. 114',
      en: 'Minuet in G Major, BWV Anh. 114',
    },
    composer: 'Christian Petzold (Cuaderno de A. M. Bach)',
    era: 'baroque',
    year: 'c. 1725',
    genre: { es: 'Danza barroca (Minueto)', eu: 'Dantza barrokoa (Minuetoa)', en: 'Baroque Dance (Minuet)' },
    keySignature: 'G Major',
    timeSignature: { numerator: 3, denominator: 4 },
    defaultBpm: 112,
    totalMeasures: 8,
    instrumentation: {
      es: 'Clave / Piano (2 voces: melodía y bajo contrapuntístico)',
      eu: 'Klabezina / Pianoa (2 ahots: melodia eta baxu kontrapuntistikoa)',
      en: 'Harpsichord / Piano (2 voices: melody & contrapuntal bass)',
    },
    durationLabel: '0:13',
    difficulty: 'beginner',
    concepts: [
      { es: 'Compás ternario 3/4', eu: '3/4 konpas hirutarra', en: '3/4 Triple Meter' },
      { es: 'Contrapunto a dos voces', eu: 'Bi ahotseko kontrapuntua', en: 'Two-Voice Counterpoint' },
      { es: 'Escala de Sol mayor (Fa♯)', eu: 'Sol maior eskala (Fa♯)', en: 'G Major Scale (F♯)' },
    ],
    fragments: [
      {
        id: 'minuet-f1',
        title: { es: 'Semifrase A (cc. 1–4)', eu: 'A esaldi-erdia (1–4. k.)', en: 'Antecedent Phrase A (mm. 1–4)' },
        startMeasure: 1,
        endMeasure: 4,
        focusConcept: {
          es: 'Salto inicial de 5ª descendente (Re–Sol) seguido de movimiento por grados conjuntos.',
          eu: 'Hasierako beheranzko 5. jauzia (Re–Sol) eta jarraian nota-mailaz mailako mugimendua.',
          en: 'Opening descending fifth leap (D–G) followed by stepwise eighth-note motion.',
        },
      },
      {
        id: 'minuet-f2',
        title: { es: 'Semifrase consecuente (cc. 5–8)', eu: 'Ondoriozko esaldi-erdia (5–8. k.)', en: 'Consequent Phrase (mm. 5–8)' },
        startMeasure: 5,
        endMeasure: 8,
        focusConcept: {
          es: 'Secuencia descendente y semicadencia sobre la dominante (Re mayor).',
          eu: 'Beheranzko sekuentzia eta erdikadentzia dominantean (Re maiorra).',
          en: 'Descending sequence resolving into a half cadence on the dominant (D Major).',
        },
      },
    ],
    musicogram: [
      {
        id: 'mg-m1',
        label: 'A1',
        title: { es: 'Motivo inicial (cc. 1–2)', eu: 'Hasierako motiboa (1–2. k.)', en: 'Opening Motif (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        colorClass: 'bg-sky-500',
        dynamics: 'mf',
        contour: [5, 2, 3, 4, 5, 4],
        instrumentationNote: { es: 'Clave mano derecha + bajo sostenido', eu: 'Klabezina eskuineko eskua + baxua', en: 'Harpsichord RH + sustained bass' },
      },
      {
        id: 'mg-m2',
        label: 'A2',
        title: { es: 'Respuesta ascendente (cc. 3–4)', eu: 'Goranzko erantzuna (3–4. k.)', en: 'Rising Answer (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        colorClass: 'bg-indigo-500',
        dynamics: 'mf',
        contour: [4, 5, 4, 3, 2, 3],
        instrumentationNote: { es: 'Diálogo contrapuntístico con el bajo', eu: 'Elkarrizketa kontrapuntistikoa baxuarekin', en: 'Contrapuntal bass dialogue' },
      },
      {
        id: 'mg-m3',
        label: 'B',
        title: { es: 'Secuencia (cc. 5–6)', eu: 'Sekuentzia (5–6. k.)', en: 'Sequence (mm. 5–6)' },
        startMeasure: 5,
        endMeasure: 6,
        colorClass: 'bg-amber-500',
        dynamics: 'mp',
        contour: [3, 4, 3, 2, 1, 2],
        instrumentationNote: { es: 'Descenso escalar fluido en corcheas', eu: 'Beheranzko eskala arina kortxeetan', en: 'Flowing scalar descent in eighths' },
      },
      {
        id: 'mg-m4',
        label: 'Cad',
        title: { es: 'Semicadencia (cc. 7–8)', eu: 'Erdikadentzia (7–8. k.)', en: 'Half Cadence (mm. 7–8)' },
        startMeasure: 7,
        endMeasure: 8,
        colorClass: 'bg-emerald-500',
        dynamics: 'mf',
        contour: [2, 3, 2, 1, 2, 2],
        instrumentationNote: { es: 'Reposo armónico sobre Re mayor', eu: 'Atseden harmonikoa Re maiorrean', en: 'Harmonic arrival on D Major' },
      },
    ],
    midiAvailable: true,
    audioRecording: {
      status: 'not_bundled',
      performerNote: {
        es: 'Sin grabación estéreo integrada todavía. Puedes adjuntar una grabación CC0/CC-BY de Wikimedia Commons en el Administrador.',
        eu: 'Oraindik ez du grabazio estereo erantsirik. Wikimedia Commonseko CC0/CC-BY grabazio bat gehi dezakezu Kudeatzailean.',
        en: 'No bundled stereo recording yet. Attach a Wikimedia Commons CC0/CC-BY recording via the Media Manager.',
      },
    },
    musicXml: {
      status: 'not_bundled',
      note: {
        es: 'Importable en formato .musicxml desde el Administrador multimedia.',
        eu: '.musicxml formatuan inporta daiteke Multimedia-kudeatzailetik.',
        en: 'Importable as .musicxml via the Media Resource Manager.',
      },
    },
    sourceName: 'Mutopia Project / OpenScore Reference',
    sourceUrl: 'https://www.mutopiaproject.org/',
    performer: {
      es: 'Interpretación MIDI multipista con muestras reales (MusikaAudioEngine)',
      eu: 'Pista anitzeko MIDI interpretazioa benetako laginekin (MusikaAudioEngine)',
      en: 'Multi-track MIDI rendition via real acoustic samples (MusikaAudioEngine)',
    },
    licenses: {
      composition: 'Public Domain (c. 1725)',
      edition: 'CC0 1.0 Educational MIDI Transcription (MusikaLab)',
      recording: 'Pendiente de grabación externa (no incluida)',
    },
    trackBlueprints: [
      {
        name: 'Harpsichord RH (Melody)',
        gmProgram: 6,
        defaultInstrument: 'harpsichord',
        notes: [
          // Bar 1 (beats 0..3): D5(1), G4(.5), A4(.5), B4(.5), C5(.5)
          { midi: 74, startBeat: 0, durationBeats: 1, velocity: 94 },
          { midi: 67, startBeat: 1, durationBeats: 0.5, velocity: 84 },
          { midi: 69, startBeat: 1.5, durationBeats: 0.5, velocity: 86 },
          { midi: 71, startBeat: 2, durationBeats: 0.5, velocity: 88 },
          { midi: 72, startBeat: 2.5, durationBeats: 0.5, velocity: 90 },
          // Bar 2 (3..6): D5(1), G4(1), G4(1)
          { midi: 74, startBeat: 3, durationBeats: 1, velocity: 96 },
          { midi: 67, startBeat: 4, durationBeats: 1, velocity: 84 },
          { midi: 67, startBeat: 5, durationBeats: 1, velocity: 82 },
          // Bar 3 (6..9): E5(1), C5(.5), D5(.5), E5(.5), F#5(.5)
          { midi: 76, startBeat: 6, durationBeats: 1, velocity: 96 },
          { midi: 72, startBeat: 7, durationBeats: 0.5, velocity: 86 },
          { midi: 74, startBeat: 7.5, durationBeats: 0.5, velocity: 88 },
          { midi: 76, startBeat: 8, durationBeats: 0.5, velocity: 92 },
          { midi: 78, startBeat: 8.5, durationBeats: 0.5, velocity: 94 },
          // Bar 4 (9..12): G5(1), G4(1), G4(1)
          { midi: 79, startBeat: 9, durationBeats: 1, velocity: 98 },
          { midi: 67, startBeat: 10, durationBeats: 1, velocity: 84 },
          { midi: 67, startBeat: 11, durationBeats: 1, velocity: 82 },
          // Bar 5 (12..15): C5(1), D5(.5), C5(.5), B4(.5), A4(.5)
          { midi: 72, startBeat: 12, durationBeats: 1, velocity: 92 },
          { midi: 74, startBeat: 13, durationBeats: 0.5, velocity: 88 },
          { midi: 72, startBeat: 13.5, durationBeats: 0.5, velocity: 86 },
          { midi: 71, startBeat: 14, durationBeats: 0.5, velocity: 84 },
          { midi: 69, startBeat: 14.5, durationBeats: 0.5, velocity: 82 },
          // Bar 6 (15..18): B4(1), C5(.5), B4(.5), A4(.5), G4(.5)
          { midi: 71, startBeat: 15, durationBeats: 1, velocity: 90 },
          { midi: 72, startBeat: 16, durationBeats: 0.5, velocity: 86 },
          { midi: 71, startBeat: 16.5, durationBeats: 0.5, velocity: 84 },
          { midi: 69, startBeat: 17, durationBeats: 0.5, velocity: 82 },
          { midi: 67, startBeat: 17.5, durationBeats: 0.5, velocity: 80 },
          // Bar 7 (18..21): F#4(1), G4(.5), A4(.5), B4(.5), G4(.5)
          { midi: 66, startBeat: 18, durationBeats: 1, velocity: 88 },
          { midi: 67, startBeat: 19, durationBeats: 0.5, velocity: 84 },
          { midi: 69, startBeat: 19.5, durationBeats: 0.5, velocity: 86 },
          { midi: 71, startBeat: 20, durationBeats: 0.5, velocity: 88 },
          { midi: 67, startBeat: 20.5, durationBeats: 0.5, velocity: 84 },
          // Bar 8 (21..24): A4(3)
          { midi: 69, startBeat: 21, durationBeats: 3, velocity: 92 },
        ],
      },
      {
        name: 'Harpsichord LH / Bass',
        gmProgram: 42,
        defaultInstrument: 'cello',
        notes: [
          { midi: 59, startBeat: 0, durationBeats: 2, velocity: 78 },
          { midi: 57, startBeat: 2, durationBeats: 1, velocity: 76 },
          { midi: 59, startBeat: 3, durationBeats: 3, velocity: 80 },
          { midi: 60, startBeat: 6, durationBeats: 3, velocity: 80 },
          { midi: 59, startBeat: 9, durationBeats: 3, velocity: 80 },
          { midi: 57, startBeat: 12, durationBeats: 3, velocity: 78 },
          { midi: 55, startBeat: 15, durationBeats: 3, velocity: 78 },
          { midi: 50, startBeat: 18, durationBeats: 2, velocity: 80 },
          { midi: 55, startBeat: 20, durationBeats: 1, velocity: 78 },
          { midi: 50, startBeat: 21, durationBeats: 2, velocity: 82 },
          { midi: 54, startBeat: 23, durationBeats: 1, velocity: 76 },
        ],
      },
    ],
  },

  // 2. Ode to Joy — Beethoven Symphony No. 9
  {
    id: 'beethoven-ode-to-joy',
    title: {
      es: 'Himno a la Alegría (Sinfonía n.º 9, Op. 125)',
      eu: 'Alaitasunaren ereserkia (9. Sinfonia, Op. 125)',
      en: 'Ode to Joy (Symphony No. 9, Op. 125)',
    },
    composer: 'Ludwig van Beethoven',
    era: 'classical',
    year: '1824',
    genre: { es: 'Tema sinfónico', eu: 'Gai sinfonikoa', en: 'Symphonic Theme' },
    keySignature: 'D Major',
    timeSignature: { numerator: 4, denominator: 4 },
    defaultBpm: 112,
    totalMeasures: 8,
    instrumentation: {
      es: 'Violín (melodía), Trompa (armonía) y Violonchelo (bajo)',
      eu: 'Biolina (melodia), Tronpa (harmonia) eta Biolontxeloa (baxua)',
      en: 'Violin (melody), French Horn (harmony), and Cello (bass)',
    },
    durationLabel: '0:17',
    difficulty: 'beginner',
    concepts: [
      { es: 'Forma fraseológica A–A′', eu: 'A–A′ esaldi-forma', en: 'A–A′ Period Structure' },
      { es: 'Negra con puntillo y corchea', eu: 'Beltz puntuduna eta kortxea', en: 'Dotted Quarter + Eighth' },
      { es: 'Orquestación sinfónica', eu: 'Orkestrazio sinfonikoa', en: 'Symphonic Orchestration' },
    ],
    fragments: [
      {
        id: 'ode-f1',
        title: { es: 'Frase A (cc. 1–4)', eu: 'A esaldia (1–4. k.)', en: 'Phrase A (mm. 1–4)' },
        startMeasure: 1,
        endMeasure: 4,
        focusConcept: {
          es: 'Melodía diatónica por grados conjuntos con semicadencia en el compás 4.',
          eu: 'Nota-mailaz mailako melodia diatonikoa, 4. konpaseko erdikadentziarekin.',
          en: 'Stepwise diatonic melody ending with a half cadence in measure 4.',
        },
      },
      {
        id: 'ode-f2',
        title: { es: 'Frase A′ conclusiva (cc. 5–8)', eu: 'A′ esaldi amaitzailea (5–8. k.)', en: 'Conclusive Phrase A′ (mm. 5–8)' },
        startMeasure: 5,
        endMeasure: 8,
        focusConcept: {
          es: 'Cadencia auténtica perfecta sobre la tónica Re.',
          eu: 'Kadentzia autentiko perfektua Re tonikan.',
          en: 'Perfect authentic cadence resolving cleanly to tonic D.',
        },
      },
    ],
    musicogram: [
      {
        id: 'mg-o1',
        label: 'A',
        title: { es: 'Exposición (cc. 1–2)', eu: 'Erakusketa (1–2. k.)', en: 'Statement (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        colorClass: 'bg-sky-500',
        dynamics: 'mp',
        contour: [3, 3, 4, 5, 5, 4, 3, 2],
        instrumentationNote: { es: 'Violín lidera en registro medio', eu: 'Biolina erdiko erregistroan', en: 'Violin leads in mid register' },
      },
      {
        id: 'mg-o2',
        label: 'A (semicad.)',
        title: { es: 'Pregunta (cc. 3–4)', eu: 'Galdera (3–4. k.)', en: 'Question (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        colorClass: 'bg-teal-500',
        dynamics: 'mf',
        contour: [1, 1, 2, 3, 3, 2, 2],
        instrumentationNote: { es: 'Ritmo con puntillo al final de frase', eu: 'Puntuadun erritmoa esaldi amaieran', en: 'Dotted cadence rhythm' },
      },
      {
        id: 'mg-o3',
        label: "A'",
        title: { es: 'Reafirmación (cc. 5–6)', eu: 'Berrespena (5–6. k.)', en: 'Restatement (mm. 5–6)' },
        startMeasure: 5,
        endMeasure: 6,
        colorClass: 'bg-indigo-500',
        dynamics: 'f',
        contour: [3, 3, 4, 5, 5, 4, 3, 2],
        instrumentationNote: { es: 'Trompa y chelo refuerzan el pulso', eu: 'Tronpak eta txeloak pultsua indartzen dute', en: 'Horn and cello reinforce pulse' },
      },
      {
        id: 'mg-o4',
        label: 'Final',
        title: { es: 'Resolución tónica (cc. 7–8)', eu: 'Tonikako ebazpena (7–8. k.)', en: 'Tonic Resolution (mm. 7–8)' },
        startMeasure: 7,
        endMeasure: 8,
        colorClass: 'bg-emerald-500',
        dynamics: 'f',
        contour: [1, 1, 2, 3, 2, 1, 1],
        instrumentationNote: { es: 'Cierre pleno en Re mayor', eu: 'Itxiera osoa Re maiorrean', en: 'Full close in D Major' },
      },
    ],
    midiAvailable: true,
    audioRecording: {
      status: 'not_bundled',
      performerNote: {
        es: 'Sin grabación orquestal integrada. Puedes subir una grabación libre en el Administrador multimedia.',
        eu: 'Orkestra-grabazio erantsirik ez. Grabazio libre bat igo dezakezu Multimedia-kudeatzailean.',
        en: 'No bundled orchestral recording yet. Upload an open-licensed recording in the Media Manager.',
      },
    },
    musicXml: {
      status: 'not_bundled',
      note: {
        es: 'Compatible con importación MusicXML desde OpenScore / Mutopia.',
        eu: 'OpenScore / Mutopia MusicXML inportazioarekin bateragarria.',
        en: 'Ready for MusicXML import from OpenScore / Mutopia.',
      },
    },
    sourceName: 'OpenScore / Wikimedia Commons Reference',
    sourceUrl: 'https://openscore.cc/',
    performer: {
      es: 'Interpretación MIDI multipista (Violín + Trompa + Violonchelo)',
      eu: 'Pista anitzeko MIDI interpretazioa (Biolina + Tronpa + Biolontxeloa)',
      en: 'Multi-track MIDI rendition (Violin + French Horn + Cello)',
    },
    licenses: {
      composition: 'Public Domain (1824)',
      edition: 'CC0 1.0 Educational MIDI Arrangement (MusikaLab)',
      recording: 'Pendiente de grabación externa (no incluida)',
    },
    trackBlueprints: [
      {
        name: 'Violin (Lead Melody)',
        gmProgram: 40,
        defaultInstrument: 'violin',
        notes: [
          // Bar 1: F#4, F#4, G4, A4
          { midi: 66, startBeat: 0, durationBeats: 1, velocity: 88 },
          { midi: 66, startBeat: 1, durationBeats: 1, velocity: 90 },
          { midi: 67, startBeat: 2, durationBeats: 1, velocity: 92 },
          { midi: 69, startBeat: 3, durationBeats: 1, velocity: 96 },
          // Bar 2: A4, G4, F#4, E4
          { midi: 69, startBeat: 4, durationBeats: 1, velocity: 96 },
          { midi: 67, startBeat: 5, durationBeats: 1, velocity: 90 },
          { midi: 66, startBeat: 6, durationBeats: 1, velocity: 88 },
          { midi: 64, startBeat: 7, durationBeats: 1, velocity: 84 },
          // Bar 3: D4, D4, E4, F#4
          { midi: 62, startBeat: 8, durationBeats: 1, velocity: 86 },
          { midi: 62, startBeat: 9, durationBeats: 1, velocity: 88 },
          { midi: 64, startBeat: 10, durationBeats: 1, velocity: 90 },
          { midi: 66, startBeat: 11, durationBeats: 1, velocity: 92 },
          // Bar 4: F#4(1.5), E4(0.5), E4(2)
          { midi: 66, startBeat: 12, durationBeats: 1.5, velocity: 94 },
          { midi: 64, startBeat: 13.5, durationBeats: 0.5, velocity: 86 },
          { midi: 64, startBeat: 14, durationBeats: 2, velocity: 84 },
          // Bar 5: F#4, F#4, G4, A4
          { midi: 66, startBeat: 16, durationBeats: 1, velocity: 98 },
          { midi: 66, startBeat: 17, durationBeats: 1, velocity: 100 },
          { midi: 67, startBeat: 18, durationBeats: 1, velocity: 102 },
          { midi: 69, startBeat: 19, durationBeats: 1, velocity: 106 },
          // Bar 6: A4, G4, F#4, E4
          { midi: 69, startBeat: 20, durationBeats: 1, velocity: 104 },
          { midi: 67, startBeat: 21, durationBeats: 1, velocity: 98 },
          { midi: 66, startBeat: 22, durationBeats: 1, velocity: 94 },
          { midi: 64, startBeat: 23, durationBeats: 1, velocity: 92 },
          // Bar 7: D4, D4, E4, F#4
          { midi: 62, startBeat: 24, durationBeats: 1, velocity: 94 },
          { midi: 62, startBeat: 25, durationBeats: 1, velocity: 96 },
          { midi: 64, startBeat: 26, durationBeats: 1, velocity: 98 },
          { midi: 66, startBeat: 27, durationBeats: 1, velocity: 100 },
          // Bar 8: E4(1.5), D4(0.5), D4(2)
          { midi: 64, startBeat: 28, durationBeats: 1.5, velocity: 98 },
          { midi: 62, startBeat: 29.5, durationBeats: 0.5, velocity: 94 },
          { midi: 62, startBeat: 30, durationBeats: 2, velocity: 104 },
        ],
      },
      {
        name: 'French Horn (Inner Harmony)',
        gmProgram: 60,
        defaultInstrument: 'french_horn',
        notes: [
          { midi: 62, startBeat: 0, durationBeats: 4, velocity: 72 },
          { midi: 61, startBeat: 4, durationBeats: 4, velocity: 72 },
          { midi: 57, startBeat: 8, durationBeats: 4, velocity: 74 },
          { midi: 57, startBeat: 12, durationBeats: 2, velocity: 74 },
          { midi: 57, startBeat: 14, durationBeats: 2, velocity: 70 },
          { midi: 62, startBeat: 16, durationBeats: 4, velocity: 82 },
          { midi: 61, startBeat: 20, durationBeats: 4, velocity: 82 },
          { midi: 57, startBeat: 24, durationBeats: 4, velocity: 84 },
          { midi: 61, startBeat: 28, durationBeats: 2, velocity: 84 },
          { midi: 62, startBeat: 30, durationBeats: 2, velocity: 88 },
        ],
      },
      {
        name: 'Cello (Bass Foundation)',
        gmProgram: 42,
        defaultInstrument: 'cello',
        notes: [
          { midi: 50, startBeat: 0, durationBeats: 2, velocity: 82 },
          { midi: 50, startBeat: 2, durationBeats: 2, velocity: 80 },
          { midi: 45, startBeat: 4, durationBeats: 2, velocity: 82 },
          { midi: 45, startBeat: 6, durationBeats: 2, velocity: 80 },
          { midi: 50, startBeat: 8, durationBeats: 2, velocity: 82 },
          { midi: 47, startBeat: 10, durationBeats: 2, velocity: 80 },
          { midi: 45, startBeat: 12, durationBeats: 4, velocity: 84 },
          { midi: 50, startBeat: 16, durationBeats: 2, velocity: 88 },
          { midi: 50, startBeat: 18, durationBeats: 2, velocity: 86 },
          { midi: 45, startBeat: 20, durationBeats: 2, velocity: 88 },
          { midi: 45, startBeat: 22, durationBeats: 2, velocity: 86 },
          { midi: 50, startBeat: 24, durationBeats: 2, velocity: 88 },
          { midi: 43, startBeat: 26, durationBeats: 2, velocity: 86 },
          { midi: 45, startBeat: 28, durationBeats: 2, velocity: 88 },
          { midi: 50, startBeat: 30, durationBeats: 2, velocity: 94 },
        ],
      },
    ],
  },

  // 3. Canon in D Major — Johann Pachelbel
  {
    id: 'pachelbel-canon-d',
    title: {
      es: 'Canon en Re mayor, P. 37 (Reducción didáctica)',
      eu: 'Kanona Re maiorrean, P. 37 (Laburpen didaktikoa)',
      en: 'Canon in D Major, P. 37 (Educational Reduction)',
    },
    composer: 'Johann Pachelbel',
    era: 'baroque',
    year: 'c. 1680',
    genre: { es: 'Canon barroco sobre bajo ostinato', eu: 'Baxu ostinatoko kanon barrokoa', en: 'Baroque Ground-Bass Canon' },
    keySignature: 'D Major',
    timeSignature: { numerator: 4, denominator: 4 },
    defaultBpm: 76,
    totalMeasures: 6,
    instrumentation: {
      es: 'Violín I, Violín II (imitación canónica) y Violonchelo (bajo ostinato)',
      eu: 'I. Biolina, II. Biolina (imitazio kanonikoa) eta Biolontxeloa (ostinatoa)',
      en: 'Violin I, Violin II (canonic imitation), and Cello (basso ostinato)',
    },
    durationLabel: '0:19',
    difficulty: 'intermediate',
    concepts: [
      { es: 'Bajo ostinato (8 notas)', eu: 'Baxu ostinatoa (8 nota)', en: 'Basso Ostinato (8-note ground)' },
      { es: 'Imitación canónica', eu: 'Imitazio kanonikoa', en: 'Canonic Imitation' },
      { es: 'Progresión I–V–vi–iii–IV–I–IV–V', eu: 'I–V–vi–iii–IV–I–IV–V progresioa', en: 'I–V–vi–iii–IV–I–IV–V Progression' },
    ],
    fragments: [
      {
        id: 'canon-f1',
        title: { es: 'Entrada del bajo ostinato (cc. 1–2)', eu: 'Baxu ostinatoaren sarrera (1–2. k.)', en: 'Ground Bass Introduction (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        focusConcept: {
          es: 'El violonchelo establece la rueda armónica de 8 negras que sostiene toda la obra.',
          eu: 'Biolontxeloak obra osoa eusten duen 8 beltzeko gurpil harmonikoa ezartzen du.',
          en: 'Cello introduces the iconic 8-note harmonic ground supporting the entire work.',
        },
      },
      {
        id: 'canon-f2',
        title: { es: 'Diálogo canónico Violín I y II (cc. 3–6)', eu: 'I. eta II. biolinen kanon-elkarrizketa (3–6. k.)', en: 'Canonic Violin Dialogue (mm. 3–6)' },
        startMeasure: 3,
        endMeasure: 6,
        focusConcept: {
          es: 'Violín II repite exactamente la melodía del Violín I dos compases después.',
          eu: 'II. Biolinak I. Biolinaren melodia bera errepikatzen du bi konpas geroago.',
          en: 'Violin II imitates Violin I verbatim two measures later.',
        },
      },
    ],
    musicogram: [
      {
        id: 'mg-c1',
        label: 'Ostinato',
        title: { es: 'Bajo solo (cc. 1–2)', eu: 'Baxua bakarrik (1–2. k.)', en: 'Solo Ground Bass (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        colorClass: 'bg-amber-500',
        dynamics: 'mp',
        contour: [4, 2, 3, 1, 2, 1, 2, 2],
        instrumentationNote: { es: 'Solo violonchelo', eu: 'Biolontxeloa bakarrik', en: 'Solo Cello' },
      },
      {
        id: 'mg-c2',
        label: 'Voz 1',
        title: { es: 'Entra Violín I (cc. 3–4)', eu: 'I. Biolina sartzen da (3–4. k.)', en: 'Violin I Enters (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        colorClass: 'bg-sky-500',
        dynamics: 'mf',
        contour: [5, 4, 3, 2, 1, 1, 2, 3],
        instrumentationNote: { es: 'Violín I + Violonchelo', eu: 'I. Biolina + Biolontxeloa', en: 'Violin I + Cello' },
      },
      {
        id: 'mg-c3',
        label: 'Canon',
        title: { es: 'Imitación Violín II (cc. 5–6)', eu: 'II. Biolinaren imitazioa (5–6. k.)', en: 'Violin II Canon (mm. 5–6)' },
        startMeasure: 5,
        endMeasure: 6,
        colorClass: 'bg-violet-500',
        dynamics: 'f',
        contour: [5, 5, 4, 4, 3, 3, 4, 5],
        instrumentationNote: { es: 'Textura polifónica a 3 voces', eu: '3 ahotseko ehundura polifonikoa', en: '3-voice polyphonic texture' },
      },
    ],
    midiAvailable: true,
    audioRecording: {
      status: 'not_bundled',
      performerNote: {
        es: 'Sin grabación estéreo integrada. Puedes vincular una grabación libre en el Administrador.',
        eu: 'Grabazio estereo erantsirik ez. Grabazio libre bat lot dezakezu Kudeatzailean.',
        en: 'No bundled stereo recording yet. Link an open-licensed recording in the Media Manager.',
      },
    },
    musicXml: {
      status: 'not_bundled',
      note: {
        es: 'Admite importación MusicXML vía Administrador.',
        eu: 'MusicXML inportazioa onartzen du Kudeatzailetik.',
        en: 'Supports MusicXML import via Media Manager.',
      },
    },
    sourceName: 'Mutopia Project Reference',
    sourceUrl: 'https://www.mutopiaproject.org/',
    performer: {
      es: 'Interpretación MIDI multipista (Violín I + Violín II + Violonchelo)',
      eu: 'Pista anitzeko MIDI interpretazioa (I. Biolina + II. Biolina + Biolontxeloa)',
      en: 'Multi-track MIDI rendition (Violin I + Violin II + Cello)',
    },
    licenses: {
      composition: 'Public Domain (c. 1680)',
      edition: 'CC0 1.0 Educational MIDI Transcription (MusikaLab)',
      recording: 'Pendiente de grabación externa (no incluida)',
    },
    trackBlueprints: [
      {
        name: 'Violin I (Dux)',
        gmProgram: 40,
        defaultInstrument: 'violin',
        notes: [
          // Enters bar 3 (beat 8): F#5, E5, D5, C#5, B4, A4, B4, C#5
          { midi: 78, startBeat: 8, durationBeats: 1, velocity: 88 },
          { midi: 76, startBeat: 9, durationBeats: 1, velocity: 86 },
          { midi: 74, startBeat: 10, durationBeats: 1, velocity: 84 },
          { midi: 73, startBeat: 11, durationBeats: 1, velocity: 82 },
          { midi: 71, startBeat: 12, durationBeats: 1, velocity: 80 },
          { midi: 69, startBeat: 13, durationBeats: 1, velocity: 78 },
          { midi: 71, startBeat: 14, durationBeats: 1, velocity: 84 },
          { midi: 73, startBeat: 15, durationBeats: 1, velocity: 88 },
          // Bar 5-6 (beat 16): D5, C#5, B4, A4, G4, F#4, G4, E4 (countermelody)
          { midi: 74, startBeat: 16, durationBeats: 1, velocity: 92 },
          { midi: 73, startBeat: 17, durationBeats: 1, velocity: 90 },
          { midi: 71, startBeat: 18, durationBeats: 1, velocity: 88 },
          { midi: 69, startBeat: 19, durationBeats: 1, velocity: 86 },
          { midi: 67, startBeat: 20, durationBeats: 1, velocity: 86 },
          { midi: 66, startBeat: 21, durationBeats: 1, velocity: 84 },
          { midi: 67, startBeat: 22, durationBeats: 1, velocity: 88 },
          { midi: 64, startBeat: 23, durationBeats: 1, velocity: 90 },
        ],
      },
      {
        name: 'Violin II (Comes — Canon)',
        gmProgram: 40,
        defaultInstrument: 'violin',
        notes: [
          // Enters bar 5 (beat 16), exact imitation of Violin I's bar 3-4
          { midi: 78, startBeat: 16, durationBeats: 1, velocity: 88 },
          { midi: 76, startBeat: 17, durationBeats: 1, velocity: 86 },
          { midi: 74, startBeat: 18, durationBeats: 1, velocity: 84 },
          { midi: 73, startBeat: 19, durationBeats: 1, velocity: 82 },
          { midi: 71, startBeat: 20, durationBeats: 1, velocity: 80 },
          { midi: 69, startBeat: 21, durationBeats: 1, velocity: 78 },
          { midi: 71, startBeat: 22, durationBeats: 1, velocity: 84 },
          { midi: 73, startBeat: 23, durationBeats: 1, velocity: 88 },
        ],
      },
      {
        name: 'Cello (Basso Ostinato)',
        gmProgram: 42,
        defaultInstrument: 'cello',
        notes: [0, 8, 16].flatMap((offset) => [
          { midi: 50, startBeat: offset + 0, durationBeats: 1, velocity: 84 }, // D3
          { midi: 45, startBeat: offset + 1, durationBeats: 1, velocity: 82 }, // A2
          { midi: 47, startBeat: offset + 2, durationBeats: 1, velocity: 82 }, // B2
          { midi: 42, startBeat: offset + 3, durationBeats: 1, velocity: 80 }, // F#2
          { midi: 43, startBeat: offset + 4, durationBeats: 1, velocity: 82 }, // G2
          { midi: 38, startBeat: offset + 5, durationBeats: 1, velocity: 80 }, // D2
          { midi: 43, startBeat: offset + 6, durationBeats: 1, velocity: 84 }, // G2
          { midi: 45, startBeat: offset + 7, durationBeats: 1, velocity: 86 }, // A2
        ]),
      },
    ],
  },

  // 4. Eine kleine Nachtmusik, K. 525 — W.A. Mozart
  {
    id: 'mozart-nachtmusik-k525',
    title: {
      es: 'Pequeña serenata nocturna, K. 525 (Allegro)',
      eu: 'Gaueko serenata txikia, K. 525 (Allegro)',
      en: 'Eine kleine Nachtmusik, K. 525 (Allegro)',
    },
    composer: 'Wolfgang Amadeus Mozart',
    era: 'classical',
    year: '1787',
    genre: { es: 'Serenata de cámara para cuerdas', eu: 'Harizko ganbera-serenata', en: 'String Serenade' },
    keySignature: 'G Major',
    timeSignature: { numerator: 4, denominator: 4 },
    defaultBpm: 132,
    totalMeasures: 4,
    instrumentation: {
      es: 'Cuarteto de cuerda: Violín, Viola y Violonchelo',
      eu: 'Harizko laukotea: Biolina, Biola eta Biolontxeloa',
      en: 'String ensemble: Violin, Viola, and Cello',
    },
    durationLabel: '0:08',
    difficulty: 'intermediate',
    concepts: [
      { es: 'Arpegios de tónica y dominante', eu: 'Tonika eta dominantearen arpegioak', en: 'Tonic & Dominant Arpeggios' },
      { es: 'Articulación Allegro clásica', eu: 'Allegro artikulazio klasikoa', en: 'Classical Allegro Articulation' },
      { es: 'Unísono inicial en forte', eu: 'Hasierako unisonoa forten', en: 'Opening Forte Unison' },
    ],
    fragments: [
      {
        id: 'mozart-f1',
        title: { es: 'Motivo cohete de tónica (cc. 1–2)', eu: 'Tonikako motiboa (1–2. k.)', en: 'Tonic Rocket Motif (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        focusConcept: {
          es: 'Arpegio enérgico de Sol mayor (Sol–Re–Sol–Si–Re) al unísono.',
          eu: 'Sol maiorreko arpegio bizia (Sol–Re–Sol–Si–Re) unisonoan.',
          en: 'Bold G Major arpeggio call (G–D–G–B–D) in unison.',
        },
      },
      {
        id: 'mozart-f2',
        title: { es: 'Respuesta de dominante (cc. 3–4)', eu: 'Dominantearen erantzuna (3–4. k.)', en: 'Dominant Answer (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        focusConcept: {
          es: 'Arpegio simétrico sobre Re7 (Do–La–Do–Fa♯–La–Re).',
          eu: 'Arpegio simetrikoa Re7 akordean (Do–La–Do–Fa♯–La–Re).',
          en: 'Symmetric arpeggio response over D7 harmony.',
        },
      },
    ],
    musicogram: [
      {
        id: 'mg-z1',
        label: 'A (I)',
        title: { es: 'Llamada en Sol Mayor (cc. 1–2)', eu: 'Deia Sol Maiorrean (1–2. k.)', en: 'G Major Call (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        colorClass: 'bg-rose-500',
        dynamics: 'f',
        contour: [3, 1, 3, 1, 3, 4, 5],
        instrumentationNote: { es: 'Tutti de cuerdas al unísono', eu: 'Harizko tutti unisonoan', en: 'Full string unison' },
      },
      {
        id: 'mg-z2',
        label: 'B (V7)',
        title: { es: 'Respuesta en Re7 (cc. 3–4)', eu: 'Erantzuna Re7-n (3–4. k.)', en: 'D7 Response (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        colorClass: 'bg-amber-500',
        dynamics: 'f',
        contour: [4, 2, 4, 2, 4, 2, 1],
        instrumentationNote: { es: 'Tensión armónica hacia la tónica', eu: 'Tentsio harmonikoa tonikarantz', en: 'Harmonic tension toward tonic' },
      },
    ],
    midiAvailable: true,
    audioRecording: {
      status: 'not_bundled',
      performerNote: {
        es: 'Sin grabación estéreo integrada. Puedes añadir una grabación autorizada en el Administrador.',
        eu: 'Grabazio estereo erantsirik ez. Baimendutako grabazio bat gehi dezakezu Kudeatzailean.',
        en: 'No bundled stereo recording yet. Add an authorized recording in the Media Manager.',
      },
    },
    musicXml: {
      status: 'not_bundled',
      note: {
        es: 'Importable como .musicxml vía Administrador.',
        eu: '.musicxml gisa inporta daiteke Kudeatzailetik.',
        en: 'Importable as .musicxml via Media Manager.',
      },
    },
    sourceName: 'OpenScore String Quartets / Mutopia Reference',
    sourceUrl: 'https://openscore.cc/',
    performer: {
      es: 'Interpretación MIDI multipista (Violín + Viola + Violonchelo)',
      eu: 'Pista anitzeko MIDI interpretazioa (Biolina + Biola + Biolontxeloa)',
      en: 'Multi-track MIDI rendition (Violin + Viola + Cello)',
    },
    licenses: {
      composition: 'Public Domain (1787)',
      edition: 'CC0 1.0 Educational MIDI Transcription (MusikaLab)',
      recording: 'Pendiente de grabación externa (no incluida)',
    },
    trackBlueprints: [
      {
        name: 'Violin I',
        gmProgram: 40,
        defaultInstrument: 'violin',
        notes: [
          // Bar 1: G4(1), rest(.5), D4(.5), G4(1), rest(.5), D4(.5)
          { midi: 67, startBeat: 0, durationBeats: 0.9, velocity: 108 },
          { midi: 62, startBeat: 1.5, durationBeats: 0.45, velocity: 98 },
          { midi: 67, startBeat: 2, durationBeats: 0.9, velocity: 108 },
          { midi: 62, startBeat: 3.5, durationBeats: 0.45, velocity: 98 },
          // Bar 2: G4(.5), D4(.5), G4(.5), B4(.5), D5(1)
          { midi: 67, startBeat: 4, durationBeats: 0.45, velocity: 104 },
          { midi: 62, startBeat: 4.5, durationBeats: 0.45, velocity: 98 },
          { midi: 67, startBeat: 5, durationBeats: 0.45, velocity: 104 },
          { midi: 71, startBeat: 5.5, durationBeats: 0.45, velocity: 108 },
          { midi: 74, startBeat: 6, durationBeats: 1.2, velocity: 112 },
          // Bar 3: C5(1), rest(.5), A4(.5), C5(1), rest(.5), A4(.5)
          { midi: 72, startBeat: 8, durationBeats: 0.9, velocity: 108 },
          { midi: 69, startBeat: 9.5, durationBeats: 0.45, velocity: 98 },
          { midi: 72, startBeat: 10, durationBeats: 0.9, velocity: 108 },
          { midi: 69, startBeat: 11.5, durationBeats: 0.45, velocity: 98 },
          // Bar 4: C5(.5), A4(.5), F#4(.5), A4(.5), D4(1.2)
          { midi: 72, startBeat: 12, durationBeats: 0.45, velocity: 104 },
          { midi: 69, startBeat: 12.5, durationBeats: 0.45, velocity: 98 },
          { midi: 66, startBeat: 13, durationBeats: 0.45, velocity: 100 },
          { midi: 69, startBeat: 13.5, durationBeats: 0.45, velocity: 102 },
          { midi: 62, startBeat: 14, durationBeats: 1.5, velocity: 110 },
        ],
      },
      {
        name: 'Viola (Octave doubling)',
        gmProgram: 41,
        defaultInstrument: 'viola',
        notes: [
          { midi: 55, startBeat: 0, durationBeats: 0.9, velocity: 92 },
          { midi: 50, startBeat: 1.5, durationBeats: 0.45, velocity: 86 },
          { midi: 55, startBeat: 2, durationBeats: 0.9, velocity: 92 },
          { midi: 50, startBeat: 3.5, durationBeats: 0.45, velocity: 86 },
          { midi: 55, startBeat: 4, durationBeats: 0.45, velocity: 90 },
          { midi: 50, startBeat: 4.5, durationBeats: 0.45, velocity: 86 },
          { midi: 55, startBeat: 5, durationBeats: 0.45, velocity: 90 },
          { midi: 59, startBeat: 5.5, durationBeats: 0.45, velocity: 94 },
          { midi: 62, startBeat: 6, durationBeats: 1.2, velocity: 96 },
          { midi: 60, startBeat: 8, durationBeats: 0.9, velocity: 92 },
          { midi: 57, startBeat: 9.5, durationBeats: 0.45, velocity: 86 },
          { midi: 60, startBeat: 10, durationBeats: 0.9, velocity: 92 },
          { midi: 57, startBeat: 11.5, durationBeats: 0.45, velocity: 86 },
          { midi: 60, startBeat: 12, durationBeats: 0.45, velocity: 90 },
          { midi: 57, startBeat: 12.5, durationBeats: 0.45, velocity: 86 },
          { midi: 54, startBeat: 13, durationBeats: 0.45, velocity: 88 },
          { midi: 57, startBeat: 13.5, durationBeats: 0.45, velocity: 90 },
          { midi: 50, startBeat: 14, durationBeats: 1.5, velocity: 96 },
        ],
      },
      {
        name: 'Cello (Bass Octave)',
        gmProgram: 42,
        defaultInstrument: 'cello',
        notes: [
          { midi: 43, startBeat: 0, durationBeats: 0.9, velocity: 96 },
          { midi: 38, startBeat: 1.5, durationBeats: 0.45, velocity: 90 },
          { midi: 43, startBeat: 2, durationBeats: 0.9, velocity: 96 },
          { midi: 38, startBeat: 3.5, durationBeats: 0.45, velocity: 90 },
          { midi: 43, startBeat: 4, durationBeats: 1.8, velocity: 96 },
          { midi: 50, startBeat: 6, durationBeats: 1.2, velocity: 98 },
          { midi: 48, startBeat: 8, durationBeats: 0.9, velocity: 96 },
          { midi: 45, startBeat: 9.5, durationBeats: 0.45, velocity: 90 },
          { midi: 48, startBeat: 10, durationBeats: 0.9, velocity: 96 },
          { midi: 45, startBeat: 11.5, durationBeats: 0.45, velocity: 90 },
          { midi: 42, startBeat: 12, durationBeats: 1.8, velocity: 94 },
          { midi: 38, startBeat: 14, durationBeats: 1.5, velocity: 100 },
        ],
      },
    ],
  },

  // 5. Für Elise, WoO 59 — Beethoven
  {
    id: 'beethoven-fur-elise',
    title: {
      es: 'Para Elisa, WoO 59 (Tema principal)',
      eu: 'Elisarentzat, WoO 59 (Gai nagusia)',
      en: 'Für Elise, WoO 59 (Main Theme)',
    },
    composer: 'Ludwig van Beethoven',
    era: 'romantic',
    year: '1810',
    genre: { es: 'Bagatela para piano', eu: 'Pianorako bagatela', en: 'Piano Bagatelle' },
    keySignature: 'A Minor',
    timeSignature: { numerator: 3, denominator: 4 },
    defaultBpm: 96,
    totalMeasures: 4,
    instrumentation: {
      es: 'Piano de cola Steinway (mano derecha y acompañamiento arpegiado)',
      eu: 'Steinway isats-pianoa (eskuineko eskua eta laguntza arpegiatua)',
      en: 'Steinway Concert Grand Piano (RH melody & arpeggiated LH)',
    },
    durationLabel: '0:08',
    difficulty: 'intermediate',
    concepts: [
      { es: 'Semitono cromático (Mi–Re♯)', eu: 'Tonuerdi kromatikoa (Mi–Re♯)', en: 'Chromatic Semitone (E–D♯)' },
      { es: 'Tonalidad de La menor', eu: 'La minor tonalitatea', en: 'A Minor Tonality' },
      { es: 'Arpegios de mano izquierda', eu: 'Ezkerreko eskuko arpegioak', en: 'Left-Hand Broken Chords' },
    ],
    fragments: [
      {
        id: 'elise-f1',
        title: { es: 'Motivo cromático inicial (cc. 1–2)', eu: 'Hasierako motibo kromatikoa (1–2. k.)', en: 'Chromatic Opening Motif (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        focusConcept: {
          es: 'Alternancia expresiva de semitono Mi5–Re♯5 que conduce a la tónica La4.',
          eu: 'Mi5–Re♯5 tonuerdiko txandakatze adierazkorra La4 tonikarantz.',
          en: 'Expressive E5–D♯5 semitone oscillation resolving to A4.',
        },
      },
      {
        id: 'elise-f2',
        title: { es: 'Resolución arpegiada (cc. 3–4)', eu: 'Arpegio-ebazpena (3–4. k.)', en: 'Arpeggiated Answer (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        focusConcept: {
          es: 'Diálogo entre los arpegios de La menor y Mi mayor en ambas manos.',
          eu: 'La minor eta Mi maiorreko arpegioen elkarrizketa bi eskuetan.',
          en: 'Dialogue across A minor and E major broken chords between both hands.',
        },
      },
    ],
    musicogram: [
      {
        id: 'mg-e1',
        label: 'Motivo',
        title: { es: 'Oscilación Mi–Re♯ (cc. 1–2)', eu: 'Mi–Re♯ oszilazioa (1–2. k.)', en: 'E–D♯ Oscillation (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        colorClass: 'bg-violet-500',
        dynamics: 'p',
        contour: [5, 4, 5, 4, 5, 3, 4, 2, 1],
        instrumentationNote: { es: 'Piano suave (pp–p), muy expresivo', eu: 'Piano leuna (pp–p), adierazkorra', en: 'Soft expressive grand piano' },
      },
      {
        id: 'mg-e2',
        label: 'Arpegios',
        title: { es: 'Cadencia Am – E – Am (cc. 3–4)', eu: 'Am – E – Am kadentzia (3–4. k.)', en: 'Am – E – Am Cadence (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        colorClass: 'bg-sky-500',
        dynamics: 'mp',
        contour: [1, 2, 3, 4, 2, 3, 4, 5],
        instrumentationNote: { es: 'Mano izquierda arpegiada + respuesta melódica', eu: 'Ezkerreko eskua arpegiatuta', en: 'Broken-chord LH + melodic reply' },
      },
    ],
    midiAvailable: true,
    audioRecording: {
      status: 'not_bundled',
      performerNote: {
        es: 'Sin grabación estéreo integrada. Adjunta un WAV/MP3/OGG libre desde el Administrador.',
        eu: 'Grabazio estereo erantsirik ez. Erantsi WAV/MP3/OGG libre bat Kudeatzailetik.',
        en: 'No bundled stereo recording yet. Attach an open-licensed WAV/MP3/OGG in Media Manager.',
      },
    },
    musicXml: {
      status: 'not_bundled',
      note: {
        es: 'Importable como .musicxml desde el Administrador.',
        eu: '.musicxml gisa inporta daiteke Kudeatzailetik.',
        en: 'Importable as .musicxml via Media Manager.',
      },
    },
    sourceName: 'Mutopia Project / Wikimedia Commons Reference',
    sourceUrl: 'https://www.mutopiaproject.org/',
    performer: {
      es: 'Interpretación MIDI multipista (Piano Steinway SplendidGrandPiano)',
      eu: 'Pista anitzeko MIDI interpretazioa (Steinway SplendidGrandPiano)',
      en: 'Multi-track MIDI rendition (Steinway SplendidGrandPiano)',
    },
    licenses: {
      composition: 'Public Domain (1810)',
      edition: 'CC0 1.0 Educational MIDI Transcription (MusikaLab)',
      recording: 'Pendiente de grabación externa (no incluida)',
    },
    trackBlueprints: [
      {
        name: 'Grand Piano RH',
        gmProgram: 0,
        defaultInstrument: 'piano',
        notes: [
          // E5, D#5, E5, D#5, E5, B4, D5, C5, A4
          { midi: 76, startBeat: 0, durationBeats: 0.5, velocity: 78 },
          { midi: 75, startBeat: 0.5, durationBeats: 0.5, velocity: 74 },
          { midi: 76, startBeat: 1, durationBeats: 0.5, velocity: 78 },
          { midi: 75, startBeat: 1.5, durationBeats: 0.5, velocity: 74 },
          { midi: 76, startBeat: 2, durationBeats: 0.5, velocity: 80 },
          { midi: 71, startBeat: 2.5, durationBeats: 0.5, velocity: 76 },
          { midi: 74, startBeat: 3, durationBeats: 0.5, velocity: 82 },
          { midi: 72, startBeat: 3.5, durationBeats: 0.5, velocity: 78 },
          { midi: 69, startBeat: 4, durationBeats: 1.5, velocity: 84 },
          // C4, E4, A4, B4
          { midi: 60, startBeat: 5.5, durationBeats: 0.5, velocity: 72 },
          { midi: 64, startBeat: 6, durationBeats: 0.5, velocity: 76 },
          { midi: 69, startBeat: 6.5, durationBeats: 0.5, velocity: 80 },
          { midi: 71, startBeat: 7, durationBeats: 1.5, velocity: 84 },
          // E4, G#4, B4, C5
          { midi: 64, startBeat: 8.5, durationBeats: 0.5, velocity: 74 },
          { midi: 68, startBeat: 9, durationBeats: 0.5, velocity: 78 },
          { midi: 71, startBeat: 9.5, durationBeats: 0.5, velocity: 82 },
          { midi: 72, startBeat: 10, durationBeats: 2, velocity: 86 },
        ],
      },
      {
        name: 'Grand Piano LH',
        gmProgram: 0,
        defaultInstrument: 'piano',
        notes: [
          // Am arpeggio under beat 4
          { midi: 45, startBeat: 4, durationBeats: 0.5, velocity: 68 },
          { midi: 52, startBeat: 4.5, durationBeats: 0.5, velocity: 66 },
          { midi: 57, startBeat: 5, durationBeats: 0.5, velocity: 66 },
          // E major arpeggio under beat 7
          { midi: 40, startBeat: 7, durationBeats: 0.5, velocity: 68 },
          { midi: 52, startBeat: 7.5, durationBeats: 0.5, velocity: 66 },
          { midi: 56, startBeat: 8, durationBeats: 0.5, velocity: 66 },
          // Am arpeggio under beat 10
          { midi: 45, startBeat: 10, durationBeats: 0.5, velocity: 70 },
          { midi: 52, startBeat: 10.5, durationBeats: 0.5, velocity: 68 },
          { midi: 57, startBeat: 11, durationBeats: 1, velocity: 68 },
        ],
      },
    ],
  },

  // 6. Morning Mood (Peer Gynt Suite No. 1) — Edvard Grieg
  {
    id: 'grieg-morning-mood',
    title: {
      es: 'La Mañana (Peer Gynt, Suite n.º 1, Op. 46)',
      eu: 'Goiza (Peer Gynt, 1. Suitea, Op. 46)',
      en: 'Morning Mood (Peer Gynt Suite No. 1, Op. 46)',
    },
    composer: 'Edvard Grieg',
    era: 'romantic',
    year: '1875',
    genre: { es: 'Suite orquestal programática', eu: 'Suite orkestral programatikoa', en: 'Programmatic Orchestral Suite' },
    keySignature: 'E Major',
    timeSignature: { numerator: 6, denominator: 8 },
    defaultBpm: 92,
    totalMeasures: 4,
    instrumentation: {
      es: 'Flauta travesera (tema), Oboe (respuesta) y Violonchelo (pedal armónico)',
      eu: 'Zeharkako flauta (gaia), Oboea (erantzuna) eta Biolontxeloa (pedala)',
      en: 'Concert Flute (lead), Oboe (echo), and Cello (harmonic pedal)',
    },
    durationLabel: '0:09',
    difficulty: 'intermediate',
    concepts: [
      { es: 'Escala pentatónica pastoral', eu: 'Eskala pentatoniko pastorala', en: 'Pastoral Pentatonic Melody' },
      { es: 'Diálogo tímbrico flauta–oboe', eu: 'Flauta eta oboearen tinbre-elkarrizketa', en: 'Flute–Oboe Timbre Dialogue' },
      { es: 'Compás compuesto 6/8', eu: '6/8 konpas konposatua', en: '6/8 Compound Meter' },
    ],
    fragments: [
      {
        id: 'grieg-f1',
        title: { es: 'Llamada de la flauta (cc. 1–2)', eu: 'Flautaren deia (1–2. k.)', en: 'Flute Dawn Call (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        focusConcept: {
          es: 'Contorno pastoral ondulante sobre la pentatónica de Mi mayor.',
          eu: 'Mi maiorreko pentatonikoaren inguruko melodia pastorala.',
          en: 'Gentle pastoral contour over the E major pentatonic collection.',
        },
      },
      {
        id: 'grieg-f2',
        title: { es: 'Eco del oboe (cc. 3–4)', eu: 'Oboearen oihartzuna (3–4. k.)', en: 'Oboe Echo (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        focusConcept: {
          es: 'Cambio de color tímbrico: el oboe recoge la misma idea con lengüeta doble.',
          eu: 'Tinbre-kolore aldaketa: oboeak ideia bera hartzen du mihi bikoitzarekin.',
          en: 'Timbral shift: double-reed oboe echoes the exact pastoral motif.',
        },
      },
    ],
    musicogram: [
      {
        id: 'mg-g1',
        label: 'Flauta',
        title: { es: 'Amanecer en la flauta (cc. 1–2)', eu: 'Egunsentia flautan (1–2. k.)', en: 'Flute Sunrise (mm. 1–2)' },
        startMeasure: 1,
        endMeasure: 2,
        colorClass: 'bg-sky-400',
        dynamics: 'p',
        contour: [4, 3, 2, 1, 2, 3, 4, 3, 2, 1],
        instrumentationNote: { es: 'Flauta travesera solista sobre pedal grave', eu: 'Zeharkako flauta bakarlaria', en: 'Solo concert flute over low pedal' },
      },
      {
        id: 'mg-g2',
        label: 'Oboe',
        title: { es: 'Respuesta del oboe (cc. 3–4)', eu: 'Oboearen erantzuna (3–4. k.)', en: 'Oboe Reply (mm. 3–4)' },
        startMeasure: 3,
        endMeasure: 4,
        colorClass: 'bg-amber-400',
        dynamics: 'mp',
        contour: [4, 3, 2, 1, 2, 3, 4, 5, 4, 3],
        instrumentationNote: { es: 'Oboe responde con timbre cálido de madera', eu: 'Oboeak zurezko tinbre beroarekin erantzuten du', en: 'Warm woodwind oboe echo' },
      },
    ],
    midiAvailable: true,
    audioRecording: {
      status: 'not_bundled',
      performerNote: {
        es: 'Sin grabación estéreo integrada. Puedes adjuntar una grabación CC0/CC-BY en el Administrador.',
        eu: 'Grabazio estereo erantsirik ez. CC0/CC-BY grabazio bat erantsi dezakezu Kudeatzailean.',
        en: 'No bundled stereo recording yet. Attach a CC0/CC-BY recording via Media Manager.',
      },
    },
    musicXml: {
      status: 'not_bundled',
      note: {
        es: 'Importable en formato .musicxml desde el Administrador.',
        eu: '.musicxml formatuan inporta daiteke Kudeatzailetik.',
        en: 'Importable as .musicxml via Media Manager.',
      },
    },
    sourceName: 'Wikimedia Commons / Mutopia Reference',
    sourceUrl: 'https://commons.wikimedia.org/',
    performer: {
      es: 'Interpretación MIDI multipista (Flauta travesera + Oboe + Violonchelo)',
      eu: 'Pista anitzeko MIDI interpretazioa (Zeharkako flauta + Oboea + Biolontxeloa)',
      en: 'Multi-track MIDI rendition (Concert Flute + Oboe + Cello)',
    },
    licenses: {
      composition: 'Public Domain (1875)',
      edition: 'CC0 1.0 Educational MIDI Transcription (MusikaLab)',
      recording: 'Pendiente de grabación externa (no incluida)',
    },
    trackBlueprints: [
      {
        name: 'Concert Flute (Opening)',
        gmProgram: 73,
        defaultInstrument: 'flute',
        notes: [
          // 6/8 represented cleanly as 3 beats per bar (0.5 beat = eighth note)
          // Bar 1 (0..3): B4, G#4, F#4, E4, F#4, G#4
          { midi: 71, startBeat: 0, durationBeats: 0.5, velocity: 78 },
          { midi: 68, startBeat: 0.5, durationBeats: 0.5, velocity: 74 },
          { midi: 66, startBeat: 1, durationBeats: 0.5, velocity: 72 },
          { midi: 64, startBeat: 1.5, durationBeats: 0.5, velocity: 70 },
          { midi: 66, startBeat: 2, durationBeats: 0.5, velocity: 74 },
          { midi: 68, startBeat: 2.5, durationBeats: 0.5, velocity: 78 },
          // Bar 2 (3..6): B4, G#4, F#4, E4, F#4, G#4
          { midi: 71, startBeat: 3, durationBeats: 0.5, velocity: 82 },
          { midi: 68, startBeat: 3.5, durationBeats: 0.5, velocity: 78 },
          { midi: 66, startBeat: 4, durationBeats: 0.5, velocity: 76 },
          { midi: 64, startBeat: 4.5, durationBeats: 0.5, velocity: 74 },
          { midi: 66, startBeat: 5, durationBeats: 0.5, velocity: 78 },
          { midi: 68, startBeat: 5.5, durationBeats: 0.5, velocity: 82 },
        ],
      },
      {
        name: 'Oboe (Echo)',
        gmProgram: 68,
        defaultInstrument: 'oboe',
        notes: [
          // Bar 3 (6..9): B4, G#4, B4, C#5, G#4, C#5
          { midi: 71, startBeat: 6, durationBeats: 0.5, velocity: 82 },
          { midi: 68, startBeat: 6.5, durationBeats: 0.5, velocity: 78 },
          { midi: 71, startBeat: 7, durationBeats: 0.5, velocity: 84 },
          { midi: 73, startBeat: 7.5, durationBeats: 0.5, velocity: 88 },
          { midi: 68, startBeat: 8, durationBeats: 0.5, velocity: 82 },
          { midi: 73, startBeat: 8.5, durationBeats: 0.5, velocity: 88 },
          // Bar 4 (9..12): B4, G#4, F#4, E4(1.5)
          { midi: 71, startBeat: 9, durationBeats: 0.5, velocity: 86 },
          { midi: 68, startBeat: 9.5, durationBeats: 0.5, velocity: 82 },
          { midi: 66, startBeat: 10, durationBeats: 0.5, velocity: 78 },
          { midi: 64, startBeat: 10.5, durationBeats: 1.5, velocity: 84 },
        ],
      },
      {
        name: 'Cello (Harmonic Pedal)',
        gmProgram: 42,
        defaultInstrument: 'cello',
        notes: [
          { midi: 40, startBeat: 0, durationBeats: 3, velocity: 68 },
          { midi: 40, startBeat: 3, durationBeats: 3, velocity: 70 },
          { midi: 44, startBeat: 6, durationBeats: 3, velocity: 72 },
          { midi: 40, startBeat: 9, durationBeats: 3, velocity: 74 },
        ],
      },
    ],
  },
  ...(import.meta.env?.DEV || import.meta.env?.VITE_MUSIKA_CATALOG_PREVIEW === '1' ? PILOT_REPERTOIRE : []),
];

export function getClassicalWorkById(id: string): ClassicalWork | undefined {
  return CLASSICAL_WORKS.find((w) => w.id === id);
}

export function getEraLabel(era: MusicalEra, lang: Language): string {
  const map: Record<MusicalEra, Record<Language, string>> = {
    baroque: { es: 'Barroco', eu: 'Barrokoa', en: 'Baroque' },
    classical: { es: 'Clasicismo', eu: 'Klasizismoa', en: 'Classical' },
    romantic: { es: 'Romanticismo', eu: 'Erromantizismoa', en: 'Romantic' },
    traditional: { es: 'Tradicional', eu: 'Tradizionala', en: 'Traditional' },
  };
  return map[era][lang];
}
