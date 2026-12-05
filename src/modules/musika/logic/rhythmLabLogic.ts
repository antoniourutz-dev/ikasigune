import type { Language, RhythmDuration, RhythmEvent } from '../types/music';
import { getMeasureCapacity, validateMeasureDuration } from '../music/theory';

export type DrumVoiceId = 'kick' | 'snare' | 'hihat' | 'clave' | 'woodblock' | 'taiko';

export interface DrumVoiceSpec {
  id: DrumVoiceId;
  name: Record<Language, string>;
  shortLabel: Record<Language, string>;
  colorClass: string;
  activeBorderClass: string;
}

export interface RhythmLabPreset {
  id: string;
  name: Record<Language, string>;
  bpm: number;
  steps: number;
  grid: boolean[][];
}

export interface RhythmMeasureChallenge {
  id: string;
  timeSignature: '2/4' | '3/4' | '4/4';
  prompt: Record<Language, string>;
  fixedEvents: RhythmEvent[];
  missingBeats: number;
  availableOptions: {
    id: string;
    duration: RhythmDuration;
    isRest?: boolean;
    beats: number;
    label: Record<Language, string>;
    symbol: string;
  }[];
}

export const RHYTHM_LAB_STEPS = 16;

export const DRUM_VOICES: DrumVoiceSpec[] = [
  {
    id: 'hihat',
    name: { es: 'Charles cerrado', eu: 'Hi-hat itxia', en: 'Closed Hi-Hat' },
    shortLabel: { es: 'Charles', eu: 'Hi-Hat', en: 'Hi-Hat' },
    colorClass: 'bg-rose-500',
    activeBorderClass: 'border-rose-400',
  },
  {
    id: 'clave',
    name: { es: 'Clave / Aro', eu: 'Klabea / Uztai', en: 'Rim / Clave' },
    shortLabel: { es: 'Clave', eu: 'Klabea', en: 'Clave' },
    colorClass: 'bg-fuchsia-500',
    activeBorderClass: 'border-fuchsia-400',
  },
  {
    id: 'woodblock',
    name: { es: 'Caja china', eu: 'Zurezko kaxa', en: 'Woodblock' },
    shortLabel: { es: 'Madera', eu: 'Zura', en: 'Wood' },
    colorClass: 'bg-sky-500',
    activeBorderClass: 'border-sky-400',
  },
  {
    id: 'snare',
    name: { es: 'Caja acústica', eu: 'Kaxa akustikoa', en: 'Acoustic Snare' },
    shortLabel: { es: 'Caja', eu: 'Kaxa', en: 'Snare' },
    colorClass: 'bg-amber-500',
    activeBorderClass: 'border-amber-400',
  },
  {
    id: 'taiko',
    name: { es: 'Tambor Taiko', eu: 'Taiko danborra', en: 'Taiko Drum' },
    shortLabel: { es: 'Taiko', eu: 'Taiko', en: 'Taiko' },
    colorClass: 'bg-emerald-500',
    activeBorderClass: 'border-emerald-400',
  },
  {
    id: 'kick',
    name: { es: 'Bombo', eu: 'Bonboa', en: 'Bass Kick' },
    shortLabel: { es: 'Bombo', eu: 'Bonboa', en: 'Kick' },
    colorClass: 'bg-orange-600',
    activeBorderClass: 'border-orange-400',
  },
];

export function createEmptyDrumGrid(
  voicesCount = DRUM_VOICES.length,
  steps = RHYTHM_LAB_STEPS
): boolean[][] {
  return Array.from({ length: voicesCount }, () => Array(steps).fill(false));
}

function buildPatternGrid(hits: Partial<Record<DrumVoiceId, number[]>>): boolean[][] {
  const grid = createEmptyDrumGrid();
  DRUM_VOICES.forEach((voice, rowIdx) => {
    const steps = hits[voice.id] ?? [];
    for (const s of steps) {
      if (s >= 0 && s < RHYTHM_LAB_STEPS) {
        grid[rowIdx][s] = true;
      }
    }
  });
  return grid;
}

