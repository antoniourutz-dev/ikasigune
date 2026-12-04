import type {
  AccidentalType,
  ClefType,
  MusicalNote,
  NotationSystem,
  PitchClass,
  RhythmDuration,
  RhythmEvaluationResult,
  RhythmEvent,
  RhythmPattern,
  TapEvaluationItem,
} from '../types/music';

export const PITCH_CLASSES: PitchClass[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

const SEMITONE_MAP: Record<PitchClass, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const LATIN_NAMES: Record<PitchClass, string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};

const ACCIDENTAL_SYMBOLS: Record<AccidentalType, string> = {
  '': '',
  '#': '♯',
  b: '♭',
};

export function noteToMidi(note: MusicalNote): number {
  const accOffset = note.accidental === '#' ? 1 : note.accidental === 'b' ? -1 : 0;
  return (note.octave + 1) * 12 + SEMITONE_MAP[note.pitchClass] + accOffset;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function noteToToneString(note: MusicalNote): string {
  return `${note.pitchClass}${note.accidental}${note.octave}`;
}

export function noteToVexKey(note: MusicalNote): string {
  return `${note.pitchClass.toLowerCase()}${note.accidental}/${note.octave}`;
}

export function formatPitchClass(
  pitchClass: PitchClass,
  notation: NotationSystem,
  accidental: AccidentalType = ''
): string {
  const base = notation === 'latin' ? LATIN_NAMES[pitchClass] : pitchClass;
  return `${base}${ACCIDENTAL_SYMBOLS[accidental]}`;
}

export function formatNoteName(
  note: MusicalNote,
  notation: NotationSystem,
  includeOctave = false
): string {
  const name = formatPitchClass(note.pitchClass, notation, note.accidental);
  return includeOctave ? `${name}${note.octave}` : name;
}

export function noteKeyId(note: MusicalNote): string {
  return `${note.pitchClass}${note.accidental}${note.octave}`;
}

/**
 * Returns the diatonic step index relative to C0 (C0 = 0, D0 = 1, ..., C4 = 28).
 */
export function noteToDiatonicStep(note: MusicalNote): number {
  return note.octave * 7 + PITCH_CLASSES.indexOf(note.pitchClass);
}

export function diatonicStepToNote(step: number, accidental: AccidentalType = ''): MusicalNote {
  const octave = Math.floor(step / 7);
  const idx = ((step % 7) + 7) % 7;
  return {
    pitchClass: PITCH_CLASSES[idx],
    accidental,
    octave,
  };
}

/**
 * Diatonic step of the bottom line of the 5-line staff for each clef:
 * - Treble: E4 (4*7 + 2 = 30)
 * - Bass: G2 (2*7 + 4 = 18)
 * - Alto (C clef on middle line): F3 (3*7 + 3 = 24)
 */
export function getClefBottomLineStep(clef: ClefType): number {
  if (clef === 'bass') return 18; // G2
  if (clef === 'alto') return 24; // F3
  return 30; // E4
}

/**
 * Staff position index where 0 = bottom line, 1 = first space, ..., 8 = top line.
 * Negative values are below the bottom line (e.g. -2 = C4 in treble).
 */
export function getStaffPosition(note: MusicalNote, clef: ClefType): number {
  return noteToDiatonicStep(note) - getClefBottomLineStep(clef);
}

export function staffPositionToNote(position: number, clef: ClefType): MusicalNote {
  return diatonicStepToNote(getClefBottomLineStep(clef) + position);
}

export function getNotePoolForClef(clef: ClefType, level: 1 | 2 | 3): MusicalNote[] {
  const bottom = getClefBottomLineStep(clef);
  let minOffset = -2;
  let maxOffset = 8;

  if (level === 1) {
    // 5-note beginner range inside/near staff
    minOffset = clef === 'treble' ? -2 : 0; // C4..G4 for treble, G2..D3 for bass
    maxOffset = clef === 'treble' ? 4 : 6;
  } else if (level === 2) {
    // Full staff plus one ledger line below/above
    minOffset = -2;
    maxOffset = 9;
  } else {
    // Extended range with accidentals
    minOffset = -3;
    maxOffset = 10;
  }

  const notes: MusicalNote[] = [];
  for (let offset = minOffset; offset <= maxOffset; offset++) {
    const base = diatonicStepToNote(bottom + offset);
    notes.push(base);
    if (level === 3 && (base.pitchClass === 'F' || base.pitchClass === 'C' || base.pitchClass === 'G')) {
      notes.push({ ...base, accidental: '#' });
    }
    if (level === 3 && (base.pitchClass === 'B' || base.pitchClass === 'E')) {
      notes.push({ ...base, accidental: 'b' });
    }
  }
  return notes;
}

export interface IntervalDefinition {
  id: string;
  diatonicSteps: number;
  semitones: number;
  labelKey: string;
}

export const INTERVALS: IntervalDefinition[] = [
  { id: 'M2', diatonicSteps: 1, semitones: 2, labelKey: 'music.intervals.M2' },
  { id: 'm3', diatonicSteps: 2, semitones: 3, labelKey: 'music.intervals.m3' },
  { id: 'M3', diatonicSteps: 2, semitones: 4, labelKey: 'music.intervals.M3' },
  { id: 'P4', diatonicSteps: 3, semitones: 5, labelKey: 'music.intervals.P4' },
  { id: 'P5', diatonicSteps: 4, semitones: 7, labelKey: 'music.intervals.P5' },
  { id: 'M6', diatonicSteps: 5, semitones: 9, labelKey: 'music.intervals.M6' },
  { id: 'P8', diatonicSteps: 7, semitones: 12, labelKey: 'music.intervals.P8' },
];

export function transposeNoteBySemitones(note: MusicalNote, semitones: number): MusicalNote {
  const targetMidi = noteToMidi(note) + semitones;
  const octave = Math.floor(targetMidi / 12) - 1;
  const pcMod = ((targetMidi % 12) + 12) % 12;
  const chromaticMap: { pitchClass: PitchClass; accidental: AccidentalType }[] = [
    { pitchClass: 'C', accidental: '' },
    { pitchClass: 'C', accidental: '#' },
    { pitchClass: 'D', accidental: '' },
    { pitchClass: 'E', accidental: 'b' },
    { pitchClass: 'E', accidental: '' },
    { pitchClass: 'F', accidental: '' },
    { pitchClass: 'F', accidental: '#' },
    { pitchClass: 'G', accidental: '' },
    { pitchClass: 'A', accidental: 'b' },
    { pitchClass: 'A', accidental: '' },
    { pitchClass: 'B', accidental: 'b' },
    { pitchClass: 'B', accidental: '' },
  ];
  return {
    ...chromaticMap[pcMod],
    octave,
  };
}

/**
 * Musically accurate diatonic interval spelling.
 * For example: E4 + M3 (2 diatonic steps, 4 semitones) => G#4 (never Ab4).
 * F4 + P4 (3 diatonic steps, 5 semitones) => Bb4 (never A#4).
 */
export function spellIntervalNote(
  root: MusicalNote,
  diatonicSteps: number,
  semitones: number
): MusicalNote {
  const targetMidi = noteToMidi(root) + semitones;
  const targetDiatonic = diatonicStepToNote(noteToDiatonicStep(root) + diatonicSteps);
  const naturalMidi = noteToMidi(targetDiatonic);
  const diff = targetMidi - naturalMidi;

  if (diff === 0) return targetDiatonic;
  if (diff === 1) return { ...targetDiatonic, accidental: '#' };
  if (diff === -1) return { ...targetDiatonic, accidental: 'b' };

  // Fallback for double sharps/flats not represented in AccidentalType
  return transposeNoteBySemitones(root, semitones);
}

export type TriadQuality = 'major' | 'minor' | 'diminished' | 'augmented';

export function buildTriad(root: MusicalNote, quality: TriadQuality): MusicalNote[] {
  const thirdSemitones = quality === 'major' || quality === 'augmented' ? 4 : 3;
  const fifthSemitones =
    quality === 'diminished' ? 6 : quality === 'augmented' ? 8 : 7;
  return [
    root,
    spellIntervalNote(root, 2, thirdSemitones),
    spellIntervalNote(root, 4, fifthSemitones),
  ];
}

export type ScaleType = 'major' | 'natural-minor' | 'pentatonic-major';

export interface ScaleDefinition {
  id: ScaleType;
  labelKey: string;
  formula: string;
  steps: { diatonic: number; semitones: number }[];
}

export const SCALE_DEFINITIONS: Record<ScaleType, ScaleDefinition> = {
  major: {
    id: 'major',
    labelKey: 'architect.scaleMajor',
    formula: 'T – T – S – T – T – T – S',
    steps: [
      { diatonic: 0, semitones: 0 },
      { diatonic: 1, semitones: 2 },
      { diatonic: 2, semitones: 4 },
      { diatonic: 3, semitones: 5 },
      { diatonic: 4, semitones: 7 },
      { diatonic: 5, semitones: 9 },
      { diatonic: 6, semitones: 11 },
      { diatonic: 7, semitones: 12 },
    ],
  },
  'natural-minor': {
    id: 'natural-minor',
    labelKey: 'architect.scaleMinor',
    formula: 'T – S – T – T – S – T – T',
    steps: [
      { diatonic: 0, semitones: 0 },
      { diatonic: 1, semitones: 2 },
      { diatonic: 2, semitones: 3 },
      { diatonic: 3, semitones: 5 },
      { diatonic: 4, semitones: 7 },
      { diatonic: 5, semitones: 8 },
      { diatonic: 6, semitones: 10 },
      { diatonic: 7, semitones: 12 },
    ],
  },
  'pentatonic-major': {
    id: 'pentatonic-major',
    labelKey: 'architect.scalePentatonic',
    formula: 'T – T – 3m – T – 3m',
    steps: [
      { diatonic: 0, semitones: 0 },
      { diatonic: 1, semitones: 2 },
      { diatonic: 2, semitones: 4 },
      { diatonic: 4, semitones: 7 },
      { diatonic: 5, semitones: 9 },
      { diatonic: 7, semitones: 12 },
    ],
  },
};

export function buildScale(root: MusicalNote, scaleType: ScaleType): MusicalNote[] {
  const def = SCALE_DEFINITIONS[scaleType];
  return def.steps.map((s) => spellIntervalNote(root, s.diatonic, s.semitones));
}

export interface KeySignatureDef {
  vexKey: string; // 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb'
  majorRoot: { pitchClass: PitchClass; accidental: AccidentalType };
  minorRoot: { pitchClass: PitchClass; accidental: AccidentalType };
  accidentalsCount: number;
  accidentalType: AccidentalType;
  alteredPitchClasses: string[];
}

export const KEY_SIGNATURES: KeySignatureDef[] = [
  {
    vexKey: 'C',
    majorRoot: { pitchClass: 'C', accidental: '' },
    minorRoot: { pitchClass: 'A', accidental: '' },
    accidentalsCount: 0,
    accidentalType: '',
    alteredPitchClasses: [],
  },
  {
    vexKey: 'G',
    majorRoot: { pitchClass: 'G', accidental: '' },
    minorRoot: { pitchClass: 'E', accidental: '' },
    accidentalsCount: 1,
    accidentalType: '#',
    alteredPitchClasses: ['F#'],
  },
  {
    vexKey: 'D',
    majorRoot: { pitchClass: 'D', accidental: '' },
    minorRoot: { pitchClass: 'B', accidental: '' },
    accidentalsCount: 2,
    accidentalType: '#',
    alteredPitchClasses: ['F#', 'C#'],
  },
  {
    vexKey: 'A',
    majorRoot: { pitchClass: 'A', accidental: '' },
    minorRoot: { pitchClass: 'F', accidental: '#' },
    accidentalsCount: 3,
    accidentalType: '#',
    alteredPitchClasses: ['F#', 'C#', 'G#'],
  },
  {
    vexKey: 'F',
    majorRoot: { pitchClass: 'F', accidental: '' },
    minorRoot: { pitchClass: 'D', accidental: '' },
    accidentalsCount: 1,
    accidentalType: 'b',
    alteredPitchClasses: ['Bb'],
  },
  {
    vexKey: 'Bb',
    majorRoot: { pitchClass: 'B', accidental: 'b' },
    minorRoot: { pitchClass: 'G', accidental: '' },
    accidentalsCount: 2,
    accidentalType: 'b',
    alteredPitchClasses: ['Bb', 'Eb'],
  },
  {
    vexKey: 'Eb',
    majorRoot: { pitchClass: 'E', accidental: 'b' },
    minorRoot: { pitchClass: 'C', accidental: '' },
    accidentalsCount: 3,
    accidentalType: 'b',
    alteredPitchClasses: ['Bb', 'Eb', 'Ab'],
  },
];

export const DURATION_BEATS: Record<RhythmDuration, number> = {
  w: 4,
  hd: 3,
  h: 2,
  qd: 1.5,
  q: 1,
  '8': 0.5,
  '16': 0.25,
};

export function getMeasureCapacity(timeSignature: '2/4' | '3/4' | '4/4' | '6/8'): number {
  switch (timeSignature) {
    case '2/4':
      return 2;
    case '3/4':
      return 3;
    case '4/4':
      return 4;
    case '6/8':
      return 3; // 6 eighth notes = 3 quarter-note beats
  }
}

export function validateMeasureDuration(
  events: Pick<RhythmEvent, 'beats'>[],
  timeSignature: '2/4' | '3/4' | '4/4' | '6/8'
): { valid: boolean; totalBeats: number; expectedBeats: number } {
  const expectedBeats = getMeasureCapacity(timeSignature);
  const totalBeats = events.reduce((sum, ev) => sum + ev.beats, 0);
  return {
    valid: Math.abs(totalBeats - expectedBeats) < 1e-6,
    totalBeats,
    expectedBeats,
  };
}

/**
 * Rhythmic building blocks used in Rhythm Dictation (each block cleanly spans 1 or 2 beats).
 */
export interface RhythmBlock {
  id: string;
  labelKey: string;
  beats: number;
  events: { duration: RhythmDuration; isRest?: boolean; beats: number }[];
}

export const RHYTHM_BLOCKS: RhythmBlock[] = [
  {
    id: 'quarter',
    labelKey: 'rhythm.blocks.quarter',
    beats: 1,
    events: [{ duration: 'q', beats: 1 }],
  },
  {
    id: 'two-eighths',
    labelKey: 'rhythm.blocks.twoEighths',
    beats: 1,
    events: [
      { duration: '8', beats: 0.5 },
      { duration: '8', beats: 0.5 },
    ],
  },
  {
    id: 'quarter-rest',
    labelKey: 'rhythm.blocks.quarterRest',
    beats: 1,
    events: [{ duration: 'q', isRest: true, beats: 1 }],
  },
  {
    id: 'half',
    labelKey: 'rhythm.blocks.half',
    beats: 2,
    events: [{ duration: 'h', beats: 2 }],
  },
  {
    id: 'dotted-quarter-eighth',
    labelKey: 'rhythm.blocks.dottedQuarterEighth',
    beats: 2,
    events: [
      { duration: 'qd', beats: 1.5 },
      { duration: '8', beats: 0.5 },
    ],
  },
];

export function blocksToRhythmEvents(blocks: RhythmBlock[]): RhythmEvent[] {
  const result: RhythmEvent[] = [];
  let cursor = 0;
  let beamGroupCounter = 1;
  for (const block of blocks) {
    const groupId =
      block.events.length > 1 && block.events.every((e) => e.duration === '8' && !e.isRest)
        ? beamGroupCounter++
        : undefined;
    for (const ev of block.events) {
      result.push({
        duration: ev.duration,
        isRest: ev.isRest,
        beatOffset: cursor,
        beats: ev.beats,
        beamGroup: groupId,
      });
      cursor += ev.beats;
    }
  }
  return result;
}

export function generateRandomRhythmBlocks(
  timeSignature: '2/4' | '3/4' | '4/4',
  level: 1 | 2 | 3
): RhythmBlock[] {
  const targetBeats = getMeasureCapacity(timeSignature);
  const allowed = RHYTHM_BLOCKS.filter((b) => {
    if (level === 1) return b.id === 'quarter' || b.id === 'two-eighths' || b.id === 'half';
    if (level === 2) return b.id !== 'dotted-quarter-eighth';
    return true;
  });

  const chosen: RhythmBlock[] = [];
  let remaining = targetBeats;
  let guard = 0;
  while (remaining > 0.001 && guard < 20) {
    guard++;
    const fitting = allowed.filter((b) => b.beats <= remaining + 0.001);
    const filtered =
      chosen.length === 0
        ? fitting.filter((b) => b.id !== 'quarter-rest')
        : fitting;
    const pool = filtered.length > 0 ? filtered : fitting;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    chosen.push(pick);
    remaining -= pick.beats;
  }
  return chosen;
}

export interface MeasurePuzzleOption {
  id: string;
  duration: RhythmDuration;
  isRest?: boolean;
  beats: number;
  labelKey: string;
}

export const MEASURE_PUZZLE_FIGURES: MeasurePuzzleOption[] = [
  { id: 'eighth', duration: '8', beats: 0.5, labelKey: 'surgeon.figures.eighth' },
  { id: 'quarter', duration: 'q', beats: 1, labelKey: 'surgeon.figures.quarter' },
  { id: 'dotted-quarter', duration: 'qd', beats: 1.5, labelKey: 'surgeon.figures.dottedQuarter' },
  { id: 'half', duration: 'h', beats: 2, labelKey: 'surgeon.figures.half' },
  { id: 'dotted-half', duration: 'hd', beats: 3, labelKey: 'surgeon.figures.dottedHalf' },
  { id: 'quarter-rest', duration: 'q', isRest: true, beats: 1, labelKey: 'surgeon.figures.quarterRest' },
];

export interface MeasureSurgeonPuzzle {
  mode: 'complete-bar' | 'identify-meter';
  timeSignature: '2/4' | '3/4' | '4/4' | '6/8';
  existingEvents: RhythmEvent[];
  missingBeats: number;
  correctOptionId: string;
  optionIds: string[];
  /** Complete events once repaired (for audio preview after solving) */
  repairedEvents: RhythmEvent[];
}

export function generateMeasureSurgeonPuzzle(
  mode: 'complete-bar' | 'identify-meter',
  level: 1 | 2 | 3
): MeasureSurgeonPuzzle {
  if (mode === 'identify-meter') {
    const templates: {
      ts: '2/4' | '3/4' | '4/4' | '6/8';
      events: { duration: RhythmDuration; beats: number; isRest?: boolean; beamGroup?: number }[];
    }[] = [
      {
        ts: '2/4',
        events: [
          { duration: 'q', beats: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
        ],
      },
      {
        ts: '2/4',
        events: [
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: 'q', beats: 1 },
        ],
      },
      {
        ts: '3/4',
        events: [
          { duration: 'h', beats: 2 },
          { duration: 'q', beats: 1 },
        ],
      },
      {
        ts: '3/4',
        events: [
          { duration: 'q', beats: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: 'q', beats: 1 },
        ],
      },
      {
        ts: '4/4',
        events: [
          { duration: 'q', beats: 1 },
          { duration: 'q', beats: 1 },
          { duration: 'h', beats: 2 },
        ],
      },
      {
        ts: '4/4',
        events: [
          { duration: 'qd', beats: 1.5 },
          { duration: '8', beats: 0.5 },
          { duration: 'q', beats: 1 },
          { duration: 'q', beats: 1 },
        ],
      },
      {
        ts: '6/8',
        events: [
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: '8', beats: 0.5, beamGroup: 1 },
          { duration: 'qd', beats: 1.5 },
        ],
      },
      {
        ts: '6/8',
        events: [
          { duration: 'qd', beats: 1.5 },
          { duration: '8', beats: 0.5, beamGroup: 2 },
          { duration: '8', beats: 0.5, beamGroup: 2 },
          { duration: '8', beats: 0.5, beamGroup: 2 },
        ],
      },
    ];
    const pool = level === 1 ? templates.filter((t) => t.ts !== '6/8') : templates;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    let cursor = 0;
    const evs: RhythmEvent[] = pick.events.map((e) => {
      const out: RhythmEvent = { ...e, beatOffset: cursor };
      cursor += e.beats;
      return out;
    });
    return {
      mode: 'identify-meter',
      timeSignature: pick.ts,
      existingEvents: evs,
      missingBeats: 0,
      correctOptionId: pick.ts,
      optionIds: ['2/4', '3/4', '4/4', '6/8'],
      repairedEvents: evs,
    };
  }

  // 'complete-bar' mode: build an incomplete measure where exactly ONE figure seals it
  const specs: {
    ts: '2/4' | '3/4' | '4/4' | '6/8';
    prefix: { duration: RhythmDuration; beats: number; isRest?: boolean; beamGroup?: number }[];
    answerId: string;
    minLevel: 1 | 2 | 3;
  }[] = [
    {
      ts: '4/4',
      prefix: [
        { duration: 'q', beats: 1 },
        { duration: 'q', beats: 1 },
        { duration: 'q', beats: 1 },
      ],
      answerId: 'quarter',
      minLevel: 1,
    },
    {
      ts: '4/4',
      prefix: [
        { duration: 'h', beats: 2 },
      ],
      answerId: 'half',
      minLevel: 1,
    },
    {
      ts: '3/4',
      prefix: [
        { duration: 'q', beats: 1 },
        { duration: '8', beats: 0.5, beamGroup: 1 },
        { duration: '8', beats: 0.5, beamGroup: 1 },
      ],
      answerId: 'quarter',
      minLevel: 1,
    },
    {
      ts: '2/4',
      prefix: [
        { duration: 'q', beats: 1 },
      ],
      answerId: 'quarter',
      minLevel: 1,
    },
    {
      ts: '4/4',
      prefix: [
        { duration: 'q', beats: 1 },
      ],
      answerId: 'dotted-half',
      minLevel: 2,
    },
    {
      ts: '3/4',
      prefix: [
        { duration: 'q', beats: 1 },
      ],
      answerId: 'half',
      minLevel: 1,
    },
    {
      ts: '4/4',
      prefix: [
        { duration: 'h', beats: 2 },
        { duration: 'q', beats: 1 },
        { duration: '8', beats: 0.5 },
      ],
      answerId: 'eighth',
      minLevel: 2,
    },
    {
      ts: '3/4',
      prefix: [
        { duration: 'qd', beats: 1.5 },
        { duration: 'q', beats: 1 },
      ],
      answerId: 'eighth',
      minLevel: 2,
    },
    {
      ts: '6/8',
      prefix: [
        { duration: '8', beats: 0.5, beamGroup: 1 },
        { duration: '8', beats: 0.5, beamGroup: 1 },
        { duration: '8', beats: 0.5, beamGroup: 1 },
      ],
      answerId: 'dotted-quarter',
      minLevel: 2,
    },
    {
      ts: '4/4',
      prefix: [
        { duration: 'q', beats: 1 },
        { duration: '8', beats: 0.5, beamGroup: 1 },
        { duration: '8', beats: 0.5, beamGroup: 1 },
        { duration: '8', beats: 0.5 },
      ],
      answerId: 'dotted-quarter',
      minLevel: 3,
    },
  ];

  const eligible = specs.filter((s) => s.minLevel <= level);
  const pick = eligible[Math.floor(Math.random() * eligible.length)];
  const answerFig = MEASURE_PUZZLE_FIGURES.find((f) => f.id === pick.answerId)!;

  let cursor = 0;
  const existingEvents: RhythmEvent[] = pick.prefix.map((e) => {
    const out: RhythmEvent = { ...e, beatOffset: cursor };
    cursor += e.beats;
    return out;
  });

  const repairedEvents: RhythmEvent[] = [
    ...existingEvents,
    {
      duration: answerFig.duration,
      isRest: answerFig.isRest,
      beats: answerFig.beats,
      beatOffset: cursor,
    },
  ];

  // Pick 3 distinct distractor figures with DIFFERENT beat values from the correct answer
  const distractors = MEASURE_PUZZLE_FIGURES.filter(
    (f) => f.beats !== answerFig.beats
  )
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((f) => f.id);

  const optionIds = [answerFig.id, ...distractors].sort(() => Math.random() - 0.5);

  return {
    mode: 'complete-bar',
    timeSignature: pick.ts,
    existingEvents,
    missingBeats: answerFig.beats,
    correctOptionId: answerFig.id,
    optionIds,
    repairedEvents,
  };
}

