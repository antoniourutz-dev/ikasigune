/**
 * IkasiGune Unified Spaced-Repetition Engine (Leitner + SM-2)
 *
 * Schedules weak items detected across Ábaco Vivo, MusikaLab, and Euskara Gunea
 * using a 5-box Leitner progression modulated by an SM-2 ease factor.
 * 100% client-side, deterministic, and persisted per local profile in `ikasigune_srs_v1`.
 */

import { profileStorage } from './localProfiles';
import { getTodayDateKey } from './dateUtils';
import type { CampusLanguage } from './i18n';
import {
  type ActiveSubjectId,
  normalizeAbacoProgress,
  normalizeMusikaProgress,
} from './studentAggregator';
import { resolveMusicConcept } from '../modules/musika/logic/conceptCatalog';
import { normalizeEuskaraProgressLite as normalizeEuskaraProgress } from '../modules/euskara/logic/euskaraSummaryStore';

export const CAMPUS_SRS_KEY = 'ikasigune_srs_v1';

export type SrsReviewQuality = 'again' | 'good' | 'easy';

export interface SrsCard {
  id: string;
  subjectId: ActiveSubjectId;
  label: string;
  detail: string;
  href: string;
  box: 1 | 2 | 3 | 4 | 5;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  dueDate: string; // YYYY-MM-DD (local calendar date)
  lastReviewedDate: string | null;
}

export interface SrsDeckState {
  version: 1;
  cards: Record<string, SrsCard>;
}

const EUSKARA_CHAPTER_LABELS: Record<string, { eu: string; es: string; en: string }> = {
  'portu-hitzak': { eu: 'Portuko Hitz-Ehiza', es: 'Caza de Palabras en el Puerto', en: 'Harbor Word Hunt' },
  'kaia-zubia': { eu: 'Kaiako Zubia', es: 'El Puente del Muelle', en: 'Harbor Bridge Jump' },
  'azoka-bikoteak': { eu: 'Azokako Bikoteak', es: 'Parejas del Mercado', en: 'Market Memory Pairs' },
  'baso-zopa': { eu: 'Haritzeko Hitz-Zopa', es: 'Sopa de Letras del Robledal', en: 'Oak Grove Word Search' },
  'erreka-aditzak': { eu: 'Errekako Aditz-Jauzia', es: 'Salto de Verbos en el Río', en: 'River Verb Stepping-Stones' },
  'baserri-esaldiak': { eu: 'Baserriko Esaldi-Zubia', es: 'Puente de Frases del Caserío', en: 'Baserri Sentence Builder' },
  'bertso-errima': { eu: 'Bertso-Errima Tailerra', es: 'Taller de Bertsolaritza', en: 'Bertsolaritza Rhyme Stage' },
  'plaza-konektoreak': { eu: 'Konektoreen Labirintoa', es: 'Laberinto de Conectores B2', en: 'B2 Connectors Maze' },
  'erloju-tximista': { eu: 'Atzizki-Erlojua (Tximista)', es: 'Reloj Relámpago (60s)', en: '60s Lightning Arcade' },
  'ega-berridazketa': { eu: 'EGA Berridazketa Forja', es: 'Forja de Berridazketak (C1)', en: 'EGA Rewrite Forge' },
  'esapide-dorrea': { eu: 'Esapideen Dorrea', es: 'Torre de Modismos C1', en: 'C1 Idioms Tower' },
  'aditz-gailurra': { eu: 'Aditz-Gailurra (C1)', es: 'Cumbre Verbal C1', en: 'C1 Verb Summit' },
};

const EUSKARA_MODE_TO_CHAPTER: Record<string, string> = {
  'hitz-ehiza': 'portu-hitzak',
  'kaia-zubia': 'kaia-zubia',
  'azoka-bikoteak': 'azoka-bikoteak',
  'baso-zopa': 'baso-zopa',
  'erreka-aditzak': 'erreka-aditzak',
  'esaldi-eraikitzailea': 'baserri-esaldiak',
  'bertso-errima': 'bertso-errima',
  'plaza-konektoreak': 'plaza-konektoreak',
  'tximista-arcade': 'erloju-tximista',
  'ega-berridazketa': 'ega-berridazketa',
  'esapide-dorrea': 'esapide-dorrea',
  'aditz-gailurra': 'aditz-gailurra',
};

