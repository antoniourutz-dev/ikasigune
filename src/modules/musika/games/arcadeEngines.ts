import type { LocalizedText, MusicalNote, PitchClass } from '../types/music';

/* ============================================================================
 * 1. RHYTHM HIGHWAY ENGINE (4-lane arcade rhythm game)
 * ========================================================================== */

export type HighwayJudgment = 'perfect' | 'great' | 'good' | 'miss';
export type HighwayTrackId = 'highway-march' | 'highway-waltz' | 'highway-syncopa';

export interface HighwayTrackSpec {
  id: HighwayTrackId;
  title: LocalizedText;
  bpm: number;
  meterLabel: '4/4' | '3/4';
  difficulty: 1 | 2 | 3;
  /** Beat offsets & lanes (0..3) mapped to melodic notes */
  pattern: { beat: number; lane: 0 | 1 | 2 | 3; note: MusicalNote }[];
}

export interface HighwayNote {
  id: number;
  beat: number;
  timeSec: number;
  lane: 0 | 1 | 2 | 3;
  note: MusicalNote;
  state: 'pending' | HighwayJudgment;
}

const LANE_NOTES: Record<0 | 1 | 2 | 3, MusicalNote> = {
  0: { pitchClass: 'C', accidental: '', octave: 4 },
  1: { pitchClass: 'E', accidental: '', octave: 4 },
  2: { pitchClass: 'G', accidental: '', octave: 4 },
  3: { pitchClass: 'C', accidental: '', octave: 5 },
};

function makeNote(lane: 0 | 1 | 2 | 3, pitch?: PitchClass, octave?: number): MusicalNote {
  if (!pitch) return { ...LANE_NOTES[lane] };
  return { pitchClass: pitch, accidental: '', octave: octave ?? 4 };
}

export const HIGHWAY_TRACKS: HighwayTrackSpec[] = [
  {
    id: 'highway-march',
    title: {
      es: 'Marcha del Compás (4/4)',
      eu: 'Konpasaren Martxa (4/4)',
      en: 'Steady Beat March (4/4)',
    },
    bpm: 96,
    meterLabel: '4/4',
    difficulty: 1,
    pattern: [
      { beat: 2, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 3, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 4, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 5, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 6, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 7, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 8, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 9, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 10, lane: 1, note: makeNote(1, 'F', 4) },
      { beat: 11, lane: 2, note: makeNote(2, 'A', 4) },
      { beat: 12, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 13, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 14, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 15, lane: 0, note: makeNote(0, 'D', 4) },
      { beat: 16, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 17, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 18, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 19, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 20, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 21, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 22, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 23, lane: 3, note: makeNote(3, 'C', 5) },
    ],
  },
  {
    id: 'highway-waltz',
    title: {
      es: 'Vals de los Astros (3/4)',
      eu: 'Izarren Balsa (3/4)',
      en: 'Starlight Waltz (3/4)',
    },
    bpm: 112,
    meterLabel: '3/4',
    difficulty: 2,
    pattern: [
      { beat: 2, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 3, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 4, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 5, lane: 0, note: makeNote(0, 'D', 4) },
      { beat: 6, lane: 1, note: makeNote(1, 'F', 4) },
      { beat: 7, lane: 2, note: makeNote(2, 'A', 4) },
      { beat: 8, lane: 3, note: makeNote(3, 'B', 4) },
      { beat: 9, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 10, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 11, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 11.5, lane: 1, note: makeNote(1, 'D', 4) },
      { beat: 12, lane: 2, note: makeNote(2, 'E', 4) },
      { beat: 13, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 14, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 15, lane: 2, note: makeNote(2, 'A', 4) },
      { beat: 16, lane: 1, note: makeNote(1, 'F', 4) },
      { beat: 17, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 17.5, lane: 3, note: makeNote(3, 'B', 4) },
      { beat: 18, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 19, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 20, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 21, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 22, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 23, lane: 3, note: makeNote(3, 'C', 5) },
    ],
  },
  {
    id: 'highway-syncopa',
    title: {
      es: 'Galope y Síncopa (4/4)',
      eu: 'Galopa eta Sinkopa (4/4)',
      en: 'Syncopated Turbo Run (4/4)',
    },
    bpm: 124,
    meterLabel: '4/4',
    difficulty: 3,
    pattern: [
      { beat: 2, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 2.5, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 3, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 4, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 4.5, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 5.5, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 6, lane: 0, note: makeNote(0, 'D', 4) },
      { beat: 7, lane: 1, note: makeNote(1, 'F', 4) },
      { beat: 7.5, lane: 2, note: makeNote(2, 'A', 4) },
      { beat: 8, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 9, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 9.5, lane: 3, note: makeNote(3, 'B', 4) },
      { beat: 10, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 10.5, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 11, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 12, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 12.5, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 13.5, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 14, lane: 2, note: makeNote(2, 'A', 4) },
      { beat: 14.5, lane: 1, note: makeNote(1, 'F', 4) },
      { beat: 15, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 16, lane: 0, note: makeNote(0, 'C', 4) },
      { beat: 16.5, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 17, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 17.5, lane: 3, note: makeNote(3, 'C', 5) },
      { beat: 18.5, lane: 2, note: makeNote(2, 'G', 4) },
      { beat: 19, lane: 1, note: makeNote(1, 'E', 4) },
      { beat: 20, lane: 3, note: makeNote(3, 'C', 5) },
    ],
  },
];

