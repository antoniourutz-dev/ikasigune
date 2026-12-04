import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRANCH_VISUALS,
  COMPANIONS,
  COMPANION_LIST,
  getBranchVisual,
  getCompanionById,
  getCompanionHomeLines,
  getCompanionPracticeReaction,
  getDefaultCompanionForTrack,
  getMasteryStars,
  getStageTheme,
} from './stageTheme';
import { BranchCategory } from './curriculum';

test('stageTheme defines distinct age-adaptive themes for Exploradores, Constructores, and Estrategas', () => {
  const exp = getStageTheme('exploradores');
  const con = getStageTheme('constructores');
  const est = getStageTheme('estrategas');

  assert.equal(exp.useMissionGrid, true);
  assert.equal(con.useMissionGrid, true);
  assert.equal(est.useMissionGrid, false);

  assert.equal(exp.tactileButtons, true);
  assert.equal(est.tactileButtons, false);
  assert.equal(est.companionCompact, true);

  assert.notEqual(exp.pageBgClass, con.pageBgClass);
  assert.notEqual(con.pageBgClass, est.pageBgClass);
});

test('Kibo evolves across 3 age stages (Mini, Taller, Pro) with distinct portraits and friend tone', () => {
  assert.equal(COMPANION_LIST.length, 3);
  assert.equal(getDefaultCompanionForTrack('exploradores'), 'kibo-mini');
  assert.equal(getDefaultCompanionForTrack('constructores'), 'kibo-taller');
  assert.equal(getDefaultCompanionForTrack('estrategas'), 'kibo-pro');

  const mini = getCompanionById('kibo-mini');
  const taller = getCompanionById('kibo-taller');
  const pro = getCompanionById('kibo-pro');

  assert.equal(mini.name, 'Kibo');
  assert.equal(taller.name, 'Kibo');
  assert.equal(pro.name, 'Kibo');

  assert.notEqual(mini.images.happy, taller.images.happy);
  assert.notEqual(taller.images.happy, pro.images.happy);
  assert.notEqual(mini.images.happy, pro.images.happy);

  for (const stage of COMPANION_LIST) {
    assert.ok(stage.images.happy.startsWith('/src/assets/images/'));
    assert.ok(stage.images.celebrate.startsWith('/src/assets/images/'));
    const lines = getCompanionHomeLines(stage.id, 'Lucía');
    assert.ok(lines.length >= 3);
    assert.ok(lines[0].includes('Lucía'));
    assert.equal(/profe|profesor|búho/i.test(lines.join(' ')), false);
  }
});

test('getMasteryStars maps mastery percentages cleanly to 0..3 stars', () => {
  assert.equal(getMasteryStars(0), 0);
  assert.equal(getMasteryStars(34), 0);
  assert.equal(getMasteryStars(35), 1);
  assert.equal(getMasteryStars(69), 1);
  assert.equal(getMasteryStars(70), 2);
  assert.equal(getMasteryStars(94), 2);
  assert.equal(getMasteryStars(95), 3);
  assert.equal(getMasteryStars(100), 3);
});

test('getBranchVisual covers all 4 curriculum branch categories', () => {
  const categories: BranchCategory[] = [
    'numeros',
    'medidas-geometria',
    'algebra-funciones',
    'problemas',
  ];
  for (const cat of categories) {
    const vis = getBranchVisual(cat);
    assert.equal(vis.category, cat);
    assert.ok(BRANCH_VISUALS[cat].iconBgClass.length > 0);
    assert.ok(vis.ctaClass.length > 0);
  }
  assert.equal(Object.keys(COMPANIONS).length, 3);
});

test('getCompanionPracticeReaction adapts mood and maturing friend voice across Kibo Mini, Taller, and Pro', () => {
  const miniNeutral = getCompanionPracticeReaction({
    companionId: 'kibo-mini',
    feedbackStatus: null,
    hintLevel: 0,
    currentStreak: 0,
    sessionFinished: false,
    sessionCorrect: 0,
    sessionTotal: 5,
  });
  assert.equal(miniNeutral.mood, 'happy');
  assert.ok(miniNeutral.headline.includes('Kibo'));

  const tallerHint = getCompanionPracticeReaction({
    companionId: 'kibo-taller',
    feedbackStatus: null,
    hintLevel: 1,
    currentStreak: 0,
    sessionFinished: false,
    sessionCorrect: 0,
    sessionTotal: 5,
  });
  assert.equal(tallerHint.mood, 'thinking');

  const proCorrect = getCompanionPracticeReaction({
    companionId: 'kibo-pro',
    feedbackStatus: 'correct',
    hintLevel: 0,
    currentStreak: 5,
    sessionFinished: false,
    sessionCorrect: 5,
    sessionTotal: 5,
  });
  assert.equal(proCorrect.mood, 'celebrate');
  assert.ok(proCorrect.headline.includes('5'));

  const miniIncorrect = getCompanionPracticeReaction({
    companionId: 'kibo-mini',
    feedbackStatus: 'incorrect',
    hintLevel: 1,
    currentStreak: 0,
    sessionFinished: false,
    sessionCorrect: 1,
    sessionTotal: 5,
  });
  assert.equal(miniIncorrect.mood, 'thinking');

  const tallerDone = getCompanionPracticeReaction({
    companionId: 'kibo-taller',
    feedbackStatus: 'correct',
    hintLevel: 0,
    currentStreak: 5,
    sessionFinished: true,
    sessionCorrect: 5,
    sessionTotal: 5,
  });
  assert.equal(tallerDone.mood, 'celebrate');
});