/**
 * Adds a whole number of calendar days to a YYYY-MM-DD key safely (noon anchor avoids DST shifts).
 */
export function addDaysToDateKey(dateKey: string, days: number): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateKey;
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  date.setDate(date.getDate() + Math.round(days));
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats a kebab-case topic slug cleanly into a readable label.
 */
export function formatTopicSlugLabel(slug: string): string {
  return slug
    .split(/[-_:]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function createEmptySrsDeck(): SrsDeckState {
  return { version: 1, cards: {} };
}

export function normalizeSrsDeck(raw: unknown): SrsDeckState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptySrsDeck();
  }
  const parsed = raw as Record<string, unknown>;
  const rawCards = parsed.cards;
  if (!rawCards || typeof rawCards !== 'object' || Array.isArray(rawCards)) {
    return createEmptySrsDeck();
  }

  const cards: Record<string, SrsCard> = {};
  for (const [id, entry] of Object.entries(rawCards as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const subjectId =
      rec.subjectId === 'matematicas' || rec.subjectId === 'musica' || rec.subjectId === 'euskara'
        ? rec.subjectId
        : null;
    if (!subjectId || typeof rec.label !== 'string' || typeof rec.href !== 'string') continue;

    const rawBox = typeof rec.box === 'number' && Number.isFinite(rec.box) ? Math.round(rec.box) : 1;
    const box = Math.max(1, Math.min(5, rawBox)) as 1 | 2 | 3 | 4 | 5;
    const intervalDays =
      typeof rec.intervalDays === 'number' && Number.isFinite(rec.intervalDays)
        ? Math.max(1, Math.round(rec.intervalDays))
        : 1;
    const easeFactor =
      typeof rec.easeFactor === 'number' && Number.isFinite(rec.easeFactor)
        ? Math.max(1.3, Math.min(2.7, Number(rec.easeFactor.toFixed(2))))
        : 2.5;
    const repetitions =
      typeof rec.repetitions === 'number' && Number.isFinite(rec.repetitions)
        ? Math.max(0, Math.floor(rec.repetitions))
        : 0;
    const lapses =
      typeof rec.lapses === 'number' && Number.isFinite(rec.lapses)
        ? Math.max(0, Math.floor(rec.lapses))
        : 0;
    const dueDate =
      typeof rec.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.dueDate)
        ? rec.dueDate
        : getTodayDateKey();
    const lastReviewedDate =
      typeof rec.lastReviewedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.lastReviewedDate)
        ? rec.lastReviewedDate
        : null;

    cards[id] = {
      id,
      subjectId,
      label: rec.label,
      detail: typeof rec.detail === 'string' ? rec.detail : '',
      href: rec.href,
      box,
      intervalDays,
      easeFactor,
      repetitions,
      lapses,
      dueDate,
      lastReviewedDate,
    };
  }

  return { version: 1, cards };
}

/**
 * Pure Leitner/SM-2 card review step.
 */
