import { AgeTrackId, Difficulty, TopicId, getTopicById, getTopicsForTrack } from './curriculum';
import { InterestId, contextualizeProblem } from './interests';
import { MathProblem, generateProblem } from './problemGenerator';
import { createSeededRng, getDailyChallengeHeadline, getTodayDateKey } from './dailyBasics';

export {
  DAILY_CHALLENGE_SUBTITLE,
  DAILY_CHALLENGE_XP,
  computeNextDailyStreak,
  createSeededRng,
  getDailyChallengeHeadline,
  getPreviousDateKey,
  getRecent7DayKeys,
  getTodayDateKey,
} from './dailyBasics';
export type { DailyChallengeHeadline, RecentDayEntry } from './dailyBasics';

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

  const headline = getDailyChallengeHeadline(trackId, dateKey);

  return {
    dateKey,
    trackId,
    title: headline.title,
    subtitle: headline.subtitle,
    estimatedMinutes: 3,
    xpReward: headline.xpReward,
    items,
  };
}
