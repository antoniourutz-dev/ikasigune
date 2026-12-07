import { emptyDoinu, applyDoinuSession } from '../logic/doinuTutor';
import type { DoinuCapture } from '../logic/doinuCompetencies';
import type {
  ActivityAttempt,
  ConceptStat,
  GameId,
  GameLaunchConfig,
  LearningCategory,
  UserProgress,
} from '../types/music';

export const XP_PER_LEVEL = 250;

export function getTodayDateString(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLevelInfo(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  return {
    level,
    currentLevelXp,
    nextLevelXp: XP_PER_LEVEL,
    percent: Math.round((currentLevelXp / XP_PER_LEVEL) * 100),
  };
}

export function calculateStars(score: number, total: number): 0 | 1 | 2 | 3 {
  if (total <= 0) return 0;
  const ratio = score / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.65) return 2;
  if (ratio >= 0.35) return 1;
  return 0;
}

export function updateStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  todayStr: string
): { streakDays: number; lastActiveDate: string } {
  if (!lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayStr };
  }
  if (lastActiveDate === todayStr) {
    return { streakDays: Math.max(1, currentStreak), lastActiveDate: todayStr };
  }

  const prev = new Date(`${lastActiveDate}T00:00:00Z`).getTime();
  const curr = new Date(`${todayStr}T00:00:00Z`).getTime();
  const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return { streakDays: currentStreak + 1, lastActiveDate: todayStr };
  }
  return { streakDays: 1, lastActiveDate: todayStr };
}

export interface AchievementDefinition {
  id: string;
  titleKey: string;
  descKey: string;
  category: LearningCategory | 'general';
  check: (p: UserProgress) => boolean;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-activity',
    titleKey: 'achievements.firstActivity.title',
    descKey: 'achievements.firstActivity.desc',
    category: 'general',
    check: (p) => p.attempts.length >= 1,
  },
  {
    id: 'perfect-round',
    titleKey: 'achievements.perfectRound.title',
    descKey: 'achievements.perfectRound.desc',
    category: 'theory',
    check: (p) => p.attempts.some((a) => a.total > 0 && a.score === a.total),
  },
  {
    id: 'rhythm-keeper',
    titleKey: 'achievements.rhythmKeeper.title',
    descKey: 'achievements.rhythmKeeper.desc',
    category: 'rhythm',
    check: (p) =>
      p.attempts.some(
        (a) =>
          (a.gameId === 'rhythm-performance' || a.gameId === 'rhythm-dictation') &&
          a.stars >= 2
      ),
  },
  {
    id: 'sharp-ear',
    titleKey: 'achievements.sharpEar.title',
    descKey: 'achievements.sharpEar.desc',
    category: 'ear',
    check: (p) => p.attempts.some((a) => a.gameId === 'ear-training' && a.stars >= 2),
  },
  {
    id: 'composer-spark',
    titleKey: 'achievements.composerSpark.title',
    descKey: 'achievements.composerSpark.desc',
    category: 'general',
    check: (p) => p.savedCompositions.length >= 1,
  },
  {
    id: 'daily-challenger',
    titleKey: 'achievements.dailyChallenger.title',
    descKey: 'achievements.dailyChallenger.desc',
    category: 'general',
    check: (p) => p.completedDailyDates.length >= 1,
  },
  {
    id: 'explorer-five',
    titleKey: 'achievements.explorerFive.title',
    descKey: 'achievements.explorerFive.desc',
    category: 'culture',
    check: (p) => new Set(p.attempts.map((a) => a.gameId)).size >= 4,
  },
  {
    id: 'level-three',
    titleKey: 'achievements.levelThree.title',
    descKey: 'achievements.levelThree.desc',
    category: 'general',
    check: (p) => getLevelInfo(p.xp).level >= 3,
  },
];

export function evaluateUnlockedAchievements(progress: UserProgress): string[] {
  const existing = new Set(progress.unlockedAchievements);
  for (const ach of ACHIEVEMENTS) {
    if (ach.check(progress)) {
      existing.add(ach.id);
    }
  }
  return Array.from(existing);
}

/**
 * Returns concepts ordered by error rate (highest priority first) for adaptive review.
 */
export function getAdaptiveReviewConcepts(
  conceptStats: Record<string, ConceptStat>,
  limit = 5
): (ConceptStat & { errorRate: number })[] {
  return Object.values(conceptStats)
    .filter((c) => c.errors > 0 && c.attempts > 0)
    .map((c) => ({
      ...c,
      errorRate: c.errors / c.attempts,
    }))
    .sort((a, b) => {
      if (b.errorRate !== a.errorRate) return b.errorRate - a.errorRate;
      return b.errors - a.errors;
    })
    .slice(0, limit);
}

/**
 * Deterministic Daily Challenge based on calendar date string (YYYY-MM-DD).
 */