export function reviewSrsCard(
  card: SrsCard,
  quality: SrsReviewQuality,
  todayKey: string = getTodayDateKey()
): SrsCard {
  if (quality === 'again') {
    const nextEase = Math.max(1.3, Number((card.easeFactor - 0.2).toFixed(2)));
    return {
      ...card,
      box: 1,
      intervalDays: 1,
      easeFactor: nextEase,
      repetitions: 0,
      lapses: card.lapses + 1,
      dueDate: addDaysToDateKey(todayKey, 1),
      lastReviewedDate: todayKey,
    };
  }

  if (quality === 'good') {
    const nextRep = card.repetitions + 1;
    const nextBox = Math.min(5, card.box + 1) as 1 | 2 | 3 | 4 | 5;
    const nextInterval =
      nextRep === 1
        ? 1
        : nextRep === 2
        ? 3
        : Math.min(60, Math.max(4, Math.round(card.intervalDays * card.easeFactor)));
    return {
      ...card,
      box: nextBox,
      intervalDays: nextInterval,
      repetitions: nextRep,
      dueDate: addDaysToDateKey(todayKey, nextInterval),
      lastReviewedDate: todayKey,
    };
  }

  // quality === 'easy'
  const nextRep = card.repetitions + 1;
  const nextBox = Math.min(5, card.box + 2) as 1 | 2 | 3 | 4 | 5;
  const nextEase = Math.min(2.7, Number((card.easeFactor + 0.15).toFixed(2)));
  const nextInterval =
    nextRep === 1
      ? 3
      : nextRep === 2
      ? 7
      : Math.min(90, Math.max(7, Math.round(card.intervalDays * nextEase * 1.25)));

  return {
    ...card,
    box: nextBox,
    intervalDays: nextInterval,
    easeFactor: nextEase,
    repetitions: nextRep,
    dueDate: addDaysToDateKey(todayKey, nextInterval),
    lastReviewedDate: todayKey,
  };
}

export function previewNextIntervalDays(card: SrsCard, quality: SrsReviewQuality): number {
  return reviewSrsCard(card, quality, '2026-01-01').intervalDays;
}

/**
 * Harvests weak concepts from all 3 subjects and merges them cleanly with existing SRS schedules.
 */
export function syncSrsDeckFromProgress(input: {
  mathRaw: unknown;
  musicRaw: unknown;
  euskaraRaw: unknown;
  existingDeck?: SrsDeckState;
  todayKey?: string;
  language?: CampusLanguage;
}): SrsDeckState {
  const todayKey = input.todayKey ?? getTodayDateKey();
  const language = input.language ?? 'es';
  const base = normalizeSrsDeck(input.existingDeck);
  const nextCards: Record<string, SrsCard> = { ...base.cards };

  const upsertCandidate = (candidate: {
    id: string;
    subjectId: ActiveSubjectId;
    label: string;
    detail: string;
    href: string;
  }) => {
    const existing = nextCards[candidate.id];
    if (existing) {
      nextCards[candidate.id] = {
        ...existing,
        label: candidate.label,
        detail: candidate.detail,
        href: candidate.href,
      };
    } else {
      nextCards[candidate.id] = {
        ...candidate,
        box: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        dueDate: todayKey,
        lastReviewedDate: null,
      };
    }
  };

  // 1. Ábaco Vivo weak topics (`reviewTopics` + studied topics below 75% mastery)
  const math = normalizeAbacoProgress(input.mathRaw);
  const mathWeakTopicIds = new Set<string>(math.reviewTopics);
  for (const [topicId, stats] of Object.entries(math.topics)) {
    if (stats.attempted >= 3 && stats.mastery < 75) {
      mathWeakTopicIds.add(topicId);
    }
  }
  for (const topicId of mathWeakTopicIds) {
    const topicStats = math.topics[topicId as keyof typeof math.topics];
    const mastery = topicStats ? Math.round(topicStats.mastery) : 0;
    const detail =
      language === 'eu'
        ? `Menderatzea: %${mastery}`
        : language === 'en'
        ? `Mastery: ${mastery}%`
        : `Dominio: ${mastery}%`;
    upsertCandidate({
      id: `math:topic:${topicId}`,
      subjectId: 'matematicas',
      label: formatTopicSlugLabel(topicId),
      detail,
      href: `#/matematicas?view=practica&topic=${encodeURIComponent(topicId)}`,
    });
  }

  // 2. MusikaLab weak musical concepts (`conceptStats` with errors)
  const music = normalizeMusikaProgress(input.musicRaw);
  for (const stat of Object.values(music.conceptStats)) {
    if (stat.errors <= 0) continue;
    const accuracy =
      stat.attempts > 0 ? Math.round(((stat.attempts - stat.errors) / stat.attempts) * 100) : 0;
    if (accuracy >= 85 && stat.attempts >= 5) continue;
    const resolved = resolveMusicConcept(stat.conceptKey, language);
    const detail =
      language === 'eu'
        ? `${stat.errors} akats · %${accuracy}`
        : language === 'en'
        ? `${stat.errors} misses · ${accuracy}%`
        : `${stat.errors} fallos · ${accuracy}%`;
    upsertCandidate({
      id: `music:concept:${stat.conceptKey}`,
      subjectId: 'musica',
      label: resolved.title,
      detail,
      href: resolved.href,
    });
  }

  // 3. Euskara Gunea weak chapters (1-star chapters or recent sessions < 75% accuracy)
  const euskara = normalizeEuskaraProgress(input.euskaraRaw);
  for (const [chapterId, stars] of Object.entries(euskara.chapterStars)) {
    if (stars === 1) {
      const meta = EUSKARA_CHAPTER_LABELS[chapterId];
      const label = meta
        ? language === 'eu'
          ? meta.eu
          : language === 'en'
          ? meta.en
          : meta.es
        : formatTopicSlugLabel(chapterId);
      const detail =
        language === 'eu'
          ? '1/3 izar · Indartzeko'
          : language === 'en'
          ? '1/3 star · Needs review'
          : '1/3 estrella · Refuerzo';
      upsertCandidate({
        id: `euskara:chapter:${chapterId}`,
        subjectId: 'euskara',
        label,
        detail,
        href: `#/euskara?chapter=${encodeURIComponent(chapterId)}`,
      });
    }
  }

  for (const session of euskara.recentSessions.slice(0, 12)) {
    if (session.total <= 0) continue;
    const ratio = session.correct / session.total;
    if (ratio >= 0.75) continue;
    const mappedChapter = EUSKARA_MODE_TO_CHAPTER[session.mode];
    if (mappedChapter) {
      const chapterStars = euskara.chapterStars[mappedChapter as keyof typeof euskara.chapterStars];
      if (chapterStars && chapterStars >= 3) continue;
      const meta = EUSKARA_CHAPTER_LABELS[mappedChapter];
      const label = meta
        ? language === 'eu'
          ? meta.eu
          : language === 'en'
          ? meta.en
          : meta.es
        : session.title;
      const pct = Math.round(ratio * 100);
      upsertCandidate({
        id: `euskara:chapter:${mappedChapter}`,
        subjectId: 'euskara',
        label,
        detail: `${session.correct}/${session.total} (${pct}%)`,
        href: `#/euskara?chapter=${encodeURIComponent(mappedChapter)}`,
      });
    }
  }

  return { version: 1, cards: nextCards };
}

