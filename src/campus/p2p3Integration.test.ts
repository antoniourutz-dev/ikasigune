import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareHiDpiCanvas } from './canvasDpr';
import {
  addDaysToDateKey,
  getDueSrsCards,
  reviewSrsCard,
  syncSrsDeckFromProgress,
} from './srsEngine';
import {
  STORAGE_KEYS,
  createCampusBackupPayload,
  parseCampusBackupJson,
} from './backupManager';
import {
  addLocalProfile,
  createScopedStorage,
  PRIMARY_PROFILE,
} from './localProfiles';
import {
  buildClassroomCsvReport,
  buildClassroomReportsFromDevice,
  escapeCsvCell,
} from './teacherAnalytics';
import { parseCampusRoute } from './subjectRegistry';
import {
  EUSKARA_PLACEMENT_QUESTIONS,
  evaluatePlacementDiagnostic,
} from '../modules/euskara/logic/placementEngine';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
}

test('HiDPI canvas helper scales backing store by DPR (capped at 2x) and normalizes 2D transform', () => {
  const calls: unknown[][] = [];
  const fakeCanvas = {
    width: 760,
    height: 340,
    getContext: () => ({
      setTransform: (...args: unknown[]) => {
        calls.push(args);
      },
    }),
  } as unknown as HTMLCanvasElement;

  const prevWindow = globalThis.window;
  (globalThis as unknown as { window?: unknown }).window = { devicePixelRatio: 3 };
  try {
    const ctx = prepareHiDpiCanvas(fakeCanvas, 760, 340);
    assert.ok(ctx);
    assert.equal(fakeCanvas.width, 1520);
    assert.equal(fakeCanvas.height, 680);
    assert.deepEqual(calls[0], [2, 0, 0, 2, 0, 0]);
  } finally {
    (globalThis as unknown as { window?: unknown }).window = prevWindow;
  }
});

test('SRS engine harvests weak items across all 3 subjects, advances/resets Leitner/SM-2 intervals, and round-trips in backups', () => {
  assert.equal(addDaysToDateKey('2026-05-10', 3), '2026-05-13');
  assert.equal(addDaysToDateKey('2026-01-30', 3), '2026-02-02');

  const today = '2026-05-10';
  const deck = syncSrsDeckFromProgress({
    mathRaw: {
      reviewTopics: ['fracciones-porciones'],
      topics: { 'fracciones-porciones': { mastery: 45, solved: 3, attempted: 7, bestStreak: 1 } },
    },
    musicRaw: {
      conceptStats: {
        'ear:interval:m3': {
          conceptKey: 'ear:interval:m3',
          labelKey: 'ear:interval:m3',
          category: 'ear',
          attempts: 6,
          errors: 4,
          lastPracticed: 1700000000000,
        },
      },
    },
    euskaraRaw: {
      chapterStars: { 'kaia-zubia': 1 },
    },
    todayKey: today,
    language: 'es',
  });

  const due = getDueSrsCards(deck, today);
  assert.equal(due.length, 3);

  const card = deck.cards['math:topic:fracciones-porciones'];
  const good1 = reviewSrsCard(card, 'good', today);
  assert.equal(good1.box, 2);
  assert.equal(good1.dueDate, '2026-05-11');

  const good2 = reviewSrsCard(good1, 'good', '2026-05-11');
  assert.equal(good2.box, 3);
  assert.equal(good2.intervalDays, 3);
  assert.equal(good2.dueDate, '2026-05-14');

  const lapse = reviewSrsCard(good2, 'again', '2026-05-14');
  assert.equal(lapse.box, 1);
  assert.equal(lapse.lapses, 1);
  assert.equal(lapse.repetitions, 0);
  assert.ok(lapse.easeFactor < card.easeFactor);

  const payload = createCampusBackupPayload({
    language: 'es',
    profile: { displayName: 'Ane' },
    srs: deck,
    matematicas: { xp: 100 },
  });
  const parsed = parseCampusBackupJson(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(Object.keys(parsed.backup.srs?.cards ?? {}).length, 3);
  }
});

test('Teacher analytics aggregates native localProfiles, escapes CSV formula injection, and routes #/docente', () => {
  assert.equal(parseCampusRoute('#/docente'), 'panel');
  assert.equal(parseCampusRoute('#/profesor'), 'panel');
  assert.equal(escapeCsvCell('=CMD()'), "'=CMD()");
  assert.equal(escapeCsvCell('Ane, "B"'), '"Ane, ""B"""');

  const mem = createMemoryStorage();
  mem.setItem(STORAGE_KEYS.campusProfile, JSON.stringify({ displayName: 'Irati' }));
  mem.setItem(
    STORAGE_KEYS.abaco,
    JSON.stringify({ xp: 200, totalSolved: 9, totalAttempted: 10, reviewTopics: ['enteros-recta'] })
  );
  mem.setItem(
    STORAGE_KEYS.euskara,
    JSON.stringify({ xp: 300, selectedLevel: 'adituak', totalCorrect: 16, totalAttempted: 20 })
  );

  const secondId = 'p_1234567890abcdef1234567890abcdef';
  const added = addLocalProfile(mem, 'Markel', secondId, 'eu');
  assert.ok(added);
  const scopedSecond = createScopedStorage(mem, secondId);
  scopedSecond.setItem(STORAGE_KEYS.musika, JSON.stringify({ xp: 120 }));

  const reports = buildClassroomReportsFromDevice(mem, PRIMARY_PROFILE, '2026-05-10', 'es', 'Estudiante');
  assert.equal(reports.length, 2);

  const irati = reports.find((r) => r.studentName === 'Irati');
  const markel = reports.find((r) => r.studentName === 'Markel');
  assert.ok(irati && markel);
  assert.equal(irati.totalXp, 500);
  assert.equal(irati.euskara.cefrCode, 'B2');
  assert.equal(irati.srsDueCount, 1);
  assert.equal(markel.music.xp, 120);

  const csv = buildClassroomCsvReport(reports, 'es');
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('Irati'));
  assert.ok(csv.includes('Markel'));
});

test('Euskara CEFR placement diagnostic classifies all 5 levels from A1 to C1/EGA accurately', () => {
  assert.equal(EUSKARA_PLACEMENT_QUESTIONS.length, 8);
  assert.equal(evaluatePlacementDiagnostic({}).recommendedLevel, 'hasiberriak');

  const byCodes = (codes: string[]) => {
    const ans: Record<string, number> = {};
    for (const q of EUSKARA_PLACEMENT_QUESTIONS) {
      if (codes.includes(q.cefrCode)) ans[q.id] = q.correctIndex;
    }
    return evaluatePlacementDiagnostic(ans);
  };

  assert.equal(byCodes(['A1', 'A2']).recommendedLevel, 'esploratzaileak');
  assert.equal(byCodes(['A1', 'A2', 'B1']).recommendedLevel, 'bidelariak');
  assert.equal(byCodes(['A1', 'A2', 'B1', 'B2']).recommendedLevel, 'adituak');
  assert.equal(byCodes(['A1', 'A2', 'B1', 'B2', 'C1']).recommendedLevel, 'maisuak');
});
