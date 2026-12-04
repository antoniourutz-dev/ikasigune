import { AgeTrackId, Difficulty, TopicId, getTopicById, getTopicsForTrack } from './curriculum';
import { InterestId, contextualizeProblem } from './interests';
import { MathProblem, generateProblem } from './problemGenerator';

export interface DailyChallengeItem {
  stepNumber: 1 | 2 | 3;
  stepLabel: string;
  topicId: TopicId;
  topicTitle: string;
  problem: MathProblem;
}

export interface DailyChallengeSet {
  dateKey: string;
  trackId: AgeTrackId;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  items: [DailyChallengeItem, DailyChallengeItem, DailyChallengeItem];
}

export interface RecentDayEntry {
  dateKey: string;
  shortDay: string;
  isToday: boolean;
}

export const DAILY_CHALLENGE_XP = 45;

const SPANISH_SHORT_DAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

/**
 * Formats a Date into local YYYY-MM-DD key so daily streaks match the student's day.
 */
export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes the calendar day immediately preceding a YYYY-MM-DD key.
 */
export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return getTodayDateKey(dt);
}

/**
 * Returns the last 7 calendar days ending on todayKey (oldest -> today).
 */
export function getRecent7DayKeys(todayKey: string = getTodayDateKey()): RecentDayEntry[] {
  const [y, m, d] = todayKey.split('-').map(Number);
  const base = new Date(y, (m || 1) - 1, d || 1);
  const result: RecentDayEntry[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() - offset);
    const key = getTodayDateKey(dt);
    result.push({
      dateKey: key,
      shortDay: SPANISH_SHORT_DAYS[dt.getDay()],
      isToday: offset === 0,
    });
  }
  return result;
}

/**
 * Pure daily streak transition rule:
 * - Same day -> keeps current streak (at least 1).
 * - Yesterday -> increments streak by 1.
 * - Gap of 2+ days or first time -> resets to 1.
 */
export function computeNextDailyStreak(
  prevStreak: number,
  lastActiveDate: string | null,
  todayKey: string
): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === todayKey) return Math.max(1, prevStreak);
  const yesterday = getPreviousDateKey(todayKey);
  if (lastActiveDate === yesterday) return Math.max(1, prevStreak) + 1;
  return 1;
}

/**
 * Deterministic seeded PRNG (FNV-1a hash -> Mulberry32) so today's Daily Challenge
 * is consistent across page reloads for the same date and age track.
 */
export function createSeededRng(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAILY_TITLES: Record<AgeTrackId, string[]> = {
  exploradores: [
    'Expedición Exprés de Hoy',
    'Entrenamiento de Chispa con Kibo',
    'Triple Reto de la Isla',
    'Misión Relámpago de Explorador',
  ],
  constructores: [
    'Circuito Diario del Taller',
    'Calibración de Ingenio (3 pasos)',
    'Triple Reto de la Ciudadela',
    'Desafío de Taller con Kibo',
  ],
  estrategas: [
    'Serie Diaria de Precisión',
    'Calentamiento Estratégico (3 retos)',
    'Circuito Breve de Lógica y Cálculo',
    'Reto Diario del Laboratorio',
  ],
};

function pickDistinctTopicsForDaily(trackId: AgeTrackId, rng: () => number): [TopicId, TopicId, TopicId] {
  const trackTopics = getTopicsForTrack(trackId);

  const byCategory = {
    numeros: trackTopics.filter((t) => t.category === 'numeros'),
    visual: trackTopics.filter(
      (t) => t.category === 'medidas-geometria' || t.category === 'algebra-funciones'
    ),
    problemas: trackTopics.filter((t) => t.category === 'problemas'),
  };

  const chosen: TopicId[] = [];
  const tryPickFrom = (pool: typeof trackTopics) => {
    const available = pool.filter((t) => !chosen.includes(t.id));
    if (available.length > 0) {
      chosen.push(available[Math.floor(rng() * available.length)].id);
      return;
    }
    const fallback = trackTopics.filter((t) => !chosen.includes(t.id));
    if (fallback.length > 0) {
      chosen.push(fallback[Math.floor(rng() * fallback.length)].id);
    }
  };

  tryPickFrom(byCategory.numeros);
  tryPickFrom(byCategory.visual);
  tryPickFrom(byCategory.problemas);

  // Defensive guarantee of 3 entries
  while (chosen.length < 3 && trackTopics.length > 0) {
    chosen.push(trackTopics[chosen.length % trackTopics.length].id);
  }

  return [chosen[0], chosen[1], chosen[2]];
}

export function generateDailyChallenge(
  trackId: AgeTrackId,
  dateKey: string = getTodayDateKey(),
  interestId: InterestId = 'variado'
): DailyChallengeSet {
  const rng = createSeededRng(`abaco-vivo-daily:${dateKey}:${trackId}`);
  const [topic1, topic2, topic3] = pickDistinctTopicsForDaily(trackId, rng);

  const difficulties: [Difficulty, Difficulty, Difficulty] =
    trackId === 'exploradores'
      ? ['inicial', 'inicial', 'intermedio']
      : ['inicial', 'intermedio', 'desafio'];

  const stepLabels: [string, string, string] =
    trackId === 'exploradores'
      ? ['1 · Calentamiento numérico', '2 · Reto visual', '3 · Misión estrella']
      : ['1 · Agilidad numérica', '2 · Taller visual', '3 · Reto aplicado'];

  const topicIds: [TopicId, TopicId, TopicId] = [topic1, topic2, topic3];

  const items = topicIds.map((topicId, idx) => {
    const rawProblem = generateProblem(topicId, difficulties[idx], rng);
    const contextualized = contextualizeProblem(rawProblem, interestId);
    const topicMeta = getTopicById(topicId);
    return {
      stepNumber: (idx + 1) as 1 | 2 | 3,
      stepLabel: stepLabels[idx],
      topicId,
      topicTitle: topicMeta.shortTitle,
      problem: contextualized,
    };
  }) as [DailyChallengeItem, DailyChallengeItem, DailyChallengeItem];

  const titles = DAILY_TITLES[trackId];
  const title = titles[Math.floor(rng() * titles.length)];

  return {
    dateKey,
    trackId,
    title,
    subtitle: '3 retos cortos en menos de 3 minutos para mantener encendida tu racha diaria.',
    estimatedMinutes: 3,
    xpReward: DAILY_CHALLENGE_XP,
    items,
  };
}
