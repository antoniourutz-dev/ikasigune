import { isPracticeTargetMet } from '../../../campus/learningMetrics';
import { AgeTrackId, TOPICS, TopicId } from './curriculum';
import {
  DAILY_CHALLENGE_XP,
  computeNextDailyStreak,
  getTodayDateKey,
} from './dailyChallenge';
import { InterestId } from './interests';
import {
  CompanionId,
  KiboAccessoryId,
  getDefaultCompanionForTrack,
} from './stageTheme';
import { AdventureChapterId, getAdventureChapterById } from '../game/adventureEngine';

export type ViewMode = 'alumno' | 'docente';

export interface TopicProgress {
  mastery: number; // 0 to 100
  solved: number;
  attempted: number;
  bestStreak: number;
}

export const ABACO_PROGRESS_SCHEMA_VERSION = 2;

export interface AdventureCompletionMetrics {
  mistakes?: number;
  hintsUsed?: number;
  firstTryCorrect?: number;
  challengesCompleted?: number;
  totalChallenges?: number;
}

export interface SessionRecord {
  id: string;
  dateIso: string;
  mode: 'practica' | 'desafio' | 'reto-diario';
  topicTitle: string;
  correct: number;
  total: number;
  xpEarned: number;
  /** Number of challenges/steps completed, distinct from answer attempts. */
  challengesCompleted?: number;
  totalChallenges?: number;
  mistakes?: number;
  hintsUsed?: number;
  firstTryCorrect?: number;
  starsEarned?: 1 | 2 | 3;
  /** True for pre-v2 adventure records whose attempt-level accuracy was not captured. */
  metricsLegacy?: boolean;
}

export interface StudentProgress {
  /** Responses recorded since complete guided-practice accounting was introduced. */
  practiceEvidence?: { correct: number; attempted: number; firstTryCorrect: number; assistedResponses: number };

  schemaVersion?: number;
  studentName: string;
  onboardingCompleted: boolean;
  viewMode: ViewMode;
  soundEnabled: boolean;
  selectedTrack: AgeTrackId;
  selectedCompanion: CompanionId;
  selectedInterest: InterestId;
  xp: number;
  currentStreak: number;
  bestStreak: number;
  dailyStreak: number;
  bestDailyStreak: number;
  lastActiveDate: string | null;
  completedDailyDates: string[];
  reviewTopics: TopicId[];
  totalSolved: number;
  totalAttempted: number;
  totalMistakes?: number;
  totalHintsUsed?: number;
  totalChallengesCompleted?: number;
  firstTrySolved?: number;
  labsExplored: string[];
  completedLabInquiries: string[];
  arcadeBestScore: Record<AgeTrackId, number>;
  adventureStars: Record<AdventureChapterId, number>;
  kiboHighFives: number;
  kiboRiddlesSolved: number;
  kiboAccessoryId: KiboAccessoryId;
  topics: Record<TopicId, TopicProgress>;
  recentSessions: SessionRecord[];
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
}

export const STORAGE_KEY = 'abaco_vivo_progress_v1';

const LEVEL_TITLES = [
  'Observador Numérico',
  'Aprendiz del Ábaco',
  'Explorador de Patrones',
  'Constructor de Ecuaciones',
  'Cartógrafo Geométrico',
  'Analista de Curvas',
  'Estratega Matemático',
  'Maestro del Cálculo',
];