export function getDailyChallengeForDate(dateStr: string): {
  titleKey: string;
  descKey: string;
  bonusXp: number;
  config: GameLaunchConfig;
} {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) % 10000;
  }

  const pool: {
    titleKey: string;
    descKey: string;
    bonusXp: number;
    config: GameLaunchConfig;
  }[] = [
    {
      titleKey: 'daily.noteSprint.title',
      descKey: 'daily.noteSprint.desc',
      bonusXp: 80,
      config: { gameId: 'note-reading', clef: 'treble', level: 2, isDailyChallenge: true },
    },
    {
      titleKey: 'daily.rhythmPulse.title',
      descKey: 'daily.rhythmPulse.desc',
      bonusXp: 90,
      config: { gameId: 'rhythm-performance', level: 2, isDailyChallenge: true },
    },
    {
      titleKey: 'daily.earIntervals.title',
      descKey: 'daily.earIntervals.desc',
      bonusXp: 85,
      config: { gameId: 'ear-training', earMode: 'interval', level: 1, isDailyChallenge: true },
    },
    {
      titleKey: 'daily.bassClef.title',
      descKey: 'daily.bassClef.desc',
      bonusXp: 85,
      config: { gameId: 'note-reading', clef: 'bass', level: 1, isDailyChallenge: true },
    },
    {
      titleKey: 'daily.dictation.title',
      descKey: 'daily.dictation.desc',
      bonusXp: 90,
      config: { gameId: 'rhythm-dictation', level: 1, isDailyChallenge: true },
    },
    {
      titleKey: 'daily.triviaCulture.title',
      descKey: 'daily.triviaCulture.desc',
      bonusXp: 75,
      config: { gameId: 'music-trivia', triviaCategory: 'all', isDailyChallenge: true },
    },
  ];

  return pool[hash % pool.length];
}

export function createInitialProgress(): UserProgress {
  return {
    displayName: 'Músico',
    avatarId: 'clef',
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    completedDailyDates: [],
    completedLessonIds: [],
    favoriteGames: ['note-reading', 'rhythm-performance'],
    unlockedAchievements: [],
    attempts: [],
    conceptStats: {},
    doinuTutor: emptyDoinu(),
    latencyOffsetMs: 0,
    savedCompositions: [],
    bestScores: {},
  };
}

export function applyActivityResult(
  prev: UserProgress,
  params: {
    gameId: GameId;
    category: LearningCategory;
    score: number;
    total: number;
    mistakes?: { conceptKey: string; labelKey: string }[];
    practicedConcepts?: { conceptKey: string; labelKey: string }[];
    isDailyChallenge?: boolean;
    sourceLessonId?: string;
    doinuCapture?: DoinuCapture;
    todayStr?: string;
  }
): { next: UserProgress; attempt: ActivityAttempt; newlyUnlocked: string[] } {
  const todayStr = params.todayStr ?? getTodayDateString();
  const stars = calculateStars(params.score, params.total);
  const baseXp = Math.max(15, params.score * 12 + stars * 10);
  const dailyBonus =
    params.isDailyChallenge && !prev.completedDailyDates.includes(todayStr) ? 60 : 0;
  const xpEarned = baseXp + dailyBonus;

  const attempt: ActivityAttempt = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gameId: params.gameId,
    timestamp: Date.now(),
    score: params.score,
    total: params.total,
    xpEarned,
    stars,
    mistakes: (params.mistakes ?? []).map((m) => m.conceptKey),
    practicedConceptKeys: [...new Set((params.practicedConcepts??[]).map(c=>c.conceptKey).filter(k=>typeof k==='string'&&k.length>0&&k.length<=180))].slice(0,200),
  };

  const conceptStats: Record<string, ConceptStat> = { ...prev.conceptStats };
  for (const item of params.practicedConcepts ?? []) {
    const existing = conceptStats[item.conceptKey] ?? {
      conceptKey: item.conceptKey,
      labelKey: item.labelKey,
      category: params.category,
      attempts: 0,
      errors: 0,
      lastPracticed: Date.now(),
    };
    conceptStats[item.conceptKey] = {
      ...existing,
      attempts: existing.attempts + 1,
      lastPracticed: Date.now(),
    };
  }
  for (const miss of params.mistakes ?? []) {
    const existing = conceptStats[miss.conceptKey] ?? {
      conceptKey: miss.conceptKey,
      labelKey: miss.labelKey,
      category: params.category,
      attempts: 1,
      errors: 0,
      lastPracticed: Date.now(),
    };
    conceptStats[miss.conceptKey] = {
      ...existing,
      attempts: Math.max(existing.attempts, existing.errors + 1),
      errors: existing.errors + 1,
      lastPracticed: Date.now(),
    };
  }

  const streak = updateStreak(prev.streakDays, prev.lastActiveDate, todayStr);
  const completedDailyDates =
    params.isDailyChallenge && !prev.completedDailyDates.includes(todayStr)
      ? [...prev.completedDailyDates, todayStr]
      : prev.completedDailyDates;

  const completedLessonIds =
    params.sourceLessonId &&
    stars >= 1 &&
    !prev.completedLessonIds.includes(params.sourceLessonId)
      ? [...prev.completedLessonIds, params.sourceLessonId]
      : prev.completedLessonIds;

  const prevBest = prev.bestScores[params.gameId] ?? 0;
  const pct = params.total > 0 ? Math.round((params.score / params.total) * 100) : 0;

  const draft: UserProgress = {
    ...prev,
    xp: prev.xp + xpEarned,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
    completedDailyDates,
    completedLessonIds,
    attempts: [attempt, ...prev.attempts].slice(0, 80),
    conceptStats,
    doinuTutor: applyDoinuSession(prev.doinuTutor, params, todayStr),
    bestScores: {
      ...prev.bestScores,
      [params.gameId]: Math.max(prevBest, pct),
    },
  };

  const unlockedAchievements = evaluateUnlockedAchievements(draft);
  const newlyUnlocked = unlockedAchievements.filter(
    (id) => !prev.unlockedAchievements.includes(id)
  );

  return {
    next: { ...draft, unlockedAchievements },
    attempt,
    newlyUnlocked,
  };
}