/**
 * Returns cards due on or before `todayKey`, ordered by urgency (overdue, lowest box, highest lapses).
 */
export function getDueSrsCards(
  deck: SrsDeckState,
  todayKey: string = getTodayDateKey()
): SrsCard[] {
  return Object.values(deck.cards)
    .filter((card) => card.dueDate <= todayKey)
    .sort((a, b) => {
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.box !== b.box) return a.box - b.box;
      if (a.lapses !== b.lapses) return b.lapses - a.lapses;
      return a.label.localeCompare(b.label);
    });
}

export function loadSrsDeck(
  storageOverride?: Pick<Storage, 'getItem'>
): SrsDeckState {
  try {
    const ls = storageOverride ?? (typeof window !== 'undefined' ? profileStorage : null);
    if (!ls) return createEmptySrsDeck();
    const raw = ls.getItem(CAMPUS_SRS_KEY);
    if (!raw) return createEmptySrsDeck();
    return normalizeSrsDeck(JSON.parse(raw));
  } catch {
    return createEmptySrsDeck();
  }
}

export function saveSrsDeck(
  deck: SrsDeckState,
  storageOverride?: Pick<Storage, 'setItem'>
): boolean {
  try {
    const ls = storageOverride ?? (typeof window !== 'undefined' ? profileStorage : null);
    if (!ls) return false;
    ls.setItem(CAMPUS_SRS_KEY, JSON.stringify(deck));
    if (!storageOverride && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ikasigune:progress-changed'));
    }
    return true;
  } catch {
    return false;
  }
}