export const RHYTHM_LAB_PRESETS: RhythmLabPreset[] = [
  {
    id: 'rock-basic',
    name: { es: 'Rock básico 4/4', eu: 'Rock oinarrizkoa 4/4', en: 'Basic Rock 4/4' },
    bpm: 104,
    steps: 16,
    grid: buildPatternGrid({
      hihat: [0, 2, 4, 6, 8, 10, 12, 14],
      snare: [4, 12],
      kick: [0, 8, 10],
    }),
  },
  {
    id: 'pop-syncopated',
    name: { es: 'Pop sincopado', eu: 'Pop sinkopatua', en: 'Syncopated Pop' },
    bpm: 112,
    steps: 16,
    grid: buildPatternGrid({
      hihat: [0, 2, 4, 6, 8, 10, 12, 14],
      clave: [3, 6, 11, 14],
      snare: [4, 12],
      kick: [0, 6, 8, 14],
    }),
  },
  {
    id: 'latin-clave',
    name: { es: 'Ritmo latino (Clave)', eu: 'Erritmo latinoa (Klabea)', en: 'Latin Clave Groove' },
    bpm: 100,
    steps: 16,
    grid: buildPatternGrid({
      clave: [0, 3, 6, 10, 12],
      woodblock: [2, 8, 14],
      taiko: [0, 6, 12],
      kick: [0, 6, 8, 14],
    }),
  },
  {
    id: 'school-march',
    name: { es: 'Marcha rítmica', eu: 'Martxa erritmikoa', en: 'Marching Cadence' },
    bpm: 118,
    steps: 16,
    grid: buildPatternGrid({
      hihat: [0, 4, 8, 12],
      snare: [0, 2, 3, 4, 8, 10, 11, 12, 14],
      taiko: [4, 12],
      kick: [0, 4, 8, 12],
    }),
  },
  {
    id: 'funk-groove',
    name: { es: 'Groove en semicorcheas', eu: 'Groove hamaseirenekoetan', en: '16th-Note Groove' },
    bpm: 96,
    steps: 16,
    grid: buildPatternGrid({
      hihat: [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14],
      woodblock: [7, 15],
      snare: [4, 9, 12],
      kick: [0, 2, 10, 11],
    }),
  },
];

export function cloneDrumGrid(grid: boolean[][]): boolean[][] {
  return grid.map((row) => [...row]);
}

export function toggleDrumPad(grid: boolean[][], row: number, step: number): boolean[][] {
  const next = cloneDrumGrid(grid);
  if (next[row] && step >= 0 && step < next[row].length) {
    next[row][step] = !next[row][step];
  }
  return next;
}

export function countActiveHits(grid: boolean[][]): number {
  return grid.reduce(
    (sum, row) => sum + row.reduce((rSum, cell) => rSum + (cell ? 1 : 0), 0),
    0
  );
}

/**
 * Computes step duration in ms, supporting subtle swing feel on odd 16th-note subdivisions.
 */
export function getStepIntervalMs(bpm: number, stepIndex: number, swingEnabled: boolean): number {
  const safeBpm = Math.max(50, Math.min(180, bpm));
  const baseMs = 60000 / safeBpm / 4;
  if (!swingEnabled) return baseMs;
  return stepIndex % 2 === 0 ? baseMs * 1.18 : baseMs * 0.82;
}

export const RHYTHM_CHALLENGE_OPTIONS: RhythmMeasureChallenge['availableOptions'] = [
  {
    id: 'eighth',
    duration: '8',
    beats: 0.5,
    symbol: '♪',
    label: { es: 'Corchea (½)', eu: 'Kortxea (½)', en: 'Eighth (½)' },
  },
  {
    id: 'quarter',
    duration: 'q',
    beats: 1,
    symbol: '♩',
    label: { es: 'Negra (1)', eu: 'Beltza (1)', en: 'Quarter (1)' },
  },
  {
    id: 'quarter-rest',
    duration: 'q',
    isRest: true,
    beats: 1,
    symbol: '𝄽',
    label: { es: 'Silencio negra (1)', eu: 'Isilune beltza (1)', en: 'Quarter rest (1)' },
  },
  {
    id: 'dotted-quarter',
    duration: 'qd',
    beats: 1.5,
    symbol: '♩.',
    label: { es: 'Negra con puntillo (1½)', eu: 'Beltz puntuduna (1½)', en: 'Dotted quarter (1½)' },
  },
  {
    id: 'half',
    duration: 'h',
    beats: 2,
    symbol: '𝅗𝅥',
    label: { es: 'Blanca (2)', eu: 'Zuria (2)', en: 'Half note (2)' },
  },
];

