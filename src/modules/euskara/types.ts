export type EuskaraLevelId = 'hasiberriak' | 'esploratzaileak' | 'bidelariak';

export type VocabCategoryId =
  | 'agurrak'
  | 'etxea'
  | 'natura'
  | 'janaria'
  | 'herria'
  | 'kultura';

export type SupportLanguage = 'eu' | 'es' | 'en';

export type EuskaraViewId =
  | 'hasiera'
  | 'ibilbidea'
  | 'jolasak'
  | 'tailerra'
  | 'irakurmena'
  | 'aurrerapena';

export type EuskaraGameMode =
  | 'hitz-ehiza'
  | 'esaldi-eraikitzailea'
  | 'deklinabide-erronka'
  | 'aditz-erronka'
  | 'eguneko-erronka';

export type BasqueCaseId = 'nor' | 'nork' | 'non' | 'nora' | 'nondik' | 'norekin';

export interface VocabEntry {
  id: string;
  eu: string;
  es: string;
  en: string;
  category: VocabCategoryId;
  level: EuskaraLevelId;
  exampleEu: string;
  exampleEs: string;
  exampleEn: string;
  noteEs: string;
  noteEn: string;
}

export interface CurriculumUnit {
  id: string;
  code: string;
  level: EuskaraLevelId;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  summaryEu: string;
  summaryEs: string;
  summaryEn: string;
  category: VocabCategoryId;
  recommendedGame: Exclude<EuskaraGameMode, 'eguneko-erronka'>;
  keyPoints: {
    eu: string;
    es: string;
    en: string;
  }[];
  examples: {
    eu: string;
    es: string;
    en: string;
  }[];
}

export interface SentencePuzzle {
  id: string;
  level: EuskaraLevelId;
  tokens: string[];
  translationEs: string;
  translationEn: string;
  hintEu: string;
  hintEs: string;
  hintEn: string;
}

export interface DeclensionChallenge {
  id: string;
  level: EuskaraLevelId;
  caseId: BasqueCaseId;
  caseLabel: string;
  stem: string;
  sentenceBefore: string;
  sentenceAfter: string;
  correctForm: string;
  options: [string, string, string, string];
  translationEs: string;
  translationEn: string;
  explanationEu: string;
  explanationEs: string;
  explanationEn: string;
}

export interface VerbDrill {
  id: string;
  level: EuskaraLevelId;
  verbGroup: 'NOR (IZAN)' | 'NOR-NORK (UKAN)' | 'EGON' | 'JOAN';
  subjectPronoun: string;
  sentenceBefore: string;
  sentenceAfter: string;
  correctForm: string;
  options: [string, string, string, string];
  translationEs: string;
  translationEn: string;
  tipEu: string;
  tipEs: string;
  tipEn: string;
}

export interface ReadingGlossaryTerm {
  word: string;
  base: string;
  es: string;
  en: string;
}

export interface ReadingQuestion {
  id: string;
  questionEu: string;
  questionEs: string;
  questionEn: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanationEu: string;
  explanationEs: string;
  explanationEn: string;
}

export interface ReadingPassage {
  id: string;
  level: EuskaraLevelId;
  titleEu: string;
  subtitleEs: string;
  subtitleEn: string;
  location: string;
  readingMinutes: number;
  paragraphs: string[];
  glossary: ReadingGlossaryTerm[];
  questions: ReadingQuestion[];
}

export interface BasqueProverb {
  id: string;
  eu: string;
  literalEs: string;
  meaningEs: string;
  meaningEn: string;
}

export interface EuskaraSessionRecord {
  id: string;
  dateIso: string;
  mode: EuskaraGameMode | 'irakurmena' | 'ibilbidea';
  title: string;
  correct: number;
  total: number;
  xpEarned: number;
  stars: 0 | 1 | 2 | 3;
}

export interface EuskaraProgress {
  studentName: string;
  selectedLevel: EuskaraLevelId;
  supportLanguage: SupportLanguage;
  soundEnabled: boolean;
  xp: number;
  dailyStreak: number;
  bestDailyStreak: number;
  lastActiveDate: string | null;
  completedDailyDates: string[];
  completedUnitIds: string[];
  completedReadingIds: string[];
  masteredVocabIds: string[];
  sentencesBuilt: number;
  grammarCorrect: number;
  totalCorrect: number;
  totalAttempted: number;
  workshopsExplored: string[];
  bestScores: Partial<Record<EuskaraGameMode, number>>;
  recentSessions: EuskaraSessionRecord[];
}

export interface EuskaraLevelInfo {
  level: number;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface EuskaraAchievement {
  id: string;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  descEu: string;
  descEs: string;
  descEn: string;
  unlocked: boolean;
  progressLabel: string;
}