export interface MelodyDetectiveRound {
  clef: ClefType;
  writtenNotes: MusicalNote[];
  playedNotes: MusicalNote[];
  sabotagedIndex: number;
  direction: 'higher' | 'lower';
}

export function generateMelodyDetectiveRound(
  clef: ClefType,
  level: 1 | 2 | 3
): MelodyDetectiveRound {
  const pool = getNotePoolForClef(clef, 1).filter((n) => n.accidental === '');
  // Build a pleasant 4-note conjunct melody
  const startIdx = Math.floor(Math.random() * pool.length);
  const writtenNotes: MusicalNote[] = [pool[startIdx]];
  let currentIdx = startIdx;

  for (let i = 1; i < 4; i++) {
    const stepChoices = [-2, -1, 1, 2].filter(
      (d) => currentIdx + d >= 0 && currentIdx + d < pool.length
    );
    const delta = stepChoices[Math.floor(Math.random() * stepChoices.length)];
    currentIdx += delta;
    writtenNotes.push(pool[currentIdx]);
  }

  const sabotagedIndex = Math.floor(Math.random() * 4);
  const original = writtenNotes[sabotagedIndex];
  const shiftSemitones =
    level === 1
      ? Math.random() > 0.5
        ? 4
        : -4
      : level === 2
        ? Math.random() > 0.5
          ? 2
          : -2
        : Math.random() > 0.5
          ? 1
          : -1;

  const sabotagedNote = transposeNoteBySemitones(original, shiftSemitones);
  const playedNotes = writtenNotes.map((n, i) =>
    i === sabotagedIndex ? sabotagedNote : n
  );

  return {
    clef,
    writtenNotes,
    playedNotes,
    sabotagedIndex,
    direction: noteToMidi(sabotagedNote) > noteToMidi(original) ? 'higher' : 'lower',
  };
}

