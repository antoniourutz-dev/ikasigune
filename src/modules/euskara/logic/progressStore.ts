import { computeNextDailyStreak, getTodayDateKey } from '../../abaco/math/dailyChallenge';
import type {
  EuskaraAchievement,
  EuskaraGameMode,
  EuskaraLevelId,
  EuskaraLevelInfo,
  EuskaraProgress,
  EuskaraSessionRecord,
  SupportLanguage,
} from '../types';
import { EUSKARA_DAILY_XP } from './euskaraEngine';

export const EUSKARA_STORAGE_KEY = 'euskara_gunea_progress_v1';

const LEVEL_TITLES = [
  { eu: 'Hiztun Hasiberria', es: 'Hablante Inicial', en: 'Starting Speaker' },
  { eu: 'Hitzen Bilatzailea', es: 'Buscador de Palabras', en: 'Word Explorer' },
  { eu: 'Esaldi Eraikitzailea', es: 'Constructor de Frases', en: 'Sentence Builder' },
  { eu: 'Deklinabide Trebea', es: 'Experto en Sufijos', en: 'Suffix Crafter' },
  { eu: 'Irakurle Kuriosoa', es: 'Lector Curioso', en: 'Curious Reader' },
  { eu: 'Euskara Bidelaria', es: 'Viajero del Euskera', en: 'Basque Pathfinder' },
  { eu: 'Bertsozale Gaztea', es: 'Versificador Joven', en: 'Young Verse Crafter' },
  { eu: 'Euskara Maisua', es: 'Maestro de Euskera', en: 'Basque Master' },
];

export function createInitialEuskaraProgress(): EuskaraProgress {
  return {
    studentName: 'Ikaslea',
    selectedLevel: 'hasiberriak',
    supportLanguage: 'es',
    soundEnabled: true,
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
    bestScores: {},
    recentSessions: [],
  };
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
    title: string;
    correct: number;
    total: number;
    masteredVocabIds?: string[];
    sentencesAdded?: number;
    grammarAdded?: number;
    todayKey?: string;
  }
): { next: EuskaraProgress; xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean } {
  const todayKey = params.todayKey ?? getTodayDateKey();
  const stars = calculateEuskaraStars(params.correct, params.total);
  const pct = params.total > 0 ? Math.round((params.correct / params.total) * 100) : 0;

  const isDaily = params.mode === 'eguneko-erronka';
  const alreadyCompletedDaily = isDaily && prev.completedDailyDates.includes(todayKey);

  const baseXp = Math.max(12, params.correct * 12 + stars * 8);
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

export function computeEuskaraAchievements(progress: EuskaraProgress): EuskaraAchievement[] {
  return [
    {
      id: 'lehen-hitza',
      titleEu: 'Lehen Hitza',
      titleEs: 'Primera Palabra',
      titleEn: 'First Word',
      descEu: 'Osatu zure lehen jarduera Euskara Gunean.',
      descEs: 'Completa tu primera actividad en Euskara Gunea.',
      descEn: 'Complete your first activity in Euskara Gunea.',
      unlocked: progress.recentSessions.length >= 1 || progress.totalCorrect >= 1,
      progressLabel: `${Math.min(1, progress.recentSessions.length)} / 1`,
    },
    {
      id: 'hiztegi-esploratzailea',
      titleEu: 'Hiztegi Esploratzailea',
      titleEs: 'Explorador de Vocabulario',
      titleEn: 'Vocabulary Explorer',
      descEu: 'Asmatu gutxienez 10 hitz desberdin Hitz-Ehizan.',
      descEs: 'Domina al menos 10 palabras distintas en Hitz-Ehiza.',
      descEn: 'Master at least 10 distinct words in Hitz-Ehiza.',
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
      descEu: 'Osatu 3 ikasgai Ibilbidean (E01–E09).',
      descEs: 'Completa 3 unidades en la Ruta de Euskera (E01–E09).',
      descEn: 'Complete 3 lessons in the Euskara pathway (E01–E09).',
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
  const validLevels: EuskaraLevelId[] = ['hasiberriak', 'esploratzaileak', 'bidelariak'];
  const validLangs: SupportLanguage[] = ['eu', 'es', 'en'];

  return {
    ...fallback,
    ...parsed,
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
    xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0,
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
    bestScores:
      parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
    recentSessions: Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [],
  };
}

export function loadEuskaraProgress(): EuskaraProgress {
  if (typeof window === 'undefined') return createInitialEuskaraProgress();
  try {
    const raw = window.localStorage.getItem(EUSKARA_STORAGE_KEY);
    if (!raw) {
      // Gently seed support language from IkasiGune campus language on first visit
      const campusLang = window.localStorage.getItem('ikasigune_lang_v1');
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
    window.localStorage.setItem(EUSKARA_STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(new Event('ikasigune:prefs-changed'));
  } catch {
    // Ignore storage quota issues safely
  }
}
