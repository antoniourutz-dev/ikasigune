import test from 'node:test';
import assert from 'node:assert/strict';
import { StaveNote } from 'vexflow';
import { durationToVex } from '../modules/musika/components/notation/StaffScoreRenderer';
import { EUSKARA_PLACEMENT_QUESTIONS } from '../modules/euskara/logic/placementEngine';
import {
  WORKSHOP_NOUN_STEMS,
  inflectBasqueNoun,
} from '../modules/euskara/logic/euskaraEngine';
import { BERTSO_CHALLENGES } from '../modules/euskara/data/c1AndWorldsContent';
import {
  evaluateAnswer,
  parseNumericOrFraction,
  type MathProblem,
} from '../modules/abaco/math/problemGenerator';
import { parseKuAnswer } from '../modules/abaco/math/kuCompetencies';
import {
  createInitialProgress,
  recordDailyChallengeComplete,
  recordKiboRiddleSolved,
  recordPracticeAnswer,
} from '../modules/abaco/math/progressStore';
import {
  createInitialEuskaraProgress,
  recordCompanionInteraction,
} from '../modules/euskara/logic/progressStore';
import { buildTeacherStudentReportFromStorage } from './teacherAnalytics';

test('V3-P0: VexFlow durationToVex formats dotted rests as qdr/hdr without throwing in StaveNote', () => {
  assert.deepEqual(durationToVex('qd', true), { vexDur: 'qdr', dotted: true });
  assert.deepEqual(durationToVex('hd', true), { vexDur: 'hdr', dotted: true });
  assert.deepEqual(durationToVex('qd', false), { vexDur: 'qd', dotted: true });
  assert.deepEqual(durationToVex('q', true), { vexDur: 'qr', dotted: false });

  for (const [dur, isRest] of [
    ['qd', true],
    ['hd', true],
    ['qd', false],
    ['hd', false],
    ['q', true],
    ['8', true],
  ] as const) {
    const { vexDur } = durationToVex(dur, isRest);
    const note = new StaveNote({
      clef: 'percussion',
      keys: ['b/4'],
      duration: vexDur,
      autoStem: true,
    });
    assert.ok(note, `StaveNote should construct cleanly for ${vexDur}`);
  }
});

test('V3-P0: Euskara Batua fixes — animate lagun, pl-a1-2 grammar, and bt-5 zortziko handia', () => {
  const lagun = WORKSHOP_NOUN_STEMS.find((n) => n.stem === 'lagun');
  assert.ok(lagun);
  assert.equal(lagun.animate, true);
  assert.equal(inflectBasqueNoun(lagun, 'non').form, 'lagunarengan');
  assert.equal(inflectBasqueNoun(lagun, 'nora').form, 'lagunarengana');
  assert.equal(inflectBasqueNoun(lagun, 'nondik').form, 'lagunarengandik');

  // Inanimate consonant stem still uses -ean / -era / -etik
  const tren = WORKSHOP_NOUN_STEMS.find((n) => n.stem === 'tren')!;
  assert.equal(inflectBasqueNoun(tren, 'non').form, 'trenean');
  assert.equal(inflectBasqueNoun(tren, 'nora').form, 'trenera');
  assert.equal(inflectBasqueNoun(tren, 'nondik').form, 'trenetik');

  // Placement item pl-a1-2 no longer produces double article "*etxea berria"
  const plA12 = EUSKARA_PLACEMENT_QUESTIONS.find((q) => q.id === 'pl-a1-2')!;
  assert.equal(plA12.promptEu, 'Hau nire ___ da.');
  assert.equal(plA12.options[plA12.correctIndex], 'etxea');

  // Bertso bt-5 uses standalone rhyme word 'plazara' (not bound suffix 'etara')
  const bt5 = BERTSO_CHALLENGES.find((b) => b.id === 'bt-5')!;
  assert.equal(bt5.correctWord, 'plazara');
  assert.ok(bt5.options.includes('plazara'));
  assert.ok(!bt5.options.includes('etara'));
});

