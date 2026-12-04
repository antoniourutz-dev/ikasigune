import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAchievements,
  createInitialProgress,
  getLevelInfo,
  getOverallAccuracy,
  getTrackMasteryAverage,
  markLabExplored,
  recordArcadeResult,
  recordPracticeAnswer,
} from './progressStore';

test('initial progress starts cleanly at level 1 with zero mastery', () => {
  const p = createInitialProgress();
  assert.equal(p.xp, 0);
  assert.equal(getLevelInfo(p.xp).level, 1);
  assert.equal(getOverallAccuracy(p), 0);
  assert.equal(getTrackMasteryAverage(p, 'exploradores'), 0);
});

test('recordPracticeAnswer increases mastery, XP, and streak, and resets streak on miss', () => {
  let p = createInitialProgress();
  const r1 = recordPracticeAnswer(p, 'ecuaciones-balanza', true, false);
  p = r1.next;
  assert.ok(r1.xpDelta >= 20);
  assert.equal(p.topics['ecuaciones-balanza'].mastery, 12);
  assert.equal(p.currentStreak, 1);

  const r2 = recordPracticeAnswer(p, 'ecuaciones-balanza', true, true);
  p = r2.next;
  assert.equal(p.topics['ecuaciones-balanza'].mastery, 18); // +6 when hint used
  assert.equal(p.currentStreak, 2);

  const r3 = recordPracticeAnswer(p, 'ecuaciones-balanza', false, false);
  p = r3.next;
  assert.equal(p.currentStreak, 0);
  assert.equal(p.bestStreak, 2);
  assert.equal(p.topics['ecuaciones-balanza'].mastery, 15);
  assert.equal(getOverallAccuracy(p), 67);
});

test('markLabExplored grants XP once per lab and unlocks lab achievement at 3 labs', () => {
  let p = createInitialProgress();
  p = markLabExplored(p, 'fracciones-areas');
  const xpAfterFirst = p.xp;
  p = markLabExplored(p, 'fracciones-areas'); // duplicate should be no-op
  assert.equal(p.xp, xpAfterFirst);
  assert.equal(p.labsExplored.length, 1);

  p = markLabExplored(p, 'balanza-algebra');
  p = markLabExplored(p, 'graficador-funciones');
  const labBadge = computeAchievements(p).find((b) => b.id === 'cientifico-visual');
  assert.equal(labBadge?.unlocked, true);
});

test('recordArcadeResult tracks personal record per age track and logs session', () => {
  let p = createInitialProgress();
  const res1 = recordArcadeResult(p, 'constructores', 180, 9, 10);
  p = res1.next;
  assert.equal(res1.isNewRecord, true);
  assert.equal(p.arcadeBestScore.constructores, 180);
  assert.equal(p.recentSessions.length, 1);

  const res2 = recordArcadeResult(p, 'constructores', 120, 6, 8);
  assert.equal(res2.isNewRecord, false);
  assert.equal(res2.next.arcadeBestScore.constructores, 180);

  const speedBadge = computeAchievements(p).find((b) => b.id === 'mente-veloz');
  assert.equal(speedBadge?.unlocked, true);
});
