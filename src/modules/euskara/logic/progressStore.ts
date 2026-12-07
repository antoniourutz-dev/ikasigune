import { emptyBiraLearning, normalizeBiraLearning, type BiraLearningState } from './biraLearning';
import { BIRA_MISSIONS, copy } from '../data/biraCurriculum';
import { profileStorage } from '../../../campus/localProfiles';
import { computeNextDailyStreak, getTodayDateKey } from '../../../campus/dateUtils';
import { getBiraConfirmedStepsCount } from './euskaraSummaryStore';
import type {
  EuskaraAccessoryId,
  EuskaraAchievement,
  EuskaraChapterId,
  EuskaraCompanionId,
  EuskaraGameMode,
  EuskaraLevelId,
  EuskaraLevelInfo,
  EuskaraProgress,
  EuskaraSessionRecord,
  SupportLanguage,
} from '../types';
import { EUSKARA_DAILY_XP } from './euskaraDailyMeta';

export const EUSKARA_STORAGE_KEY = 'euskara_gunea_progress_v1';
export const TOTAL_EUSKARA_CHAPTER_STARS = 36;

const LEVEL_TITLES = [
  { eu: 'Hiztun Hasiberria', es: 'Hablante Inicial', en: 'Starting Speaker' },
  { eu: 'Hitzen Bilatzailea', es: 'Buscador de Palabras', en: 'Word Explorer' },
  { eu: 'Esaldi Eraikitzailea', es: 'Constructor de Frases', en: 'Sentence Builder' },
  { eu: 'Deklinabide Trebea', es: 'Experto en Sufijos', en: 'Suffix Crafter' },
  { eu: 'Irakurle Kuriosoa', es: 'Lector Curioso', en: 'Curious Reader' },
  { eu: 'Euskara Bidelaria', es: 'Viajero del Euskera', en: 'Basque Pathfinder' },
  { eu: 'Bertsozale Gaztea', es: 'Versificador Joven', en: 'Young Verse Crafter' },
  { eu: 'Hizlari Arina', es: 'Orador Fluido', en: 'Fluent Speaker' },
  { eu: 'Berridazle Fina', es: 'Estilista', en: 'Stylist' },
  { eu: 'Euskara Maisu Gorena', es: 'Maestro Supremo de Euskera', en: 'Grand Basque Master' },
];

export function createInitialEuskaraProgress(): EuskaraProgress {
  return {
    biraLearning: emptyBiraLearning(),
    studentName: 'Ikaslea',
    selectedLevel: 'hasiberriak',
    supportLanguage: 'es',
    soundEnabled: true,
    selectedCompanion: 'lur',
    equippedAccessory: 'ninguno',
    companionInteractions: 0,
    onboardingCompleted: false,
    xp: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastActiveDate: null,
    completedDailyDates: [],
    completedUnitIds: [],
    completedReadingIds: [],
    masteredVocabIds: [],
    sentencesBuilt: 0,
    grammarCorrect: 0,
    totalCorrect: 0,
    totalAttempted: 0,
    workshopsExplored: [],
    chapterStars: {},
    tximistaBestScore: 0,
    c1ChallengesSolved: 0,
    bertsosCompleted: 0,
    wordSearchesCompleted: 0,
    memoryGamesCompleted: 0,
    bestScores: {},
    recentSessions: [],
  };
}

export function getTotalEuskaraChapterStars(progress: EuskaraProgress): number {
  return Object.values(progress.chapterStars ?? {}).reduce<number>(
    (acc, stars) => acc + (typeof stars === 'number' ? stars : 0),
    0
  );
}

export function getEuskaraLevelInfo(xp: number): EuskaraLevelInfo {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
  const xpPerLevel = 160;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const titleObj = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    level,
    titleEu: titleObj.eu,
    titleEs: titleObj.es,
    titleEn: titleObj.en,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent: Math.round((currentLevelXp / xpPerLevel) * 100),
  };
}

export function calculateEuskaraStars(correct: number, total: number): 0 | 1 | 2 | 3 {
  if (total <= 0) return 0;
  const ratio = correct / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.65) return 2;
  if (ratio >= 0.35) return 1;
  return 0;
}

