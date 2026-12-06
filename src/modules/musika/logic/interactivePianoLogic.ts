import type { Language, MusicalNote, PitchClass } from '../types/music';
import { noteToMidi } from '../music/theory';

export type HandMode = 'both' | 'right' | 'left';
export type PianoHand = 'right' | 'left';

export interface SongNote {
  id: string;
  hand: PianoHand;
  note: MusicalNote;
  midi: number;
  /** Beat position from start of song (0-indexed, in quarter-note beats) */
  startBeat: number;
  durationBeats: number;
  /** Suggested piano fingering (1 = thumb .. 5 = pinky) */
  finger?: 1 | 2 | 3 | 4 | 5;
  velocity?: number;
}

export interface InteractivePianoSong {
  id: string;
  title: Record<Language, string>;
  composer: string;
  difficulty: 1 | 2 | 3;
  bpm: number;
  timeSignature: '4/4' | '3/4' | '2/4';
  beatsPerMeasure: number;
  totalBeats: number;
  notes: SongNote[];
  /** Imported excerpts are local practice, not certified learning evidence. */
  practiceOnly?: boolean;
}

export interface PianoKeyDescriptor {
  midi: number;
  note: MusicalNote;
  isBlack: boolean;
  /** Normalized x offset [0..1] across the white-key span */
  xPercent: number;
  /** Width in percent across the keyboard */
  widthPercent: number;
  /** Optional computer keyboard shortcut */
  shortcut?: string;
}

export interface FallingBlockView {
  note: SongNote;
  /** Horizontal left percent aligned with its piano key */
  leftPercent: number;
  widthPercent: number;
  /** Top percent in falling canvas (0 = top of roll, 100 = hit line at keyboard top) */
  topPercent: number;
  heightPercent: number;
  isCurrentlyActive: boolean;
}

function makeNote(
  id: string,
  hand: PianoHand,
  pitchClass: PitchClass,
  octave: number,
  startBeat: number,
  durationBeats: number,
  finger: 1 | 2 | 3 | 4 | 5,
  accidental: '' | '#' | 'b' = ''
): SongNote {
  const note: MusicalNote = { pitchClass, accidental, octave };
  return {
    id,
    hand,
    note,
    midi: noteToMidi(note),
    startBeat,
    durationBeats,
    finger,
  };
}

/**
 * 4 recognizable real songs arranged for two hands within C3 (48) .. E5 (76).
 */