test('V3-P0: Unified math parser handles mixed numbers, Spanish thousands, units, x=5, rejects /5, and checks simplified fractions', () => {
  assert.equal(parseNumericOrFraction('1 1/2'), 1.5);
  assert.equal(parseNumericOrFraction('-2 3/4'), -2.75);
  assert.equal(parseNumericOrFraction('1.200'), 1200);
  assert.equal(parseNumericOrFraction('1.200,50'), 1200.5);
  assert.equal(parseNumericOrFraction('0.125'), 0.125);
  assert.equal(parseNumericOrFraction('25%'), 25);
  assert.equal(parseNumericOrFraction('12 €'), 12);
  assert.equal(parseNumericOrFraction('x = 5'), 5);
  assert.equal(parseNumericOrFraction('/5'), null);
  assert.equal(parseNumericOrFraction('5/'), null);

  // parseKuAnswer shares exact same behavior
  assert.equal(parseKuAnswer('1 1/2'), 1.5);
  assert.equal(parseKuAnswer('1.200'), 1200);
  assert.equal(parseKuAnswer('x = -4'), -4);
  assert.equal(parseKuAnswer('/5'), null);

  const simplifiedProblem: MathProblem = {
    id: 'test-simp',
    topicId: 'fracciones-operaciones',
    difficulty: 'intermedio',
    prompt: 'Simplifica la fracción 6/12 a su forma irreducible:',
    expectedValue: 0.5,
    expectedDisplay: '1/2',
    answerType: 'fraction',
    visual: undefined as unknown as MathProblem['visual'],
    choices: ['1/2', '1/3', '2/3', '3/4'],
    hints: ['Divide numerador y denominador entre 6', '6÷6 = 1 y 12÷6 = 2'],
    explanation: '6/12 = 1/2',
  };
  assert.equal(evaluateAnswer(simplifiedProblem, '1/2'), true);
  assert.equal(evaluateAnswer(simplifiedProblem, '6/12'), false);
  assert.equal(evaluateAnswer(simplifiedProblem, '3/6'), false);
});

test('V3-P0: Anti-exploit guards for Daily Challenge 0/3, assisted streaks, Kibo riddle cap, Bira high-five cap, and studiedTopicsCount', () => {
  const freshMath = createInitialProgress();

  // Teacher analytics must count 0 studied topics for a brand-new student (not 40/63 pre-initialized keys)
  const report = buildTeacherStudentReportFromStorage({
    profileId: 'p1',
    studentName: 'Test',
    isActive: true,
    storage: { getItem: () => null },
    todayKey: '2026-12-07',
    language: 'es',
  });
  assert.equal(report.math.studiedTopicsCount, 0);

  // Daily Challenge 0/3 awards 0 XP and does not advance dailyStreak
  const zeroDaily = recordDailyChallengeComplete(freshMath, 'exploradores', 0, 3, '2026-12-07');
  assert.equal(zeroDaily.xpEarned, 0);
  assert.equal(zeroDaily.next.dailyStreak, 0);
  assert.equal(zeroDaily.next.completedDailyDates.length, 0);

  // Second-chance retry after a miss does not preserve streak
  const clean1 = recordPracticeAnswer(freshMath, 'tablas-multiplicar', true, false).next;
  assert.equal(clean1.currentStreak, 1);
  const secondChance = recordPracticeAnswer(clean1, 'tablas-multiplicar', true, true, true).next;
  assert.equal(secondChance.currentStreak, 0);

  // Kibo riddle XP caps at 3 per day
  let r = freshMath;
  for (let i = 0; i < 5; i++) {
    r = recordKiboRiddleSolved(r, '2026-12-07');
  }
  assert.equal(r.kiboRiddlesSolved, 5);
  assert.equal(r.xp, 30);

  // Bira high-five XP caps at 1 per day
  const freshEu = createInitialEuskaraProgress();
  const hi1 = recordCompanionInteraction(freshEu, { bonusXp: 10, todayKey: '2026-12-07', kind: 'high-five' });
  const hi2 = recordCompanionInteraction(hi1.next, { bonusXp: 10, todayKey: '2026-12-07', kind: 'high-five' });
  assert.equal(hi1.xpEarned, 10);
  assert.equal(hi2.xpEarned, 0);
  assert.equal(hi2.next.xp, 10);
  assert.equal(hi2.next.companionInteractions, 2);
});
