import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_CHALLENGE_XP,
  computeNextDailyStreak,
  generateDailyChallenge,
  getPreviousDateKey,
  getRecent7DayKeys,
} from './dailyChallenge';
import {
  buildProgressReportText,
  computeNextAdaptiveDifficulty,
} from './adaptiveEngine';
import {
  completeOnboarding,
  createInitialProgress,
  recordDailyChallengeComplete,
  recordPracticeAnswer,
  reopenOnboarding,
  setSoundEnabled,
  setViewMode,
} from './progressStore';

test('generateDailyChallenge is deterministic per date and track with 3 distinct valid problems', () => {
  const tracks = ['exploradores', 'constructores', 'estrategas'] as const;
  for (const trackId of tracks) {
    const first = generateDailyChallenge(trackId, '2026-11-15', 'videojuegos');
    const second = generateDailyChallenge(trackId, '2026-11-15', 'videojuegos');
    const otherDay = generateDailyChallenge(trackId, '2026-11-16', 'videojuegos');

    assert.equal(first.items.length, 3);
    assert.equal(first.xpReward, DAILY_CHALLENGE_XP);
    assert.equal(first.title, second.title);
    assert.deepEqual(
      first.items.map((i) => ({ topicId: i.topicId, expected: i.problem.expectedDisplay })),
      second.items.map((i) => ({ topicId: i.topicId, expected: i.problem.expectedDisplay }))
    );

    const uniqueTopics = new Set(first.items.map((i) => i.topicId));
    assert.equal(uniqueTopics.size, 3, `Expected 3 distinct topics for ${trackId}`);

    for (const item of first.items) {
      assert.ok(
        item.problem.choices.includes(item.problem.expectedDisplay),
        `Expected answer ${item.problem.expectedDisplay} inside choices for ${item.topicId}`
      );
      assert.ok(item.problem.choices.length >= 3);
    }

    assert.equal(otherDay.items.length, 3);
  }
});

test('computeNextDailyStreak handles first day, same day, consecutive day, and broken gap', () => {
  assert.equal(computeNextDailyStreak(0, null, '2026-11-15'), 1);
  assert.equal(computeNextDailyStreak(3, '2026-11-15', '2026-11-15'), 3);
  assert.equal(computeNextDailyStreak(3, '2026-11-14', '2026-11-15'), 4);
  assert.equal(computeNextDailyStreak(5, '2026-11-12', '2026-11-15'), 1);
  assert.equal(getPreviousDateKey('2026-03-01'), '2026-02-28');
});

test('getRecent7DayKeys returns 7 consecutive days ending on todayKey', () => {
  const days = getRecent7DayKeys('2026-11-15');
  assert.equal(days.length, 7);
  assert.equal(days[0].dateKey, '2026-11-09');
  assert.equal(days[6].dateKey, '2026-11-15');
  assert.equal(days[6].isToday, true);
  assert.equal(days.filter((d) => d.isToday).length, 1);
});

test('recordDailyChallengeComplete awards XP once per day and advances daily streak', () => {
  const base = createInitialProgress();
  const day1 = recordDailyChallengeComplete(base, 'exploradores', 3, 3, '2026-11-14');
  assert.equal(day1.alreadyCompletedToday, false);
  assert.equal(day1.xpEarned, DAILY_CHALLENGE_XP);
  assert.equal(day1.next.xp, DAILY_CHALLENGE_XP);
  assert.equal(day1.next.dailyStreak, 1);
  assert.equal(day1.next.bestDailyStreak, 1);
  assert.equal(day1.next.recentSessions[0]?.mode, 'reto-diario');

  // Repeating on the same day does not double-award XP
  const repeat = recordDailyChallengeComplete(day1.next, 'exploradores', 2, 3, '2026-11-14');
  assert.equal(repeat.alreadyCompletedToday, true);
  assert.equal(repeat.xpEarned, 0);
  assert.equal(repeat.next.xp, DAILY_CHALLENGE_XP);
  assert.equal(repeat.next.dailyStreak, 1);

  // Completing next day extends streak to 2 and awards XP again
  const day2 = recordDailyChallengeComplete(repeat.next, 'exploradores', 3, 3, '2026-11-15');
  assert.equal(day2.alreadyCompletedToday, false);
  assert.equal(day2.xpEarned, DAILY_CHALLENGE_XP);
  assert.equal(day2.next.dailyStreak, 2);
  assert.equal(day2.next.bestDailyStreak, 2);
});

test('completeOnboarding, setViewMode, and reopenOnboarding keep companion and viewMode in sync', () => {
  const base = createInitialProgress();
  assert.equal(base.onboardingCompleted, false);
  assert.equal(base.viewMode, 'alumno');

  const onboarded = completeOnboarding(base, {
    studentName: 'Sofía',
    trackId: 'constructores',
    interestId: 'astronomia',
  });
  assert.equal(onboarded.onboardingCompleted, true);
  assert.equal(onboarded.studentName, 'Sofía');
  assert.equal(onboarded.selectedTrack, 'constructores');
  assert.equal(onboarded.selectedCompanion, 'kibo-taller');
  assert.equal(onboarded.selectedInterest, 'astronomia');

  const teacher = setViewMode(onboarded, 'docente');
  assert.equal(teacher.viewMode, 'docente');

  const reopened = reopenOnboarding(teacher);
  assert.equal(reopened.onboardingCompleted, false);
  assert.equal(reopened.viewMode, 'alumno');
});

test('computeNextAdaptiveDifficulty steps up on 2 clean hits and gently steps down on 2 misses', () => {
  const up1 = computeNextAdaptiveDifficulty('inicial', 2, 0);
  assert.equal(up1.next, 'intermedio');
  assert.equal(up1.shifted, 'up');
  assert.ok(up1.notice);

  const up2 = computeNextAdaptiveDifficulty('intermedio', 2, 0);
  assert.equal(up2.next, 'desafio');
  assert.equal(up2.shifted, 'up');

  const stayTop = computeNextAdaptiveDifficulty('desafio', 2, 0);
  assert.equal(stayTop.next, 'desafio');
  assert.equal(stayTop.shifted, 'none');

  const down1 = computeNextAdaptiveDifficulty('desafio', 0, 2);
  assert.equal(down1.next, 'intermedio');
  assert.equal(down1.shifted, 'down');

  const down2 = computeNextAdaptiveDifficulty('intermedio', 0, 2);
  assert.equal(down2.next, 'inicial');
  assert.equal(down2.shifted, 'down');
});

test('reviewTopics queues missed topics and clears them after 2 clean solves, and sound preference persists', () => {
  const base = createInitialProgress();
  assert.equal(base.soundEnabled, true);
  assert.deepEqual(base.reviewTopics, []);

  const muted = setSoundEnabled(base, false);
  assert.equal(muted.soundEnabled, false);

  const missed = recordPracticeAnswer(muted, 'tablas-multiplicar', false, false).next;
  assert.ok(missed.reviewTopics.includes('tablas-multiplicar'));

  const hit1 = recordPracticeAnswer(missed, 'tablas-multiplicar', true, false).next;
  assert.ok(hit1.reviewTopics.includes('tablas-multiplicar'));

  const hit2 = recordPracticeAnswer(hit1, 'tablas-multiplicar', true, false).next;
  assert.ok(!hit2.reviewTopics.includes('tablas-multiplicar'));

  const report = buildProgressReportText(hit2);
  assert.ok(report.includes('INFORME DE PROGRESO'));
  assert.ok(report.includes('Exploradores'));
});

