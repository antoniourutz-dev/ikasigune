import test from 'node:test';
import assert from 'node:assert/strict';
import { MusikaAudioEngine } from './MusikaAudioEngine';

test('stopAll invalidates a note waiting for an instrument without preventing subsequent playback', async () => {
  const engine = new MusikaAudioEngine();
  let resolveLoad!: (instrument: Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>) => void;
  let starts = 0;
  const instrument = { start: () => { starts++; } } as NonNullable<Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>>;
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
  const instrument = { start: () => { starts++; } } as NonNullable<Awaited<ReturnType<MusikaAudioEngine['preloadInstrument']>>>;
  engine.preloadInstrument = () => new Promise(resolve => { resolveLoad = resolve; });
  const pendingNote = engine.playNote('C4');
  engine.setMuted(true);
  resolveLoad(instrument);
  assert.equal(await pendingNote, false);
  assert.equal(starts, 0);
});