export const HIGHWAY_WINDOWS = {
  perfectSec: 0.08,
  greatSec: 0.15,
  goodSec: 0.23,
} as const;

export function getComboMultiplier(combo: number): 1 | 2 | 3 | 4 {
  if (combo >= 18) return 4;
  if (combo >= 10) return 3;
  if (combo >= 5) return 2;
  return 1;
}

export function createHighwayNotes(trackId: HighwayTrackId): {
  spec: HighwayTrackSpec;
  notes: HighwayNote[];
  endTimeSec: number;
} {
  const spec = HIGHWAY_TRACKS.find((t) => t.id === trackId) ?? HIGHWAY_TRACKS[0];
  const beatSec = 60 / spec.bpm;
  const notes: HighwayNote[] = spec.pattern.map((p, idx) => ({
    id: idx + 1,
    beat: p.beat,
    timeSec: Number((p.beat * beatSec).toFixed(4)),
    lane: p.lane,
    note: { ...p.note },
    state: 'pending',
  }));
  const lastSec = notes.length > 0 ? notes[notes.length - 1].timeSec : 4;
  return { spec, notes, endTimeSec: lastSec + 1.4 };
}

export function evaluateHighwayTap(
  notes: HighwayNote[],
  lane: 0 | 1 | 2 | 3,
  currentSec: number
): {
  matchedNote: HighwayNote | null;
  judgment: HighwayJudgment;
  deltaMs: number;
  basePoints: number;
} {
  let best: HighwayNote | null = null;
  let bestAbs = Infinity;

  for (const n of notes) {
    if (n.state !== 'pending' || n.lane !== lane) continue;
    const abs = Math.abs(currentSec - n.timeSec);
    if (abs < bestAbs && abs <= HIGHWAY_WINDOWS.goodSec) {
      bestAbs = abs;
      best = n;
    }
  }

  if (!best) {
    return { matchedNote: null, judgment: 'miss', deltaMs: 0, basePoints: 0 };
  }

  const deltaMs = Math.round((currentSec - best.timeSec) * 1000);
  if (bestAbs <= HIGHWAY_WINDOWS.perfectSec) {
    best.state = 'perfect';
    return { matchedNote: best, judgment: 'perfect', deltaMs, basePoints: 100 };
  }
  if (bestAbs <= HIGHWAY_WINDOWS.greatSec) {
    best.state = 'great';
    return { matchedNote: best, judgment: 'great', deltaMs, basePoints: 75 };
  }
  best.state = 'good';
  return { matchedNote: best, judgment: 'good', deltaMs, basePoints: 45 };
}

export function sweepMissedHighwayNotes(notes: HighwayNote[], currentSec: number): HighwayNote[] {
  const missed: HighwayNote[] = [];
  for (const n of notes) {
    if (n.state === 'pending' && currentSec - n.timeSec > HIGHWAY_WINDOWS.goodSec) {
      n.state = 'miss';
      missed.push(n);
    }
  }
  return missed;
}

/* ============================================================================
 * 2. STAFF INVADERS ENGINE (3-archetype musical defense shooter)
 * ========================================================================== */

export type InvaderArchetype = 'comet' | 'flanker' | 'boss';

export interface InvaderChallenge {
  kind: 'interval' | 'chord';
  notes: MusicalNote[];
  correctId: string;
  options: { id: string; label: LocalizedText }[];
  hintSymbol: string;
}

export interface InvaderEntity {
  id: number;
  archetype: InvaderArchetype;
  x: number; // normalized 0.14..0.86
  baseX: number;
  y: number; // normalized 0.08..0.88
  speedY: number; // normalized units per second
  age: number;
  hp: number;
  maxHp: number;
  challenge: InvaderChallenge;
  hitFlash: number; // seconds
  dyingTimer: number; // >0 means KO dissolve animation in progress
}

