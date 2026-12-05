import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DRUM_VOICES,
  RHYTHM_LAB_PRESETS,
  RHYTHM_LAB_STEPS,
  RHYTHM_MEASURE_CHALLENGES,
  countActiveHits,
  createEmptyDrumGrid,
  evaluateMeasureCompletion,
  getStepIntervalMs,
  toggleDrumPad,
} from './rhythmLabLogic';

describe('rhythmLabLogic', () => {
  it('initializes valid 6x16 drum grids and presets', () => {
    const empty = createEmptyDrumGrid();
    assert.equal(empty.length, DRUM_VOICES.length);
    assert.equal(empty[0].length, RHYTHM_LAB_STEPS);
    assert.equal(countActiveHits(empty), 0);

    assert.ok(RHYTHM_LAB_PRESETS.length >= 4);
    for (const preset of RHYTHM_LAB_PRESETS) {
      assert.equal(preset.grid.length, DRUM_VOICES.length);
      assert.ok(countActiveHits(preset.grid) > 0);
    }
  });

  it('toggles drum pads immutably', () => {
    const empty = createEmptyDrumGrid();
    const toggled = toggleDrumPad(empty, 0, 4);
    assert.equal(empty[0][4], false);
    assert.equal(toggled[0][4], true);
    assert.equal(countActiveHits(toggled), 1);

    const untoggled = toggleDrumPad(toggled, 0, 4);
    assert.equal(untoggled[0][4], false);
  });

  it('computes accurate straight and swing step intervals', () => {
    assert.equal(getStepIntervalMs(120, 0, false), 125);
    assert.equal(getStepIntervalMs(120, 1, false), 125);

    const evenSwing = getStepIntervalMs(120, 0, true);
    const oddSwing = getStepIntervalMs(120, 1, true);
    assert.ok(evenSwing > oddSwing);
    assert.equal(Math.round(evenSwing + oddSwing), 250);
  });

  it('validates measure-completion challenges across incomplete, complete, and overflow states', () => {
    const ch44 = RHYTHM_MEASURE_CHALLENGES[0]; // 3 beats fixed, needs 1 beat
    const inc = evaluateMeasureCompletion(ch44, []);
    assert.equal(inc.status, 'incomplete');
    assert.equal(inc.remainingBeats, 1);

    const okSingle = evaluateMeasureCompletion(ch44, ['quarter']);
    assert.equal(okSingle.status, 'complete');
    assert.equal(okSingle.remainingBeats, 0);

    const okPair = evaluateMeasureCompletion(ch44, ['eighth', 'eighth']);
    assert.equal(okPair.status, 'complete');

    const over = evaluateMeasureCompletion(ch44, ['half']);
    assert.equal(over.status, 'overflow');
    assert.ok(over.remainingBeats < 0);
  });
});