export function createInitialProgress(): StudentProgress {
  const topics = {} as Record<TopicId, TopicProgress>;
  for (const topic of TOPICS) {
    topics[topic.id] = {
      mastery: 0,
      solved: 0,
      attempted: 0,
      bestStreak: 0,
    };
  }

  return {
    schemaVersion: ABACO_PROGRESS_SCHEMA_VERSION,
    practiceEvidence: { correct: 0, attempted: 0, firstTryCorrect: 0, assistedResponses: 0 },
    studentName: 'Estudiante',
    onboardingCompleted: false,
    viewMode: 'alumno',
    soundEnabled: true,
    selectedTrack: 'exploradores',
    selectedCompanion: 'kibo-mini',
    selectedInterest: 'variado',
    xp: 0,
    currentStreak: 0,
    bestStreak: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastActiveDate: null,
    completedDailyDates: [],
    reviewTopics: [],
    totalSolved: 0,
    totalAttempted: 0,
    totalMistakes: 0,
    totalHintsUsed: 0,
    totalChallengesCompleted: 0,
    firstTrySolved: 0,
    labsExplored: [],
    completedLabInquiries: [],
    arcadeBestScore: {
      exploradores: 0,
      constructores: 0,
      estrategas: 0,
    },
    adventureStars: {
      'puente-tablas': 0,
      'laberinto-tesoro': 0,
      'fabrica-pociones': 0,
      'faro-isla': 0,
      'mercado-inventos': 0,
      'taller-simetrias': 0,
      'ascensor-enteros': 0,
      'balanza-ecuaciones': 0,
      'circuito-pemdas': 0,
      'observatorio-proporciones': 0,
      'boveda-primos': 0,
      'radar-coordenadas': 0,
      'canon-parabolico': 0,
      'laser-pitagoras': 0,
      'reactor-sistemas': 0,
      'orbita-probabilidad': 0,
      'esclusa-logica': 0,
      'forja-identidades': 0,
    },
    kiboHighFives: 0,
    kiboRiddlesSolved: 0,
    kiboAccessoryId: 'ninguno',
    topics,
    recentSessions: [],
  };
}

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  const xpPerLevel = 150;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const titleIndex = Math.min(level - 1, LEVEL_TITLES.length - 1);
  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent: Math.round((currentLevelXp / xpPerLevel) * 100),
  };
}

export function touchDailyActivity(
  progress: StudentProgress,
  todayKey: string = getTodayDateKey()
): StudentProgress {
  const nextDailyStreak = computeNextDailyStreak(
    progress.dailyStreak ?? 0,
    progress.lastActiveDate ?? null,
    todayKey
  );
  return {
    ...progress,
    dailyStreak: nextDailyStreak,
    bestDailyStreak: Math.max(progress.bestDailyStreak ?? 0, nextDailyStreak),
    lastActiveDate: todayKey,
  };
}

export function calculatePracticeXp(progress: StudentProgress, correct: boolean, assisted: boolean): number {
  return correct ? (assisted ? 12 : 20) + Math.min((progress.currentStreak + 1) * 2, 10) : 0;
}

export function recordPracticeAnswer(
  progress: StudentProgress,
  topicId: TopicId,
  isCorrect: boolean,
  usedHint: boolean
): { next: StudentProgress; xpDelta: number; masteryDelta: number } {
  const prevTopic = progress.topics[topicId] ?? {
    mastery: 0,
    solved: 0,
    attempted: 0,
    bestStreak: 0,
  };

  const nextStreak = isCorrect ? progress.currentStreak + 1 : 0;
  const xpDelta = calculatePracticeXp(progress, isCorrect, usedHint);
  const masteryDelta = isCorrect ? (usedHint ? 6 : 12) : -3;
  const nextMastery = Math.max(0, Math.min(100, prevTopic.mastery + masteryDelta));

  const nextTopic: TopicProgress = {
    mastery: nextMastery,
    solved: prevTopic.solved + (isCorrect ? 1 : 0),
    attempted: prevTopic.attempted + 1,
    bestStreak: Math.max(prevTopic.bestStreak, nextStreak),
  };

  const prevReview = Array.isArray(progress.reviewTopics) ? progress.reviewTopics : [];
  let nextReview = prevReview;
  if (!isCorrect) {
    nextReview = [topicId, ...prevReview.filter((id) => id !== topicId)].slice(0, 6);
  } else if (nextTopic.solved >= 2 && !usedHint) {
    nextReview = prevReview.filter((id) => id !== topicId);
  }

  const updated = touchDailyActivity({
    ...progress,
    schemaVersion: ABACO_PROGRESS_SCHEMA_VERSION,
    practiceEvidence: {
      correct: (progress.practiceEvidence?.correct ?? 0) + (isCorrect ? 1 : 0),
      attempted: (progress.practiceEvidence?.attempted ?? 0) + 1,
      firstTryCorrect: (progress.practiceEvidence?.firstTryCorrect ?? 0) + (isCorrect && !usedHint ? 1 : 0),
      assistedResponses: (progress.practiceEvidence?.assistedResponses ?? 0) + (usedHint ? 1 : 0),
    },
    xp: progress.xp + xpDelta,
    currentStreak: nextStreak,
    bestStreak: Math.max(progress.bestStreak, nextStreak),
    totalSolved: progress.totalSolved + (isCorrect ? 1 : 0),
    totalAttempted: progress.totalAttempted + 1,
    totalMistakes: (progress.totalMistakes ?? 0) + (isCorrect ? 0 : 1),
    totalHintsUsed: (progress.totalHintsUsed ?? 0) + (usedHint ? 1 : 0),
    totalChallengesCompleted: (progress.totalChallengesCompleted ?? 0) + (isCorrect ? 1 : 0),
    firstTrySolved: (progress.firstTrySolved ?? 0) + (isCorrect && !usedHint ? 1 : 0),
    reviewTopics: nextReview,
    topics: {
      ...progress.topics,
      [topicId]: nextTopic,
    },
  });

  return {
    xpDelta,
    masteryDelta: nextMastery - prevTopic.mastery,
    next: updated,
  };
}

