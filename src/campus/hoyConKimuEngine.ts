import { profileStorage } from './localProfiles';
/**
 * «Hoy con Kimu» Pedagogical Recommendation & Mastery-vs-XP Engine
 *
 * Pure, deterministic engine that inspects real stored progress across
 * Ábaco Vivo, MusikaLab, and Euskara Gunea without fabricating diagnostics.
 * Separates real learning mastery evidence from game points/XP.
 */

import { getTodayDateKey } from '../modules/abaco/math/dailyBasics';
import { TOPIC_INDEX } from '../modules/abaco/math/topicIndex';
import type { DirectorContext } from './kimuDirector';
import { BIRA_TUTOR_KEY, buildTutorPlan, migrateTutor, normalizeTutor, skillLabel } from '../modules/euskara/logic/biraTutor';
import {
  getAdventureChaptersByWorld,
  type AdventureWorldId,
} from '../modules/abaco/game/adventureChapters';
import { getTotalAdventureStars, getOverallAccuracy as getAbacoAccuracy } from '../modules/abaco/math/progressStore';
import { resolveMusicConcept } from '../modules/musika/logic/conceptCatalog';
import { doinuStatus } from '../modules/musika/logic/doinuTutor';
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

function resolveMathTopicLabel(topicId: string, language: CampusLanguage): string {
  const found = TOPIC_INDEX.find((t) => t.id === topicId);
  if (found) {
    return found.title;
  }
  const fallback = topicId
    .replace(/[_:-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const formatted = fallback ? fallback.charAt(0).toUpperCase() + fallback.slice(1) : '';
  if (language === 'eu') return formatted || 'Matematika-praktika';
  if (language === 'en') return formatted || 'Math practice';
  return formatted || 'Práctica matemática';
}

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
  musicGoalsRetained: number;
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
  durationLabel?: string;
  href: string;
}

export interface StudyFocusRecommendation {
  subjectId: ActiveSubjectId;
  guardianId: GuardianId;
  worldName: string;
  title: string;
  reason: string;
  durationLabel: string;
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
  durationLabel?: string;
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
  director: DirectorContext;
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
    const raw = profileStorage.getItem(HOY_SESSION_STORAGE_KEY);
    return normalizeHoySessionStorage(raw ? JSON.parse(raw) : null, todayKey);
  } catch {
    return { dateKey: todayKey, completedSteps: [] };
  }
}

