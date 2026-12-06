import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERACTIVE_KEYBOARD_KEYS,
  INTERACTIVE_PIANO_SONGS,
  PIANO_RANGE_END_MIDI,
  PIANO_RANGE_START_MIDI,
  computeFallingBlocks,
  filterNotesByHand,
  getEffectiveBpm,
  getMeasureStaffState,
  getRequiredNotesAtBeat,
} from './interactivePianoLogic';

describe('interactivePianoLogic', () => {
  it('ensures every song note fits inside the interactive piano range and has valid fingerings', () => {
    assert.ok(INTERACTIVE_PIANO_SONGS.length >= 4);
    for (const song of INTERACTIVE_PIANO_SONGS) {
      assert.ok(song.notes.some((n) => n.hand === 'right'));
      assert.ok(song.notes.some((n) => n.hand === 'left'));
      for (const n of song.notes) {
        assert.ok(
          n.midi >= PIANO_RANGE_START_MIDI && n.midi <= PIANO_RANGE_END_MIDI,
          `Note ${n.id} midi ${n.midi} out of keyboard range`
        );
        assert.ok(n.finger !== undefined && n.finger >= 1 && n.finger <= 5);
        assert.ok(n.durationBeats > 0);
      }
    }
  });

  it('builds a full 29-key keyboard spanning 0% to 100% cleanly', () => {
    const whiteKeys = INTERACTIVE_KEYBOARD_KEYS.filter((k) => !k.isBlack);
    assert.equal(whiteKeys.length, 17); // C3..E5
    const lastWhite = whiteKeys[whiteKeys.length - 1];
    assert.ok(Math.abs(lastWhite.xPercent + lastWhite.widthPercent - 100) < 0.05);
  });

  it('filters hands and scales effective BPM within safe speed bounds', () => {
    const song = INTERACTIVE_PIANO_SONGS[0];
    const rh = filterNotesByHand(song.notes, 'right');
    const lh = filterNotesByHand(song.notes, 'left');
    assert.equal(rh.length + lh.length, song.notes.length);
    assert.ok(rh.every((n) => n.hand === 'right'));
    assert.ok(lh.every((n) => n.hand === 'left'));

    assert.equal(getEffectiveBpm(100, 0.5), 50);
    assert.equal(getEffectiveBpm(100, 0.75), 75);
    assert.equal(getEffectiveBpm(100, 1.25), 125);
    assert.equal(getEffectiveBpm(100, 0.1), 50); // clamped
  });

  it('projects falling blocks accurately onto the keyboard timeline', () => {
    const song = INTERACTIVE_PIANO_SONGS[0];
    const blocksAtStart = computeFallingBlocks(song.notes, 0, 4);
    assert.ok(blocksAtStart.length > 0);
    const activeNow = blocksAtStart.filter((b) => b.isCurrentlyActive);
    assert.equal(activeNow.length, 2); // E4 (RH) + C3 (LH) at beat 0
    for (const block of blocksAtStart) {
      assert.ok(block.topPercent >= 0 && block.topPercent <= 100);
      assert.ok(block.heightPercent > 0);
    }
  });

  it('computes synchronized measure staff state and wait-mode target notes', () => {
    const song = INTERACTIVE_PIANO_SONGS[0];
    const bar1 = getMeasureStaffState(song, 'both', 0.5);
    assert.equal(bar1.measureIndex, 0);
    assert.equal(bar1.totalMeasures, 4);
    assert.equal(bar1.clef, 'treble');
    assert.equal(bar1.notes.length, 4);
    assert.equal(bar1.highlightIndex, 0);

    const bar2Left = getMeasureStaffState(song, 'left', 4.5);
    assert.equal(bar2Left.measureIndex, 1);
    assert.equal(bar2Left.clef, 'bass');
    assert.equal(bar2Left.notes.length, 2);

    const requiredAtBeat0 = getRequiredNotesAtBeat(filterNotesByHand(song.notes, 'right'), 0);
    assert.equal(requiredAtBeat0.length, 1);
    assert.equal(requiredAtBeat0[0].note.pitchClass, 'E');
  });
});
