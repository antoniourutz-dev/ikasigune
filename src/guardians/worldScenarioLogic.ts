export type ScenarioWorldTheme = 'campus' | 'matematicas' | 'musica' | 'euskara';

export type ScenarioStationKind =
  | 'harbor'
  | 'bridge'
  | 'market'
  | 'forest'
  | 'river'
  | 'house'
  | 'stage'
  | 'maze'
  | 'clock'
  | 'book'
  | 'tower'
  | 'summit'
  | 'crystal'
  | 'citadel'
  | 'courtyard'
  | 'conduit'
  | 'observatory'
  | 'gears'
  | 'amphitheater'
  | 'cavern'
  | 'workshop'
  | 'chime'
  | 'world-math'
  | 'world-music'
  | 'world-euskara';

export type StationVisualStatus = 'locked' | 'completed' | 'recommended' | 'available';

export interface MinimalStationForLogic {
  id: string;
  stars: number;
  maxStars?: number;
  locked?: boolean;
  mapX: number;
  mapY: number;
}

export interface WorldStagePalette {
  frameBorder: string;
  frameBg: string;
  headerBg: string;
  headerBorder: string;
  titleText: string;
  tagText: string;
  accentHex: string;
  accentHoverHex: string;
  completedHex: string;
  dockBg: string;
  dockBorder: string;
  portraitBg: string;
  shadowTint: string;
  trailStroke: string;
  vignetteFrom: string;
}

export const WORLD_STAGE_PALETTES: Record<ScenarioWorldTheme, WorldStagePalette> = {
  campus: {
    frameBorder: 'border-[#D4E0C5]',
    frameBg: 'bg-[#F8FAF4]',
    headerBg: 'bg-[#F2F5EA]/85',
    headerBorder: 'border-[#DCE4CE]',
    titleText: 'text-[#1F2E14]',
    tagText: 'text-[#3F5F22]',
    accentHex: '#4B6E2A',
    accentHoverHex: '#3B5720',
    completedHex: '#2F5219',
    dockBg: 'bg-[#F4F7EE]',
    dockBorder: 'border-[#D4E0C5]',
    portraitBg: 'bg-[#ECE6D6]',
    shadowTint: 'rgba(42, 68, 22, 0.22)',
    trailStroke: 'rgba(243, 235, 216, 0.78)',
    vignetteFrom: 'from-[#1C2C12]/38',
  },
  matematicas: {
    frameBorder: 'border-[#D7D4E6]',
    frameBg: 'bg-[#F8F7FC]',
    headerBg: 'bg-[#F0EFF6]/85',
    headerBorder: 'border-[#DCD9EA]',
    titleText: 'text-[#221F33]',
    tagText: 'text-[#4B456B]',
    accentHex: '#58527A',
    accentHoverHex: '#433E5F',
    completedHex: '#3A3557',
    dockBg: 'bg-[#F2F1F8]',
    dockBorder: 'border-[#D7D4E6]',
    portraitBg: 'bg-[#E9E6F2]',
    shadowTint: 'rgba(56, 50, 88, 0.22)',
    trailStroke: 'rgba(234, 232, 242, 0.78)',
    vignetteFrom: 'from-[#1E1A30]/40',
  },
  musica: {
    frameBorder: 'border-[#E6D4B2]',
    frameBg: 'bg-[#FCF9F2]',
    headerBg: 'bg-[#FAF3E6]/90',
    headerBorder: 'border-[#EBDCB8]',
    titleText: 'text-[#2E2115]',
    tagText: 'text-[#965414]',
    accentHex: '#A25E18',
    accentHoverHex: '#945414',
    completedHex: '#864A11',
    dockBg: 'bg-[#FBF4E7]',
    dockBorder: 'border-[#E6D4B2]',
    portraitBg: 'bg-[#F4E7CF]',
    shadowTint: 'rgba(130, 74, 20, 0.22)',
    trailStroke: 'rgba(246, 236, 216, 0.8)',
    vignetteFrom: 'from-[#33200F]/38',
  },
  euskara: {
    frameBorder: 'border-[#C8E4E5]',
    frameBg: 'bg-[#F6FBFB]',
    headerBg: 'bg-[#F4EFE1]/80',
    headerBorder: 'border-[#D5EAEB]',
    titleText: 'text-[#14282A]',
    tagText: 'text-[#0B6870]',
    accentHex: '#0F7E86',
    accentHoverHex: '#0B636A',
    completedHex: '#0A555C',
    dockBg: 'bg-[#EFF8F8]',
    dockBorder: 'border-[#C8E4E5]',
    portraitBg: 'bg-[#F4EFE1]',
    shadowTint: 'rgba(11, 99, 106, 0.22)',
    trailStroke: 'rgba(244, 239, 225, 0.78)',
    vignetteFrom: 'from-[#0A3035]/40',
  },
};

