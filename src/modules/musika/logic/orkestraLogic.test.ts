import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getCatalogEntry } from '../audio/soundCatalog';
import {
  ORCHESTRA_FAMILIES,
  ORCHESTRA_PIECES,
  ORCHESTRA_SEATS,
  generateOrchestraQuizQuestion,
  getScheduledEventsInWindow,
  getSeatCoordinates,
  soloSeatSelection,
  toggleFamilySelection,
  toggleSeatSelection,
} from './orkestraLogic';

describe('orkestraLogic', () => {
  it('uses only verified available real sampled instruments from SOUND_CATALOG', () => {
    assert.ok(ORCHESTRA_SEATS.length >= 12);
    for (const seat of ORCHESTRA_SEATS) {
      const entry = getCatalogEntry(seat.instrumentId);
      assert.equal(entry.id, seat.instrumentId, `Missing catalog entry for ${seat.instrumentId}`);
      assert.equal(
        entry.availability,
        'available',
        `Orchestra seat ${seat.id} must use an available sampled instrument`
      );
      assert.ok(seat.previewNotes.length >= 3);
    }
  });

  it('covers all 4 orchestral families and computes valid stage coordinates', () => {
    const represented = new Set(ORCHESTRA_SEATS.map((s) => s.family));
    for (const fam of ORCHESTRA_FAMILIES) {
      assert.ok(represented.has(fam.id), `Missing seats for family ${fam.id}`);
    }
    for (const seat of ORCHESTRA_SEATS) {
      const pos = getSeatCoordinates(seat);
      assert.ok(pos.x > 20 && pos.x < 620, `x out of bounds for ${seat.id}: ${pos.x}`);
      assert.ok(pos.y > 20 && pos.y < 340, `y out of bounds for ${seat.id}: ${pos.y}`);
    }
  });

  it('toggles seats, solos seats, and toggles entire families cleanly', () => {
    const allIds = ORCHESTRA_SEATS.map((s) => s.id);
    const withoutViolin = toggleSeatSelection(allIds, 'violin');
    assert.equal(withoutViolin.includes('violin'), false);
    assert.equal(withoutViolin.length, allIds.length - 1);

    const restored = toggleSeatSelection(withoutViolin, 'violin');
    assert.equal(restored.includes('violin'), true);

    const soloFlute = soloSeatSelection(allIds, 'flute');
    assert.deepEqual(soloFlute, ['flute']);
    // Second solo on the same sole instrument restores tutti
    const unsolo = soloSeatSelection(soloFlute, 'flute');
    assert.equal(unsolo.length, ORCHESTRA_SEATS.length);

    const withoutBrass = toggleFamilySelection(allIds, 'brass');
    const brassIds = ORCHESTRA_SEATS.filter((s) => s.family === 'brass').map((s) => s.id);
    brassIds.forEach((id) => assert.equal(withoutBrass.includes(id), false));
    const reAddedBrass = toggleFamilySelection(withoutBrass, 'brass');
    brassIds.forEach((id) => assert.equal(reAddedBrass.includes(id), true));
  });

  it('schedules events only for active seats inside the requested beat window', () => {
    const piece = ORCHESTRA_PIECES[0];
    const soloEvents = getScheduledEventsInWindow(piece, ['violin'], 0, 2);
    assert.equal(soloEvents.length, 2);
    assert.ok(soloEvents.every((e) => e.seatId === 'violin'));

    const multiEvents = getScheduledEventsInWindow(piece, ['violin', 'timpani'], 0, 1);
    assert.equal(multiEvents.length, 2);
    assert.ok(multiEvents.some((e) => e.seatId === 'timpani'));
  });

  it('generates valid family and instrument quiz questions without repeating previous seat', () => {
    const qFamily = generateOrchestraQuizQuestion('family', 'violin', () => 0.1);
    assert.notEqual(qFamily.seatId, 'violin');
    assert.equal(qFamily.optionIds.length, 4);
    assert.ok(qFamily.optionIds.includes(qFamily.correctFamily));

    const qInst = generateOrchestraQuizQuestion('instrument', 'flute', () => 0.3);
    assert.notEqual(qInst.seatId, 'flute');
    assert.equal(qInst.optionIds.length, 4);
    assert.ok(qInst.optionIds.includes(qInst.seatId));
  });
});