export const INTERACTIVE_PIANO_SONGS: InteractivePianoSong[] = [
  {
    id: 'ode-to-joy-piano',
    title: {
      es: 'Oda a la Alegría',
      eu: 'Alaitasunaren Oda',
      en: 'Ode to Joy',
    },
    composer: 'L. van Beethoven',
    difficulty: 1,
    bpm: 100,
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    totalBeats: 16,
    notes: [
      // Bar 1
      makeNote('oj-r1', 'right', 'E', 4, 0, 1, 3),
      makeNote('oj-r2', 'right', 'E', 4, 1, 1, 3),
      makeNote('oj-r3', 'right', 'F', 4, 2, 1, 4),
      makeNote('oj-r4', 'right', 'G', 4, 3, 1, 5),
      makeNote('oj-l1', 'left', 'C', 3, 0, 2, 5),
      makeNote('oj-l2', 'left', 'G', 3, 2, 2, 1),
      // Bar 2
      makeNote('oj-r5', 'right', 'G', 4, 4, 1, 5),
      makeNote('oj-r6', 'right', 'F', 4, 5, 1, 4),
      makeNote('oj-r7', 'right', 'E', 4, 6, 1, 3),
      makeNote('oj-r8', 'right', 'D', 4, 7, 1, 2),
      makeNote('oj-l3', 'left', 'C', 3, 4, 2, 5),
      makeNote('oj-l4', 'left', 'G', 3, 6, 2, 1),
      // Bar 3
      makeNote('oj-r9', 'right', 'C', 4, 8, 1, 1),
      makeNote('oj-r10', 'right', 'C', 4, 9, 1, 1),
      makeNote('oj-r11', 'right', 'D', 4, 10, 1, 2),
      makeNote('oj-r12', 'right', 'E', 4, 11, 1, 3),
      makeNote('oj-l5', 'left', 'C', 3, 8, 2, 5),
      makeNote('oj-l6', 'left', 'E', 3, 10, 2, 3),
      // Bar 4
      makeNote('oj-r13', 'right', 'E', 4, 12, 1.5, 3),
      makeNote('oj-r14', 'right', 'D', 4, 13.5, 0.5, 2),
      makeNote('oj-r15', 'right', 'D', 4, 14, 2, 2),
      makeNote('oj-l7', 'left', 'G', 3, 12, 4, 1),
    ],
  },
  {
    id: 'twinkle-mozart',
    title: {
      es: 'Estrellita (Tema clásico)',
      eu: 'Izartxo (Gai klasikoa)',
      en: 'Twinkle, Twinkle (Classical Theme)',
    },
    composer: 'W. A. Mozart (var.)',
    difficulty: 1,
    bpm: 96,
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    totalBeats: 16,
    notes: [
      // Bar 1: C C G G
      makeNote('tw-r1', 'right', 'C', 4, 0, 1, 1),
      makeNote('tw-r2', 'right', 'C', 4, 1, 1, 1),
      makeNote('tw-r3', 'right', 'G', 4, 2, 1, 5),
      makeNote('tw-r4', 'right', 'G', 4, 3, 1, 5),
      makeNote('tw-l1', 'left', 'C', 3, 0, 2, 5),
      makeNote('tw-l2', 'left', 'E', 3, 2, 2, 3),
      // Bar 2: A A G-
      makeNote('tw-r5', 'right', 'A', 4, 4, 1, 5),
      makeNote('tw-r6', 'right', 'A', 4, 5, 1, 5),
      makeNote('tw-r7', 'right', 'G', 4, 6, 2, 4),
      makeNote('tw-l3', 'left', 'F', 3, 4, 2, 2),
      makeNote('tw-l4', 'left', 'E', 3, 6, 2, 3),
      // Bar 3: F F E E
      makeNote('tw-r8', 'right', 'F', 4, 8, 1, 4),
      makeNote('tw-r9', 'right', 'F', 4, 9, 1, 4),
      makeNote('tw-r10', 'right', 'E', 4, 10, 1, 3),
      makeNote('tw-r11', 'right', 'E', 4, 11, 1, 3),
      makeNote('tw-l5', 'left', 'D', 3, 8, 2, 4),
      makeNote('tw-l6', 'left', 'C', 3, 10, 2, 5),
      // Bar 4: D D C-
      makeNote('tw-r12', 'right', 'D', 4, 12, 1, 2),
      makeNote('tw-r13', 'right', 'D', 4, 13, 1, 2),
      makeNote('tw-r14', 'right', 'C', 4, 14, 2, 1),
      makeNote('tw-l7', 'left', 'G', 3, 12, 2, 1),
      makeNote('tw-l8', 'left', 'C', 3, 14, 2, 5),
    ],
  },
  {
    id: 'minuet-in-g',
    title: {
      es: 'Minueto en Sol Mayor',
      eu: 'Minuetoa Sol Nagusian',
      en: 'Minuet in G Major',
    },
    composer: 'C. Petzold / J. S. Bach',
    difficulty: 2,
    bpm: 104,
    timeSignature: '3/4',
    beatsPerMeasure: 3,
    totalBeats: 12,
    notes: [
      // Bar 1
      makeNote('mg-r1', 'right', 'D', 5, 0, 1, 5),
      makeNote('mg-r2', 'right', 'G', 4, 1, 0.5, 1),
      makeNote('mg-r3', 'right', 'A', 4, 1.5, 0.5, 2),
      makeNote('mg-r4', 'right', 'B', 4, 2, 0.5, 3),
      makeNote('mg-r5', 'right', 'C', 5, 2.5, 0.5, 4),
      makeNote('mg-l1', 'left', 'G', 3, 0, 2, 2),
      makeNote('mg-l2', 'left', 'B', 3, 2, 1, 1),
      // Bar 2
      makeNote('mg-r6', 'right', 'D', 5, 3, 1, 5),
      makeNote('mg-r7', 'right', 'G', 4, 4, 1, 1),
      makeNote('mg-r8', 'right', 'G', 4, 5, 1, 1),
      makeNote('mg-l3', 'left', 'B', 3, 3, 3, 1),
      // Bar 3
      makeNote('mg-r9', 'right', 'E', 5, 6, 1, 5),
      makeNote('mg-r10', 'right', 'C', 5, 7, 0.5, 3),
      makeNote('mg-r11', 'right', 'D', 5, 7.5, 0.5, 4),
      makeNote('mg-r12', 'right', 'E', 5, 8, 0.5, 5),
      makeNote('mg-r13', 'right', 'D', 5, 8.5, 0.5, 4),
      makeNote('mg-l4', 'left', 'C', 3, 6, 3, 5),
      // Bar 4
      makeNote('mg-r14', 'right', 'C', 5, 9, 1, 3),
      makeNote('mg-r15', 'right', 'B', 4, 10, 1, 2),
      makeNote('mg-r16', 'right', 'A', 4, 11, 1, 1),
      makeNote('mg-l5', 'left', 'D', 3, 9, 3, 4),
    ],
  },
  {
    id: 'fur-elise-motif',
    title: {
      es: 'Para Elisa (Motivo principal)',
      eu: 'Elisarentzat (Gai nagusia)',
      en: 'Für Elise (Main Motif)',
    },
    composer: 'L. van Beethoven',
    difficulty: 3,
    bpm: 92,
    timeSignature: '3/4',
    beatsPerMeasure: 3,
    totalBeats: 12,
    notes: [
      // Bar 1
      makeNote('fe-r1', 'right', 'E', 5, 0, 0.5, 5),
      makeNote('fe-r2', 'right', 'D', 5, 0.5, 0.5, 4, '#'),
      makeNote('fe-r3', 'right', 'E', 5, 1, 0.5, 5),
      makeNote('fe-r4', 'right', 'D', 5, 1.5, 0.5, 4, '#'),
      makeNote('fe-r5', 'right', 'E', 5, 2, 0.5, 5),
      makeNote('fe-r6', 'right', 'B', 4, 2.5, 0.5, 2),
      // Bar 2
      makeNote('fe-r7', 'right', 'D', 5, 3, 0.5, 4),
      makeNote('fe-r8', 'right', 'C', 5, 3.5, 0.5, 3),
      makeNote('fe-r9', 'right', 'A', 4, 4, 1.5, 1),
      makeNote('fe-l1', 'left', 'A', 3, 4, 0.5, 5),
      makeNote('fe-l2', 'left', 'E', 4, 4.5, 0.5, 2),
      makeNote('fe-l3', 'left', 'A', 4, 5, 1, 1),
      // Bar 3
      makeNote('fe-r10', 'right', 'C', 4, 6, 0.5, 1),
      makeNote('fe-r11', 'right', 'E', 4, 6.5, 0.5, 2),
      makeNote('fe-r12', 'right', 'A', 4, 7, 0.5, 4),
      makeNote('fe-r13', 'right', 'B', 4, 7.5, 1.5, 5),
      makeNote('fe-l4', 'left', 'E', 3, 7.5, 0.5, 5),
      makeNote('fe-l5', 'left', 'E', 4, 8, 0.5, 2),
      makeNote('fe-l6', 'left', 'G', 4, 8.5, 0.5, 1, '#'),
      // Bar 4
      makeNote('fe-r14', 'right', 'E', 4, 9, 0.5, 1),
      makeNote('fe-r15', 'right', 'G', 4, 9.5, 0.5, 2, '#'),
      makeNote('fe-r16', 'right', 'B', 4, 10, 0.5, 4),
      makeNote('fe-r17', 'right', 'C', 5, 10.5, 1.5, 5),
      makeNote('fe-l7', 'left', 'A', 3, 10.5, 1.5, 5),
    ],
  },
];

