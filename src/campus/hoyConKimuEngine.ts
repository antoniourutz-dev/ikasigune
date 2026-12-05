/**
 * «Hoy con Kimu» Pedagogical Recommendation & Mastery-vs-XP Engine
 *
 * Pure, deterministic engine that inspects real stored progress across
 * Ábaco Vivo, MusikaLab, and Euskara Gunea without fabricating diagnostics.
 * Separates real learning mastery evidence from game points/XP.
 */

import { getTodayDateKey } from '../modules/abaco/math/dailyChallenge';
import { getTotalAdventureStars, getOverallAccuracy as getAbacoAccuracy } from '../modules/abaco/math/progressStore';
import { getTotalEuskaraChapterStars, normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { SUBJECT_GUARDIANS, type GuardianId } from '../guardians/guardianCatalog';
import { getWorldName, type PedagogicalState } from '../guardians/worldThemes';
import type { CampusLanguage } from './i18n';
import {
  normalizeAbacoProgress,
  normalizeMusikaProgress,
  type ActiveSubjectId,
  type AggregatedStudentSummary,
} from './studentAggregator';

export type GuidedSessionStepId =
  | 'situarse'
  | 'descubrir'
  | 'comprender'
  | 'practicar'
  | 'jugar'
  | 'comprobar';

export interface MasteryEvidenceSummary {
  hasRealEvidence: boolean;
  overallAccuracyPercent: number | null;
  totalMasteredMilestones: number;
  mathTopicsMastered: number;
  mathLabsExplored: number;
  mathAccuracyPercent: number | null;
  musicLessonsCompleted: number;
  musicCompositions: number;
  musicAccuracyPercent: number | null;
  euskaraUnitsCompleted: number;
  euskaraVocabMastered: number;
  euskaraReadingsCompleted: number;
  euskaraAccuracyPercent: number | null;
}

export interface GameRewardsSummary {
  totalXp: number;
  campusRankNumber: number;
  campusRankTitle: string;
  activeStreakDays: number;
  totalStars: number;
  unlockedAchievements: number;
  totalAchievements: number;
}

export interface ReinforceItem {
  id: string;
  subjectId: ActiveSubjectId;
  guardianId: GuardianId;
  title: string;
  detail: string;
  href: string;
}

export interface StudyFocusRecommendation {
  subjectId: ActiveSubjectId;
  guardianId: GuardianId;
  worldName: string;
  title: string;
  reason: string;
  href: string;
  ctaLabel: string;
}

export interface RecommendedGameItem {
  subjectId: ActiveSubjectId;
  guardianId: GuardianId;
  worldName: string;
  gameTitle: string;
  levelLabel: string;
  description: string;
  href: string;
}

export interface ConcreteGoalItem {
  title: string;
  detail: string;
  current: number;
  target: number;
  percent: number;
  href: string;
}

export interface GuidedSessionStep {
  id: GuidedSessionStepId;
  order: number;
  label: string;
  guardianId: GuardianId;
  pedagogicalState: PedagogicalState;
  prompt: string;
  actionLabel: string;
  href: string;
}

export interface HoyConKimuPlan {
  todayKey: string;
  focusSubjectId: ActiveSubjectId;
  studyToday: StudyFocusRecommendation;
  reinforceItems: ReinforceItem[];
  pendingMissionsCount: number;
  totalMissionsCount: number;
  recommendedGame: RecommendedGameItem;
  nextGoal: ConcreteGoalItem;
  masteryEvidence: MasteryEvidenceSummary;
  gameRewards: GameRewardsSummary;
  guidedSessionSteps: GuidedSessionStep[];
}

export const HOY_SESSION_STORAGE_KEY = 'ikasigune_hoy_session_v1';

export interface HoySessionStorage {
  dateKey: string;
  completedSteps: GuidedSessionStepId[];
}

const VALID_STEP_IDS: GuidedSessionStepId[] = [
  'situarse',
  'descubrir',
  'comprender',
  'practicar',
  'jugar',
  'comprobar',
];

export function normalizeHoySessionStorage(raw: unknown, todayKey: string): HoySessionStorage {
  if (!raw || typeof raw !== 'object') {
    return { dateKey: todayKey, completedSteps: [] };
  }
  const obj = raw as Partial<HoySessionStorage>;
  if (obj.dateKey !== todayKey || !Array.isArray(obj.completedSteps)) {
    return { dateKey: todayKey, completedSteps: [] };
  }
  const seen = new Set<GuidedSessionStepId>();
  const valid: GuidedSessionStepId[] = [];
  for (const step of obj.completedSteps) {
    if (
      typeof step === 'string' &&
      (VALID_STEP_IDS as string[]).includes(step) &&
      !seen.has(step as GuidedSessionStepId)
    ) {
      seen.add(step as GuidedSessionStepId);
      valid.push(step as GuidedSessionStepId);
    }
  }
  return { dateKey: todayKey, completedSteps: valid };
}

export function loadTodayGuidedSession(todayKey: string = getTodayDateKey()): HoySessionStorage {
  if (typeof window === 'undefined') {
    return { dateKey: todayKey, completedSteps: [] };
  }
  try {
    const raw = window.localStorage.getItem(HOY_SESSION_STORAGE_KEY);
    return normalizeHoySessionStorage(raw ? JSON.parse(raw) : null, todayKey);
  } catch {
    return { dateKey: todayKey, completedSteps: [] };
  }
}

export function saveTodayGuidedSession(state: HoySessionStorage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HOY_SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleGuidedSessionStep(
  state: HoySessionStorage,
  stepId: GuidedSessionStepId
): HoySessionStorage {
  const exists = state.completedSteps.includes(stepId);
  return {
    dateKey: state.dateKey,
    completedSteps: exists
      ? state.completedSteps.filter((id) => id !== stepId)
      : [...state.completedSteps, stepId],
  };
}

function safeReadLocalJson(storageKey: string): unknown {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function buildHoyConKimuPlan(params: {
  summary: AggregatedStudentSummary;
  rawAbaco?: unknown;
  rawMusika?: unknown;
  rawEuskara?: unknown;
  language: CampusLanguage;
  todayKey?: string;
}): HoyConKimuPlan {
  const {
    summary,
    rawAbaco,
    rawMusika,
    rawEuskara,
    language,
    todayKey = getTodayDateKey(),
  } = params;

  const abaco = normalizeAbacoProgress(rawAbaco);
  const musika = normalizeMusikaProgress(rawMusika);
  const euskara = normalizeEuskaraProgress(rawEuskara);

  // 1. Real Mastery Evidence vs. Game Rewards
  const mathTopics = Object.values(abaco.topics ?? {});
  const mathTopicsMastered = mathTopics.filter(
    (t) => t && typeof t.attempted === 'number' && t.attempted >= 3 && (t.mastery ?? 0) >= 70
  ).length;
  const mathAccuracyPercent = abaco.totalAttempted > 0 ? getAbacoAccuracy(abaco) : null;

  const musicTotalQuestions = musika.attempts.reduce((sum, a) => sum + (a.total || 0), 0);
  const musicTotalCorrect = musika.attempts.reduce((sum, a) => sum + (a.score || 0), 0);
  const musicAccuracyPercent =
    musicTotalQuestions > 0 ? Math.round((musicTotalCorrect / musicTotalQuestions) * 100) : null;

  const euskaraAccuracyPercent =
    euskara.totalAttempted > 0
      ? Math.round((euskara.totalCorrect / euskara.totalAttempted) * 100)
      : null;

  const weightedCorrect =
    abaco.totalSolved + musicTotalCorrect + euskara.totalCorrect;
  const weightedTotal =
    abaco.totalAttempted + musicTotalQuestions + euskara.totalAttempted;
  const overallAccuracyPercent =
    weightedTotal > 0 ? Math.round((weightedCorrect / weightedTotal) * 100) : null;

  const totalMasteredMilestones =
    mathTopicsMastered +
    musika.completedLessonIds.length +
    euskara.completedUnitIds.length +
    euskara.completedReadingIds.length;

  const hasRealEvidence =
    weightedTotal > 0 ||
    totalMasteredMilestones > 0 ||
    abaco.labsExplored.length > 0 ||
    musika.savedCompositions.length > 0 ||
    euskara.masteredVocabIds.length > 0;

  const masteryEvidence: MasteryEvidenceSummary = {
    hasRealEvidence,
    overallAccuracyPercent,
    totalMasteredMilestones,
    mathTopicsMastered,
    mathLabsExplored: abaco.labsExplored.length,
    mathAccuracyPercent,
    musicLessonsCompleted: musika.completedLessonIds.length,
    musicCompositions: musika.savedCompositions.length,
    musicAccuracyPercent,
    euskaraUnitsCompleted: euskara.completedUnitIds.length,
    euskaraVocabMastered: euskara.masteredVocabIds.length,
    euskaraReadingsCompleted: euskara.completedReadingIds.length,
    euskaraAccuracyPercent,
  };

  const totalStars =
    getTotalAdventureStars(abaco) +
    musika.attempts.reduce((sum, a) => sum + (a.stars ?? 0), 0) +
    getTotalEuskaraChapterStars(euskara);

  const gameRewards: GameRewardsSummary = {
    totalXp: summary.totalXp,
    campusRankNumber: summary.campusRank.rankNumber,
    campusRankTitle: summary.campusRank.title,
    activeStreakDays: summary.activeStreakDays,
    totalStars,
    unlockedAchievements: summary.unlockedAchievementsCount,
    totalAchievements: summary.totalAchievementsCount,
  };

  // 2. Real Reinforcement Items (strictly from stored performance)
  const reinforceItems: ReinforceItem[] = [];

  for (const [topicId, stats] of Object.entries(abaco.topics ?? {})) {
    if (!stats || typeof stats.attempted !== 'number' || stats.attempted === 0) continue;
    const mastery = typeof stats.mastery === 'number' ? stats.mastery : 0;
    if (mastery < 70) {
      reinforceItems.push({
        id: `math:${topicId}`,
        subjectId: 'matematicas',
        guardianId: 'ku',
        title:
          language === 'eu'
            ? `Matematika · ${topicId}`
            : language === 'en'
            ? `Math topic · ${topicId}`
            : `Tema matemático · ${topicId}`,
        detail:
          language === 'eu'
            ? `Gaur egungo menderatzea: ${mastery}% (${stats.solved}/${stats.attempted})`
            : language === 'en'
            ? `Current mastery: ${mastery}% (${stats.solved}/${stats.attempted})`
            : `Dominio actual: ${mastery}% (${stats.solved}/${stats.attempted})`,
        href: '#/matematicas',
      });
    }
  }

  for (const [conceptId, stat] of Object.entries(musika.conceptStats ?? {})) {
    if (!stat || stat.attempts <= 0) continue;
    const correctCount = Math.max(0, stat.attempts - (stat.errors ?? 0));
    const acc = Math.round((correctCount / stat.attempts) * 100);
    if (acc < 70) {
      reinforceItems.push({
        id: `music:${conceptId}`,
        subjectId: 'musica',
        guardianId: 'doinu',
        title:
          language === 'eu'
            ? `Musika-kontzeptua · ${conceptId}`
            : language === 'en'
            ? `Music concept · ${conceptId}`
            : `Concepto musical · ${conceptId}`,
        detail:
          language === 'eu'
            ? `Zehaztasuna: ${acc}% (${correctCount}/${stat.attempts})`
            : language === 'en'
            ? `Accuracy: ${acc}% (${correctCount}/${stat.attempts})`
            : `Precisión actual: ${acc}% (${correctCount}/${stat.attempts})`,
        href: '#/musica',
      });
    }
  }

  if (euskaraAccuracyPercent !== null && euskaraAccuracyPercent < 70) {
    reinforceItems.push({
      id: 'euskara:precision',
      subjectId: 'euskara',
      guardianId: 'bira',
      title:
        language === 'eu'
          ? 'Euskara · Oinarrizko esaldiak sendotu'
          : language === 'en'
          ? 'Basque · Consolidate core grammar'
          : 'Euskara · Consolidar estructuras base',
      detail:
        language === 'eu'
          ? `Zehaztasuna: ${euskaraAccuracyPercent}% (${euskara.totalCorrect}/${euskara.totalAttempted})`
          : language === 'en'
          ? `Accuracy: ${euskaraAccuracyPercent}% (${euskara.totalCorrect}/${euskara.totalAttempted})`
          : `Precisión actual: ${euskaraAccuracyPercent}% (${euskara.totalCorrect}/${euskara.totalAttempted})`,
      href: '#/euskara',
    });
  }

  const trimmedReinforce = reinforceItems.slice(0, 3);

  // 3. Determine Primary Focus Subject for Today
  const pendingMissions = summary.dailyMissions.filter((m) => !m.completedToday);
  let focusSubjectId: ActiveSubjectId = summary.recommendedSubjectId;
  if (trimmedReinforce.length > 0) {
    focusSubjectId = trimmedReinforce[0].subjectId;
  } else if (pendingMissions.length > 0) {
    // Pick the pending mission with lowest XP so all 3 worlds grow evenly
    const sortedPending = [...pendingMissions].sort((a, b) => {
      const xpA = summary.subjects.find((s) => s.subjectId === a.subjectId)?.xp ?? 0;
      const xpB = summary.subjects.find((s) => s.subjectId === b.subjectId)?.xp ?? 0;
      return xpA - xpB;
    });
    focusSubjectId = sortedPending[0].subjectId;
  }

  const focusGuardianId = SUBJECT_GUARDIANS[focusSubjectId];
  const focusWorldName = getWorldName(focusSubjectId, language);
  const focusMission = summary.dailyMissions.find((m) => m.subjectId === focusSubjectId);

  const studyToday: StudyFocusRecommendation =
    trimmedReinforce.length > 0 && trimmedReinforce[0].subjectId === focusSubjectId
      ? {
          subjectId: focusSubjectId,
          guardianId: focusGuardianId,
          worldName: focusWorldName,
          title: trimmedReinforce[0].title,
          reason:
            language === 'eu'
              ? `Indartzeko aukera garbia detektatu dugu (${trimmedReinforce[0].detail}).`
              : language === 'en'
              ? `Real practice data highlights a clear reinforcement opportunity (${trimmedReinforce[0].detail}).`
              : `Tu práctica real muestra una oportunidad clara de refuerzo (${trimmedReinforce[0].detail}).`,
          href: `#/${focusSubjectId}`,
          ctaLabel:
            language === 'eu'
              ? `Landu ${focusWorldName}`
              : language === 'en'
              ? `Enter ${focusWorldName}`
              : `Practicar en ${focusWorldName}`,
        }
      : {
          subjectId: focusSubjectId,
          guardianId: focusGuardianId,
          worldName: focusWorldName,
          title: focusMission?.title ?? focusWorldName,
          reason:
            language === 'eu'
              ? `Gaurko misioa prest dago ${focusWorldName} munduan aurrera egiteko.`
              : language === 'en'
              ? `Today’s mission is ready to build momentum inside ${focusWorldName}.`
              : `Tienes lista la sesión diaria para avanzar con equilibrio en ${focusWorldName}.`,
          href: focusMission?.dailyHref ?? `#/${focusSubjectId}`,
          ctaLabel:
            language === 'eu'
              ? `Hasi ${focusWorldName}`
              : language === 'en'
              ? `Start in ${focusWorldName}`
              : `Empezar en ${focusWorldName}`,
        };

  // 4. Level-Matched Game Recommendation
  const recommendedGame: RecommendedGameItem = buildRecommendedGame({
    focusSubjectId,
    abacoTrack: abaco.selectedTrack,
    musicXp: musika.xp,
    euskaraLevel: euskara.selectedLevel,
    language,
  });

  // 5. Next Concrete Goal
  const nextGoal = buildNextConcreteGoal({
    summary,
    masteryEvidence,
    language,
  });

  // 6. 6-Step Guided Learning Session (1. Situarse -> 6. Comprobar lo aprendido)
  const guidedSessionSteps = buildGuidedSessionSteps({
    focusSubjectId,
    focusGuardianId,
    focusWorldName,
    recommendedGame,
    dailyHref: focusMission?.dailyHref ?? `#/${focusSubjectId}`,
    language,
  });

  return {
    todayKey,
    focusSubjectId,
    studyToday,
    reinforceItems: trimmedReinforce,
    pendingMissionsCount: pendingMissions.length,
    totalMissionsCount: summary.dailyMissions.length,
    recommendedGame,
    nextGoal,
    masteryEvidence,
    gameRewards,
    guidedSessionSteps,
  };
}

function buildRecommendedGame(params: {
  focusSubjectId: ActiveSubjectId;
  abacoTrack: string;
  musicXp: number;
  euskaraLevel: string;
  language: CampusLanguage;
}): RecommendedGameItem {
  const { focusSubjectId, abacoTrack, musicXp, euskaraLevel, language } = params;

  if (focusSubjectId === 'matematicas') {
    const worldName = getWorldName('matematicas', language);
    if (abacoTrack === 'estrategas') {
      return {
        subjectId: 'matematicas',
        guardianId: 'ku',
        worldName,
        gameTitle:
          language === 'eu'
            ? 'Estazio Orbitala · Estrategia-abenturak'
            : language === 'en'
            ? 'Orbital Station · Strategy Adventures'
            : 'Estación Orbital · Aventuras de estrategia',
        levelLabel: language === 'en' ? 'Track: Strategists' : 'Etapa: Estrategas',
        description:
          language === 'eu'
            ? 'Aljebra, proportzioak eta grafikoak erronka bisualetan aplikatzeko.'
            : language === 'en'
            ? 'Apply algebra, ratios, and graphs inside visual logic adventures.'
            : 'Aplica álgebra, proporciones y ecuaciones en aventuras de lógica visual.',
        href: '#/matematicas',
      };
    }
    if (abacoTrack === 'constructores') {
      return {
        subjectId: 'matematicas',
        guardianId: 'ku',
        worldName,
        gameTitle:
          language === 'eu'
            ? 'Eraikitzaileen Zitadela · 2D Abenturak'
            : language === 'en'
            ? 'Builders’ Citadel · 2D Adventures'
            : 'La Ciudadela de los Constructores',
        levelLabel: language === 'en' ? 'Track: Builders' : 'Etapa: Constructores',
        description:
          language === 'eu'
            ? 'Zatikiak, zirkuituak eta bolumenak ebazteko erronka progresiboak.'
            : language === 'en'
            ? 'Progressive challenges with fractions, circuits, and geometry.'
            : 'Desafíos progresivos de fracciones, circuitos y geometría junto a Ku.',
        href: '#/matematicas',
      };
    }
    return {
      subjectId: 'matematicas',
      guardianId: 'ku',
      worldName,
      gameTitle:
        language === 'eu'
          ? 'Esploratzaileen Uhartea · Zubiak eta itsasargiak'
          : language === 'en'
          ? 'Explorers’ Island · Bridges & Lighthouses'
          : 'La Isla de los Exploradores',
      levelLabel: language === 'en' ? 'Track: Explorers' : 'Etapa: Exploradores',
      description:
        language === 'eu'
          ? 'Kalkulu mentala eta biderketa bisualki entrenatzeko jolas interaktiboak.'
          : language === 'en'
          ? 'Interactive visual challenges for mental calculation and multiplication.'
          : 'Retos visuales para entrenar cálculo mental, tablas y medidas con Ku.',
      href: '#/matematicas',
    };
  }

  if (focusSubjectId === 'musica') {
    const worldName = getWorldName('musica', language);
    const isIntermediate = musicXp >= 250;
    return {
      subjectId: 'musica',
      guardianId: 'doinu',
      worldName,
      gameTitle: isIntermediate
        ? language === 'eu'
          ? 'Tarte-entrenamendua eta erritmo-tailerra'
          : language === 'en'
          ? 'Interval Ear Training & Rhythm Studio'
          : 'Entrenamiento de intervalos y ritmo'
        : language === 'eu'
        ? 'Nota azkarra eta pultsu-jolasa'
        : language === 'en'
        ? 'Note Reading & Steady Pulse Game'
        : 'Lectura de notas y pulso musical',
      levelLabel: isIntermediate
        ? language === 'eu'
          ? 'Maila ertaina'
          : language === 'en'
          ? 'Intermediate'
          : 'Nivel intermedio'
        : language === 'eu'
        ? 'Hasiera-maila'
        : language === 'en'
        ? 'Foundations'
        : 'Nivel inicial',
      description:
        language === 'eu'
          ? 'Entzun, alderatu eta jo benetako soinu-motorrarekin Doinuren laguntzaz.'
          : language === 'en'
          ? 'Listen, compare, and play with real audio synthesis guided by Doinu.'
          : 'Escucha, compara y toca con síntesis real acompañado por Doinu.',
      href: '#/musica',
    };
  }

  const worldName = getWorldName('euskara', language);
  const cefrFromLevelId: Record<string, string> = {
    hasiberriak: 'A1',
    esploratzaileak: 'A2',
    bidelariak: 'B1',
    adituak: 'B2',
    maisuak: 'C1',
    A1: 'A1',
    A2: 'A2',
    B1: 'B1',
    B2: 'B2',
    C1: 'C1',
  };
  const levelCode = cefrFromLevelId[euskaraLevel] ?? 'A1';
  const titleByLevel: Record<string, { es: string; eu: string; en: string }> = {
    A1: {
      es: 'La Costa de la Sal · Puentes y vocabulario vivo',
      eu: 'Gatzaren Kostaldea · Zubiak eta hiztegi bizia',
      en: 'Salt Coast · Bridges & Living Vocabulary',
    },
    A2: {
      es: 'El Bosque de los Robles · Hitz-Zopa y verbos en acción',
      eu: 'Haritzen Basoa · Hitz-Zopa eta aditzak',
      en: 'Oak Forest · Word Search & Action Verbs',
    },
    B1: {
      es: 'La Plaza de los Bertsolaris · Tximista 60s y declinación',
      eu: 'Bertsolarien Plaza · Tximista 60s eta deklinabidea',
      en: 'Bertso Plaza · Tximista 60s & Declensions',
    },
    B2: {
      es: 'La Plaza de los Bertsolaris · Conectores y Nor-Nori-Nork',
      eu: 'Bertsolarien Plaza · Konektoreak eta Nor-Nori-Nork',
      en: 'Bertso Plaza · Connectors & Verb Systems',
    },
    C1: {
      es: 'La Cumbre C1 · Forja EGA, modismos y subjuntivo',
      eu: 'Gailur Akademikoa · EGA Forja, esapideak eta subjuntiboa',
      en: 'Academic Summit · EGA Forge, Idioms & Subjunctive',
    },
  };
  const chosen = titleByLevel[levelCode] ?? titleByLevel.A1;
  return {
    subjectId: 'euskara',
    guardianId: 'bira',
    worldName,
    gameTitle: chosen[language],
    levelLabel: `${language === 'eu' ? 'Maila' : language === 'en' ? 'Level' : 'Nivel'} ${levelCode}`,
    description:
      language === 'eu'
        ? 'Jolas aktiboak euskara testuinguru errealetan erabiltzeko Birarekin.'
        : language === 'en'
        ? 'Interactive games to put Basque into real communicative contexts with Bira.'
        : 'Juegos interactivos para usar el euskera en situaciones reales junto a Bira.',
    href: '#/euskara',
  };
}

function buildNextConcreteGoal(params: {
  summary: AggregatedStudentSummary;
  masteryEvidence: MasteryEvidenceSummary;
  language: CampusLanguage;
}): ConcreteGoalItem {
  const { summary, masteryEvidence, language } = params;

  if (summary.completedDailyMissionsCount < summary.totalDailyMissionsCount) {
    const current = summary.completedDailyMissionsCount;
    const target = Math.max(1, summary.totalDailyMissionsCount);
    return {
      title:
        language === 'eu'
          ? 'Osatu gaurko erronka guztiak'
          : language === 'en'
          ? 'Complete today’s daily missions'
          : 'Completar el circuito diario de hoy',
      detail:
        language === 'eu'
          ? `${current} / ${target} misio osatuta gaur`
          : language === 'en'
          ? `${current} / ${target} daily missions completed today`
          : `${current} de ${target} misiones completadas hoy`,
      current,
      target,
      percent: Math.round((current / target) * 100),
      href:
        summary.dailyMissions.find((m) => !m.completedToday)?.dailyHref ??
        '#/matematicas?daily=1',
    };
  }

  const nextMasteryTarget = Math.max(3, Math.ceil((masteryEvidence.totalMasteredMilestones + 1) / 3) * 3);
  const current = masteryEvidence.totalMasteredMilestones;
  return {
    title:
      language === 'eu'
        ? `Sendotu ${nextMasteryTarget} ikaskuntza-mugarri`
        : language === 'en'
        ? `Consolidate ${nextMasteryTarget} mastery milestones`
        : `Consolidar ${nextMasteryTarget} hitos de dominio real`,
    detail:
      language === 'eu'
        ? `${current} / ${nextMasteryTarget} gai, ikasgai edo irakurmen menperatuta`
        : language === 'en'
        ? `${current} / ${nextMasteryTarget} mastered topics, lessons, or readings`
        : `${current} de ${nextMasteryTarget} temas, lecciones o lecturas consolidados`,
    current,
    target: nextMasteryTarget,
    percent: Math.min(100, Math.round((current / nextMasteryTarget) * 100)),
    href: '#/panel',
  };
}

function buildGuidedSessionSteps(params: {
  focusSubjectId: ActiveSubjectId;
  focusGuardianId: GuardianId;
  focusWorldName: string;
  recommendedGame: RecommendedGameItem;
  dailyHref: string;
  language: CampusLanguage;
}): GuidedSessionStep[] {
  const { focusSubjectId, focusGuardianId, focusWorldName, recommendedGame, dailyHref, language } = params;
  const worldHref = `#/${focusSubjectId}`;

  if (language === 'eu') {
    return [
      {
        id: 'situarse',
        order: 1,
        label: 'Kokatu',
        guardianId: 'kimu',
        pedagogicalState: 'welcome',
        prompt: `Gaur ${focusWorldName} munduan zentratuko gara. Hartu minutu bat helburua ikusteko.`,
        actionLabel: 'Ikusi gaurko plana',
        href: '#/panel',
      },
      {
        id: 'descubrir',
        order: 2,
        label: 'Ezagutu',
        guardianId: focusGuardianId,
        pedagogicalState: 'explain',
        prompt: `Sartu ${focusWorldName} mundura eta aztertu ideia nagusia laborategian edo ikasgaian.`,
        actionLabel: `Ireki ${focusWorldName}`,
        href: worldHref,
      },
      {
        id: 'comprender',
        order: 3,
        label: 'Ulertu',
        guardianId: focusGuardianId,
        pedagogicalState: 'reflect',
        prompt: 'Behatu ereduak, entzun edo probatu adibide bat erantzun aurretik.',
        actionLabel: 'Aztertu kontzeptua',
        href: worldHref,
      },
      {
        id: 'practicar',
        order: 4,
        label: 'Praktikatu',
        guardianId: focusGuardianId,
        pedagogicalState: 'hint',
        prompt: 'Egin ariketa gidatu batzuk: akats bakoitzak pista baliagarria ematen dizu.',
        actionLabel: 'Praktikara joan',
        href: worldHref,
      },
      {
        id: 'jugar',
        order: 5,
        label: 'Jolastu',
        guardianId: focusGuardianId,
        pedagogicalState: 'challenge',
        prompt: `Jarri ikasitakoa martxan jolas honetan: ${recommendedGame.gameTitle}.`,
        actionLabel: 'Jolasa ireki',
        href: recommendedGame.href,
      },
      {
        id: 'comprobar',
        order: 6,
        label: 'Egiaztatu',
        guardianId: 'kimu',
        pedagogicalState: 'celebrate',
        prompt: 'Osatu gaurko erronka eta begiratu zure benetako menderatzea panelean.',
        actionLabel: 'Egiaztatu aurrerapena',
        href: dailyHref,
      },
    ];
  }

  if (language === 'en') {
    return [
      {
        id: 'situarse',
        order: 1,
        label: 'Orient',
        guardianId: 'kimu',
        pedagogicalState: 'welcome',
        prompt: `Today we focus on ${focusWorldName}. Take a moment to review your clear target.`,
        actionLabel: 'Review progress panel',
        href: '#/panel',
      },
      {
        id: 'descubrir',
        order: 2,
        label: 'Discover',
        guardianId: focusGuardianId,
        pedagogicalState: 'explain',
        prompt: `Enter ${focusWorldName} and explore the core idea in an interactive lab or lesson.`,
        actionLabel: `Open ${focusWorldName}`,
        href: worldHref,
      },
      {
        id: 'comprender',
        order: 3,
        label: 'Understand',
        guardianId: focusGuardianId,
        pedagogicalState: 'reflect',
        prompt: 'Test an example calmly and notice why the rule, sound, or structure works.',
        actionLabel: 'Explore concept',
        href: worldHref,
      },
      {
        id: 'practicar',
        order: 4,
        label: 'Practise',
        guardianId: focusGuardianId,
        pedagogicalState: 'hint',
        prompt: 'Complete guided exercises — use hints whenever needed to build real accuracy.',
        actionLabel: 'Start practice',
        href: worldHref,
      },
      {
        id: 'jugar',
        order: 5,
        label: 'Play',
        guardianId: focusGuardianId,
        pedagogicalState: 'challenge',
        prompt: `Apply what you practised inside ${recommendedGame.gameTitle}.`,
        actionLabel: 'Launch game',
        href: recommendedGame.href,
      },
      {
        id: 'comprobar',
        order: 6,
        label: 'Check mastery',
        guardianId: 'kimu',
        pedagogicalState: 'celebrate',
        prompt: 'Complete today’s check-in challenge and verify your real mastery evidence.',
        actionLabel: 'Check today’s mission',
        href: dailyHref,
      },
    ];
  }

  return [
    {
      id: 'situarse',
      order: 1,
      label: 'Situarse',
      guardianId: 'kimu',
      pedagogicalState: 'welcome',
      prompt: `Hoy ponemos el foco en ${focusWorldName}. Empieza viendo con calma qué vas a lograr.`,
      actionLabel: 'Ver tu punto de partida',
      href: '#/panel',
    },
    {
      id: 'descubrir',
      order: 2,
      label: 'Descubrir',
      guardianId: focusGuardianId,
      pedagogicalState: 'explain',
      prompt: `Entra en ${focusWorldName} y explora la idea principal en su laboratorio o lección.`,
      actionLabel: `Entrar en ${focusWorldName}`,
      href: worldHref,
    },
    {
      id: 'comprender',
      order: 3,
      label: 'Comprender',
      guardianId: focusGuardianId,
      pedagogicalState: 'reflect',
      prompt: 'Prueba un ejemplo sin prisa y fíjate en por qué funciona el patrón o la regla.',
      actionLabel: 'Profundizar en el tema',
      href: worldHref,
    },
    {
      id: 'practicar',
      order: 4,
      label: 'Practicar',
      guardianId: focusGuardianId,
      pedagogicalState: 'hint',
      prompt: 'Resuelve ejercicios guiados: si fallas, usa la pista para ajustar tu estrategia.',
      actionLabel: 'Ir a practicar',
      href: worldHref,
    },
    {
      id: 'jugar',
      order: 5,
      label: 'Jugar',
      guardianId: focusGuardianId,
      pedagogicalState: 'challenge',
      prompt: `Aplica lo practicado en ${recommendedGame.gameTitle}.`,
      actionLabel: 'Abrir juego recomendado',
      href: recommendedGame.href,
    },
    {
      id: 'comprobar',
      order: 6,
      label: 'Comprobar lo aprendido',
      guardianId: 'kimu',
      pedagogicalState: 'celebrate',
      prompt: 'Cierra la sesión completando el reto de hoy y revisa tu progreso real.',
      actionLabel: 'Comprobar con el reto diario',
      href: dailyHref,
    },
  ];
}

export function buildHoyConKimuFromStorage(
  summary: AggregatedStudentSummary,
  language: CampusLanguage,
  todayKey: string = getTodayDateKey()
): HoyConKimuPlan {
  return buildHoyConKimuPlan({
    summary,
    rawAbaco: safeReadLocalJson('abaco_vivo_progress_v1'),
    rawMusika: safeReadLocalJson('musikalab_progress_v1'),
    rawEuskara: safeReadLocalJson('euskara_gunea_progress_v1'),
    language,
    todayKey,
  });
}