function touchActivity(
  progress: EuskaraProgress,
  todayKey: string = getTodayDateKey()
): EuskaraProgress {
  const nextStreak = computeNextDailyStreak(
    progress.dailyStreak,
    progress.lastActiveDate,
    todayKey
  );
  return {
    ...progress,
    dailyStreak: nextStreak,
    bestDailyStreak: Math.max(progress.bestDailyStreak, nextStreak),
    lastActiveDate: todayKey,
  };
}

function prependSession(
  progress: EuskaraProgress,
  entry: Omit<EuskaraSessionRecord, 'id' | 'dateIso'>
): EuskaraProgress {
  const session: EuskaraSessionRecord = {
    ...entry,
    id: `eu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dateIso: new Date().toISOString(),
  };
  return {
    ...progress,
    recentSessions: [session, ...progress.recentSessions].slice(0, 15),
  };
}

export function recordGameSession(
  prev: EuskaraProgress,
  params: {
    mode: EuskaraGameMode;
    chapterId?: EuskaraChapterId;
    title: string;
    correct: number;
    total: number;
    overrideStars?: 0 | 1 | 2 | 3;
    masteredVocabIds?: string[];
    sentencesAdded?: number;
    grammarAdded?: number;
    tximistaScore?: number;
    c1SolvedAdded?: number;
    bertsosAdded?: number;
    wordSearchAdded?: number;
    memoryAdded?: number;
    todayKey?: string;
  }
): { next: EuskaraProgress; xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean } {
  const todayKey = params.todayKey ?? getTodayDateKey();
  const stars = params.overrideStars ?? calculateEuskaraStars(params.correct, params.total);
  const pct = params.total > 0 ? Math.round((params.correct / params.total) * 100) : 0;

  const isDaily = params.mode === 'eguneko-erronka';
  const alreadyCompletedDaily = isDaily && prev.completedDailyDates.includes(todayKey);

  const baseXp =
    params.mode === 'tximista-arcade' && typeof params.tximistaScore === 'number'
      ? Math.max(15, Math.min(120, Math.round(params.tximistaScore / 4) + stars * 10))
      : Math.max(12, params.correct * 12 + stars * 8);
  const dailyBonus = isDaily && !alreadyCompletedDaily ? EUSKARA_DAILY_XP : 0;
  const xpEarned = isDaily ? (alreadyCompletedDaily ? 15 : dailyBonus) : baseXp;

  const mergedVocab = new Set(prev.masteredVocabIds);
  for (const id of params.masteredVocabIds ?? []) {
    mergedVocab.add(id);
  }

  const nextDailyDates =
    isDaily && !alreadyCompletedDaily
      ? [...prev.completedDailyDates, todayKey].slice(-30)
      : prev.completedDailyDates;

  const prevBest = prev.bestScores[params.mode] ?? 0;
  const nextChapterStars = { ...prev.chapterStars };
  if (params.chapterId && stars > 0) {
    const existing = nextChapterStars[params.chapterId] ?? 0;
    if (stars > existing) {
      nextChapterStars[params.chapterId] = stars as 1 | 2 | 3;
    }
  }

  const nextTximistaBest =
    typeof params.tximistaScore === 'number'
      ? Math.max(prev.tximistaBestScore, params.tximistaScore)
      : prev.tximistaBestScore;

  const updated = prependSession(
    touchActivity(
      {
        ...prev,
        xp: prev.xp + xpEarned,
        completedDailyDates: nextDailyDates,
        masteredVocabIds: Array.from(mergedVocab),
        sentencesBuilt: prev.sentencesBuilt + (params.sentencesAdded ?? 0),
        grammarCorrect: prev.grammarCorrect + (params.grammarAdded ?? 0),
        totalCorrect: prev.totalCorrect + params.correct,
        totalAttempted: prev.totalAttempted + params.total,
        chapterStars: nextChapterStars,
        tximistaBestScore: nextTximistaBest,
        c1ChallengesSolved: prev.c1ChallengesSolved + (params.c1SolvedAdded ?? 0),
        bertsosCompleted: prev.bertsosCompleted + (params.bertsosAdded ?? 0),
        wordSearchesCompleted: prev.wordSearchesCompleted + (params.wordSearchAdded ?? 0),
        memoryGamesCompleted: prev.memoryGamesCompleted + (params.memoryAdded ?? 0),
        bestScores: {
          ...prev.bestScores,
          [params.mode]: Math.max(prevBest, pct),
        },
      },
      todayKey
    ),
    {
      mode: params.mode,
      title: params.title,
      correct: params.correct,
      total: params.total,
      xpEarned,
      stars,
    }
  );

  return { next: updated, xpEarned, stars, alreadyCompletedDaily };
}

export function recordReadingComplete(
  prev: EuskaraProgress,
  params: {
    passageId: string;
    title: string;
    correct: number;
    total: number;
    todayKey?: string;
  }
): { next: EuskaraProgress; xpEarned: number; stars: 0 | 1 | 2 | 3 } {
  const todayKey = params.todayKey ?? getTodayDateKey();
  const stars = calculateEuskaraStars(params.correct, params.total);
  const firstTime = !prev.completedReadingIds.includes(params.passageId);
  const xpEarned = (firstTime ? 30 : 15) + params.correct * 8;

  const nextReadings = firstTime
    ? [...prev.completedReadingIds, params.passageId]
    : prev.completedReadingIds;

  const updated = prependSession(
    touchActivity(
      {
        ...prev,
        xp: prev.xp + xpEarned,
        completedReadingIds: nextReadings,
        totalCorrect: prev.totalCorrect + params.correct,
        totalAttempted: prev.totalAttempted + params.total,
      },
      todayKey
    ),
    {
      mode: 'irakurmena',
      title: params.title,
      correct: params.correct,
      total: params.total,
      xpEarned,
      stars,
    }
  );

  return { next: updated, xpEarned, stars };
}

export function markUnitCompleted(
  prev: EuskaraProgress,
  unitId: string,
  unitTitle: string,
  todayKey: string = getTodayDateKey()
): EuskaraProgress {
  if (prev.completedUnitIds.includes(unitId)) return prev;
  const xpEarned = 25;
  return prependSession(
    touchActivity(
      {
        ...prev,
        xp: prev.xp + xpEarned,
        completedUnitIds: [...prev.completedUnitIds, unitId],
      },
      todayKey
    ),
    {
      mode: 'ibilbidea',
      title: unitTitle,
      correct: 1,
      total: 1,
      xpEarned,
      stars: 3,
    }
  );
}

export function markWorkshopExplored(prev: EuskaraProgress, workshopId: string): EuskaraProgress {
  if (prev.workshopsExplored.includes(workshopId)) return prev;
  return {
    ...prev,
    xp: prev.xp + 15,
    workshopsExplored: [...prev.workshopsExplored, workshopId],
  };
}

export function recordCompanionInteraction(
  prev: EuskaraProgress,
  params: {
    bonusXp?: number;
    todayKey?: string;
    kind?: 'high-five' | 'express';
  } = {}
): { next: EuskaraProgress; xpEarned: number } {
  const todayKey = params.todayKey ?? getTodayDateKey();
  const rawBonus = Math.max(0, Math.floor(params.bonusXp ?? 10));
  const kind = params.kind ?? (rawBonus <= 10 ? 'high-five' : 'express');

  if (kind === 'high-five' && prev.lastHighFiveXpDate === todayKey) {
    return {
      next: {
        ...prev,
        companionInteractions: prev.companionInteractions + 1,
      },
      xpEarned: 0,
    };
  }

  const next = touchActivity(
    {
      ...prev,
      xp: prev.xp + rawBonus,
      companionInteractions: prev.companionInteractions + 1,
      ...(kind === 'high-five' ? { lastHighFiveXpDate: todayKey } : {}),
    },
    todayKey
  );
  return { next, xpEarned: rawBonus };
}

function countBiraTotals(state: BiraLearningState | undefined) {
  const missions = state?.missions ?? {};
  let confirmedSteps = 0;
  let reviewAnswered = 0;
  let reviewCorrect = 0;
  const completedMissionIds = new Set<string>();

  for (const [missionId, row] of Object.entries(missions)) {
    if (!row) continue;
    const confirmed = (row.records ?? []).filter((r) => r.confirmed).length;
    confirmedSteps += confirmed;
    if (typeof row.completedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.completedOn)) {
      completedMissionIds.add(missionId);
    }
    for (const rev of row.review?.records ?? []) {
      reviewAnswered += 1;
      if (rev.correct) reviewCorrect += 1;
    }
  }

  const labSolved = Object.values(state?.lab?.items ?? {}).filter((item) => item?.solved).length;
  const readingAnswered = state?.reading?.records?.length ?? 0;
  const storyAnswered = Object.values(state?.story?.chapters ?? {}).reduce(
    (sum, ch) => sum + (ch?.records?.length ?? 0),
    0
  );
  const practicePassed = Object.values(state?.practice ?? {}).reduce(
    (sum, recs) => sum + (recs ?? []).filter((r) => r.passed).length,
    0
  );

  return {
    confirmedSteps,
    reviewAnswered,
    reviewCorrect,
    completedMissionIds,
    labSolved,
    readingAnswered,
    storyAnswered,
    practicePassed,
  };
}

/**
 * Syncs verified BIRA-20 guided learning progress into unified EuskaraProgress
 * (XP, daily streak, and mission completion sessions) so TopBar, Campus Home,
 * StudentPanel, and TeacherDashboard reflect BIRA-20 study immediately.
 */
export function applyBiraLearningDelta(
  prev: EuskaraProgress,
  nextBira: BiraLearningState,
  todayKey: string = getTodayDateKey()
): EuskaraProgress {
  const before = countBiraTotals(prev.biraLearning);
  const after = countBiraTotals(nextBira);

  const deltaSteps = Math.max(0, after.confirmedSteps - before.confirmedSteps);
  const deltaReviews = Math.max(0, after.reviewAnswered - before.reviewAnswered);
  const deltaReviewCorrect = Math.max(0, after.reviewCorrect - before.reviewCorrect);
  const deltaLab = Math.max(0, after.labSolved - before.labSolved);
  const deltaReading = Math.max(0, after.readingAnswered - before.readingAnswered);
  const deltaStory = Math.max(0, after.storyAnswered - before.storyAnswered);
  const deltaPractice = Math.max(0, after.practicePassed - before.practicePassed);

  const newlyCompletedMissions: string[] = [];
  for (const id of after.completedMissionIds) {
    if (!before.completedMissionIds.has(id)) {
      newlyCompletedMissions.push(id);
    }
  }

  const xpGain =
    deltaSteps * 10 +
    newlyCompletedMissions.length * 35 +
    deltaReviews * 8 +
    deltaReviewCorrect * 4 +
    deltaLab * 12 +
    deltaReading * 8 +
    deltaStory * 8 +
    deltaPractice * 8;

  if (xpGain <= 0 && newlyCompletedMissions.length === 0) {
    return { ...prev, biraLearning: nextBira };
  }

  let updated = touchActivity(
    {
      ...prev,
      biraLearning: nextBira,
      xp: prev.xp + xpGain,
    },
    todayKey
  );

  for (const missionId of newlyCompletedMissions) {
    const missionDef = BIRA_MISSIONS.find((m) => m.id === missionId);
    const records = nextBira.missions[missionId]?.records ?? [];
    const questions = records.filter((r) => r.attempts > 0);
    const firstCorrect = questions.filter((r) => r.firstCorrect).length;
    const totalQ = Math.max(1, questions.length);
    const stars = calculateEuskaraStars(questions.length > 0 ? firstCorrect : 1, totalQ);
    const title = missionDef
      ? `Bira · ${copy(missionDef.title, prev.supportLanguage)}`
      : `Bira · ${missionId}`;

    updated = prependSession(updated, {
      mode: 'ibilbidea',
      title,
      correct: questions.length > 0 ? firstCorrect : 1,
      total: totalQ,
      xpEarned: xpGain,
      stars: Math.max(1, stars) as 1 | 2 | 3,
    });
  }

  return updated;
}

export function computeEuskaraAchievements(progress: EuskaraProgress): EuskaraAchievement[] {
  const worldStars = getTotalEuskaraChapterStars(progress);
  const biraSteps = getBiraConfirmedStepsCount(progress);

  return [
    {
      id: 'lehen-hitza',
      titleEu: 'Lehen Hitza',
      titleEs: 'Primera Palabra',
      titleEn: 'First Word',
      descEu: 'Osatu zure lehen jarduera Euskara Gunean.',
      descEs: 'Completa tu primera actividad en Euskara Gunea.',
      descEn: 'Complete your first activity in Euskara Gunea.',
      unlocked: progress.recentSessions.length >= 1 || progress.totalCorrect >= 1 || biraSteps >= 1,
      progressLabel: `${Math.min(1, progress.recentSessions.length + (biraSteps > 0 ? 1 : 0))} / 1`,
    },
    {
      id: 'hiztegi-esploratzailea',
      titleEu: 'Hiztegi Esploratzailea',
      titleEs: 'Explorador de Vocabulario',
      titleEn: 'Vocabulary Explorer',
      descEu: 'Asmatu gutxienez 10 hitz desberdin.',
      descEs: 'Domina al menos 10 palabras distintas en los juegos.',
      descEn: 'Master at least 10 distinct Basque words.',
      unlocked: progress.masteredVocabIds.length >= 10,
      progressLabel: `${Math.min(10, progress.masteredVocabIds.length)} / 10`,
    },
    {
      id: 'esaldi-maisua',
      titleEu: 'Esaldi Eraikitzailea',
      titleEs: 'Constructor de Frases',
      titleEn: 'Sentence Architect',
      descEu: 'Eraiki 5 esaldi zuzen SOV ordenean.',
      descEs: 'Construye 5 frases correctas respetando el orden SOV.',
      descEn: 'Build 5 accurate Basque sentences in SOV order.',
      unlocked: progress.sentencesBuilt >= 5,
      progressLabel: `${Math.min(5, progress.sentencesBuilt)} / 5`,
    },
    {
      id: 'deklinabide-aditua',
      titleEu: 'Atzizki Trebea',
      titleEs: 'Maestro de Sufijos',
      titleEn: 'Suffix Specialist',
      descEu: 'Asmatu 8 ariketa deklinabidean eta aditzetan.',
      descEs: 'Acierta 8 ejercicios de declinaciones y verbos.',
      descEn: 'Solve 8 declension and verb drills accurately.',
      unlocked: progress.grammarCorrect >= 8,
      progressLabel: `${Math.min(8, progress.grammarCorrect)} / 8`,
    },
    {
      id: 'irakurle-fina',
      titleEu: 'Irakurle Fina',
      titleEs: 'Lector Curioso',
      titleEn: 'Attentive Reader',
      descEu: 'Osatu 2 irakurmen-testu Irakurmen-Txokoan.',
      descEs: 'Completa 2 lecturas comprensivas en Irakurmen-Txokoa.',
      descEn: 'Finish 2 reading passages in the Reading Corner.',
      unlocked: progress.completedReadingIds.length >= 2,
      progressLabel: `${Math.min(2, progress.completedReadingIds.length)} / 2`,
    },
    {
      id: 'ibilbide-ikaslea',
      titleEu: 'Ibilbideko Urratsak',
      titleEs: 'Pasos del Recorrido',
      titleEn: 'Curriculum Steps',
      descEu: 'Osatu 3 ikasgai Ibilbidean (E01–E15).',
      descEs: 'Completa tres actividades del recorrido anterior.',
      descEn: 'Complete three activities from the earlier path.',
      unlocked: progress.completedUnitIds.length >= 3,
      progressLabel: `${Math.min(3, progress.completedUnitIds.length)} / 3`,
    },
    {
      id: 'eguneko-txapelduna',
      titleEu: 'Eguneko Txapelduna',
      titleEs: 'Reto Diario Superado',
      titleEn: 'Daily Challenger',
      descEu: 'Osatu Eguneko Erronka gutxienez behin.',
      descEs: 'Completa el Reto Diario de Euskera al menos una vez.',
      descEn: 'Complete the Daily Basque Challenge at least once.',
      unlocked: progress.completedDailyDates.length >= 1,
      progressLabel: `${Math.min(1, progress.completedDailyDates.length)} / 1`,
    },
    {
      id: 'mundu-esploratzailea',
      titleEu: 'Mundu-Esploratzailea',
      titleEs: 'Explorador de Mundos',
      titleEn: 'World Explorer',
      descEu: 'Bildu 9 izar 4 euskal munduetako abenturetan.',
      descEs: 'Consigue 9 estrellas en las aventuras de los 4 mundos.',
      descEn: 'Collect 9 stars across the 4 Basque adventure worlds.',
      unlocked: worldStars >= 9,
      progressLabel: `${Math.min(9, worldStars)} / 9 ★`,
    },
    {
      id: 'bertsozale-trebea',
      titleEu: 'Bertsozale eta Hitzen Zalea',
      titleEs: 'Alma de Bertsolari',
      titleEn: 'Verse & Puzzle Crafter',
      descEu: 'Osatu gutxienez bertso-erronka, hitz-zopa edo bikote-jolas bat.',
      descEs: 'Completa al menos 2 partidas entre Bertso, Sopa de Letras o Parejas.',
      descEn: 'Finish at least 2 sessions across Bertso, Word Search, or Memory.',
      unlocked:
        progress.bertsosCompleted + progress.wordSearchesCompleted + progress.memoryGamesCompleted >= 2,
      progressLabel: `${Math.min(
        2,
        progress.bertsosCompleted + progress.wordSearchesCompleted + progress.memoryGamesCompleted
      )} / 2`,
    },
    {
      id: 'tximista-abiadura',
      titleEu: 'Tximista Abiadura',
      titleEs: 'Velocidad Relámpago',
      titleEn: 'Lightning Reflexes',
      descEu: 'Lortu gutxienez 160 puntu Atzizki-Erlojuan (60s).',
      descEs: 'Alcanza al menos 160 puntos en el Reloj Relámpago de 60s.',
      descEn: 'Score at least 160 points in the 60s Lightning Arcade.',
      unlocked: progress.tximistaBestScore >= 160,
      progressLabel: `${Math.min(160, progress.tximistaBestScore)} / 160`,
    },
    {
      id: 'c1-gailurra',
      titleEu: 'Gailurreko Maisua',
      titleEs: 'Conquistador',
      titleEn: 'Summit Master',
      descEu: 'Ebatzi 8 erronka Gailur Akademikoan (Berridazketak, Esapideak edo Aditzak).',
      descEs: 'Resuelve 8 retos de (Berridazketak, Modismos o Verbos).',
      descEn: 'Solve 8 challenges (Rewrites, Idioms, or Advanced Verbs).',
      unlocked: progress.c1ChallengesSolved >= 8,
      progressLabel: `${Math.min(8, progress.c1ChallengesSolved)} / 8`,
    },
    {
      id: 'euskaldun-bizia',
      titleEu: 'Euskara Bizia',
      titleEs: 'Euskera Vivo',
      titleEn: 'Living Basque',
      descEu: 'Lortu 320 XP Euskara Gunean (3. maila).',
      descEs: 'Alcanza 320 XP en Euskara Gunea (Nivel 3).',
      descEn: 'Reach 320 XP in Euskara Gunea (Level 3).',
      unlocked: progress.xp >= 320,
      progressLabel: `${Math.min(320, progress.xp)} / 320 XP`,
    },
  ];
}

export function normalizeEuskaraProgress(raw: unknown): EuskaraProgress {
  const fallback = createInitialEuskaraProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  const parsed = raw as Partial<EuskaraProgress>;
  const validLevels: EuskaraLevelId[] = [
    'hasiberriak',
    'esploratzaileak',
    'bidelariak',
    'adituak',
    'maisuak',
  ];
  const validLangs: SupportLanguage[] = ['eu', 'es', 'en'];
  const validCompanions: EuskaraCompanionId[] = ['lur', 'axeri', 'mendi'];
  const validAccessories: EuskaraAccessoryId[] = [
    'ninguno',
    'txapela-gorria',
    'zapi-berdea',
    'betaurrekoak',
    'lauburu-domina',
    'koroa-c1',
  ];

  const safeChapterStars: Partial<Record<EuskaraChapterId, 1 | 2 | 3>> = {};
  if (parsed.chapterStars && typeof parsed.chapterStars === 'object') {
    for (const [k, v] of Object.entries(parsed.chapterStars)) {
      if (v === 1 || v === 2 || v === 3) {
        safeChapterStars[k as EuskaraChapterId] = v;
      }
    }
  }

  const normalizedXp =
    typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0;
  const hasExistingActivity =
    normalizedXp > 0 || (Array.isArray(parsed.recentSessions) && parsed.recentSessions.length > 0);

  return {
    ...fallback,
    ...parsed,
    biraLearning: normalizeBiraLearning(parsed.biraLearning),
    studentName:
      typeof parsed.studentName === 'string' && parsed.studentName.trim()
        ? parsed.studentName.trim()
        : fallback.studentName,
    selectedLevel:
      parsed.selectedLevel && validLevels.includes(parsed.selectedLevel)
        ? parsed.selectedLevel
        : fallback.selectedLevel,
    supportLanguage:
      parsed.supportLanguage && validLangs.includes(parsed.supportLanguage)
        ? parsed.supportLanguage
        : fallback.supportLanguage,
    soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    selectedCompanion:
      parsed.selectedCompanion && validCompanions.includes(parsed.selectedCompanion)
        ? parsed.selectedCompanion
        : fallback.selectedCompanion,
    equippedAccessory:
      parsed.equippedAccessory && validAccessories.includes(parsed.equippedAccessory)
        ? parsed.equippedAccessory
        : fallback.equippedAccessory,
    companionInteractions:
      typeof parsed.companionInteractions === 'number' &&
      Number.isFinite(parsed.companionInteractions)
        ? Math.max(0, Math.floor(parsed.companionInteractions))
        : 0,
    onboardingCompleted:
      typeof parsed.onboardingCompleted === 'boolean'
        ? parsed.onboardingCompleted
        : hasExistingActivity,
    xp: normalizedXp,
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
    completedUnitIds: Array.isArray(parsed.completedUnitIds)
      ? parsed.completedUnitIds.filter((id): id is string => typeof id === 'string')
      : [],
    completedReadingIds: Array.isArray(parsed.completedReadingIds)
      ? parsed.completedReadingIds.filter((id): id is string => typeof id === 'string')
      : [],
    masteredVocabIds: Array.isArray(parsed.masteredVocabIds)
      ? parsed.masteredVocabIds.filter((id): id is string => typeof id === 'string')
      : [],
    sentencesBuilt:
      typeof parsed.sentencesBuilt === 'number' && Number.isFinite(parsed.sentencesBuilt)
        ? Math.max(0, parsed.sentencesBuilt)
        : 0,
    grammarCorrect:
      typeof parsed.grammarCorrect === 'number' && Number.isFinite(parsed.grammarCorrect)
        ? Math.max(0, parsed.grammarCorrect)
        : 0,
    totalCorrect:
      typeof parsed.totalCorrect === 'number' && Number.isFinite(parsed.totalCorrect)
        ? Math.max(0, parsed.totalCorrect)
        : 0,
    totalAttempted:
      typeof parsed.totalAttempted === 'number' && Number.isFinite(parsed.totalAttempted)
        ? Math.max(0, parsed.totalAttempted)
        : 0,
    workshopsExplored: Array.isArray(parsed.workshopsExplored)
      ? parsed.workshopsExplored.filter((id): id is string => typeof id === 'string')
      : [],
    chapterStars: safeChapterStars,
    tximistaBestScore:
      typeof parsed.tximistaBestScore === 'number' && Number.isFinite(parsed.tximistaBestScore)
        ? Math.max(0, parsed.tximistaBestScore)
        : 0,
    c1ChallengesSolved:
      typeof parsed.c1ChallengesSolved === 'number' && Number.isFinite(parsed.c1ChallengesSolved)
        ? Math.max(0, parsed.c1ChallengesSolved)
        : 0,
    bertsosCompleted:
      typeof parsed.bertsosCompleted === 'number' && Number.isFinite(parsed.bertsosCompleted)
        ? Math.max(0, parsed.bertsosCompleted)
        : 0,
    wordSearchesCompleted:
      typeof parsed.wordSearchesCompleted === 'number' && Number.isFinite(parsed.wordSearchesCompleted)
        ? Math.max(0, parsed.wordSearchesCompleted)
        : 0,
    memoryGamesCompleted:
      typeof parsed.memoryGamesCompleted === 'number' && Number.isFinite(parsed.memoryGamesCompleted)
        ? Math.max(0, parsed.memoryGamesCompleted)
        : 0,
    bestScores:
      parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
    recentSessions: Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [],
  };
}

export function loadEuskaraProgress(): EuskaraProgress {
  if (typeof window === 'undefined') return createInitialEuskaraProgress();
  try {
    const raw = profileStorage.getItem(EUSKARA_STORAGE_KEY);
    if (!raw) {
      const campusLang = profileStorage.getItem('ikasigune_lang_v1');
      const base = createInitialEuskaraProgress();
      if (campusLang === 'eu' || campusLang === 'es' || campusLang === 'en') {
        base.supportLanguage = campusLang;
      }
      return base;
    }
    return normalizeEuskaraProgress(JSON.parse(raw));
  } catch {
    return createInitialEuskaraProgress();
  }
}

export function saveEuskaraProgress(progress: EuskaraProgress): void {
  if (typeof window === 'undefined') return;
  try {
    profileStorage.setItem(EUSKARA_STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(new Event('ikasigune:prefs-changed'));
  } catch {
    // Ignore storage quota issues safely
  }
}

