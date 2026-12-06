import { normalizeDoinu } from '../modules/musika/logic/doinuTutor';
/**
 * Pure Campus Student Progress Aggregator
 *
 * Reads existing Ábaco Vivo (`abaco_vivo_progress_v1`) and MusikaLab (`musikalab_progress_v1`)
 * data shapes without modifying their schemas, computing normalized snapshots for
 * the IkasiGune Campus Home and Student Panel.
 */

import {
  StudentProgress as AbacoProgress,
  computeAchievements as computeAbacoAchievements,
  getLevelInfo as getAbacoLevelInfo,
  getOverallAccuracy as getAbacoAccuracy,
  getTotalAdventureStars,
  hasLegacyAbacoAccuracySessions,
  migrateAbacoProgress,
} from '../modules/abaco/math/progressStore';
import {
  getDailyChallengeHeadline as getAbacoDailyHeadline,
  getTodayDateKey,
} from '../modules/abaco/math/dailyBasics';
import {
  ACHIEVEMENTS as MUSIKA_ACHIEVEMENTS,
  createInitialProgress as createInitialMusikaProgress,
  getDailyChallengeForDate as getMusikaDaily,
  getLevelInfo as getMusikaLevelInfo,
} from '../modules/musika/store/progressLogic';
import type { UserProgress as MusikaProgress } from '../modules/musika/types/music';
import * as musikaEs from '../modules/musika/i18n/summary/es';
import * as musikaEu from '../modules/musika/i18n/summary/eu';
import * as musikaEn from '../modules/musika/i18n/summary/en';
import {
  computeEuskaraAchievements,
  getEuskaraLevelInfo,
  getTotalEuskaraChapterStars,
  normalizeEuskaraProgress,
  TOTAL_EUSKARA_CHAPTER_STARS,
} from '../modules/euskara/logic/progressStore';
import { getEuskaraDailyHeadline } from '../modules/euskara/logic/dailyBasics';
import { GUARDIANS } from '../guardians/guardianCatalog';
import type { CampusLanguage, CampusProfileStorage } from './i18n';
import type { SubjectThemeKey } from './designTokens';

export type ActiveSubjectId = 'matematicas' | 'musica' | 'euskara';

export interface CampusMissionItem {
  id: string;
  subjectId: ActiveSubjectId;
  subjectLabel: string;
  appName: string;
  title: string;
  description: string;
  rewardXp: number;
  completedToday: boolean;
  dailyHref: string;
  themeKey: SubjectThemeKey;
}

export interface CampusAchievementItem {
  id: string;
  subjectId: ActiveSubjectId;
  subjectLabel: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
  themeKey: SubjectThemeKey;
}

export interface CampusActivityItem {
  id: string;
  subjectId: ActiveSubjectId;
  subjectLabel: string;
  title: string;
  detail: string;
  xpEarned: number;
  timestampMs: number;
  themeKey: SubjectThemeKey;
}

export interface SubjectMetric {
  label: string;
  value: string;
}

export interface CampusCompanionPreview {
  subjectId: ActiveSubjectId;
  subjectLabel: string;
  name: string;
  imageSrc: string;
  themeKey: SubjectThemeKey;
}

export interface CampusWeeklyDay {
  dateKey: string;
  shortLabel: string;
  sessionsCount: number;
  xpEarned: number;
  hasDailyCompletion: boolean;
  isToday: boolean;
}

export interface SubjectXpShare {
  subjectId: ActiveSubjectId;
  subjectLabel: string;
  appName: string;
  xp: number;
  percent: number;
  themeKey: SubjectThemeKey;
}

export interface SubjectProgressSnapshot {
  subjectId: ActiveSubjectId;
  appName: string;
  subjectLabel: string;
  themeKey: SubjectThemeKey;
  xp: number;
  level: number;
  levelTitle: string;
  levelPercent: number;
  streakDays: number;
  bestStreakDays: number;
  studentName: string | null;
  completedDailyDates: string[];
  companionPreview?: CampusCompanionPreview;
  dailyMission: CampusMissionItem;
  achievements: CampusAchievementItem[];
  recentActivities: CampusActivityItem[];
  metrics: SubjectMetric[];
  hasActivity: boolean;
  /** True when pre-v2 adventure records exist whose attempt-level accuracy was not recorded. */
  hasLegacyAccuracySessions?: boolean;
}

