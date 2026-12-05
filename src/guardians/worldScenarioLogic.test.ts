import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_STAGE_PALETTES,
  buildSmoothTrailPath,
  clampMapCoordinate,
  pickRecommendedStationId,
  resolveStationStatus,
  summarizeScenarioCompletion,
} from './worldScenarioLogic';

test('clampMapCoordinate keeps pins inside safe 16:9 margins', () => {
  assert.equal(clampMapCoordinate(0, 'x'), 9);
  assert.equal(clampMapCoordinate(100, 'x'), 91);
  assert.equal(clampMapCoordinate(50, 'x'), 50);
  assert.equal(clampMapCoordinate(2, 'y'), 13);
  assert.equal(clampMapCoordinate(99, 'y'), 87);
  assert.equal(clampMapCoordinate(Number.NaN, 'x'), 50);
});

test('pickRecommendedStationId prefers first unstarted station then in-progress', () => {
  const stations = [
    { id: 'a', stars: 3, maxStars: 3, mapX: 20, mapY: 50 },
    { id: 'b', stars: 1, maxStars: 3, mapX: 50, mapY: 50 },
    { id: 'c', stars: 0, maxStars: 3, mapX: 80, mapY: 50 },
  ];
  assert.equal(pickRecommendedStationId(stations), 'c');

  const partialOnly = [
    { id: 'a', stars: 3, maxStars: 3, mapX: 20, mapY: 50 },
    { id: 'b', stars: 2, maxStars: 3, mapX: 50, mapY: 50 },
  ];
  assert.equal(pickRecommendedStationId(partialOnly), 'b');

  const allMastered = [
    { id: 'a', stars: 3, maxStars: 3, mapX: 20, mapY: 50 },
    { id: 'b', stars: 3, maxStars: 3, mapX: 50, mapY: 50 },
  ];
  assert.equal(pickRecommendedStationId(allMastered), null);
});

test('pickRecommendedStationId skips locked stations', () => {
  const stations = [
    { id: 'a', stars: 0, maxStars: 3, locked: true, mapX: 20, mapY: 50 },
    { id: 'b', stars: 0, maxStars: 3, locked: false, mapX: 50, mapY: 50 },
  ];
  assert.equal(pickRecommendedStationId(stations), 'b');
});

test('resolveStationStatus prioritizes locked > completed > recommended > available', () => {
  assert.equal(
    resolveStationStatus({ id: 'a', stars: 3, maxStars: 3, locked: true, mapX: 20, mapY: 20 }, 'a'),
    'locked'
  );
  assert.equal(
    resolveStationStatus({ id: 'a', stars: 3, maxStars: 3, mapX: 20, mapY: 20 }, 'a'),
    'completed'
  );
  assert.equal(
    resolveStationStatus({ id: 'a', stars: 1, maxStars: 3, mapX: 20, mapY: 20 }, 'a'),
    'recommended'
  );
  assert.equal(
    resolveStationStatus({ id: 'b', stars: 1, maxStars: 3, mapX: 20, mapY: 20 }, 'a'),
    'available'
  );
});

test('buildSmoothTrailPath produces valid SVG quadratic curves', () => {
  assert.equal(buildSmoothTrailPath([]), '');
  assert.equal(buildSmoothTrailPath([{ mapX: 20, mapY: 50 }]), '');
  const path = buildSmoothTrailPath([
    { mapX: 20, mapY: 60 },
    { mapX: 50, mapY: 40 },
    { mapX: 80, mapY: 55 },
  ]);
  assert.ok(path.startsWith('M 200.0 337.5'));
  assert.equal((path.match(/ Q /g) ?? []).length, 2);
});

test('summarizeScenarioCompletion tallies stars and mastery accurately', () => {
  const summary = summarizeScenarioCompletion([
    { id: '1', stars: 3, maxStars: 3, mapX: 20, mapY: 50 },
    { id: '2', stars: 2, maxStars: 3, mapX: 50, mapY: 50 },
    { id: '3', stars: 0, maxStars: 3, mapX: 80, mapY: 50 },
  ]);
  assert.deepEqual(summary, {
    completedCount: 1,
    totalCount: 3,
    earnedStars: 5,
    maxStars: 9,
    allCompleted: false,
  });

  const mastered = summarizeScenarioCompletion([
    { id: '1', stars: 3, maxStars: 3, mapX: 20, mapY: 50 },
  ]);
  assert.equal(mastered.allCompleted, true);
});

test('all four core world themes have defined stage palettes', () => {
  for (const key of ['campus', 'matematicas', 'musica', 'euskara'] as const) {
    assert.ok(WORLD_STAGE_PALETTES[key].accentHex.startsWith('#'));
  }
});
