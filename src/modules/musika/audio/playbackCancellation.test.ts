import test from 'node:test';
import assert from 'node:assert/strict';
import { MusikaAudioEngine } from './MusikaAudioEngine';
import { MusikaMidiEngine } from './MusikaMidiEngine';
import { buildClassicalMidiBytes, CLASSICAL_WORKS } from '../library/classicalCatalog';

test('stopAll invalidates a note waiting for an instrument without preventing subsequent playback', async () => {
  const engine = new MusikaAudioEngine();
  let resolveLoad!: (instrument: Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>) => void;
  let starts = 0;
  const instrument = { start: () => { starts++; } } as unknown as NonNullable<Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>>;
  const pendingLoad = new Promise<Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>>((resolve) => { resolveLoad = resolve; });
  engine.preloadInstrument = () => pendingLoad;
  const pendingNote = engine.playNote('C4');
  engine.stopAll();
  resolveLoad(instrument);
  assert.equal(await pendingNote, false);
  assert.equal(starts, 0);
  assert.equal(await engine.playNote('D4'), true);
  assert.equal(starts, 1);
});

test('muting while a note waits for its sample prevents the note from starting', async () => {
  const engine = new MusikaAudioEngine();
  let resolveLoad!: (instrument: Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>) => void;
  let starts = 0;
  const instrument = { start: () => { starts++; } } as unknown as NonNullable<Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>>;
  engine.preloadInstrument = () => new Promise(resolve => { resolveLoad = resolve; });
  const pendingNote = engine.playNote('C4');
  engine.setMuted(true);
  resolveLoad(instrument);
  assert.equal(await pendingNote, false);
  assert.equal(starts, 0);
});

test('stopping MIDI during preload cancels startup and duplicate play does not start another preload', async () => {
  const midi = new MusikaMidiEngine();
  const bytes = buildClassicalMidiBytes(CLASSICAL_WORKS[0]);
  assert.ok(bytes);
  midi.loadMidiBytes(bytes);
  let resolvePreload!: () => void;
  let loads = 0;
  midi.preloadActiveTracks = () => {
    loads++;
    return new Promise<void>(resolve => { resolvePreload = resolve; });
  };
  const pending = midi.play();
  await midi.play();
  assert.equal(loads, 1);
  midi.stop();
  resolvePreload();
  await pending;
  assert.equal(midi.getSnapshot().isPlaying, false);
  assert.equal(midi.getSnapshot().isPreloading, false);
});