export interface CampusRankInfo {
  rankNumber: number;
  title: string;
  currentXp: number;
  xpIntoRank: number;
  xpPerRank: number;
  progressPercent: number;
  xpToNextRank: number;
}

export interface AggregatedStudentSummary {
  displayName: string;
  totalXp: number;
  campusRank: CampusRankInfo;
  activeStreakDays: number;
  completedDailyMissionsCount: number;
  totalDailyMissionsCount: number;
  unlockedAchievementsCount: number;
  totalAchievementsCount: number;
  subjects: SubjectProgressSnapshot[];
  dailyMissions: CampusMissionItem[];
  achievements: CampusAchievementItem[];
  recentActivities: CampusActivityItem[];
  weeklyActivity: CampusWeeklyDay[];
  subjectXpShares: SubjectXpShare[];
  activeCompanions: CampusCompanionPreview[];
  recommendedSubjectId: ActiveSubjectId;
  hasLegacyMathAccuracy?: boolean;
}

// Only the MusikaLab sections the campus reads, shaped like the full dictionary.
function toMusikaDict(summary: typeof musikaEs): Record<string, unknown> {
  return {
    achievements: summary.achievements,
    daily: summary.daily,
    games: { catalog: summary.catalog },
  };
}

const MUSIKA_DICTS: Record<CampusLanguage, Record<string, unknown>> = {
  es: toMusikaDict(musikaEs),
  eu: toMusikaDict(musikaEu),
  en: toMusikaDict(musikaEn),
};