export const PIANO_RANGE_START_MIDI = 48; // C3
export const PIANO_RANGE_END_MIDI = 76; // E5

const SHORTCUTS_BY_MIDI: Record<number, string> = {
  60: 'A',
  61: 'W',
  62: 'S',
  63: 'E',
  64: 'D',
  65: 'F',
  66: 'T',
  67: 'G',
  68: 'Y',
  69: 'H',
  70: 'U',
  71: 'J',
  72: 'K',
  74: 'L',
};

const CHROMATIC_SPELLING: { pitchClass: PitchClass; accidental: '' | '#'; isBlack: boolean }[] = [
  { pitchClass: 'C', accidental: '', isBlack: false },
  { pitchClass: 'C', accidental: '#', isBlack: true },
  { pitchClass: 'D', accidental: '', isBlack: false },
  { pitchClass: 'D', accidental: '#', isBlack: true },
  { pitchClass: 'E', accidental: '', isBlack: false },
  { pitchClass: 'F', accidental: '', isBlack: false },
  { pitchClass: 'F', accidental: '#', isBlack: true },
  { pitchClass: 'G', accidental: '', isBlack: false },
  { pitchClass: 'G', accidental: '#', isBlack: true },
  { pitchClass: 'A', accidental: '', isBlack: false },
  { pitchClass: 'A', accidental: '#', isBlack: true },
  { pitchClass: 'B', accidental: '', isBlack: false },
];