/**
 * Clamps map percentage coordinates inside a safe inner margin so station pins
 * and their badges never clip against the 16:9 stage edges.
 */
export function clampMapCoordinate(value: number, axis: 'x' | 'y'): number {
  const min = axis === 'x' ? 9 : 13;
  const max = axis === 'x' ? 91 : 87;
  if (!Number.isFinite(value)) return 50;
  return Math.min(max, Math.max(min, value));
}

/**
 * Picks the next best unlocked station to gently highlight as recommended.
 * Prefers the first unstarted station (0 stars), then the first partially
 * completed station, and returns null when all unlocked stations are mastered.
 */
export function pickRecommendedStationId(
  stations: readonly MinimalStationForLogic[]
): string | null {
  const unstarted = stations.find(
    (s) => !s.locked && (s.maxStars ?? 3) > 0 && s.stars === 0
  );
  if (unstarted) return unstarted.id;

  const inProgress = stations.find(
    (s) => !s.locked && (s.maxStars ?? 3) > 0 && s.stars < (s.maxStars ?? 3)
  );
  if (inProgress) return inProgress.id;

  return null;
}

/**
 * Resolves the explicit visual and semantic state for a scenario map station.
 */
export function resolveStationStatus(
  station: MinimalStationForLogic,
  recommendedId: string | null
): StationVisualStatus {
  if (station.locked) return 'locked';
  const maxStars = station.maxStars ?? 3;
  if (maxStars > 0 && station.stars >= maxStars) return 'completed';
  if (recommendedId && station.id === recommendedId) return 'recommended';
  return 'available';
}

/**
 * Builds a gentle organic quadratic Bezier SVG path connecting station nodes
 * inside a 1000×562.5 viewBox.
 */
export function buildSmoothTrailPath(
  stations: readonly Pick<MinimalStationForLogic, 'mapX' | 'mapY'>[]
): string {
  if (stations.length < 2) return '';
  const pts = stations.map((s) => ({
    x: clampMapCoordinate(s.mapX, 'x') * 10,
    y: clampMapCoordinate(s.mapY, 'y') * 5.625,
  }));

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i += 1) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    // Slight perpendicular curve proportional to segment length so paths feel natural
    const len = Math.hypot(dx, dy) || 1;
    const bend = Math.min(28, len * 0.12) * (i % 2 === 0 ? 1 : -1);
    const cx = (prev.x + curr.x) / 2 - (dy / len) * bend;
    const cy = (prev.y + curr.y) / 2 + (dx / len) * bend;
    d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Counts how many stations are fully mastered (stars >= maxStars) vs total countable stations.
 */
export function summarizeScenarioCompletion(
  stations: readonly MinimalStationForLogic[]
): {
  completedCount: number;
  totalCount: number;
  earnedStars: number;
  maxStars: number;
  allCompleted: boolean;
} {
  let completedCount = 0;
  let totalCount = 0;
  let earnedStars = 0;
  let maxStars = 0;

  for (const s of stations) {
    const cap = s.maxStars ?? 3;
    if (cap <= 0) continue;
    totalCount += 1;
    maxStars += cap;
    const clampedStars = Math.max(0, Math.min(cap, s.stars));
    earnedStars += clampedStars;
    if (clampedStars >= cap) {
      completedCount += 1;
    }
  }

  return {
    completedCount,
    totalCount,
    earnedStars,
    maxStars,
    allCompleted: totalCount > 0 && completedCount === totalCount,
  };
}