function resolveDictPath(dict: Record<string, unknown>, path: string): string {
  const parts = path.split('.');
  let curr: unknown = dict;
  for (const part of parts) {
    if (curr && typeof curr === 'object' && part in (curr as Record<string, unknown>)) {
      curr = (curr as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof curr === 'string' ? curr : path;
}

const RANK_TITLES: Record<CampusLanguage, string[]> = {
  es: [
    'Curioso del Campus',
    'Explorador Activo',
    'Aprendiz Versátil',
    'Constructor de Ideas',
    'Creador Interdisciplinar',
    'Maestro de IkasiGune',
  ],
  eu: [
    'Kanpuseko Jakin-mina',
    'Esploratzaile Aktiboa',
    'Ikasle Polibalentea',
    'Ideien Eraikitzailea',
    'Sortzaile Diziplinartekoa',
    'IkasiGuneko Maisua',
  ],
  en: [
    'Campus Curious',
    'Active Explorer',
    'Versatile Learner',
    'Idea Builder',
    'Interdisciplinary Creator',
    'IkasiGune Master',
  ],
};

export function computeCampusRank(totalXp: number, language: CampusLanguage = 'es'): CampusRankInfo {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
  const xpPerRank = 300;
  const rankNumber = Math.floor(safeXp / xpPerRank) + 1;
  const xpIntoRank = safeXp % xpPerRank;
  const titles = RANK_TITLES[language] ?? RANK_TITLES.es;
  const title = titles[Math.min(rankNumber - 1, titles.length - 1)];

  return {
    rankNumber,
    title,
    currentXp: safeXp,
    xpIntoRank,
    xpPerRank,
    progressPercent: Math.round((xpIntoRank / xpPerRank) * 100),
    xpToNextRank: xpPerRank - xpIntoRank,
  };
}

export function normalizeAbacoProgress(raw: unknown): AbacoProgress {
  return migrateAbacoProgress(raw);
}

export function normalizeMusikaProgress(raw: unknown): MusikaProgress {
  const fallback = createInitialMusikaProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  const parsed = raw as Partial<MusikaProgress>;
  return {
    ...fallback,
    ...parsed,
    xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0,
    streakDays:
      typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
        ? Math.max(0, parsed.streakDays)
        : 0,
    completedDailyDates: Array.isArray(parsed.completedDailyDates)
      ? parsed.completedDailyDates.filter((d): d is string => typeof d === 'string')
      : [],
    completedLessonIds: Array.isArray(parsed.completedLessonIds)
      ? parsed.completedLessonIds.filter((id): id is string => typeof id === 'string')
      : [],
    unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
      ? parsed.unlockedAchievements.filter((id): id is string => typeof id === 'string')
      : [],
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    doinuTutor: normalizeDoinu(parsed.doinuTutor),
    savedCompositions: Array.isArray(parsed.savedCompositions) ? parsed.savedCompositions : [],
    favoriteGames: Array.isArray(parsed.favoriteGames)
      ? parsed.favoriteGames
      : fallback.favoriteGames,
    conceptStats:
      parsed.conceptStats && typeof parsed.conceptStats === 'object'
        ? parsed.conceptStats
        : {},
    bestScores:
      parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
  };
}

export function buildMathSnapshot(
  rawProgress: unknown,
  todayKey: string = getTodayDateKey(),
  language: CampusLanguage = 'es'
): SubjectProgressSnapshot {
  const progress = normalizeAbacoProgress(rawProgress);
  const levelInfo = getAbacoLevelInfo(progress.xp);
  const accuracy = getAbacoAccuracy(progress);
  const adventureStars = getTotalAdventureStars(progress);
  const dailyChallenge = getAbacoDailyHeadline(progress.selectedTrack, todayKey);
  const completedToday = progress.completedDailyDates.includes(todayKey);

  const subjectLabel =
    language === 'eu' ? 'Matematika' : language === 'en' ? 'Mathematics' : 'Matemáticas';

  const rawAchievements = computeAbacoAchievements(progress);
  const achievements: CampusAchievementItem[] = rawAchievements.map((badge) => ({
    id: `math:${badge.id}`,
    subjectId: 'matematicas',
    subjectLabel,
    title: badge.title,
    description: badge.description,
    unlocked: badge.unlocked,
    progressLabel: badge.progressLabel,
    themeKey: 'matematicas',
  }));

  const recentActivities: CampusActivityItem[] = progress.recentSessions.slice(0, 6).map((session) => {
    const parsedTime = Date.parse(session.dateIso);
    const hasAttempts = session.total > 0;
    const pct = hasAttempts ? Math.round((session.correct / session.total) * 100) : 0;
    const starsPart =
      typeof session.starsEarned === 'number' ? ` · ${session.starsEarned}★` : '';

    let detail: string;
    if (session.metricsLegacy) {
      detail =
        language === 'eu'
          ? `${session.correct}/${session.total} erronka · aurreko erregistroa`
          : language === 'en'
          ? `${session.correct}/${session.total} challenges · prior record`
          : `${session.correct}/${session.total} retos · registro anterior`;
    } else if (
      typeof session.challengesCompleted === 'number' &&
      typeof session.totalChallenges === 'number' &&
      hasAttempts
    ) {
      detail =
        language === 'eu'
          ? `${session.challengesCompleted}/${session.totalChallenges} erronka · ${pct}% (${session.correct}/${session.total} saiakera)${starsPart}`
          : language === 'en'
          ? `${session.challengesCompleted}/${session.totalChallenges} challenges · ${pct}% (${session.correct}/${session.total} tries)${starsPart}`
          : `${session.challengesCompleted}/${session.totalChallenges} retos · ${pct}% (${session.correct}/${session.total} intentos)${starsPart}`;
    } else if (hasAttempts) {
      detail = `${session.correct}/${session.total} · ${pct}%${starsPart}`;
    } else {
      detail = `${session.correct}/${session.total}${starsPart}`;
    }

    return {
      id: `math:${session.id}`,
      subjectId: 'matematicas',
      subjectLabel,
      title: session.topicTitle,
      detail,
      xpEarned: session.xpEarned,
      timestampMs: Number.isFinite(parsedTime) ? parsedTime : 0,
      themeKey: 'matematicas',
    };
  });

  const metrics: SubjectMetric[] =
    language === 'eu'
      ? [
          { label: 'Asmatutakoak', value: String(progress.totalSolved) },
          { label: 'Zehaztasuna', value: `${accuracy}%` },
          { label: 'Izarrak', value: String(adventureStars) },
          { label: 'Laborategiak', value: String(progress.labsExplored.length) },
        ]
      : language === 'en'
      ? [
          { label: 'Solved', value: String(progress.totalSolved) },
          { label: 'Accuracy', value: `${accuracy}%` },
          { label: 'Adventure stars', value: String(adventureStars) },
          { label: 'Labs explored', value: String(progress.labsExplored.length) },
        ]
      : [
          { label: 'Aciertos', value: String(progress.totalSolved) },
          { label: 'Precisión', value: `${accuracy}%` },
          { label: 'Estrellas', value: String(adventureStars) },
          { label: 'Laboratorios', value: String(progress.labsExplored.length) },
        ];

  const customName =
    progress.studentName && progress.studentName.trim() !== '' && progress.studentName !== 'Estudiante'
      ? progress.studentName.trim()
      : null;

  return {
    subjectId: 'matematicas',
    appName: 'Ábaco Vivo',
    subjectLabel,
    themeKey: 'matematicas',
    xp: progress.xp,
    level: levelInfo.level,
    levelTitle: levelInfo.title,
    levelPercent: levelInfo.progressPercent,
    streakDays: progress.dailyStreak,
    bestStreakDays: Math.max(progress.bestDailyStreak, progress.dailyStreak),
    studentName: customName,
    completedDailyDates: progress.completedDailyDates,
    companionPreview: {
      subjectId: 'matematicas',
      subjectLabel,
      name: GUARDIANS.ku.name,
      imageSrc: GUARDIANS.ku.image,
      themeKey: 'matematicas',
    },
    dailyMission: {
      id: `math-daily-${todayKey}`,
      subjectId: 'matematicas',
      subjectLabel,
      appName: 'Ábaco Vivo',
      title: dailyChallenge.title,
      description: dailyChallenge.subtitle,
      rewardXp: dailyChallenge.xpReward,
      completedToday,
      dailyHref: '#/matematicas?daily=1',
      themeKey: 'matematicas',
    },
    achievements,
    recentActivities,
    metrics,
    hasActivity:
      progress.xp > 0 ||
      progress.totalAttempted > 0 ||
      progress.labsExplored.length > 0 ||
      progress.recentSessions.length > 0,
    hasLegacyAccuracySessions: hasLegacyAbacoAccuracySessions(progress),
  };
}

export function buildMusicSnapshot(
  rawProgress: unknown,
  todayKey: string = getTodayDateKey(),
  language: CampusLanguage = 'es'
): SubjectProgressSnapshot {
  const progress = normalizeMusikaProgress(rawProgress);
  const levelInfo = getMusikaLevelInfo(progress.xp);
  const daily = getMusikaDaily(todayKey);
  const completedToday = progress.completedDailyDates.includes(todayKey);
  const dict = MUSIKA_DICTS[language] ?? MUSIKA_DICTS.es;

  const subjectLabel =
    language === 'eu' ? 'Musika' : language === 'en' ? 'Music' : 'Música';

  const levelPrefix =
    language === 'eu' ? `${levelInfo.level}. maila` : language === 'en' ? `Level ${levelInfo.level}` : `Nivel ${levelInfo.level}`;

  const totalStars = progress.attempts.reduce((sum, a) => sum + (a.stars ?? 0), 0);

  const achievements: CampusAchievementItem[] = MUSIKA_ACHIEVEMENTS.map((ach) => {
    const unlocked = progress.unlockedAchievements.includes(ach.id) || ach.check(progress);
    return {
      id: `music:${ach.id}`,
      subjectId: 'musica',
      subjectLabel,
      title: resolveDictPath(dict, ach.titleKey),
      description: resolveDictPath(dict, ach.descKey),
      unlocked,
      progressLabel: unlocked
        ? language === 'eu'
          ? 'Osatuta'
          : language === 'en'
          ? 'Completed'
          : 'Completado'
        : language === 'eu'
        ? 'Egiteke'
        : language === 'en'
        ? 'Pending'
        : 'Pendiente',
      themeKey: 'musica',
    };
  });

  const recentActivities: CampusActivityItem[] = progress.attempts.slice(0, 6).map((attempt) => {
    const gameName = resolveDictPath(dict, `games.catalog.${attempt.gameId}.title`);
    return {
      id: `music:${attempt.id}`,
      subjectId: 'musica',
      subjectLabel,
      title: gameName !== `games.catalog.${attempt.gameId}.title` ? gameName : attempt.gameId,
      detail: `${attempt.score}/${attempt.total} · ${attempt.stars}★`,
      xpEarned: attempt.xpEarned,
      timestampMs: Number.isFinite(attempt.timestamp) ? attempt.timestamp : 0,
      themeKey: 'musica',
    };
  });

  const metrics: SubjectMetric[] =
    language === 'eu'
      ? [
          { label: 'Ikasgaiak', value: String(progress.completedLessonIds.length) },
          { label: 'Partidak', value: String(progress.attempts.length) },
          { label: 'Izarrak', value: String(totalStars) },
          { label: 'Konposizioak', value: String(progress.savedCompositions.length) },
        ]
      : language === 'en'
      ? [
          { label: 'Lessons', value: String(progress.completedLessonIds.length) },
          { label: 'Sessions', value: String(progress.attempts.length) },
          { label: 'Stars', value: String(totalStars) },
          { label: 'Compositions', value: String(progress.savedCompositions.length) },
        ]
      : [
          { label: 'Lecciones', value: String(progress.completedLessonIds.length) },
          { label: 'Partidas', value: String(progress.attempts.length) },
          { label: 'Estrellas', value: String(totalStars) },
          { label: 'Composiciones', value: String(progress.savedCompositions.length) },
        ];

  const customName =
    progress.displayName && progress.displayName.trim() !== '' && progress.displayName !== 'Músico'
      ? progress.displayName.trim()
      : null;

  return {
    subjectId: 'musica',
    appName: 'MusikaLab',
    subjectLabel,
    themeKey: 'musica',
    xp: progress.xp,
    level: levelInfo.level,
    levelTitle: levelPrefix,
    levelPercent: levelInfo.percent,
    streakDays: progress.streakDays,
    bestStreakDays: progress.streakDays,
    studentName: customName,
    completedDailyDates: progress.completedDailyDates,
    companionPreview: {
      subjectId: 'musica',
      subjectLabel,
      name: GUARDIANS.doinu.name,
      imageSrc: GUARDIANS.doinu.image,
      themeKey: 'musica',
    },
    dailyMission: {
      id: `music-daily-${todayKey}`,
      subjectId: 'musica',
      subjectLabel,
      appName: 'MusikaLab',
      title: resolveDictPath(dict, daily.titleKey),
      description: resolveDictPath(dict, daily.descKey),
      rewardXp: daily.bonusXp,
      completedToday,
      dailyHref: '#/musica?daily=1',
      themeKey: 'musica',
    },
    achievements,
    recentActivities,
    metrics,
    hasActivity:
      progress.xp > 0 ||
      progress.attempts.length > 0 ||
      progress.completedLessonIds.length > 0 ||
      progress.savedCompositions.length > 0,
  };
}

export function buildEuskaraSnapshot(
  rawProgress: unknown,
  todayKey: string = getTodayDateKey(),
  language: CampusLanguage = 'es'
): SubjectProgressSnapshot {
  const progress = normalizeEuskaraProgress(rawProgress);
  const levelInfo = getEuskaraLevelInfo(progress.xp);
  const daily = getEuskaraDailyHeadline(todayKey);
  const completedToday = progress.completedDailyDates.includes(todayKey);

  const subjectLabel =
    language === 'en' ? 'Basque (Euskara)' : 'Euskara';

  const rawAchievements = computeEuskaraAchievements(progress);
  const achievements: CampusAchievementItem[] = rawAchievements.map((badge) => ({
    id: `euskara:${badge.id}`,
    subjectId: 'euskara',
    subjectLabel,
    title:
      language === 'eu' ? badge.titleEu : language === 'en' ? badge.titleEn : badge.titleEs,
    description:
      language === 'eu' ? badge.descEu : language === 'en' ? badge.descEn : badge.descEs,
    unlocked: badge.unlocked,
    progressLabel: badge.progressLabel,
    themeKey: 'euskara',
  }));

  const recentActivities: CampusActivityItem[] = progress.recentSessions
    .slice(0, 6)
    .map((session) => {
      const parsedTime = Date.parse(session.dateIso);
      return {
        id: `euskara:${session.id}`,
        subjectId: 'euskara',
        subjectLabel,
        title: session.title,
        detail: `${session.correct}/${session.total} · ${session.stars}★`,
        xpEarned: session.xpEarned,
        timestampMs: Number.isFinite(parsedTime) ? parsedTime : 0,
        themeKey: 'euskara',
      };
    });

  const worldStars = getTotalEuskaraChapterStars(progress);
  const metrics: SubjectMetric[] =
    language === 'eu'
      ? [
          { label: 'Izarrak', value: `${worldStars}/${TOTAL_EUSKARA_CHAPTER_STARS}` },
          { label: 'Hitzak', value: String(progress.masteredVocabIds.length) },
          { label: 'Ikasgaiak', value: String(progress.completedUnitIds.length) },
          { label: 'Irakurmenak', value: String(progress.completedReadingIds.length) },
        ]
      : language === 'en'
      ? [
          { label: 'World stars', value: `${worldStars}/${TOTAL_EUSKARA_CHAPTER_STARS}` },
          { label: 'Words', value: String(progress.masteredVocabIds.length) },
          { label: 'Units', value: String(progress.completedUnitIds.length) },
          { label: 'Readings', value: String(progress.completedReadingIds.length) },
        ]
      : [
          { label: 'Estrellas', value: `${worldStars}/${TOTAL_EUSKARA_CHAPTER_STARS}` },
          { label: 'Palabras', value: String(progress.masteredVocabIds.length) },
          { label: 'Unidades', value: String(progress.completedUnitIds.length) },
          { label: 'Lecturas', value: String(progress.completedReadingIds.length) },
        ];

  const customName =
    progress.studentName &&
    progress.studentName.trim() !== '' &&
    progress.studentName !== 'Ikaslea'
      ? progress.studentName.trim()
      : null;

  return {
    subjectId: 'euskara',
    appName: 'Euskara Gunea',
    subjectLabel,
    themeKey: 'euskara',
    xp: progress.xp,
    level: levelInfo.level,
    levelTitle:
      language === 'eu' ? levelInfo.titleEu : language === 'en' ? levelInfo.titleEn : levelInfo.titleEs,
    levelPercent: levelInfo.progressPercent,
    streakDays: progress.dailyStreak,
    bestStreakDays: Math.max(progress.bestDailyStreak, progress.dailyStreak),
    studentName: customName,
    completedDailyDates: progress.completedDailyDates,
    companionPreview: {
      subjectId: 'euskara',
      subjectLabel,
      name: GUARDIANS.bira.name,
      imageSrc: GUARDIANS.bira.image,
      themeKey: 'euskara',
    },
    dailyMission: {
      id: `euskara-daily-${todayKey}`,
      subjectId: 'euskara',
      subjectLabel,
      appName: 'Euskara Gunea',
      title: language === 'eu' ? daily.titleEu : language === 'en' ? daily.titleEn : daily.titleEs,
      description:
        language === 'eu' ? daily.descEu : language === 'en' ? daily.descEn : daily.descEs,
      rewardXp: daily.rewardXp,
      completedToday,
      dailyHref: '#/euskara?daily=1',
      themeKey: 'euskara',
    },
    achievements,
    recentActivities,
    metrics,
    hasActivity:
      progress.xp > 0 ||
      progress.totalAttempted > 0 ||
      progress.completedUnitIds.length > 0 ||
      progress.completedReadingIds.length > 0 ||
      progress.recentSessions.length > 0,
  };
}

const WEEKDAY_SHORT: Record<CampusLanguage, string[]> = {
  es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  eu: ['Ig', 'Al', 'As', 'Az', 'Og', 'Or', 'Lr'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

function dateToKeyUtc(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildWeeklyCampusActivity(
  snapshots: SubjectProgressSnapshot[],
  todayKey: string,
  language: CampusLanguage
): CampusWeeklyDay[] {
  const [yStr, mStr, dStr] = todayKey.split('-');
  const anchor = new Date(
    Date.UTC(Number(yStr) || 2026, (Number(mStr) || 1) - 1, Number(dStr) || 1)
  );
  const labels = WEEKDAY_SHORT[language] ?? WEEKDAY_SHORT.es;

  const dailySet = new Set<string>();
  const countByDay = new Map<string, number>();
  const xpByDay = new Map<string, number>();

  for (const snap of snapshots) {
    for (const dKey of snap.completedDailyDates ?? []) {
      dailySet.add(dKey);
    }
    for (const act of snap.recentActivities) {
      if (act.timestampMs > 0) {
        const key = dateToKeyUtc(new Date(act.timestampMs));
        countByDay.set(key, (countByDay.get(key) ?? 0) + 1);
        xpByDay.set(key, (xpByDay.get(key) ?? 0) + Math.max(0, act.xpEarned));
      }
    }
  }

  const days: CampusWeeklyDay[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(anchor.getTime() - offset * 86_400_000);
    const dateKey = dateToKeyUtc(dt);
    const hasDaily = dailySet.has(dateKey);
    const sessionsCount = Math.max(countByDay.get(dateKey) ?? 0, hasDaily ? 1 : 0);
    const xpEarned = xpByDay.get(dateKey) ?? (hasDaily ? 50 : 0);
    days.push({
      dateKey,
      shortLabel: labels[dt.getUTCDay()] ?? '',
      sessionsCount,
      xpEarned,
      hasDailyCompletion: hasDaily,
      isToday: offset === 0,
    });
  }

  return days;
}

export function aggregateCampusStudent(params: {
  snapshots: SubjectProgressSnapshot[];
  profile: CampusProfileStorage;
  language: CampusLanguage;
  defaultStudentName: string;
  todayKey?: string;
}): AggregatedStudentSummary {
  const { snapshots, profile, language, defaultStudentName, todayKey = getTodayDateKey() } = params;

  const totalXp = snapshots.reduce((sum, s) => sum + s.xp, 0);
  const campusRank = computeCampusRank(totalXp, language);
  const activeStreakDays = snapshots.reduce((max, s) => Math.max(max, s.streakDays), 0);

  const dailyMissions = snapshots.map((s) => s.dailyMission);
  const completedDailyMissionsCount = dailyMissions.filter((m) => m.completedToday).length;

  const achievements = snapshots.flatMap((s) => s.achievements);
  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  const recentActivities = snapshots
    .flatMap((s) => s.recentActivities)
    .sort((a, b) => b.timestampMs - a.timestampMs)
    .slice(0, 10);

  const weeklyActivity = buildWeeklyCampusActivity(snapshots, todayKey, language);

  const subjectXpShares: SubjectXpShare[] = snapshots.map((s) => ({
    subjectId: s.subjectId,
    subjectLabel: s.subjectLabel,
    appName: s.appName,
    xp: s.xp,
    percent: totalXp > 0 ? Math.round((s.xp / totalXp) * 100) : 0,
    themeKey: s.themeKey,
  }));

  const activeCompanions: CampusCompanionPreview[] = snapshots
    .map((s) => s.companionPreview)
    .filter((c): c is CampusCompanionPreview => Boolean(c));

  const customProfileName = profile.displayName?.trim() || null;
  const fallbackSubjectName = snapshots.find((s) => s.studentName)?.studentName ?? null;
  const displayName = customProfileName ?? fallbackSubjectName ?? defaultStudentName;

  const pendingMission = dailyMissions.find((m) => !m.completedToday);
  const recommendedSubjectId: ActiveSubjectId =
    pendingMission?.subjectId ?? snapshots[0]?.subjectId ?? 'matematicas';

  return {
    displayName,
    totalXp,
    campusRank,
    activeStreakDays,
    completedDailyMissionsCount,
    totalDailyMissionsCount: dailyMissions.length,
    unlockedAchievementsCount,
    totalAchievementsCount: achievements.length,
    subjects: snapshots,
    dailyMissions,
    achievements,
    recentActivities,
    weeklyActivity,
    subjectXpShares,
    activeCompanions,
    recommendedSubjectId,
    hasLegacyMathAccuracy: snapshots.some(
      (s) => s.subjectId === 'matematicas' && Boolean(s.hasLegacyAccuracySessions)
    ),
  };
}
