import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampRunnerLane,
  createHighwayNotes,
  createInvaderEntity,
  createRunnerCourse,
  createWaveQueue,
  evaluateHighwayTap,
  getComboMultiplier,
  resolveInvaderShot,
  stepInvaderEntity,
  stepRunnerCourse,
  sweepMissedHighwayNotes,
} from './arcadeEngines';

test('Rhythm Highway grades perfect, great, good, miss windows and combo multipliers accurately', () => {
  const { notes } = createHighwayNotes('highway-march');
  assert.ok(notes.length >= 20);

  const first = notes[0];
  const perfect = evaluateHighwayTap(notes, first.lane, first.timeSec + 0.02);
  assert.equal(perfect.judgment, 'perfect');
  assert.equal(perfect.basePoints, 100);
  assert.equal(first.state, 'perfect');

  const second = notes[1];
  const great = evaluateHighwayTap(notes, second.lane, second.timeSec - 0.11);
  assert.equal(great.judgment, 'great');
  assert.equal(great.basePoints, 75);

  const third = notes[2];
  const good = evaluateHighwayTap(notes, third.lane, third.timeSec + 0.19);
  assert.equal(good.judgment, 'good');
  assert.equal(good.basePoints, 45);

  // Sweeping after fourth note passes marks it missed
  const fourth = notes[3];
  const missed = sweepMissedHighwayNotes(notes, fourth.timeSec + 0.35);
  assert.ok(missed.some((m) => m.id === fourth.id));
  assert.equal(fourth.state, 'miss');

  assert.equal(getComboMultiplier(0), 1);
  assert.equal(getComboMultiplier(5), 2);
  assert.equal(getComboMultiplier(10), 3);
  assert.equal(getComboMultiplier(18), 4);
});

test('Staff Invaders spawns 3 distinct enemy archetypes and enforces multi-HP boss shield destruction', () => {
  const wave1 = createWaveQueue(1);
  assert.ok(wave1.includes('comet'));
  assert.ok(wave1.includes('flanker'));
  assert.equal(wave1[wave1.length - 1], 'boss');

  // Flanker weaves horizontally while descending
  const flanker = createInvaderEntity(1, 1, 'flanker', 2);
  const startX = flanker.x;
  const startY = flanker.y;
  stepInvaderEntity(flanker, 0.05);
  assert.ok(flanker.y > startY);
  assert.notEqual(flanker.x, startX);

  // Boss has 3 HP and rotates challenges until 3rd hit triggers KO dissolve
  const boss = createInvaderEntity(2, 1, 'boss', 5);
  assert.equal(boss.hp, 3);

  const wrong = resolveInvaderShot(boss, '__invalid__', 1, 6);
  assert.equal(wrong.hit, false);
  assert.equal(boss.hp, 3);

  const hit1 = resolveInvaderShot(boss, boss.challenge.correctId, 1, 7);
  assert.equal(hit1.hit, true);
  assert.equal(hit1.destroyed, false);
  assert.equal(boss.hp, 2);

  const hit2 = resolveInvaderShot(boss, boss.challenge.correctId, 1, 8);
  assert.equal(hit2.hit, true);
  assert.equal(hit2.destroyed, false);
  assert.equal(boss.hp, 1);

  const hit3 = resolveInvaderShot(boss, boss.challenge.correctId, 1, 9);
  assert.equal(hit3.hit, true);
  assert.equal(hit3.destroyed, true);
  assert.equal(boss.hp, 0);
  assert.ok(boss.dyingTimer > 0);
});

test('Melody Runner clamps staff lanes, collects aligned gems, and detects rest-barrier collisions', () => {
  assert.equal(clampRunnerLane(-3), 0);
  assert.equal(clampRunnerLane(12), 7);

  const { items } = createRunnerCourse('runner-scale');
  const firstGem = items.find((i) => i.kind === 'gem')!;
  const firstBarrier = items.find((i) => i.kind === 'barrier')!;
  assert.ok(firstGem && firstBarrier);

  // Position gem directly at player X and step
  firstGem.x = 0.2;
  const resGem = stepRunnerCourse([firstGem], 0.18, firstGem.lane, 0.4, 0.05, 0);
  assert.equal(resGem.collectedGems.length, 1);
  assert.equal(firstGem.collected, true);

  // Position barrier at player X with 0 invulnerability -> hit!
  firstBarrier.x = 0.2;
  const resHit = stepRunnerCourse([firstBarrier], 0.18, firstBarrier.lane, 0.4, 0.05, 0);
  assert.equal(resHit.hitBarriers.length, 1);

  // With active invulnerability, barrier does not deal damage
  const barrier2 = { ...firstBarrier, x: 0.2, hit: false };
  const resInvuln = stepRunnerCourse([barrier2], 0.18, barrier2.lane, 0.4, 0.05, 0.8);
  assert.equal(resInvuln.hitBarriers.length, 0);
});
