import { KU_REGIONS, UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
import {
  getContextualGuardianFeedback,
  resolveMathChapterSkill,
  type MathFeedbackSkill,
} from '../../../../guardians/guardianFeedback';
import {
  getAdventureChapterById,
  type AdventureChapterId,
  type AdventureChapterMeta,
} from '../../game/adventureEngine';
import type { AdventureCompletionMetrics } from '../../math/progressStore';

export interface CanonicalAdventureMeta {
  chapter: AdventureChapterMeta;
  regionName: string;
  stepBadge: string;
  eyebrow: string;
  backLabel: string;
  sceneSrc: string;
  skill: MathFeedbackSkill;
}

export function getCanonicalAdventureMeta(
  chapterId: AdventureChapterId
): CanonicalAdventureMeta {
  const chapter = getAdventureChapterById(chapterId);
  const region = KU_REGIONS.find((r) => r.id === chapter.worldId) ?? KU_REGIONS[0];
  const stepBadge = `Reto ${chapter.order}/6`;
  const sceneSrc =
    chapterId === 'puente-tablas'
      ? UNIFIED_WORLD_SCENES.kuBridgeStage
      : chapterId === 'mercado-inventos'
        ? UNIFIED_WORLD_SCENES.kuMarketStage
        : region.mapImage;

  return {
    chapter,
    regionName: region.regionName,
    stepBadge,
    eyebrow: `${stepBadge} · ${region.regionName}`,
    backLabel: 'Mapa de Ku',
    sceneSrc,
    skill: resolveMathChapterSkill(chapterId),
  };
}

export interface AdventureMetricsSummaryInput {
  chapterId: AdventureChapterId;
  challengesCompleted: number;
  totalChallenges: number;
  mistakes: number;
  hintsUsed?: number;
  stars: 1 | 2 | 3;
}

export interface AdventureMetricsSummary {
  metrics: AdventureCompletionMetrics;
  challengesSummary: string;
  accuracySummary: string;
  guardianMessage: string;
}

export function buildAdventureMetricsSummary(
  input: AdventureMetricsSummaryInput
): AdventureMetricsSummary {
  const safeCompleted = Math.max(0, Math.round(input.challengesCompleted));
  const safeTotal = Math.max(safeCompleted, Math.round(input.totalChallenges));
  const safeMistakes = Math.max(0, Math.round(input.mistakes));
  const safeHints = Math.max(0, Math.round(input.hintsUsed ?? 0));
  const attempts = Math.max(safeCompleted, safeCompleted + safeMistakes);
  const accuracy = attempts > 0 ? Math.round((safeCompleted / attempts) * 100) : 100;
  const firstTryCorrect = Math.max(0, safeCompleted - safeMistakes);

  const mistakeNote =
    safeMistakes > 0
      ? ` · ${safeMistakes} ${safeMistakes === 1 ? 'fallo' : 'fallos'}`
      : '';
  const hintNote =
    safeHints > 0 ? ` · ${safeHints} ${safeHints === 1 ? 'pista' : 'pistas'}` : '';

  return {
    metrics: {
      challengesCompleted: safeCompleted,
      totalChallenges: safeTotal,
      mistakes: safeMistakes,
      hintsUsed: safeHints,
      firstTryCorrect,
    },
    challengesSummary: `${safeCompleted} de ${safeTotal} retos completados`,
    accuracySummary: `Precisión: ${accuracy}% (${safeCompleted}/${attempts} intentos${mistakeNote}${hintNote})`,
    guardianMessage: getContextualGuardianFeedback({
      guardian: 'ku',
      skill: resolveMathChapterSkill(input.chapterId),
      outcome: input.stars >= 2 ? 'success' : 'partial',
      usedHint: safeHints > 0,
      language: 'es',
    }),
  };
}
