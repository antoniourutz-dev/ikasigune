import type { DoinuState } from '../logic/doinuTutor';
export type Language = 'es' | 'eu' | 'en';
export type LocalizedText = Record<Language, string>;
export type NotationSystem = 'latin' | 'anglo';
export type ThemeMode = 'light' | 'dark';

export type ClefType = 'treble' | 'bass' | 'alto';
export type PitchClass = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
export type AccidentalType = '' | '#' | 'b';

export interface MusicalNote {
  pitchClass: PitchClass;
  accidental: AccidentalType;
  octave: number;
}

export type RhythmDuration = 'w' | 'h' | 'hd' | 'q' | 'qd' | '8' | '16';

export interface RhythmEvent {
  duration: RhythmDuration;
  isRest?: boolean;
  /** Offset in quarter-note beats from start of measure/pattern */
  beatOffset: number;
  /** Length in quarter-note beats */
  beats: number;
  /** Optional grouping id for beaming */
  beamGroup?: number;
}

export interface RhythmPattern {
  id: string;
  timeSignature: '2/4' | '3/4' | '4/4' | '6/8';
  level: 1 | 2 | 3;
  events: RhythmEvent[];
  totalBeats: number;
}

export type TapClassification = 'correct' | 'early' | 'late' | 'missed' | 'extra';

export interface TapEvaluationItem {
  expectedBeat: number | null;
  expectedTimeMs: number | null;
  actualTimeMs: number | null;
  deltaMs: number | null;
  status: TapClassification;
}

export interface RhythmEvaluationResult {
  items: TapEvaluationItem[];
  correctCount: number;
  earlyCount: number;
  lateCount: number;
  missedCount: number;
  extraCount: number;
  accuracyPercent: number;
  averageOffsetMs: number;
}

export type GameId =
  | 'note-reading'
  | 'note-placement'
  | 'falling-notes'
  | 'rhythm-highway'
  | 'interval-invaders'
  | 'pitch-runner'
  | 'musical-memory'
  | 'chord-scale-lab'
  | 'rhythm-dictation'
  | 'measure-surgeon'
  | 'rhythm-performance'
  | 'ear-training'
  | 'melody-detective'
  | 'music-trivia';

export type LearningCategory = 'theory' | 'rhythm' | 'ear' | 'culture';

export interface GameLaunchConfig {
  gameId: GameId;
  /** Ephemeral, reviewed local practice; not a curriculum assessment. */
  repertoirePractice?: { title: string; notes: MusicalNote[]; clef: 'treble' | 'bass' };
  level?: 1 | 2 | 3;
  timeSignature?: '2/4' | '3/4' | '4/4';
  performancePatternId?: string;
  clef?: ClefType;
  earMode?: 'pitch-compare' | 'note-id' | 'interval' | 'chord' | 'instrument' | 'melody';
  architectMode?: 'chord' | 'scale' | 'key-signature';
  surgeonMode?: 'complete-bar' | 'identify-meter';
  triviaCategory?: 'all' | 'instruments' | 'history' | 'basque' | 'sound';
  isDailyChallenge?: boolean;
  sourceLessonId?: string;
}

export interface ActivityAttempt {
  id: string;
  gameId: GameId;
  timestamp: number;
  score: number;
  total: number;
  xpEarned: number;
  stars: 0 | 1 | 2 | 3;
  mistakes: string[];
}

export interface ConceptStat {
  conceptKey: string;
  labelKey: string;
  category: LearningCategory;
  attempts: number;
  errors: number;
  lastPracticed: number;
}

export interface SavedComposition {
  id: string;
  name: string;
  bpm: number;
  scale: 'pentatonic' | 'major';
  melodyGrid: boolean[][]; // [row][step]
  drumGrid: boolean[][]; // [track][step]
  updatedAt: number;
}

export interface UserProgress {
  doinuTutor?: DoinuState;
  displayName: string;
  avatarId: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  completedDailyDates: string[];
  completedLessonIds: string[];
  favoriteGames: GameId[];
  unlockedAchievements: string[];
  attempts: ActivityAttempt[];
  conceptStats: Record<string, ConceptStat>;
  latencyOffsetMs: number;
  savedCompositions: SavedComposition[];
  bestScores: Partial<Record<GameId, number>>;
}

export type AppSection =
  | 'home'
  | 'games'
  | 'courses'
  | 'instruments'
  | 'lab'
  | 'library'
  | 'progress'
  | 'tutor';

/* Architecture placeholders for Phases 4–5 (not exposed as empty screens) */
export interface FutureRecorderConfig {
  fingeringSystem: 'baroque' | 'german';
  targetNotes: MusicalNote[];
}

export interface FutureTeacherClass {
  id: string;
  name: string;
  joinCode: string;
  assignedActivityIds: string[];
}