export function recordCompletedSession(
  progress: StudentProgress,
  session: Omit<SessionRecord, 'id' | 'dateIso'>
): StudentProgress {
  const entry: SessionRecord = {
    ...session,
    id: `ses_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dateIso: new Date().toISOString(),
  };

  return {
    ...progress,
    recentSessions: [entry, ...progress.recentSessions].slice(0, 12),
  };
}

export function recordArcadeResult(
  progress: StudentProgress,
  trackId: AgeTrackId,
  score: number,
  correct: number,
  total: number
): { next: StudentProgress; isNewRecord: boolean; xpEarned: number } {
  const prevBest = progress.arcadeBestScore[trackId] ?? 0;
  const isNewRecord = score > prevBest && score > 0;
  const xpEarned = Math.max(10, Math.round(score / 4));

  const trackLabel =
    trackId === 'exploradores'
      ? 'Desafío 8–10 años'
      : trackId === 'constructores'
      ? 'Desafío 11–13 años'
      : 'Desafío 14–16 años';

  const arcadeMistakes = Math.max(0, total - correct);
  const withSession = recordCompletedSession(
    touchDailyActivity({
      ...progress,
      schemaVersion: ABACO_PROGRESS_SCHEMA_VERSION,
      xp: progress.xp + xpEarned,
      totalSolved: progress.totalSolved + correct,
      totalAttempted: progress.totalAttempted + total,
      totalMistakes: (progress.totalMistakes ?? 0) + arcadeMistakes,
      totalChallengesCompleted: (progress.totalChallengesCompleted ?? 0) + correct,
      arcadeBestScore: {
        ...progress.arcadeBestScore,
        [trackId]: Math.max(prevBest, score),
      },
    }),
    {
      mode: 'desafio',
      topicTitle: trackLabel,
      correct,
      total,
      challengesCompleted: correct,
      totalChallenges: total,
      mistakes: arcadeMistakes,
      xpEarned,
    }
  );

  return {
    next: withSession,
    isNewRecord,
    xpEarned,
  };
}

export function recordAdventureComplete(
  progress: StudentProgress,
  chapterId: AdventureChapterId,
  stars: 1 | 2 | 3,
  xpEarned: number,
  solvedCount: number,
  metrics?: AdventureCompletionMetrics
): { next: StudentProgress; isBestStars: boolean } {
  const prevStars = progress.adventureStars[chapterId] ?? 0;
  const isBestStars = stars > prevStars;
  const chapter = getAdventureChapterById(chapterId);

  const safeSolved = Math.max(0, Math.floor(solvedCount));
  const safeMistakes = Math.max(0, Math.floor(metrics?.mistakes ?? 0));
  const safeHints = Math.max(0, Math.floor(metrics?.hintsUsed ?? 0));
  const challengesCompleted = Math.max(
    0,
    Math.floor(metrics?.challengesCompleted ?? safeSolved)
  );
  const totalChallenges = Math.max(
    challengesCompleted,
    Math.floor(metrics?.totalChallenges ?? safeSolved)
  );
  const attempts = Math.max(safeSolved, safeSolved + safeMistakes);
  const firstTryCorrect =
    typeof metrics?.firstTryCorrect === 'number'
      ? Math.max(0, Math.min(safeSolved, Math.floor(metrics.firstTryCorrect)))
      : Math.max(0, safeSolved - safeMistakes);

  const withSession = recordCompletedSession(
    touchDailyActivity({
      ...progress,
      schemaVersion: ABACO_PROGRESS_SCHEMA_VERSION,
      xp: progress.xp + xpEarned,
      totalSolved: progress.totalSolved + safeSolved,
      totalAttempted: progress.totalAttempted + attempts,
      totalMistakes: (progress.totalMistakes ?? 0) + safeMistakes,
      totalHintsUsed: (progress.totalHintsUsed ?? 0) + safeHints,
      totalChallengesCompleted:
        (progress.totalChallengesCompleted ?? 0) + challengesCompleted,
      firstTrySolved: (progress.firstTrySolved ?? 0) + firstTryCorrect,
      adventureStars: {
        ...progress.adventureStars,
        [chapterId]: Math.max(prevStars, stars),
      },
    }),
    {
      mode: 'desafio',
      topicTitle: `Aventura: ${chapter.title}`,
      correct: safeSolved,
      total: attempts,
      challengesCompleted,
      totalChallenges,
      mistakes: safeMistakes,
      hintsUsed: safeHints,
      firstTryCorrect,
      starsEarned: stars,
      xpEarned,
    }
  );

  return {
    next: withSession,
    isBestStars,
  };
}

export function recordDailyChallengeComplete(
  progress: StudentProgress,
  trackId: AgeTrackId,
  correct: number,
  total: number,
  todayKey: string = getTodayDateKey()
): { next: StudentProgress; xpEarned: number; alreadyCompletedToday: boolean } {
  const prevDates = Array.isArray(progress.completedDailyDates)
    ? progress.completedDailyDates
    : [];
  const alreadyCompletedToday = prevDates.includes(todayKey);
  const xpEarned = alreadyCompletedToday ? 0 : DAILY_CHALLENGE_XP;
  const nextDates = alreadyCompletedToday
    ? prevDates
    : [...prevDates, todayKey].slice(-30);

  const trackLabel =
    trackId === 'exploradores'
      ? 'Reto del Día (8–10 años)'
      : trackId === 'constructores'
      ? 'Reto del Día (11–13 años)'
      : 'Reto del Día (14–16 años)';

  const dailyMistakes = Math.max(0, total - correct);
  const touched = touchDailyActivity(
    {
      ...progress,
      schemaVersion: ABACO_PROGRESS_SCHEMA_VERSION,
      xp: progress.xp + xpEarned,
      totalSolved: progress.totalSolved + correct,
      totalAttempted: progress.totalAttempted + total,
      totalMistakes: (progress.totalMistakes ?? 0) + dailyMistakes,
      totalChallengesCompleted: (progress.totalChallengesCompleted ?? 0) + correct,
      completedDailyDates: nextDates,
    },
    todayKey
  );

  const next = alreadyCompletedToday
    ? touched
    : recordCompletedSession(touched, {
        mode: 'reto-diario',
        topicTitle: trackLabel,
        correct,
        total,
        challengesCompleted: correct,
        totalChallenges: total,
        mistakes: dailyMistakes,
        xpEarned,
      });

  return {
    next,
    xpEarned,
    alreadyCompletedToday,
  };
}

export function completeOnboarding(
  progress: StudentProgress,
  payload: {
    studentName: string;
    trackId: AgeTrackId;
    interestId: InterestId;
  }
): StudentProgress {
  const cleanName = payload.studentName.trim().slice(0, 28) || 'Estudiante';
  return {
    ...progress,
    studentName: cleanName,
    selectedTrack: payload.trackId,
    selectedCompanion: getDefaultCompanionForTrack(payload.trackId),
    selectedInterest: payload.interestId,
    onboardingCompleted: true,
    viewMode: 'alumno',
  };
}

export function setViewMode(progress: StudentProgress, mode: ViewMode): StudentProgress {
  return {
    ...progress,
    viewMode: mode,
  };
}

export function reopenOnboarding(progress: StudentProgress): StudentProgress {
  return {
    ...progress,
    onboardingCompleted: false,
    viewMode: 'alumno',
  };
}

export function setSoundEnabled(progress: StudentProgress, soundEnabled: boolean): StudentProgress {
  return {
    ...progress,
    soundEnabled,
  };
}

export function recordTopicNeedsReview(progress: StudentProgress, topicId: TopicId): StudentProgress {
  const prevReview = Array.isArray(progress.reviewTopics) ? progress.reviewTopics : [];
  return {
    ...progress,
    reviewTopics: [topicId, ...prevReview.filter((id) => id !== topicId)].slice(0, 6),
  };
}

export function markLabExplored(progress: StudentProgress, labId: string): StudentProgress {
  if (progress.labsExplored.includes(labId)) {
    return progress;
  }
  return {
    ...progress,
    xp: progress.xp + 15,
    labsExplored: [...progress.labsExplored, labId],
  };
}

export function markLabInquiryCompleted(progress: StudentProgress, labId: string): StudentProgress {
  if (progress.completedLabInquiries.includes(labId)) {
    return progress;
  }
  return {
    ...progress,
    xp: progress.xp + 25,
    completedLabInquiries: [...progress.completedLabInquiries, labId],
  };
}

export function recordKiboHighFive(progress: StudentProgress): StudentProgress {
  return {
    ...progress,
    kiboHighFives: (progress.kiboHighFives ?? 0) + 1,
  };
}

export function recordKiboRiddleSolved(progress: StudentProgress): StudentProgress {
  return touchDailyActivity({
    ...progress,
    xp: progress.xp + 10,
    kiboRiddlesSolved: (progress.kiboRiddlesSolved ?? 0) + 1,
  });
}

export function setKiboAccessory(
  progress: StudentProgress,
  accessoryId: KiboAccessoryId
): StudentProgress {
  return {
    ...progress,
    kiboAccessoryId: accessoryId,
  };
}

export function getTotalAdventureStars(progress: StudentProgress): number {
  return Object.values(progress.adventureStars).reduce((acc, s) => acc + (s ?? 0), 0);
}

export function getKiboFriendshipPoints(progress: StudentProgress): number {
  const totalStars = getTotalAdventureStars(progress);
  return (
    (progress.kiboHighFives ?? 0) * 2 +
    (progress.kiboRiddlesSolved ?? 0) * 4 +
    Math.min(progress.totalSolved, 40) +
    totalStars * 2
  );
}

export function getUnlockedKiboAccessories(progress: StudentProgress): KiboAccessoryId[] {
  const unlocked: KiboAccessoryId[] = ['ninguno'];
  const totalStars = getTotalAdventureStars(progress);
  if ((progress.kiboHighFives ?? 0) >= 2 || totalStars >= 1) {
    unlocked.push('panuelo-explorador');
  }
  if ((progress.kiboRiddlesSolved ?? 0) >= 1 || progress.labsExplored.length >= 2) {
    unlocked.push('gafas-taller');
  }
  if (progress.totalSolved >= 5 || progress.xp >= 100) {
    unlocked.push('banda-ninja');
  }
  if (totalStars >= 6) {
    unlocked.push('corona-estelar');
  }
  if (progress.xp >= 350) {
    unlocked.push('capa-polimata');
  }
  return unlocked;
}

export function getTrackMasteryAverage(progress: StudentProgress, trackId: AgeTrackId): number {
  const trackTopics = TOPICS.filter((t) => t.trackId === trackId);
  if (trackTopics.length === 0) return 0;
  const sum = trackTopics.reduce((acc, t) => acc + (progress.topics[t.id]?.mastery ?? 0), 0);
  return Math.round(sum / trackTopics.length);
}

export function getOverallAccuracy(progress: StudentProgress): number {
  if (progress.totalAttempted === 0) return 0;
  return Math.round((progress.totalSolved / progress.totalAttempted) * 100);
}

export function computeAchievements(progress: StudentProgress): AchievementBadge[] {
  const masteredCount = Object.values(progress.topics).filter(isPracticeTargetMet).length;
  const topArcade = Math.max(
    progress.arcadeBestScore.exploradores,
    progress.arcadeBestScore.constructores,
    progress.arcadeBestScore.estrategas
  );

  return [
    {
      id: 'primer-paso',
      title: 'Primer Descubrimiento',
      description: 'Resuelve tus primeros 5 ejercicios correctamente.',
      unlocked: progress.totalSolved >= 5,
      progressLabel: `${Math.min(progress.totalSolved, 5)} / 5`,
    },
    {
      id: 'racha-firme',
      title: 'Racha Imparable',
      description: 'Consigue 6 respuestas correctas seguidas sin fallar.',
      unlocked: progress.bestStreak >= 6,
      progressLabel: `${Math.min(progress.bestStreak, 6)} / 6`,
    },
    {
      id: 'cientifico-visual',
      title: 'Científico de Laboratorio',
      description: 'Explora al menos 3 laboratorios visuales interactivos.',
      unlocked: progress.labsExplored.length >= 3,
      progressLabel: `${Math.min(progress.labsExplored.length, 3)} / 3`,
    },
    {
      id: 'mente-veloz',
      title: 'Cálculo Relámpago',
      description: 'Supera 150 puntos en una ronda de Desafío Relámpago.',
      unlocked: topArcade >= 150,
      progressLabel: `${Math.min(topArcade, 150)} / 150 pts`,
    },
    {
      id: 'dominio-tema',
      title: 'Especialista de Tema',
      description: 'Alcanza al menos 80% de dominio en un tema completo.',
      unlocked: masteredCount >= 1,
      progressLabel: `${Math.min(masteredCount, 1)} / 1 tema`,
    },
    {
      id: 'tablas-maestro',
      title: 'Ninja de las Tablas',
      description: 'Resuelve al menos 5 retos de Tablas de Multiplicar con éxito.',
      unlocked: (progress.topics['tablas-multiplicar']?.solved ?? 0) >= 5,
      progressLabel: `${Math.min(progress.topics['tablas-multiplicar']?.solved ?? 0, 5)} / 5`,
    },
    {
      id: 'explorador-labs',
      title: 'Inventor de Laboratorios',
      description: 'Experimenta en al menos 6 laboratorios interactivos distintos.',
      unlocked: progress.labsExplored.length >= 6,
      progressLabel: `${Math.min(progress.labsExplored.length, 6)} / 6`,
    },
    {
      id: 'isla-aventuras',
      title: 'Explorador del Valle',
      description: 'Completa al menos 3 videojuegos de El valle de los números (8–10 años).',
      unlocked:
        ([
          'puente-tablas',
          'laberinto-tesoro',
          'fabrica-pociones',
          'faro-isla',
          'mercado-inventos',
          'taller-simetrias',
        ] as const).filter((id) => (progress.adventureStars[id] ?? 0) > 0).length >= 3,
      progressLabel: `${Math.min(
        ([
          'puente-tablas',
          'laberinto-tesoro',
          'fabrica-pociones',
          'faro-isla',
          'mercado-inventos',
          'taller-simetrias',
        ] as const).filter((id) => (progress.adventureStars[id] ?? 0) > 0).length,
        3
      )} / 3 enclaves`,
    },
    {
      id: 'arquitecto-ciudadela',
      title: 'Arquitecto de la Ciudadela',
      description: 'Completa al menos 3 videojuegos de La ciudadela geométrica (11–13 años).',
      unlocked:
        ([
          'ascensor-enteros',
          'balanza-ecuaciones',
          'circuito-pemdas',
          'observatorio-proporciones',
          'boveda-primos',
          'radar-coordenadas',
        ] as const).filter((id) => (progress.adventureStars[id] ?? 0) > 0).length >= 3,
      progressLabel: `${Math.min(
        ([
          'ascensor-enteros',
          'balanza-ecuaciones',
          'circuito-pemdas',
          'observatorio-proporciones',
          'boveda-primos',
          'radar-coordenadas',
        ] as const).filter((id) => (progress.adventureStars[id] ?? 0) > 0).length,
        3
      )} / 3 enclaves`,
    },
    {
      id: 'estratega-orbital',
      title: 'Estratega de la Lógica',
      description: 'Completa al menos 3 videojuegos de Los dominios de la lógica (14–16 años).',
      unlocked:
        ([
          'canon-parabolico',
          'laser-pitagoras',
          'reactor-sistemas',
          'orbita-probabilidad',
          'esclusa-logica',
          'forja-identidades',
        ] as const).filter((id) => (progress.adventureStars[id] ?? 0) > 0).length >= 3,
      progressLabel: `${Math.min(
        ([
          'canon-parabolico',
          'laser-pitagoras',
          'reactor-sistemas',
          'orbita-probabilidad',
          'esclusa-logica',
          'forja-identidades',
        ] as const).filter((id) => (progress.adventureStars[id] ?? 0) > 0).length,
        3
      )} / 3 enclaves`,
    },
    {
      id: 'amigo-kibo',
      title: 'Mejores Amigos con Ku',
      description: 'Interactúa con Ku chocando los cinco y resolviendo sus retos express.',
      unlocked: (progress.kiboHighFives ?? 0) >= 3 && (progress.kiboRiddlesSolved ?? 0) >= 1,
      progressLabel: `${Math.min((progress.kiboHighFives ?? 0) + (progress.kiboRiddlesSolved ?? 0), 4)} / 4 interacciones`,
    },
    {
      id: 'racha-diaria',
      title: 'Constancia Viva',
      description: 'Completa 3 Retos del Día o mantén una racha de 3 días seguidos.',
      unlocked:
        (progress.bestDailyStreak ?? 0) >= 3 ||
        (progress.completedDailyDates?.length ?? 0) >= 3,
      progressLabel: `${Math.min(
        Math.max(progress.bestDailyStreak ?? 0, progress.completedDailyDates?.length ?? 0),
        3
      )} / 3 días`,
    },
    {
      id: 'polimata',
      title: 'Polímata del Ábaco',
      description: 'Alcanza 500 XP combinando práctica, laboratorios y aventuras.',
      unlocked: progress.xp >= 500,
      progressLabel: `${Math.min(progress.xp, 500)} / 500 XP`,
    },
  ];
}

export function hasLegacyAbacoAccuracySessions(progress: StudentProgress): boolean {
  return Array.isArray(progress.recentSessions)
    ? progress.recentSessions.some((s) => Boolean(s.metricsLegacy))
    : false;
}

/**
 * Pure, idempotent, backwards-compatible migration from v1 to v2 of Ábaco Vivo progress.
 * Preserves all XP, stars, topic mastery, streaks, and IDs without inventing errors.
 * Marks pre-v2 adventure sessions that lacked attempt-level error telemetry with `metricsLegacy: true`.
 */
export function migrateAbacoProgress(raw: unknown): StudentProgress {
  const fallback = createInitialProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;

  const parsed = raw as Partial<StudentProgress>;
  const sourceVersion =
    typeof parsed.schemaVersion === 'number' && Number.isFinite(parsed.schemaVersion)
      ? parsed.schemaVersion
      : 1;

  const resolvedTrack = parsed.selectedTrack ?? fallback.selectedTrack;
  const validCompanions: CompanionId[] = ['kibo-mini', 'kibo-taller', 'kibo-pro'];
  const resolvedCompanion: CompanionId =
    parsed.selectedCompanion && validCompanions.includes(parsed.selectedCompanion)
      ? parsed.selectedCompanion
      : getDefaultCompanionForTrack(resolvedTrack);
  const validAccessories: KiboAccessoryId[] = [
    'ninguno',
    'panuelo-explorador',
    'gafas-taller',
    'banda-ninja',
    'corona-estelar',
    'capa-polimata',
  ];
  const resolvedAccessory: KiboAccessoryId =
    parsed.kiboAccessoryId && validAccessories.includes(parsed.kiboAccessoryId)
      ? parsed.kiboAccessoryId
      : 'ninguno';
  const resolvedViewMode: ViewMode =
    parsed.viewMode === 'docente' || parsed.viewMode === 'alumno'
      ? parsed.viewMode
      : 'alumno';
  const hasPriorActivity =
    (typeof parsed.xp === 'number' && parsed.xp > 0) ||
    (typeof parsed.totalSolved === 'number' && parsed.totalSolved > 0);
  const resolvedOnboarding =
    typeof parsed.onboardingCompleted === 'boolean'
      ? parsed.onboardingCompleted
      : hasPriorActivity;

  const rawSessions = Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [];
  const migratedSessions: SessionRecord[] = rawSessions.map((ses) => {
    if (
      sourceVersion < ABACO_PROGRESS_SCHEMA_VERSION &&
      ses &&
      ses.mode === 'desafio' &&
      typeof ses.mistakes !== 'number' &&
      typeof ses.topicTitle === 'string' &&
      ses.topicTitle.startsWith('Aventura:') &&
      ses.correct === ses.total
    ) {
      return {
        ...ses,
        challengesCompleted: ses.challengesCompleted ?? ses.correct,
        totalChallenges: ses.totalChallenges ?? ses.total,
        metricsLegacy: true,
      };
    }
    return ses;
  });

  const safeXp =
    typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0;
  const safeSolved =
    typeof parsed.totalSolved === 'number' && Number.isFinite(parsed.totalSolved)
      ? Math.max(0, parsed.totalSolved)
      : 0;
  const safeAttempted =
    typeof parsed.totalAttempted === 'number' && Number.isFinite(parsed.totalAttempted)
      ? Math.max(0, parsed.totalAttempted)
      : 0;

  return {
    ...fallback,
    ...parsed,
    schemaVersion: ABACO_PROGRESS_SCHEMA_VERSION,
    practiceEvidence: normalizePracticeEvidence(parsed.practiceEvidence),
    xp: safeXp,
    totalSolved: safeSolved,
    totalAttempted: safeAttempted,
    totalMistakes:
      typeof parsed.totalMistakes === 'number' && Number.isFinite(parsed.totalMistakes)
        ? Math.max(0, parsed.totalMistakes)
        : Math.max(0, safeAttempted - safeSolved),
    totalHintsUsed:
      typeof parsed.totalHintsUsed === 'number' && Number.isFinite(parsed.totalHintsUsed)
        ? Math.max(0, parsed.totalHintsUsed)
        : 0,
    totalChallengesCompleted:
      typeof parsed.totalChallengesCompleted === 'number' &&
      Number.isFinite(parsed.totalChallengesCompleted)
        ? Math.max(0, parsed.totalChallengesCompleted)
        : safeSolved,
    firstTrySolved:
      typeof parsed.firstTrySolved === 'number' && Number.isFinite(parsed.firstTrySolved)
        ? Math.max(0, parsed.firstTrySolved)
        : 0,
    onboardingCompleted: resolvedOnboarding,
    viewMode: resolvedViewMode,
    soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    selectedTrack: resolvedTrack,
    selectedCompanion: resolvedCompanion,
    dailyStreak:
      typeof parsed.dailyStreak === 'number' && Number.isFinite(parsed.dailyStreak)
        ? Math.max(0, parsed.dailyStreak)
        : 0,
    bestDailyStreak:
      typeof parsed.bestDailyStreak === 'number' && Number.isFinite(parsed.bestDailyStreak)
        ? Math.max(0, parsed.bestDailyStreak)
        : 0,
    lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    completedDailyDates: Array.isArray(parsed.completedDailyDates)
      ? parsed.completedDailyDates.filter((d): d is string => typeof d === 'string')
      : [],
    reviewTopics: Array.isArray(parsed.reviewTopics)
      ? (parsed.reviewTopics.filter((id) =>
          TOPICS.some((t) => t.id === id)
        ) as TopicId[]).slice(0, 6)
      : [],
    kiboHighFives: typeof parsed.kiboHighFives === 'number' ? parsed.kiboHighFives : 0,
    kiboRiddlesSolved:
      typeof parsed.kiboRiddlesSolved === 'number' ? parsed.kiboRiddlesSolved : 0,
    kiboAccessoryId: resolvedAccessory,
    arcadeBestScore: {
      ...fallback.arcadeBestScore,
      ...(parsed.arcadeBestScore ?? {}),
    },
    adventureStars: {
      ...fallback.adventureStars,
      ...(parsed.adventureStars ?? {}),
    },
    topics: {
      ...fallback.topics,
      ...(parsed.topics ?? {}),
    },
    labsExplored: Array.isArray(parsed.labsExplored) ? parsed.labsExplored : [],
    completedLabInquiries: Array.isArray(parsed.completedLabInquiries)
      ? parsed.completedLabInquiries
      : [],
    selectedInterest: parsed.selectedInterest ?? 'variado',
    recentSessions: migratedSessions,
  };
}

export function loadProgress(): StudentProgress {
  const fallback = createInitialProgress();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return migrateAbacoProgress(parsed);
  } catch {
    return fallback;
  }
}

export function saveProgress(progress: StudentProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function normalizePracticeEvidence(raw: StudentProgress['practiceEvidence']): NonNullable<StudentProgress['practiceEvidence']> {
  if (!raw || ![raw.correct, raw.attempted, raw.firstTryCorrect, raw.assistedResponses].every(
    (n) => Number.isSafeInteger(n) && n >= 0
  ) || raw.correct > raw.attempted || raw.firstTryCorrect > raw.correct || raw.assistedResponses > raw.attempted) {
    return { correct: 0, attempted: 0, firstTryCorrect: 0, assistedResponses: 0 };
  }
  return { ...raw };
}
export function getPracticeAccuracy(progress: StudentProgress): number | null {
  const evidence = normalizePracticeEvidence(progress.practiceEvidence);
  return evidence.attempted > 0 ? Math.round(evidence.correct / evidence.attempted * 100) : null;
}