/**
 * Generates geometric piano keys from C3 (48) to E5 (76) — 17 white keys + 12 black keys.
 */
export function buildInteractiveKeyboard(startMidi = PIANO_RANGE_START_MIDI, endMidi = PIANO_RANGE_END_MIDI): PianoKeyDescriptor[] {
  // Include adjacent white keys when an imported score starts/ends on a black key.
  startMidi = Math.max(21, Math.min(108, Math.floor(startMidi)));
  endMidi = Math.max(startMidi, Math.min(108, Math.ceil(endMidi)));
  if (CHROMATIC_SPELLING[startMidi % 12].isBlack) startMidi--;
  if (CHROMATIC_SPELLING[endMidi % 12].isBlack) endMidi++;
  const raw: { midi: number; note: MusicalNote; isBlack: boolean }[] = [];
  for (let midi = startMidi; midi <= endMidi; midi++) {
    const octave = Math.floor(midi / 12) - 1;
    const spec = CHROMATIC_SPELLING[midi % 12];
    raw.push({
      midi,
      note: { pitchClass: spec.pitchClass, accidental: spec.accidental, octave },
      isBlack: spec.isBlack,
    });
  }

  const whiteCount = raw.filter((k) => !k.isBlack).length;
  const whiteWidth = 100 / whiteCount;
  const blackWidth = whiteWidth * 0.64;

  const keys: PianoKeyDescriptor[] = [];
  let whiteIdx = 0;

  for (const item of raw) {
    if (!item.isBlack) {
      keys.push({
        midi: item.midi,
        note: item.note,
        isBlack: false,
        xPercent: whiteIdx * whiteWidth,
        widthPercent: whiteWidth,
        shortcut: SHORTCUTS_BY_MIDI[item.midi],
      });
      whiteIdx += 1;
    } else {
      keys.push({
        midi: item.midi,
        note: item.note,
        isBlack: true,
        xPercent: whiteIdx * whiteWidth - blackWidth / 2,
        widthPercent: blackWidth,
        shortcut: SHORTCUTS_BY_MIDI[item.midi],
      });
    }
  }
  return keys;
}

export const INTERACTIVE_KEYBOARD_KEYS = buildInteractiveKeyboard();

export function filterNotesByHand(notes: SongNote[], handMode: HandMode): SongNote[] {
  if (handMode === 'both') return notes;
  return notes.filter((n) => n.hand === handMode);
}

/**
 * Computes effective BPM scaled by the learner's selected speed multiplier (0.5 .. 1.25).
 */
export function getEffectiveBpm(baseBpm: number, speedMultiplier: number): number {
  const clamped = Math.max(0.5, Math.min(1.5, speedMultiplier));
  return Math.round(baseBpm * clamped);
}