export const PERFORMANCE_PATTERNS: RhythmPattern[] = [
  {
    id: 'perf-4-4-basic',
    timeSignature: '4/4',
    level: 1,
    totalBeats: 4,
    events: blocksToRhythmEvents([
      RHYTHM_BLOCKS[0],
      RHYTHM_BLOCKS[0],
      RHYTHM_BLOCKS[1],
      RHYTHM_BLOCKS[0],
    ]),
  },
  {
    id: 'perf-4-4-rests',
    timeSignature: '4/4',
    level: 1,
    totalBeats: 4,
    events: blocksToRhythmEvents([
      RHYTHM_BLOCKS[0],
      RHYTHM_BLOCKS[2],
      RHYTHM_BLOCKS[1],
      RHYTHM_BLOCKS[0],
    ]),
  },
  {
    id: 'perf-3-4-waltz',
    timeSignature: '3/4',
    level: 2,
    totalBeats: 3,
    events: blocksToRhythmEvents([
      RHYTHM_BLOCKS[0],
      RHYTHM_BLOCKS[1],
      RHYTHM_BLOCKS[0],
    ]),
  },
  {
    id: 'perf-4-4-dotted',
    timeSignature: '4/4',
    level: 3,
    totalBeats: 4,
    events: blocksToRhythmEvents([
      RHYTHM_BLOCKS[4],
      RHYTHM_BLOCKS[1],
      RHYTHM_BLOCKS[0],
    ]),
  },
  {
    id: 'perf-2-4-march',
    timeSignature: '2/4',
    level: 2,
    totalBeats: 2,
    events: blocksToRhythmEvents([RHYTHM_BLOCKS[1], RHYTHM_BLOCKS[0]]),
  },
];

