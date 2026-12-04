import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TABLE_SECRETS,
  computeStatsSummary,
  getTableTrickExplanation,
  getTreasureRadarHint,
  toRomanNumeral,
} from './labHelpers';

test('TABLE_SECRETS covers all multiplication tables 1 through 10 and trick explanations include exact product', () => {
  for (let t = 1; t <= 10; t++) {
    assert.ok(TABLE_SECRETS[t], `Secret exists for table ${t}`);
    assert.ok(TABLE_SECRETS[t].nickname.length > 3);
    assert.ok(TABLE_SECRETS[t].kidTip.length > 10);
  }
  assert.match(getTableTrickExplanation(7, 8), /56/);
  assert.match(getTableTrickExplanation(9, 7), /63/);
  assert.match(getTableTrickExplanation(5, 8), /40/);
});

test('toRomanNumeral encodes subtractive and standard Roman numerals accurately', () => {
  assert.equal(toRomanNumeral(4), 'IV');
  assert.equal(toRomanNumeral(9), 'IX');
  assert.equal(toRomanNumeral(42), 'XLII');
  assert.equal(toRomanNumeral(99), 'XCIX');
  assert.equal(toRomanNumeral(440), 'CDXL');
  assert.equal(toRomanNumeral(1492), 'MCDXCII');
  assert.equal(toRomanNumeral(2026), 'MMXXVI');
  assert.equal(toRomanNumeral(0), '');
});

test('computeStatsSummary calculates mean, median, mode, and range accurately on unsorted datasets', () => {
  const s1 = computeStatsSummary([9, 2, 7, 4, 15]);
  assert.deepEqual(s1.sorted, [2, 4, 7, 9, 15]);
  assert.equal(s1.sum, 37);
  assert.equal(s1.mean, 7.4);
  assert.equal(s1.median, 7);
  assert.deepEqual(s1.modes, []);
  assert.equal(s1.range, 13);

  const s2 = computeStatsSummary([10, 6, 10, 8, 6]);
  assert.equal(s2.mean, 8);
  assert.equal(s2.median, 8);
  assert.deepEqual(s2.modes, [6, 10]);
  assert.equal(s2.range, 4);
});

test('getTreasureRadarHint computes Manhattan distance and directional clues', () => {
  const hit = getTreasureRadarHint(5, 5, 5, 5);
  assert.equal(hit.found, true);
  assert.equal(hit.distance, 0);

  const miss = getTreasureRadarHint(3, 2, 5, 5);
  assert.equal(miss.found, false);
  assert.equal(miss.distance, 5);
  assert.match(miss.message, /derecha \(Este\)/);
  assert.match(miss.message, /arriba \(Norte\)/);
});
