import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyActivityResult,
  createInitialProgress,
  getAdaptiveReviewConcepts,
  getDailyChallengeForDate,
  getLevelInfo,
  updateStreak,
} from './progressLogic';

test('getLevelInfo computes level and progress bar percentage', () => {
  assert.deepEqual(getLevelInfo(0), { level: 1, currentLevelXp: 0, nextLevelXp: 250, percent: 0 });
  assert.deepEqual(getLevelInfo(375), { level: 2, currentLevelXp: 125, nextLevelXp: 250, percent: 50 });
});

test('updateStreak increments consecutive days and resets after gap', () => {
  const day1 = updateStreak(0, null, '2026-12-01');
  assert.equal(day1.streakDays, 1);

  const sameDay = updateStreak(day1.streakDays, day1.lastActiveDate, '2026-12-01');
  assert.equal(sameDay.streakDays, 1);

  const day2 = updateStreak(sameDay.streakDays, sameDay.lastActiveDate, '2026-12-02');
  assert.equal(day2.streakDays, 2);

  const afterGap = updateStreak(day2.streakDays, day2.lastActiveDate, '2026-12-05');
  assert.equal(afterGap.streakDays, 1);
});

test('applyActivityResult awards XP, unlocks achievements, and prioritizes mistakes in adaptive review', () => {
  const initial = createInitialProgress();
  const { next, attempt, newlyUnlocked } = applyActivityResult(initial, {
    gameId: 'note-reading',
    category: 'theory',
    score: 8,
    total: 8,
    practicedConcepts: [
      { conceptKey: 'note:F4', labelKey: 'Fa4' },
      { conceptKey: 'note:B4', labelKey: 'Si4' },
    ],
    mistakes: [{ conceptKey: 'note:B4', labelKey: 'Si4' }],
    isDailyChallenge: true,
    todayStr: '2026-12-03',
  });

  assert.equal(attempt.stars, 3);
  assert.ok(next.xp > 100);
  assert.ok(newlyUnlocked.includes('first-activity'));
  assert.ok(newlyUnlocked.includes('perfect-round'));
  assert.ok(newlyUnlocked.includes('daily-challenger'));

  const weak = getAdaptiveReviewConcepts(next.conceptStats);
  assert.equal(weak.length, 1);
  assert.equal(weak[0].conceptKey, 'note:B4');
});

test('getDailyChallengeForDate is deterministic for a given calendar date', () => {
  const a = getDailyChallengeForDate('2026-12-03');
  const b = getDailyChallengeForDate('2026-12-03');
  assert.equal(a.titleKey, b.titleKey);
  assert.equal(a.config.gameId, b.config.gameId);
});