/**
 * Projects upcoming/active notes onto a vertical falling-notes roll spanning `lookaheadBeats`.
 * topPercent = 100 aligns with the top edge of the piano keyboard.
 */
export function computeFallingBlocks(
  notes: SongNote[],
  currentBeat: number,
  lookaheadBeats = 4,
  keys: PianoKeyDescriptor[] = INTERACTIVE_KEYBOARD_KEYS
): FallingBlockView[] {
  const keyMap = new Map(keys.map((k) => [k.midi, k]));
  const blocks: FallingBlockView[] = [];

  for (const n of notes) {
    const endBeat = n.startBeat + n.durationBeats;
    if (endBeat < currentBeat - 0.15 || n.startBeat > currentBeat + lookaheadBeats) {
      continue;
    }
    const key = keyMap.get(n.midi);
    if (!key) continue;

    const bottomBeatRel = n.startBeat - currentBeat; // 0 = touching keyboard
    const topBeatRel = endBeat - currentBeat;

    const bottomPercent = 100 - (bottomBeatRel / lookaheadBeats) * 100;
    const topPercentRaw = 100 - (topBeatRel / lookaheadBeats) * 100;

    const clampedTop = Math.max(0, Math.min(100, topPercentRaw));
    const clampedBottom = Math.max(0, Math.min(100, bottomPercent));
    const heightPercent = Math.max(4, clampedBottom - clampedTop);

    blocks.push({
      note: n,
      leftPercent: key.xPercent,
      widthPercent: key.widthPercent,
      topPercent: clampedTop,
      heightPercent,
      isCurrentlyActive: currentBeat >= n.startBeat - 0.05 && currentBeat < endBeat,
    });
  }

  return blocks;
}

/**
 * Returns the current measure index (0-based), the notes in that measure for the synchronized
 * VexFlow staff, the currently highlighted note index, and the normalized cursor progress [0..1].
 */
export function getMeasureStaffState(
  song: InteractivePianoSong,
  handMode: HandMode,
  currentBeat: number
): {
  measureIndex: number;
  totalMeasures: number;
  clef: 'treble' | 'bass';
  notes: MusicalNote[];
  highlightIndex: number;
  cursorProgress: number;
} {
  const totalMeasures = Math.max(1, Math.ceil(song.totalBeats / song.beatsPerMeasure));
  const clampedBeat = Math.max(0, Math.min(song.totalBeats - 0.001, currentBeat));
  const measureIndex = Math.min(
    totalMeasures - 1,
    Math.floor(clampedBeat / song.beatsPerMeasure)
  );
  const measureStart = measureIndex * song.beatsPerMeasure;
  const measureEnd = measureStart + song.beatsPerMeasure;

  const preferredHand: PianoHand = handMode === 'left' ? 'left' : 'right';
  const clef: 'treble' | 'bass' = preferredHand === 'left' ? 'bass' : 'treble';

  const measureNotes = song.notes
    .filter(
      (n) =>
        n.hand === preferredHand &&
        n.startBeat >= measureStart - 1e-6 &&
        n.startBeat < measureEnd - 1e-6
    )
    .sort((a, b) => a.startBeat - b.startBeat);

  let highlightIndex = -1;
  measureNotes.forEach((n, idx) => {
    if (
      clampedBeat >= n.startBeat - 0.05 &&
      clampedBeat < n.startBeat + n.durationBeats + 0.05
    ) {
      highlightIndex = idx;
    }
  });

  const cursorProgress = Math.max(
    0,
    Math.min(1, (clampedBeat - measureStart) / song.beatsPerMeasure)
  );

  return {
    measureIndex,
    totalMeasures,
    clef,
    notes: measureNotes.map((n) => n.note),
    highlightIndex,
    cursorProgress,
  };
}

/**
 * Finds the next target note(s) required at or just ahead of `currentBeat` for Wait-to-Play practice.
 */
export function getRequiredNotesAtBeat(
  notes: SongNote[],
  currentBeat: number,
  toleranceBeats = 0.12
): SongNote[] {
  return notes.filter(
    (n) => Math.abs(n.startBeat - currentBeat) <= toleranceBeats
  );
}
