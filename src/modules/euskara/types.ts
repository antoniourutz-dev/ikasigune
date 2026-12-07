import type { BiraLearningState } from './logic/biraLearning';

export type EuskaraLevelId =
  | 'hasiberriak'
  | 'esploratzaileak'
  | 'bidelariak'
  | 'adituak'
  | 'maisuak';

export type VocabCategoryId =
  | 'agurrak'
  | 'etxea'
  | 'natura'
  | 'janaria'
  | 'herria'
  | 'kultura'
  | 'gizartea'
  | 'akademikoa';

export type SupportLanguage = 'eu' | 'es' | 'en';

export type EuskaraCompanionId = 'lur' | 'axeri' | 'mendi';

export type EuskaraCompanionMood = 'happy' | 'celebrate' | 'wave' | 'thinking' | 'encourage';

export type EuskaraAccessoryId =
  | 'ninguno'
  | 'txapela-gorria'
  | 'zapi-berdea'
  | 'betaurrekoak'
  | 'lauburu-domina'
  | 'koroa-c1';

export type EuskaraViewId =
  | 'hasiera'
  | 'munduak'
  | 'ibilbidea'
  | 'abentura'
  | 'gogoratu'
  | 'bira-tutorea'
  | 'bira-irakurri'
  | 'bira-istorioa'
  | 'bira-praktika'
  | 'bira-lab'
  | 'bira-liburutegia'
  | 'gramatika'
  | 'tailerra'
  | 'irakurmena'
  | 'aurrerapena';

export type EuskaraWorldId = 'kostaldea' | 'basoa' | 'plaza' | 'gailurra';

export type EuskaraChapterId =
  | 'portu-hitzak'
  | 'kaia-zubia'
  | 'azoka-bikoteak'
  | 'baso-zopa'
  | 'erreka-aditzak'
  | 'baserri-esaldiak'
  | 'bertso-errima'
  | 'plaza-konektoreak'
  | 'erloju-tximista'
  | 'ega-berridazketa'
  | 'esapide-dorrea'
  | 'aditz-gailurra';

export type EuskaraGameMode =
  | 'hitz-ehiza'
  | 'esaldi-eraikitzailea'
  | 'deklinabide-erronka'
  | 'aditz-erronka'
  | 'eguneko-erronka'
  | 'tximista-arcade'
  | 'kaia-zubia'
  | 'azoka-bikoteak'
  | 'baso-zopa'
  | 'erreka-aditzak'
  | 'bertso-errima'
  | 'plaza-konektoreak'
  | 'ega-berridazketa'
  | 'esapide-dorrea'
  | 'aditz-gailurra';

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
  recommendedChapter: EuskaraChapterId;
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
  verbGroup:
    | 'NOR (IZAN)'
    | 'NOR-NORK (UKAN)'
    | 'NOR-NORI'
    | 'NOR-NORI-NORK'
    | 'EGON'
    | 'JOAN'
    | 'BALDINTZA (C1)'
    | 'AHALERA (C1)'
    | 'SUBJUNTIBOA (C1)';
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

export interface BertsoChallenge {
  id: string;
  level: EuskaraLevelId;
  titleEu: string;
  meterLabel: string;
  rhymeFamily: string;
  linesBefore: string[];
  blankLinePrefix: string;
  correctWord: string;
  options: [string, string, string, string];
  meaningEs: string;
  meaningEn: string;
  noteEu: string;
  noteEs: string;
  noteEn: string;
}

export interface ConnectorChallenge {
  id: string;
  level: EuskaraLevelId;
  relationEu: string;
  relationEs: string;
  relationEn: string;
  sentenceBefore: string;
  sentenceAfter: string;
  correctConnector: string;
  options: [string, string, string, string];
  translationEs: string;
  translationEn: string;
  explanationEu: string;
  explanationEs: string;
  explanationEn: string;
}

export interface BerridazketaItem {
  id: string;
  level: 'adituak' | 'maisuak';
  structureLabel: string;
  originalEu: string;
  promptEu: string;
  promptEs: string;
  promptEn: string;
  correctRewrite: string;
  options: [string, string, string, string];
  explanationEu: string;
  explanationEs: string;
  explanationEn: string;
}

export interface C1IdiomItem {
  id: string;
  level: 'adituak' | 'maisuak';
  kind: 'esapidea' | 'sinonimoa';
  expressionEu: string;
  contextEu: string;
  correctMeaningEu: string;
  optionsEu: [string, string, string, string];
  equivalentEs: string;
  equivalentEn: string;
  noteEu: string;
  noteEs: string;
  noteEn: string;
}

export interface WordSearchTheme {
  id: string;
  level: EuskaraLevelId;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  words: { word: string; es: string; en: string }[];
}

export interface EuskaraChapterDef {
  id: EuskaraChapterId;
  worldId: EuskaraWorldId;
  cefrRange: string;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  mechanicLabelEu: string;
  mechanicLabelEs: string;
  mechanicLabelEn: string;
  descEu: string;
  descEs: string;
  descEn: string;
  mapX: number; // percentage 0..100
  mapY: number; // percentage 0..100
}

export interface EuskaraWorldDef {
  id: EuskaraWorldId;
  cefrRange: string;
  targetLevel: EuskaraLevelId;
  nameEu: string;
  nameEs: string;
  nameEn: string;
  taglineEu: string;
  taglineEs: string;
  taglineEn: string;
  lurGreetingEu: string;
  lurGreetingEs: string;
  lurGreetingEn: string;
  accentHex: string;
  mapImage: string;
  chapters: EuskaraChapterDef[];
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
  biraLearning?: BiraLearningState;
  studentName: string;
  selectedLevel: EuskaraLevelId;
  supportLanguage: SupportLanguage;
  soundEnabled: boolean;
  selectedCompanion: EuskaraCompanionId;
  equippedAccessory: EuskaraAccessoryId;
  companionInteractions: number;
  lastHighFiveXpDate?: string;
  onboardingCompleted: boolean;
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
  chapterStars: Partial<Record<EuskaraChapterId, 1 | 2 | 3>>;
  tximistaBestScore: number;
  c1ChallengesSolved: number;
  bertsosCompleted: number;
  wordSearchesCompleted: number;
  memoryGamesCompleted: number;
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