interface IntervalDef {
  id: string;
  semitones: number;
  symbol: string;
  label: LocalizedText;
}

const INTERVAL_POOL: IntervalDef[] = [
  { id: 'm2', semitones: 1, symbol: '2m', label: { es: '2ª menor', eu: '2. txikia', en: 'Minor 2nd' } },
  { id: 'M2', semitones: 2, symbol: '2M', label: { es: '2ª mayor', eu: '2. handia', en: 'Major 2nd' } },
  { id: 'm3', semitones: 3, symbol: '3m', label: { es: '3ª menor', eu: '3. txikia', en: 'Minor 3rd' } },
  { id: 'M3', semitones: 4, symbol: '3M', label: { es: '3ª mayor', eu: '3. handia', en: 'Major 3rd' } },
  { id: 'P4', semitones: 5, symbol: '4J', label: { es: '4ª justa', eu: '4. justua', en: 'Perfect 4th' } },
  { id: 'P5', semitones: 7, symbol: '5J', label: { es: '5ª justa', eu: '5. justua', en: 'Perfect 5th' } },
  { id: 'M6', semitones: 9, symbol: '6M', label: { es: '6ª mayor', eu: '6. handia', en: 'Major 6th' } },
  { id: 'P8', semitones: 12, symbol: '8J', label: { es: '8ª justa', eu: '8. justua', en: 'Octave' } },
];

const CHORD_POOL: { id: string; offsets: number[]; symbol: string; label: LocalizedText }[] = [
  { id: 'maj', offsets: [0, 4, 7], symbol: 'Maj', label: { es: 'Tríada Mayor', eu: 'Triada Nagusia', en: 'Major Triad' } },
  { id: 'min', offsets: [0, 3, 7], symbol: 'min', label: { es: 'Tríada Menor', eu: 'Triada Txikia', en: 'Minor Triad' } },
  { id: 'dim', offsets: [0, 3, 6], symbol: 'dim', label: { es: 'Disminuido', eu: 'Gutxitua', en: 'Diminished' } },
  { id: 'aug', offsets: [0, 4, 8], symbol: 'aug', label: { es: 'Aumentado', eu: 'Gehitua', en: 'Augmented' } },
];

const CHROMATIC_NOTES: MusicalNote[] = [
  { pitchClass: 'C', accidental: '', octave: 4 },
  { pitchClass: 'C', accidental: '#', octave: 4 },
  { pitchClass: 'D', accidental: '', octave: 4 },
  { pitchClass: 'E', accidental: 'b', octave: 4 },
  { pitchClass: 'E', accidental: '', octave: 4 },
  { pitchClass: 'F', accidental: '', octave: 4 },
  { pitchClass: 'F', accidental: '#', octave: 4 },
  { pitchClass: 'G', accidental: '', octave: 4 },
  { pitchClass: 'A', accidental: 'b', octave: 4 },
  { pitchClass: 'A', accidental: '', octave: 4 },
  { pitchClass: 'B', accidental: 'b', octave: 4 },
  { pitchClass: 'B', accidental: '', octave: 4 },
];

function transposeFromC4(semitones: number): MusicalNote {
  const total = Math.max(0, semitones);
  const octShift = Math.floor(total / 12);
  const base = CHROMATIC_NOTES[total % 12];
  return { pitchClass: base.pitchClass, accidental: base.accidental, octave: 4 + octShift };
}

export function createInvaderChallenge(
  wave: number,
  archetype: InvaderArchetype,
  seed: number
): InvaderChallenge {
  const rootSemitone = (seed * 3 + wave * 2) % 7; // C4..F#4
  const useChord = archetype === 'flanker' || (archetype === 'boss' && seed % 2 === 1);

  if (useChord) {
    const allowedCount = wave === 1 ? 2 : CHORD_POOL.length;
    const target = CHORD_POOL[seed % allowedCount];
    const notes = target.offsets.map((off) => transposeFromC4(rootSemitone + off));
    const options = CHORD_POOL.map((c) => ({ id: c.id, label: c.label }));
    return {
      kind: 'chord',
      notes,
      correctId: target.id,
      options,
      hintSymbol: target.symbol,
    };
  }

  const maxIdx = wave === 1 ? 5 : INTERVAL_POOL.length;
  const pool = INTERVAL_POOL.slice(0, maxIdx);
  const target = pool[seed % pool.length];
  const distractors = INTERVAL_POOL.filter((item) => item.id !== target.id);
  const picks = [target];
  for (let i = 0; i < 3; i++) {
    picks.push(distractors[(seed + i * 2) % distractors.length]);
  }
  const shift = seed % picks.length;
  const rotated = [...picks.slice(shift), ...picks.slice(0, shift)];

  return {
    kind: 'interval',
    notes: [transposeFromC4(rootSemitone), transposeFromC4(rootSemitone + target.semitones)],
    correctId: target.id,
    options: rotated.map((it) => ({ id: it.id, label: it.label })),
    hintSymbol: target.symbol,
  };
}

