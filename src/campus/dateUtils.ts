/**
 * Lightweight Campus Date & Deterministic PRNG Utilities
 *
 * Extracted out of module engines so the Campus Shell never pulls heavy
 * math/euskara/music banks just to format YYYY-MM-DD keys or compute streaks.
 */

export interface RecentDayEntry {
  dateKey: string;
  shortDay: string;
  isToday: boolean;
}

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
 * Deterministic seeded PRNG (FNV-1a hash -> Mulberry32) so daily challenges
 * remain consistent across page reloads for the same date and track.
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