/**
 * Evaluates user tap timestamps (ms relative to pattern beat 0) against expected non-rest beats.
 * Applies user latency calibration offset (subtracted from actual tap time).
 */
export function evaluateRhythmPerformance(
  events: RhythmEvent[],
  tapTimesMs: number[],
  bpm: number,
  toleranceMs: number,
  latencyOffsetMs = 0
): RhythmEvaluationResult {
  const msPerBeat = 60000 / bpm;
  const expectedBeats = events
    .filter((ev) => !ev.isRest)
    .map((ev) => ({
      beat: ev.beatOffset,
      timeMs: ev.beatOffset * msPerBeat,
    }));

  // Max matching window: 2.2x tolerance or 0.45 beat (capped at 320ms)
  const matchWindowMs = Math.min(320, Math.max(toleranceMs * 2.2, msPerBeat * 0.45));
  const adjustedTaps = tapTimesMs
    .map((t) => t - latencyOffsetMs)
    .sort((a, b) => a - b);

  const usedTapIndices = new Set<number>();
  const items: TapEvaluationItem[] = [];

  for (const exp of expectedBeats) {
    let bestIdx = -1;
    let bestAbsDelta = Infinity;
    for (let i = 0; i < adjustedTaps.length; i++) {
      if (usedTapIndices.has(i)) continue;
      const delta = Math.abs(adjustedTaps[i] - exp.timeMs);
      if (delta <= matchWindowMs && delta < bestAbsDelta) {
        bestAbsDelta = delta;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) {
      items.push({
        expectedBeat: exp.beat,
        expectedTimeMs: exp.timeMs,
        actualTimeMs: null,
        deltaMs: null,
        status: 'missed',
      });
    } else {
      usedTapIndices.add(bestIdx);
      const actual = adjustedTaps[bestIdx];
      const delta = actual - exp.timeMs;
      const status =
        Math.abs(delta) <= toleranceMs
          ? 'correct'
          : delta < 0
            ? 'early'
            : 'late';
      items.push({
        expectedBeat: exp.beat,
        expectedTimeMs: exp.timeMs,
        actualTimeMs: actual,
        deltaMs: Math.round(delta),
        status,
      });
    }
  }

  for (let i = 0; i < adjustedTaps.length; i++) {
    if (!usedTapIndices.has(i)) {
      items.push({
        expectedBeat: null,
        expectedTimeMs: null,
        actualTimeMs: Math.round(adjustedTaps[i]),
        deltaMs: null,
        status: 'extra',
      });
    }
  }

  const correctCount = items.filter((i) => i.status === 'correct').length;
  const earlyCount = items.filter((i) => i.status === 'early').length;
  const lateCount = items.filter((i) => i.status === 'late').length;
  const missedCount = items.filter((i) => i.status === 'missed').length;
  const extraCount = items.filter((i) => i.status === 'extra').length;

  const matchedDeltas = items
    .map((i) => i.deltaMs)
    .filter((d): d is number => d !== null);
  const averageOffsetMs =
    matchedDeltas.length > 0
      ? Math.round(matchedDeltas.reduce((a, b) => a + b, 0) / matchedDeltas.length)
      : 0;

  const totalExpected = Math.max(1, expectedBeats.length);
  const rawScore =
    (correctCount + (earlyCount + lateCount) * 0.5 - extraCount * 0.25) / totalExpected;
  const accuracyPercent = Math.max(0, Math.min(100, Math.round(rawScore * 100)));

  return {
    items,
    correctCount,
    earlyCount,
    lateCount,
    missedCount,
    extraCount,
    accuracyPercent,
    averageOffsetMs,
  };
}

export function computeLatencyCalibration(
  tapTimesMs: number[],
  beatTimesMs: number[]
): number {
  const deltas: number[] = [];
  for (const tap of tapTimesMs) {
    let closestDelta = Infinity;
    for (const beat of beatTimesMs) {
      const diff = tap - beat;
      if (Math.abs(diff) < Math.abs(closestDelta)) {
        closestDelta = diff;
      }
    }
    if (Math.abs(closestDelta) <= 250) {
      deltas.push(closestDelta);
    }
  }
  if (deltas.length === 0) return 0;
  deltas.sort((a, b) => a - b);
  const mid = Math.floor(deltas.length / 2);
  const median =
    deltas.length % 2 === 0 ? (deltas[mid - 1] + deltas[mid]) / 2 : deltas[mid];
  return Math.round(median);
}