export function createWaveQueue(wave: number): InvaderArchetype[] {
  if (wave === 1) return ['comet', 'comet', 'flanker', 'comet', 'boss'];
  if (wave === 2) return ['comet', 'flanker', 'comet', 'flanker', 'comet', 'boss'];
  return ['comet', 'flanker', 'flanker', 'comet', 'flanker', 'comet', 'boss'];
}

export function createInvaderEntity(
  id: number,
  wave: number,
  archetype: InvaderArchetype,
  seed: number
): InvaderEntity {
  const baseX = archetype === 'boss' ? 0.5 : 0.24 + ((seed * 19) % 52) / 100;
  const baseSpeed =
    archetype === 'boss'
      ? 0.022 + wave * 0.003
      : archetype === 'flanker'
        ? 0.036 + wave * 0.006
        : 0.032 + wave * 0.005;
  const maxHp = archetype === 'boss' ? 3 : 1;

  return {
    id,
    archetype,
    x: baseX,
    baseX,
    y: 0.1,
    speedY: baseSpeed,
    age: 0,
    hp: maxHp,
    maxHp,
    challenge: createInvaderChallenge(wave, archetype, seed),
    hitFlash: 0,
    dyingTimer: 0,
  };
}

export function stepInvaderEntity(
  enemy: InvaderEntity,
  rawDt: number
): { breached: boolean; finishedDying: boolean } {
  const dt = Math.min(rawDt, 0.05);
  if (enemy.hitFlash > 0) {
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
  }
  if (enemy.dyingTimer > 0) {
    enemy.dyingTimer = Math.max(0, enemy.dyingTimer - dt);
    return { breached: false, finishedDying: enemy.dyingTimer === 0 };
  }

  enemy.age += dt;
  enemy.y += enemy.speedY * dt;
  if (enemy.archetype === 'flanker') {
    enemy.x = Math.max(0.14, Math.min(0.86, enemy.baseX + Math.sin(enemy.age * 2.5) * 0.14));
  } else if (enemy.archetype === 'boss') {
    enemy.x = 0.5 + Math.sin(enemy.age * 1.1) * 0.1;
  }

  return { breached: enemy.y >= 0.84, finishedDying: false };
}

export function resolveInvaderShot(
  enemy: InvaderEntity,
  answerId: string,
  wave: number,
  nextSeed: number
): { hit: boolean; destroyed: boolean; points: number } {
  if (enemy.dyingTimer > 0) return { hit: false, destroyed: false, points: 0 };
  if (answerId !== enemy.challenge.correctId) {
    return { hit: false, destroyed: false, points: 0 };
  }

  enemy.hp = Math.max(0, enemy.hp - 1);
  enemy.hitFlash = 0.16;

  if (enemy.hp <= 0) {
    enemy.dyingTimer = 0.35;
    const pts = enemy.archetype === 'boss' ? 300 : enemy.archetype === 'flanker' ? 150 : 100;
    return { hit: true, destroyed: true, points: pts };
  }

  // Boss still has shields: push back slightly & rotate challenge
  enemy.y = Math.max(0.14, enemy.y - 0.08);
  enemy.challenge = createInvaderChallenge(wave, 'boss', nextSeed);
  return { hit: true, destroyed: false, points: 90 };
}

/* ============================================================================
 * 3. MELODY RUNNER ENGINE (Side-scrolling giant staff platformer)
 * ========================================================================== */

export type RunnerStageId = 'runner-scale' | 'runner-ode' | 'runner-arpeggio';

export const RUNNER_SCALE_NOTES: MusicalNote[] = [
  { pitchClass: 'C', accidental: '', octave: 4 }, // lane 0 (bottom ledger)
  { pitchClass: 'D', accidental: '', octave: 4 }, // lane 1
  { pitchClass: 'E', accidental: '', octave: 4 }, // lane 2 (line 1)
  { pitchClass: 'F', accidental: '', octave: 4 }, // lane 3 (space 1)
  { pitchClass: 'G', accidental: '', octave: 4 }, // lane 4 (line 2)
  { pitchClass: 'A', accidental: '', octave: 4 }, // lane 5 (space 2)
  { pitchClass: 'B', accidental: '', octave: 4 }, // lane 6 (line 3)
  { pitchClass: 'C', accidental: '', octave: 5 }, // lane 7 (space 3)
];