export const RHYTHM_MEASURE_CHALLENGES: RhythmMeasureChallenge[] = [
  {
    id: 'ch-4-4-one-beat',
    timeSignature: '4/4',
    prompt: {
      es: 'Completa este compás de 4/4: ya tienes 3 pulsos, añade la figura que falta.',
      eu: 'Osatu 4/4 konpas hau: 3 pultsu dituzu, gehitu falta den irudia.',
      en: 'Complete this 4/4 bar: 3 beats are filled, add the missing value.',
    },
    fixedEvents: [
      { duration: 'q', beats: 1, beatOffset: 0 },
      { duration: '8', beats: 0.5, beatOffset: 1, beamGroup: 1 },
      { duration: '8', beats: 0.5, beatOffset: 1.5, beamGroup: 1 },
      { duration: 'q', beats: 1, beatOffset: 2 },
    ],
    missingBeats: 1,
    availableOptions: RHYTHM_CHALLENGE_OPTIONS,
  },
  {
    id: 'ch-4-4-two-beats',
    timeSignature: '4/4',
    prompt: {
      es: 'Compás de 4/4 a mitad: añade una o varias figuras que sumen exactamente 2 pulsos.',
      eu: '4/4 konpasa erdibidean: gehitu zehazki 2 pultsu batzen dituzten irudiak.',
      en: 'Half-filled 4/4 bar: add one or more figures totaling exactly 2 beats.',
    },
    fixedEvents: [
      { duration: 'q', beats: 1, beatOffset: 0 },
      { duration: 'q', beats: 1, beatOffset: 1 },
    ],
    missingBeats: 2,
    availableOptions: RHYTHM_CHALLENGE_OPTIONS,
  },
  {
    id: 'ch-3-4-waltz',
    timeSignature: '3/4',
    prompt: {
      es: 'Compás de vals (3/4): falta exactamente 1 pulso y medio para cerrar el compás.',
      eu: 'Bals konpasa (3/4): zehazki 1,5 pultsu falta dira konpasa ixteko.',
      en: 'Waltz meter (3/4): exactly 1.5 beats are missing to close the measure.',
    },
    fixedEvents: [
      { duration: 'q', beats: 1, beatOffset: 0 },
      { duration: '8', beats: 0.5, beatOffset: 1 },
    ],
    missingBeats: 1.5,
    availableOptions: RHYTHM_CHALLENGE_OPTIONS,
  },
  {
    id: 'ch-2-4-march',
    timeSignature: '2/4',
    prompt: {
      es: 'Compás binario (2/4): añade la duración exacta para completar los 2 pulsos.',
      eu: 'Konpas bitarra (2/4): gehitu iraupen zehatza 2 pultsuak osatzeko.',
      en: 'Duple meter (2/4): add the exact duration to reach 2 beats.',
    },
    fixedEvents: [
      { duration: 'q', beats: 1, beatOffset: 0 },
      { duration: '8', beats: 0.5, beatOffset: 1 },
    ],
    missingBeats: 0.5,
    availableOptions: RHYTHM_CHALLENGE_OPTIONS,
  },
  {
    id: 'ch-4-4-sync',
    timeSignature: '4/4',
    prompt: {
      es: 'Cierra este compás de 4/4 con 2,5 pulsos restantes combinando las figuras que prefieras.',
      eu: 'Itxi 4/4 konpas hau falta diren 2,5 pultsuak nahi dituzun irudiekin konbinatuz.',
      en: 'Close this 4/4 bar with 2.5 remaining beats using any valid combination.',
    },
    fixedEvents: [{ duration: 'qd', beats: 1.5, beatOffset: 0 }],
    missingBeats: 2.5,
    availableOptions: RHYTHM_CHALLENGE_OPTIONS,
  },
];

/**
 * Combines fixed challenge events with student-added figures and validates measure completeness.
 */
export function evaluateMeasureCompletion(
  challenge: RhythmMeasureChallenge,
  addedOptionIds: string[]
): {
  combinedEvents: RhythmEvent[];
  totalBeats: number;
  expectedBeats: number;
  remainingBeats: number;
  status: 'incomplete' | 'complete' | 'overflow';
} {
  const optionMap = new Map(challenge.availableOptions.map((o) => [o.id, o]));
  let cursor = challenge.fixedEvents.reduce((sum, ev) => sum + ev.beats, 0);
  const addedEvents: RhythmEvent[] = [];

  for (const id of addedOptionIds) {
    const opt = optionMap.get(id);
    if (!opt) continue;
    addedEvents.push({
      duration: opt.duration,
      isRest: opt.isRest,
      beats: opt.beats,
      beatOffset: cursor,
    });
    cursor += opt.beats;
  }

  const combinedEvents = [...challenge.fixedEvents, ...addedEvents];
  const expectedBeats = getMeasureCapacity(challenge.timeSignature);
  const validation = validateMeasureDuration(combinedEvents, challenge.timeSignature);
  const remainingBeats = Math.round((expectedBeats - validation.totalBeats) * 100) / 100;

  let status: 'incomplete' | 'complete' | 'overflow' = 'incomplete';
  if (validation.valid) {
    status = 'complete';
  } else if (validation.totalBeats > expectedBeats + 1e-6) {
    status = 'overflow';
  }

  return {
    combinedEvents,
    totalBeats: Math.round(validation.totalBeats * 100) / 100,
    expectedBeats,
    remainingBeats,
    status,
  };
}
