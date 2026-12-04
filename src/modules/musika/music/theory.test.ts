import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blocksToRhythmEvents,
  buildScale,
  buildTriad,
  computeLatencyCalibration,
  evaluateRhythmPerformance,
  formatNoteName,
  generateMeasureSurgeonPuzzle,
  generateMelodyDetectiveRound,
  generateRandomRhythmBlocks,
  getStaffPosition,
  midiToFrequency,
  noteToMidi,
  RHYTHM_BLOCKS,
  spellIntervalNote,
  staffPositionToNote,
  validateMeasureDuration,
} from './theory';

test('noteToMidi and midiToFrequency compute concert A4 accurately', () => {
  const a4 = { pitchClass: 'A' as const, accidental: '' as const, octave: 4 };
  assert.equal(noteToMidi(a4), 69);
  assert.equal(Math.round(midiToFrequency(69)), 440);

  const c4 = { pitchClass: 'C' as const, accidental: '' as const, octave: 4 };
  assert.equal(noteToMidi(c4), 60);
});

test('formatNoteName switches cleanly between Latin and Anglo notation', () => {
  const fSharp4 = { pitchClass: 'F' as const, accidental: '#' as const, octave: 4 };
  assert.equal(formatNoteName(fSharp4, 'latin'), 'Fa♯');
  assert.equal(formatNoteName(fSharp4, 'anglo'), 'F♯');
  assert.equal(formatNoteName(fSharp4, 'latin', true), 'Fa♯4');
});

test('staffPosition round-trips accurately across Treble, Bass, and Alto clefs', () => {
  // Bottom line of Treble is E4 (pos 0), C4 is pos -2
  assert.equal(getStaffPosition({ pitchClass: 'E', accidental: '', octave: 4 }, 'treble'), 0);
  assert.equal(getStaffPosition({ pitchClass: 'C', accidental: '', octave: 4 }, 'treble'), -2);
  assert.deepEqual(staffPositionToNote(2, 'treble'), { pitchClass: 'G', accidental: '', octave: 4 });

  // Bass clef 4th line (pos 6) is F3
  assert.equal(getStaffPosition({ pitchClass: 'F', accidental: '', octave: 3 }, 'bass'), 6);
  assert.deepEqual(staffPositionToNote(6, 'bass'), { pitchClass: 'F', accidental: '', octave: 3 });

  // Alto clef middle line (pos 4) is C4
  assert.equal(getStaffPosition({ pitchClass: 'C', accidental: '', octave: 4 }, 'alto'), 4);
  assert.deepEqual(staffPositionToNote(4, 'alto'), { pitchClass: 'C', accidental: '', octave: 4 });
});

test('buildTriad creates exact diatonic spelling and semitone spacing', () => {
  const c4 = { pitchClass: 'C' as const, accidental: '' as const, octave: 4 };
  const major = buildTriad(c4, 'major').map(noteToMidi);
  const minor = buildTriad(c4, 'minor').map(noteToMidi);
  assert.deepEqual(major, [60, 64, 67]);
  assert.deepEqual(minor, [60, 63, 67]);

  // E Major MUST spell G#4 (not Ab4)
  const e4 = { pitchClass: 'E' as const, accidental: '' as const, octave: 4 };
  const eMaj = buildTriad(e4, 'major');
  assert.equal(eMaj[1].pitchClass, 'G');
  assert.equal(eMaj[1].accidental, '#');
  assert.deepEqual(eMaj.map(noteToMidi), [64, 68, 71]);

  // F + Perfect 4th MUST spell Bb4 (not A#4)
  const f4 = { pitchClass: 'F' as const, accidental: '' as const, octave: 4 };
  const p4 = spellIntervalNote(f4, 3, 5);
  assert.equal(p4.pitchClass, 'B');
  assert.equal(p4.accidental, 'b');
  assert.equal(noteToMidi(p4), 70);
});