export interface RunnerStageSpec {
  id: RunnerStageId;
  title: LocalizedText;
  baseSpeed: number; // world units per second
  melodyLanes: number[]; // sequence of target lanes 0..7
}

export interface RunnerItem {
  id: number;
  kind: 'gem' | 'barrier';
  x: number; // starts > 1.0, moves left toward playerX = 0.18
  lane: number; // 0..7
  note: MusicalNote;
  collected: boolean;
  hit: boolean;
}

export const RUNNER_STAGES: RunnerStageSpec[] = [
  {
    id: 'runner-scale',
    title: {
      es: 'Escala de Do en la Colina',
      eu: 'Do Eskala Muinoan',
      en: 'C Major Hill Run',
    },
    baseSpeed: 0.25,
    melodyLanes: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0, 2, 4, 7],
  },
  {
    id: 'runner-ode',
    title: {
      es: 'Carrera del Himno a la Alegría',
      eu: 'Alaitasunaren Ereserkia',
      en: 'Ode to Joy Sprint',
    },
    baseSpeed: 0.29,
    melodyLanes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 3, 4, 2, 0],
  },
  {
    id: 'runner-arpeggio',
    title: {
      es: 'Saltos de Arpegios',
      eu: 'Arpegio-jauziak',
      en: 'Arpeggio Sky Vault',
    },
    baseSpeed: 0.33,
    melodyLanes: [0, 2, 4, 7, 4, 2, 1, 3, 5, 7, 5, 3, 2, 4, 6, 7, 4, 0],
  },
];

export function clampRunnerLane(lane: number): number {
  return Math.max(0, Math.min(RUNNER_SCALE_NOTES.length - 1, Math.round(lane)));
}

export function createRunnerCourse(stageId: RunnerStageId): {
  spec: RunnerStageSpec;
  items: RunnerItem[];
} {
  const spec = RUNNER_STAGES.find((s) => s.id === stageId) ?? RUNNER_STAGES[0];
  const items: RunnerItem[] = [];
  let nextId = 1;
  const spacing = 0.34;

  spec.melodyLanes.forEach((lane, idx) => {
    const x = 0.92 + idx * spacing;
    items.push({
      id: nextId++,
      kind: 'gem',
      x,
      lane,
      note: { ...RUNNER_SCALE_NOTES[lane] },
      collected: false,
      hit: false,
    });

    // Place a readable rest-barrier on an alternate lane (never blocking the target gem!)
    if (idx > 0 && idx % 2 === 0) {
      const barrierLane = lane >= 4 ? lane - 2 : lane + 2;
      items.push({
        id: nextId++,
        kind: 'barrier',
        x: x + spacing * 0.45,
        lane: clampRunnerLane(barrierLane),
        note: { ...RUNNER_SCALE_NOTES[clampRunnerLane(barrierLane)] },
        collected: false,
        hit: false,
      });
    }
  });

  return { spec, items };
}

export function stepRunnerCourse(
  items: RunnerItem[],
  playerX: number,
  playerLane: number,
  speed: number,
  rawDt: number,
  invulnTimer: number
): {
  collectedGems: RunnerItem[];
  hitBarriers: RunnerItem[];
  missedGems: RunnerItem[];
  allResolved: boolean;
} {
  const dt = Math.min(rawDt, 0.05);
  const collectedGems: RunnerItem[] = [];
  const hitBarriers: RunnerItem[] = [];
  const missedGems: RunnerItem[] = [];

  for (const item of items) {
    item.x -= speed * dt;

    if (item.kind === 'gem' && !item.collected && !item.hit) {
      if (Math.abs(item.x - playerX) <= 0.05 && Math.abs(item.lane - playerLane) <= 0.45) {
        item.collected = true;
        collectedGems.push(item);
      } else if (item.x < playerX - 0.08) {
        item.hit = true; // passed/missed
        missedGems.push(item);
      }
    } else if (item.kind === 'barrier' && !item.hit) {
      if (
        invulnTimer <= 0 &&
        Math.abs(item.x - playerX) <= 0.042 &&
        Math.abs(item.lane - playerLane) <= 0.42
      ) {
        item.hit = true;
        hitBarriers.push(item);
      }
    }
  }

  const allResolved = items
    .filter((i) => i.kind === 'gem')
    .every((g) => g.collected || g.hit);

  return { collectedGems, hitBarriers, missedGems, allResolved };
}
