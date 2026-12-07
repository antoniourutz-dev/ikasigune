import { profileStorage } from './localProfiles';
import { getTodayDateKey } from './dateUtils';
import type { ActiveSubjectId } from './studentAggregator';

export const KIMU_DIRECTOR_KEY = 'ikasigune_kimu_director_v1';
export const BIRA_TUTOR_KEY = 'ikasigune_bira_tutor_v2';
export const BIRA_TUTOR_EVENT = 'ikasigune:bira-tutor-updated';

/**
 * Lightweight navigation affordance check without pulling kimuDirector.ts
 * (and the 913 KB HitzBira catalog) into App.tsx.
 */
export function hasDirectorRouteToday(
  subject: ActiveSubjectId,
  today: string = getTodayDateKey()
): boolean {
  try {
    const raw = JSON.parse(profileStorage.getItem(KIMU_DIRECTOR_KEY) ?? 'null') as {
      version?: number;
      day?: string;
      blocks?: { subject?: string }[];
    } | null;
    return (
      raw?.version === 1 &&
      raw.day === today &&
      Array.isArray(raw.blocks) &&
      raw.blocks.some((b) => b?.subject === subject)
    );
  } catch {
    return false;
  }
}

/**
 * Structural validation of a Bira Tutor snapshot without loading the 913 KB
 * HitzBira catalog into the Campus backup manager.
 */
export function sanitizeBiraTutorSnapshotForBackup(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const v = raw as { version?: unknown; sourceCommit?: unknown; entries?: unknown };
  if (v.version !== 2 || typeof v.sourceCommit !== 'string' || !Array.isArray(v.entries)) {
    return null;
  }
  const cleanEntries = v.entries
    .slice(0, 1200)
    .filter((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
      const e = entry as Record<string, unknown>;
      return (
        typeof e.id === 'string' &&
        e.id.length > 0 &&
        e.id.length <= 180 &&
        typeof e.lastDay === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.lastDay) &&
        typeof e.dueDay === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.dueDay) &&
        typeof e.stage === 'number' &&
        Number.isInteger(e.stage) &&
        e.stage >= 0 &&
        e.stage <= 5
      );
    });
  return {
    version: 2,
    sourceCommit: v.sourceCommit,
    entries: cleanEntries,
  };
}

export function readBiraTutorSnapshotRaw(): Record<string, unknown> | null {
  try {
    return sanitizeBiraTutorSnapshotForBackup(
      JSON.parse(profileStorage.getItem(BIRA_TUTOR_KEY) ?? 'null')
    );
  } catch {
    return null;
  }
}
