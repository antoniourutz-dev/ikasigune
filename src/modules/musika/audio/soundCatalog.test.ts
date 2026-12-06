import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTuningDetuneCents,
  DEFAULT_A4_HZ,
  getAvailableMelodicInstruments,
  getCatalogEntry,
  gmProgramToInstrumentId,
  midiToTunedFrequency,
  SOUND_CATALOG,
} from './soundCatalog';

test('DEFAULT_A4_HZ is 440 Hz and tuning math is exact', () => {
  assert.equal(DEFAULT_A4_HZ, 440);
  assert.equal(computeTuningDetuneCents(440), 0);
  assert.equal(midiToTunedFrequency(69, 440), 440);
  assert.equal(midiToTunedFrequency(60, 440), 261.63);
  assert.equal(midiToTunedFrequency(81, 440), 880);

  // A4 = 432 Hz is ~ -31.77 cents
  const cents432 = computeTuningDetuneCents(432);
  assert.ok(Math.abs(cents432 - -31.77) < 0.05, `Expected ~-31.77, got ${cents432}`);

  // A4 = 442 Hz is ~ +7.85 cents
  const cents442 = computeTuningDetuneCents(442);
  assert.ok(Math.abs(cents442 - 7.85) < 0.05, `Expected ~+7.85, got ${cents442}`);
});

test('SOUND_CATALOG contains exact 52 instruments across all 6 families and 6 configured live drivers with metadata', () => {
  assert.equal(SOUND_CATALOG.length, 52, `Expected 52 instruments, got ${SOUND_CATALOG.length}`);

  const families = new Set(SOUND_CATALOG.map((e) => e.family));
  for (const fam of ['keyboard', 'strings', 'woodwind', 'brass', 'percussion', 'traditional'] as const) {
    assert.ok(families.has(fam), `Missing instrument family: ${fam}`);
  }

  const drivers = new Set(SOUND_CATALOG.map((e) => e.driver));
  for (const drv of [
    'SplendidGrandPiano',
    'ElectricPiano',
    'Smolken',
    'Mallet',
    'Soundfont',
    'DrumMachine',
  ] as const) {
    assert.ok(drivers.has(drv), `Missing configured sample driver: ${drv}`);
  }

  const seenIds = new Set<string>();
  for (const entry of SOUND_CATALOG) {
    assert.ok(!seenIds.has(entry.id), `Duplicate instrument ID: ${entry.id}`);
    seenIds.add(entry.id);

    assert.ok(entry.name.es && entry.name.eu && entry.name.en, `Localized names missing for ${entry.id}`);
    assert.ok(entry.minMidi < entry.maxMidi, `Invalid MIDI range for ${entry.id}`);
    assert.ok(
      entry.referenceMidi >= entry.minMidi && entry.referenceMidi <= entry.maxMidi,
      `Reference MIDI out of range for ${entry.id}`
    );

    const expectedHz = midiToTunedFrequency(entry.referenceMidi, 440);
    assert.equal(
      entry.referenceFrequencyHz,
      expectedHz,
      `Reference frequency mismatch for ${entry.id}: expected ${expectedHz}, got ${entry.referenceFrequencyHz}`
    );

    assert.ok(entry.velocityRange.min >= 1 && entry.velocityRange.max <= 127);
    assert.ok(entry.articulations.length > 0);
    assert.ok(entry.sampleDescriptor.length > 0);
    assert.ok(entry.license.length > 0);
    assert.ok(entry.sourceUrl.startsWith('https://'));

    if (entry.availability === 'unavailable') {
      assert.equal(entry.driver, 'unavailable');
      assert.ok(
        entry.unavailableReason?.es && entry.unavailableReason?.eu && entry.unavailableReason?.en,
        `Unavailable instrument ${entry.id} must explain why in all 3 languages`
      );
    } else {
      assert.notEqual(entry.driver, 'unavailable');
      assert.ok(entry.smplrInstrument.length > 0);
      assert.ok(entry.author.length > 0);
    }
  }
});

test('unavailable traditional Basque instruments never claim synthetic availability', () => {
  for (const id of ['txistu', 'alboka', 'txalaparta'] as const) {
    const entry = getCatalogEntry(id);
    assert.equal(entry.availability, 'unavailable');
    assert.equal(entry.driver, 'unavailable');
  }

  const melodic = getAvailableMelodicInstruments();
  assert.ok(melodic.some((e) => e.id === 'piano'));
  assert.ok(melodic.some((e) => e.id === 'violin'));
  assert.ok(!melodic.some((e) => e.id === 'drums'));
  assert.ok(!melodic.some((e) => e.id === 'txistu'));
  assert.ok(!melodic.some((e) => e.id === 'alboka'));
  assert.ok(!melodic.some((e) => e.id === 'txalaparta'));
});

test('gmProgramToInstrumentId maps General MIDI programs to available catalog instruments', () => {
  assert.equal(gmProgramToInstrumentId(0), 'piano');
  assert.equal(gmProgramToInstrumentId(40), 'violin');
  assert.equal(gmProgramToInstrumentId(42), 'cello');
  assert.equal(gmProgramToInstrumentId(56), 'trumpet');
  assert.equal(gmProgramToInstrumentId(73), 'flute');
  assert.equal(gmProgramToInstrumentId(12), 'marimba');
});
