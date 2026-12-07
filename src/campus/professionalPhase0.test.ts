import test from 'node:test';
import assert from 'node:assert/strict';
import { skipToCampusContent } from './skipNavigation';
import { withProgressNotifications } from './localProfiles';
import { STORAGE_KEYS } from './storageKeys';
import { buildMathSnapshot } from './studentAggregator';
import { createInitialProgress, getOverallAccuracy, migrateAbacoProgress, recordCompletedSession, recordPracticeAnswer } from '../modules/abaco/math/progressStore';
import { addPracticeResponse, buildPracticeSessionRecord, emptyPracticeSession } from '../modules/abaco/math/practiceSession';

test('five solved exercises including one corrected miss record six attempts, four independent successes and exact XP', () => {
  let progress = createInitialProgress();
  let session = emptyPracticeSession();
  const observations = [
    { correct: false, assisted: false, retry: false },
    { correct: true, assisted: true, retry: true },
    ...Array.from({ length: 4 }, () => ({ correct: true, assisted: false, retry: false })),
  ];
  for (const o of observations) {
    const result = recordPracticeAnswer(progress, 'tablas-multiplicar', o.correct, o.assisted, o.retry);
    progress = result.next;
    session = addPracticeResponse(session, o.correct, o.assisted || o.retry, result.xpDelta);
  }
  assert.equal(progress.totalSolved, 5);
  assert.equal(progress.totalAttempted, 6);
  assert.equal(progress.firstTrySolved, 4);
  assert.equal(progress.totalMistakes, 1);
  assert.equal(getOverallAccuracy(progress), 83);
  assert.deepEqual(session, { correct: 5, attempts: 6, firstTryCorrect: 4, hintsUsed: 1, xpEarned: 112 });
  assert.equal(progress.xp, session.xpEarned);
  progress = recordCompletedSession(progress, buildPracticeSessionRecord('Tablas', session, 5));
  const recent = progress.recentSessions[0];
  assert.equal(recent.correct, 5);
  assert.equal(recent.total, 6);
  assert.equal(recent.challengesCompleted, 5);
  assert.equal(recent.totalChallenges, 5);
  assert.equal(recent.firstTryCorrect, 4);
  assert.equal(recent.xpEarned, progress.xp);
  const restored = migrateAbacoProgress(JSON.parse(JSON.stringify(progress)));
  assert.equal(restored.recentSessions[0].metricsLegacy, undefined);
  const snapshot = buildMathSnapshot(restored, '2026-12-07', 'es');
  assert.match(snapshot.recentActivities[0].detail, /5\/5 retos.*83%.*5\/6 intentos/);
});

test('legacy practice sessions retain XP and outcomes, but do not claim unrecorded attempt metrics', () => {
  const p = createInitialProgress();
  const legacy = recordCompletedSession(p, { mode: 'practica', topicTitle: 'Tablas', correct: 5, total: 5, xpEarned: 112 });
  const migrated = migrateAbacoProgress({ ...legacy, xp: 112 });
  assert.equal(migrated.xp, 112);
  assert.equal(migrated.recentSessions[0].metricsLegacy, true);
  assert.equal(migrated.recentSessions[0].firstTryCorrect, undefined);
  assert.deepEqual(migrateAbacoProgress(migrated), migrated);
});

test('same-tab campus notification occurs after a successful changed progress write only', () => {
  const map = new Map<string,string>();
  const calls: (string|null)[] = [];
  const storage = withProgressNotifications({
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key,value); },
    removeItem: key => { map.delete(key); },
  }, () => calls.push(map.get(STORAGE_KEYS.musika) ?? null));
  storage.setItem(STORAGE_KEYS.musika, '{"xp":25}');
  storage.setItem(STORAGE_KEYS.musika, '{"xp":25}');
  storage.setItem('preferences', 'dark');
  storage.removeItem(STORAGE_KEYS.musika);
  storage.removeItem(STORAGE_KEYS.musika);
  assert.deepEqual(calls, ['{"xp":25}', null]);
});

test('skip link cancels fragment navigation before focusing and scrolling the current content', () => {
  const events: string[] = [];
  skipToCampusContent({ preventDefault: () => { events.push('prevent'); } }, {
    focus: options => { assert.equal(options?.preventScroll, true); events.push('focus'); },
    scrollIntoView: options => { assert.deepEqual(options, { block: 'start' }); events.push('scroll'); },
  });
  assert.deepEqual(events, ['prevent','focus','scroll']);
});