export function saveTodayGuidedSession(state: HoySessionStorage): void {
  if (typeof window === 'undefined') return;
  try {
    profileStorage.setItem(HOY_SESSION_STORAGE_KEY, JSON.stringify(state));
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
    const raw = profileStorage.getItem(storageKey);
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
  rawBiraTutor?: unknown;
  rawBiraReview?: unknown;
  language: CampusLanguage;
  todayKey?: string;
}): HoyConKimuPlan {
  const {
    summary,
    rawAbaco,
    rawMusika,
    rawEuskara,
    rawBiraTutor,
    rawBiraReview,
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

  // A lesson may be marked as read without any assessment. Doinu owns the
  // spaced-verification evidence; only retained, not overdue, goals count.
  const musicGoalsRetained = (musika.doinuTutor?.entries ?? []).filter(
    (entry) => entry.lastDay <= todayKey && doinuStatus(entry, todayKey) === 'retention'
  ).length;
  const totalMasteredMilestones =
    mathTopicsMastered +
    musicGoalsRetained +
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
    musicGoalsRetained,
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

  // 2. Real Reinforcement Items (strictly from stored performance — zero raw internal keys)
  const reinforceItems: ReinforceItem[] = [];

  for (const [topicId, stats] of Object.entries(abaco.topics ?? {})) {
    if (!stats || typeof stats.attempted !== 'number' || stats.attempted === 0) continue;
    const mastery = typeof stats.mastery === 'number' ? stats.mastery : 0;
    if (mastery < 70) {
      const topicLabel = resolveMathTopicLabel(topicId, language);
      const isKnownTopic = TOPIC_INDEX.some((t) => t.id === topicId);
      reinforceItems.push({
        id: `math:${topicId}`,
        subjectId: 'matematicas',
        guardianId: 'ku',
        title:
          language === 'eu'
            ? `Matematika · ${topicLabel}`
            : language === 'en'
            ? `Math · ${topicLabel}`
            : `Matemáticas · ${topicLabel}`,
        detail:
          language === 'eu'
            ? `Gaur egungo menderatzea: ${mastery}% (${stats.solved}/${stats.attempted})`
            : language === 'en'
            ? `Current mastery: ${mastery}% (${stats.solved}/${stats.attempted})`
            : `Dominio actual: ${mastery}% (${stats.solved}/${stats.attempted})`,
        durationLabel: '~4 min',
        href: isKnownTopic
          ? `#/matematicas?view=practica&topic=${encodeURIComponent(topicId)}`
          : '#/matematicas?view=practica',
      });
    }
  }

  for (const [conceptId, stat] of Object.entries(musika.conceptStats ?? {})) {
    if (!stat || stat.attempts <= 0) continue;
    const correctCount = Math.max(0, stat.attempts - (stat.errors ?? 0));
    const acc = Math.round((correctCount / stat.attempts) * 100);
    if (acc < 70) {
      const resolved = resolveMusicConcept(conceptId, language);
      reinforceItems.push({
        id: `music:${conceptId}`,
        subjectId: 'musica',
        guardianId: 'doinu',
        title:
          language === 'eu'
            ? `Musika · ${resolved.title}`
            : language === 'en'
            ? `Music · ${resolved.title}`
            : `Música · ${resolved.title}`,
        detail:
          language === 'eu'
            ? `Zehaztasuna: ${acc}% (${correctCount}/${stat.attempts})`
            : language === 'en'
            ? `Accuracy: ${acc}% (${correctCount}/${stat.attempts})`
            : `Precisión actual: ${acc}% (${correctCount}/${stat.attempts})`,
        durationLabel: resolved.durationLabel,
        href: resolved.href,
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
      durationLabel: '~4 min',
      href: '#/euskara?view=tailerra',
    });
  }

  // Local pilot retention evidence is a recommendation, not official mastery or XP.
  const tutor=rawBiraTutor==null?migrateTutor(rawBiraReview,todayKey):normalizeTutor(rawBiraTutor);
  const biraPlan=buildTutorPlan(tutor,todayKey);
  const biraHref='#/euskara?view=tailerra&review=1';
  const firstBiraTask=biraPlan.tasks.find(task=>task.reason==='due');
  const biraReview: ReinforceItem|undefined=firstBiraTask?{
    id:'euskara:bira-due',
    subjectId:'euskara',guardianId:'bira',
    title:language==='eu'?'Bira · Gaurko errepasoa':language==='en'?'Bira · Today’s review':'Bira · Repaso de hoy',
    detail:(language==='eu'?biraPlan.dueCount+' forma gaur berrikusteko':language==='en'?biraPlan.dueCount+' forms due today':biraPlan.dueCount+' formas pendientes hoy')+' · '+skillLabel(firstBiraTask.item,language)+' · '+(language==='eu'?'Proba':language==='en'?'Pilot':'Piloto'),
    durationLabel:'~3–5 min',href:biraHref,
  }:undefined;
  // Preserve the existing focus of another subject when it already needs support,
  // but guarantee one of the three visible slots for due Bira reviews.
  const trimmedReinforce=biraReview
    ?[...reinforceItems.filter(r=>r.id!=='euskara:precision').slice(0,2),biraReview]
    :reinforceItems.slice(0,3);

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
          durationLabel: trimmedReinforce[0].durationLabel ?? '~4 min',
          href: trimmedReinforce[0].href,
          ctaLabel:
            language === 'eu'
              ? 'Jarduera hau praktikatu'
              : language === 'en'
              ? 'Practise this now'
              : 'Practicar ahora',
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
          durationLabel: '~3 min',
          href: focusMission?.dailyHref ?? `#/${focusSubjectId}`,
          ctaLabel:
            language === 'eu'
              ? `Hasi gaurko erronka`
              : language === 'en'
              ? `Start today’s challenge`
              : `Empezar reto de hoy`,
        };

  // 4. Level-Matched Game Recommendation
  const recommendedGame: RecommendedGameItem = buildRecommendedGame({
    focusSubjectId,
    abacoTrack: abaco.selectedTrack,
    abacoAdventureStars: abaco.adventureStars,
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

  if(biraReview&&focusSubjectId==='euskara'){
    const practice=guidedSessionSteps.find(s=>s.id==='practicar');
    if(practice){practice.href=biraHref;practice.prompt=language==='eu'?'Gaur programatutako formak landu Bira tutorearekin.':language==='en'?'Practise the forms scheduled for today with Bira’s tutor.':'Practica las formas programadas para hoy con el tutor de Bira.';}
  }
  return {
    todayKey,
    director:{today:todayKey,math:abaco,music:musika,basque:euskara,tutor},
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
  abacoAdventureStars?: Record<string, number>;
  musicXp: number;
  euskaraLevel: string;
  language: CampusLanguage;
}): RecommendedGameItem {
  const {
    focusSubjectId,
    abacoTrack,
    abacoAdventureStars = {},
    musicXp,
    euskaraLevel,
    language,
  } = params;

  if (focusSubjectId === 'matematicas') {
    const worldName = getWorldName('matematicas', language);
    const worldId: AdventureWorldId =
      abacoTrack === 'estrategas'
        ? 'estrategas'
        : abacoTrack === 'constructores'
        ? 'constructores'
        : 'exploradores';
    const chapters = getAdventureChaptersByWorld(worldId);
    const nextChapter =
      chapters.find((ch) => (abacoAdventureStars[ch.id] ?? 0) < 3) ?? chapters[0];
    const chapterHref = nextChapter
      ? `#/matematicas?view=desafio&world=${worldId}&chapter=${nextChapter.id}`
      : `#/matematicas?view=desafio&world=${worldId}`;

    if (worldId === 'estrategas') {
      return {
        subjectId: 'matematicas',
        guardianId: 'ku',
        worldName,
        gameTitle: nextChapter
          ? `Los dominios de la lógica · ${nextChapter.title}`
          : language === 'eu'
          ? 'Logikaren Domeinuak · 2D Abenturak'
          : language === 'en'
          ? 'Domains of Logic · 2D Adventures'
          : 'Los dominios de la lógica · Aventuras 2D',
        levelLabel: language === 'en' ? 'Track: Strategists' : 'Etapa: Estrategas',
        description:
          nextChapter?.skills ??
          (language === 'eu'
            ? 'Aljebra, proportzioak eta grafikoak erronka bisualetan aplikatzeko.'
            : language === 'en'
            ? 'Apply algebra, ratios, and graphs inside visual logic adventures.'
            : 'Aplica álgebra, proporciones y ecuaciones en aventuras de lógica visual.'),
        durationLabel: '~4 min',
        href: chapterHref,
      };
    }
    if (worldId === 'constructores') {
      return {
        subjectId: 'matematicas',
        guardianId: 'ku',
        worldName,
        gameTitle: nextChapter
          ? `La ciudadela geométrica · ${nextChapter.title}`
          : language === 'eu'
          ? 'Zitadela Geometrikoa · 2D Abenturak'
          : language === 'en'
          ? 'Geometric Citadel · 2D Adventures'
          : 'La ciudadela geométrica · Aventuras 2D',
        levelLabel: language === 'en' ? 'Track: Builders' : 'Etapa: Constructores',
        description:
          nextChapter?.skills ??
          (language === 'eu'
            ? 'Zatikiak, zirkuituak eta bolumenak ebazteko erronka progresiboak.'
            : language === 'en'
            ? 'Progressive challenges with fractions, circuits, and geometry.'
            : 'Desafíos progresivos de enteros, ecuaciones y geometría junto a Ku.'),
        durationLabel: '~4 min',
        href: chapterHref,
      };
    }
    return {
      subjectId: 'matematicas',
      guardianId: 'ku',
      worldName,
      gameTitle: nextChapter
        ? `El valle de los números · ${nextChapter.title}`
        : language === 'eu'
        ? 'Zenbakien Harana · 2D Abenturak'
        : language === 'en'
        ? 'Valley of Numbers · 2D Adventures'
        : 'El valle de los números · Aventuras 2D',
      levelLabel: language === 'en' ? 'Track: Explorers' : 'Etapa: Exploradores',
      description:
        nextChapter?.skills ??
        (language === 'eu'
          ? 'Kalkulu mentala eta biderketa bisualki entrenatzeko jolas interaktiboak.'
          : language === 'en'
          ? 'Interactive visual challenges for mental calculation and multiplication.'
          : 'Retos visuales para entrenar cálculo mental, tablas y medidas con Ku.'),
      durationLabel: '~4 min',
      href: chapterHref,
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
          ? 'Entzumen-tarteak (Entrenamendu auditiboa)'
          : language === 'en'
          ? 'Interval Ear Training'
          : 'Entrenamiento auditivo de intervalos'
        : language === 'eu'
        ? 'Erritmo Autobidea · Pultsua eta konpasa'
        : language === 'en'
        ? 'Rhythm Highway · Pulse & Beat'
        : 'Autopista Rítmica · Pulso y compás',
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
          : 'Escucha, marca el pulso y afina tu oído acompañado por Doinu.',
      durationLabel: '~3 min',
      href: isIntermediate
        ? '#/musica?game=ear-training&earMode=interval&level=2'
        : '#/musica?game=rhythm-highway&level=1',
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
  const titleByLevel: Record<
    string,
    { es: string; eu: string; en: string; href: string }
  > = {
    A1: {
      es: 'Itsasaldeko Herria · El puente del puerto',
      eu: 'Itsasaldeko Herria · Kaiko zubia',
      en: 'Coastal Village · Harbor Bridge',
      href: '#/euskara?view=munduak&world=kostaldea&chapter=kaia-zubia',
    },
    A2: {
      es: 'Haritz Basoa · Sopa de letras y verbos',
      eu: 'Haritz Basoa · Hitz-Zopa eta aditzak',
      en: 'Oak Forest · Word Search & Verbs',
      href: '#/euskara?view=munduak&world=basoa',
    },
    B1: {
      es: 'Herriko Plaza · Tximista 60s y declinación',
      eu: 'Herriko Plaza · Tximista 60s eta deklinabidea',
      en: 'Town Plaza · Tximista 60s & Cases',
      href: '#/euskara?view=munduak&world=plaza&chapter=erloju-tximista',
    },
    B2: {
      es: 'Herriko Plaza · Conectores y Nor-Nori-Nork',
      eu: 'Herriko Plaza · Konektoreak eta Nor-Nori-Nork',
      en: 'Town Plaza · Connectors & Auxiliaries',
      href: '#/euskara?view=munduak&world=plaza',
    },
    C1: {
      es: 'Gailur Akademikoa · Forja y berridazketak',
      eu: 'Gailur Akademikoa · Forja eta berridazketak',
      en: 'Academic Summit · Forge & Rewrites',
      href: '#/euskara?view=munduak&world=gailurra',
    },
  };
  const chosen = titleByLevel[levelCode] ?? titleByLevel.A1;
  return {
    subjectId: 'euskara',
    guardianId: 'bira',
    worldName,
    gameTitle: chosen[language],
    levelLabel: language === 'eu' ? 'Biraren mundua' : language === 'en' ? 'Bira’s world' : 'Mundo de Bira',
    description:
      language === 'eu'
        ? 'Jolas aktiboak euskara testuinguru errealetan erabiltzeko Birarekin.'
        : language === 'en'
        ? 'Interactive games to put Basque into real communicative contexts with Bira.'
        : 'Juegos interactivos para usar el euskera en situaciones reales junto a Bira.',
    durationLabel: '~4 min',
    href: chosen.href,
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
        ? `Lortu ${nextMasteryTarget} ikaskuntza-mugarri`
        : language === 'en'
        ? `Reach ${nextMasteryTarget} learning milestones`
        : `Alcanzar ${nextMasteryTarget} hitos de aprendizaje`,
    detail:
      language === 'eu'
        ? `${current} / ${nextMasteryTarget} ikaskuntza-mugarri erregistratuta`
        : language === 'en'
        ? `${current} / ${nextMasteryTarget} recorded learning milestones`
        : `${current} de ${nextMasteryTarget} hitos de aprendizaje registrados`,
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
  const discoverHref =
    focusSubjectId === 'matematicas'
      ? '#/matematicas?view=laboratorios'
      : focusSubjectId === 'musica'
      ? '#/musica?section=courses'
      : '#/euskara?view=ibilbidea';
  const practiceHref =
    focusSubjectId === 'matematicas'
      ? '#/matematicas?view=practica'
      : focusSubjectId === 'musica'
      ? '#/musica?section=games'
      : '#/euskara?view=tailerra';
  const worldHref = discoverHref;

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
        href: practiceHref,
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
        href: practiceHref,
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
      href: practiceHref,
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
    rawBiraTutor: safeReadLocalJson(BIRA_TUTOR_KEY),
    rawBiraReview: safeReadLocalJson('ikasigune_bira_pilot_review_v1'),
    language,
    todayKey,
  });
}