test('buildScale generates accurate major, minor, and pentatonic scales', () => {
  const g4 = { pitchClass: 'G' as const, accidental: '' as const, octave: 4 };
  const gMaj = buildScale(g4, 'major');
  assert.equal(gMaj.length, 8);
  assert.equal(gMaj[6].pitchClass, 'F');
  assert.equal(gMaj[6].accidental, '#');
  assert.equal(noteToMidi(gMaj[7]) - noteToMidi(gMaj[0]), 12);

  const c4 = { pitchClass: 'C' as const, accidental: '' as const, octave: 4 };
  const cPent = buildScale(c4, 'pentatonic-major');
  assert.equal(cPent.length, 6);
  assert.deepEqual(cPent.map(noteToMidi), [60, 62, 64, 67, 69, 72]);
});

test('generated rhythm measures always respect time signature duration', () => {
  for (const sig of ['2/4', '3/4', '4/4'] as const) {
    for (const lvl of [1, 2, 3] as const) {
      const blocks = generateRandomRhythmBlocks(sig, lvl);
      const events = blocksToRhythmEvents(blocks);
      const validation = validateMeasureDuration(events, sig);
      assert.equal(validation.valid, true, `Measure failed for ${sig} L${lvl}`);
    }
  }
});

test('generateMeasureSurgeonPuzzle always has an exact missing-beat solution', () => {
  const expectedByTs: Record<string, number> = {
    '2/4': 2,
    '3/4': 3,
    '4/4': 4,
    '6/8': 3,
  };
  for (const level of [1, 2, 3] as const) {
    for (let i = 0; i < 8; i++) {
      const puzzle = generateMeasureSurgeonPuzzle('complete-bar', level);
      const givenBeats = puzzle.existingEvents.reduce((s, e) => s + e.beats, 0);
      const repairedBeats = puzzle.repairedEvents.reduce((s, e) => s + e.beats, 0);
      const expectedTotal = expectedByTs[puzzle.timeSignature];
      assert.ok(
        Math.abs(givenBeats + puzzle.missingBeats - expectedTotal) < 0.001,
        `Sum mismatch in ${puzzle.timeSignature}: ${givenBeats} + ${puzzle.missingBeats} != ${expectedTotal}`
      );
      assert.ok(Math.abs(repairedBeats - expectedTotal) < 0.001);
      assert.ok(
        puzzle.optionIds.includes(puzzle.correctOptionId),
        'Correct figure must be present in options'
      );
    }
  }
});

test('generateMelodyDetectiveRound always sabotages exactly one note cleanly', () => {
  for (const level of [1, 2, 3] as const) {
    for (let i = 0; i < 5; i++) {
      const round = generateMelodyDetectiveRound('treble', level);
      assert.equal(round.writtenNotes.length, 4);
      assert.equal(round.playedNotes.length, 4);
      assert.ok(round.sabotagedIndex >= 0 && round.sabotagedIndex < 4);
      for (let j = 0; j < 4; j++) {
        const wm = noteToMidi(round.writtenNotes[j]);
        const pm = noteToMidi(round.playedNotes[j]);
        if (j === round.sabotagedIndex) {
          assert.notEqual(wm, pm, 'Sabotaged note must differ in pitch');
        } else {
          assert.equal(wm, pm, 'Non-sabotaged notes must match exactly');
        }
      }
    }
  }
});

test('evaluateRhythmPerformance distinguishes correct, early, late, missed, and extra taps', () => {
  // 4 quarter notes at 60 BPM => expected at 0, 1000, 2000, 3000 ms
  const events = blocksToRhythmEvents([
    RHYTHM_BLOCKS[0],
    RHYTHM_BLOCKS[0],
    RHYTHM_BLOCKS[0],
    RHYTHM_BLOCKS[0],
  ]);

  const result = evaluateRhythmPerformance(
    events,
    [15, 860, 2140, 2500], // on-time (+15), early (-140), late (+140), extra (2500), beat 3 missed
    60,
    80,
    0
  );

  assert.equal(result.correctCount, 1);
  assert.equal(result.earlyCount, 1);
  assert.equal(result.lateCount, 1);
  assert.equal(result.missedCount, 1);
  assert.equal(result.extraCount, 1);
});

test('computeLatencyCalibration returns median offset in ms', () => {
  const beats = [0, 500, 1000, 1500, 2000];
  const taps = [45, 550, 1052, 1548, 2060]; // ~+50ms latency
  const offset = computeLatencyCalibration(taps, beats);
  assert.equal(offset, 50);
});
