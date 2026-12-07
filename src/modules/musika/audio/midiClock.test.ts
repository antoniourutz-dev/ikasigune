import assert from 'node:assert/strict';
import { beforeEach, afterEach, mock, test } from 'node:test';
import * as ToneMidi from '@tonejs/midi';
import { MusikaMidiEngine } from './MusikaMidiEngine';
import { CLASSICAL_WORKS, buildClassicalMidiBytes } from '../library/classicalCatalog';
import { musikaAudioEngine as audio } from './MusikaAudioEngine';

const Midi = ToneMidi.Midi ?? (ToneMidi as any).default.Midi;
let intervals: Map<number, () => void>, frames: Map<number, FrameRequestCallback>;
const originalWindow = globalThis.window;
beforeEach(() => {
  intervals = new Map(); frames = new Map(); let next = 0;
  globalThis.window = {
    setInterval: (fn: () => void) => { intervals.set(++next, fn); return next; },
    clearInterval: (id: number) => intervals.delete(id),
    requestAnimationFrame: (fn: FrameRequestCallback) => { frames.set(++next, fn); return next; },
    cancelAnimationFrame: (id: number) => frames.delete(id), clearTimeout() {},
  } as unknown as Window & typeof globalThis;
});
afterEach(() => { audio.stopAll(); audio.setMuted(false); mock.restoreAll(); globalThis.window = originalWindow; });

function fixture(percussion = false) {
  const file = new Midi(); file.header.setTempo(120);
  file.header.timeSignatures = [{ ticks: 0, timeSignature: [2, 4], measures: 0 }]; file.header.update();
  const track = file.addTrack(); track.instrument.number = 0;
  if (percussion) track.channel = 9;
  for (let i = 0; i < 6; i++) track.addNote({ midi: percussion ? 36 : 60 + i, time: i * 0.5, duration: 0.4, velocity: 0.8 });
  track.addNote({ midi: percussion ? 42 : 75, time: 1.9, duration: 0.5, velocity: 0.8 });
  const midi = new MusikaMidiEngine(); midi.loadMidiBytes(file.toArray());
  const ctx = { currentTime: 10, state: 'running' };
  mock.method(audio, 'ensureStarted', async () => ctx as AudioContext);
  mock.method(audio, 'preloadInstrument', async () => ({}) as any);
  const notes = mock.method(audio, 'scheduleMidiNote', () => true);
  const drums = mock.method(audio, 'playDrum', async () => true);
  const tick = (time: number) => { ctx.currentTime = time; [...intervals.values()].forEach((fn) => fn()); };
  return { midi, ctx, notes, drums, tick };
}

test('selected loop schedules its next downbeat before the seam, without RAF or duplicates', async () => {
  const f = fixture(); f.midi.setLoopRange(2, 2); await f.midi.play();
  f.tick(10.9); // 150 ms BEFORE the end: next cycle must already be queued
  assert.ok(f.notes.mock.calls.some((c) => c.arguments[1] === 62 && Math.abs(c.arguments[2]!.time - 11.05) < 1e-6));
  const crossing = f.notes.mock.calls.find((c) => c.arguments[1] === 75)!;
  assert.ok(Math.abs(crossing.arguments[2]!.durationSec - 0.1) < 1e-6);
  for (let t = 10.925; t < 13.15; t += 0.025) f.tick(t);
  const downbeats = f.notes.mock.calls.filter((c) => c.arguments[1] === 62).map((c) => c.arguments[2]!.time);
  assert.deepEqual(downbeats, [10.05, 11.05, 12.05, 13.05]);
  assert.equal(new Set(f.notes.mock.calls.map((c) => `${c.arguments[1]}@${c.arguments[2]!.time}`)).size, f.notes.mock.callCount());
  assert.ok(f.notes.mock.calls.every((c) => [62, 63, 75].includes(c.arguments[1]!)));
  assert.equal(f.midi.getSnapshot().isPlaying, true);
  assert.equal(f.midi.getSnapshot().currentMeasure, 2);
  f.midi.stop();
});

test('natural end stops and resets exactly once even when RAF never runs; replay starts at zero', async () => {
  const f = fixture(); await f.midi.play();
  let completions = 0, playing = true;
  const unsub = f.midi.subscribe((snap) => { if (playing && !snap.isPlaying) completions++; playing = snap.isPlaying; });
  f.tick(13.06); f.tick(14);
  assert.equal(completions, 1);
  assert.equal(f.midi.getSnapshot().currentTimeSec, 0);
  assert.equal(intervals.size, 0); assert.equal(frames.size, 0);
  const before = f.notes.mock.callCount();
  await f.midi.play();
  assert.equal(f.notes.mock.callCount(), before + 1);
  assert.equal(f.notes.mock.calls.at(-1)!.arguments[1], 60);
  unsub(); f.midi.stop();
});

test('pause after several wraps preserves the local loop position and tempo changes retain it', async () => {
  const f = fixture(); f.midi.setLoopRange(2, 2); await f.midi.play();
  f.ctx.currentTime = 13.3; f.midi.pause();
  assert.ok(Math.abs(f.midi.getSnapshot().currentTimeSec - 1.25) < 1e-6);
  f.midi.setBpm(60);
  assert.ok(Math.abs(f.midi.getSnapshot().currentTimeSec - 2.5) < 1e-6);
  await f.midi.play(); f.tick(14.7);
  assert.ok(f.notes.mock.calls.some((c) => c.arguments[1] === 62 && Math.abs(c.arguments[2]!.time - 14.85) < 1e-6));
  f.midi.stop(); assert.equal(f.midi.getSnapshot().currentTimeSec, 2);
});

test('a long scheduler stall skips missed cycles and onsets without drifting the origin', async () => {
  const f = fixture(); f.midi.setLoopRange(2, 2); await f.midi.play();
  const before = f.notes.mock.callCount(); f.tick(30.01);
  const queued = f.notes.mock.calls.slice(before);
  assert.equal(queued.length, 1);
  assert.ok(Math.abs(queued[0].arguments[2]!.time - 30.05) < 1e-6);
  assert.ok(queued.every((c) => c.arguments[2]!.time >= f.ctx.currentTime));
  f.midi.stop();
});

test('disabling a running loop flushes the future cycle and completes the full song without RAF', async () => {
  const f = fixture(); f.midi.setLoopRange(2, 2); await f.midi.play(); f.tick(10.9);
  f.midi.setLoopEnabled(false);
  assert.equal(f.midi.getSnapshot().loopEnabled, false);
  for (let i = 0; i < 8; i++) await Promise.resolve();
  assert.equal(f.midi.getSnapshot().isPlaying, true);
  f.tick(12.2);
  assert.equal(f.midi.getSnapshot().isPlaying, false);
  assert.equal(f.midi.getSnapshot().currentTimeSec, 0);
});

test('range changes during preload invalidate the stale request', async () => {
  const f = fixture();
  let resolve!: (value: any) => void;
  mock.method(audio, 'preloadInstrument', () => new Promise((done) => { resolve = done; }));
  const pending = f.midi.play(); f.midi.setLoopRange(2, 2);
  resolve({}); await pending;
  assert.equal(f.midi.getSnapshot().isPlaying, false);
  assert.equal(intervals.size, 0);
  assert.equal(f.notes.mock.callCount(), 0);
});

test('percussion crosses the same absolute seam; mute removes the scheduler and future work', async () => {
  const f = fixture(true); f.midi.setLoopRange(2, 2); await f.midi.play(); f.tick(10.9);
  assert.ok(f.drums.mock.calls.some((c) => Math.abs(c.arguments[1]! - 11.05) < 1e-6));
  const before = f.drums.mock.callCount(); audio.setMuted(true); f.tick(12);
  assert.equal(f.drums.mock.callCount(), before);
  assert.equal(f.midi.getSnapshot().isPlaying, false);
  assert.equal(intervals.size, 0);
});

test('suspended audio context does not schedule or complete; resumed clock completes without drawing', async () => {
  const f = fixture(); await f.midi.play();
  f.ctx.state = 'suspended'; const before = f.notes.mock.callCount(); f.tick(10.05);
  assert.equal(f.notes.mock.callCount(), before); assert.equal(f.midi.getSnapshot().isPlaying, true);
  f.ctx.state = 'running'; f.tick(13.06);
  assert.equal(f.midi.getSnapshot().isPlaying, false);
});

test('a subscriber stopping synchronously during start cannot leave timers or voices behind', async () => {
  const f = fixture();
  const unsub = f.midi.subscribe((snap) => { if (snap.isPlaying) f.midi.stop(); });
  await f.midi.play(); unsub();
  assert.equal(f.notes.mock.callCount(), 0);
  assert.equal(intervals.size, 0); assert.equal(frames.size, 0);
});

test('changing a running range replaces its queue and starts the new measure', async () => {
  const f = fixture(); f.midi.setLoopRange(2, 2); await f.midi.play(); f.tick(10.9);
  const stop = mock.method(audio, 'stopAll', audio.stopAll.bind(audio));
  f.midi.setLoopRange(3, 3);
  for (let i = 0; i < 8; i++) await Promise.resolve();
  assert.ok(stop.mock.callCount() > 0);
  assert.equal(f.midi.getSnapshot().currentMeasure, 3);
  assert.equal(f.notes.mock.calls.at(-1)!.arguments[1], 64);
  assert.ok(Math.abs(f.notes.mock.calls.at(-1)!.arguments[2]!.time - 10.95) < 1e-6);
  f.midi.stop();
});

test('a visual observer cancelling playback cannot resurrect RAF', async () => {
  const f = fixture(); await f.midi.play();
  let cancel = false;
  const unsub = f.midi.subscribe(() => { if (cancel) { cancel = false; f.midi.stop(); } });
  const [id, draw] = frames.entries().next().value!; frames.delete(id);
  cancel = true; draw(0); unsub();
  assert.equal(intervals.size, 0); assert.equal(frames.size, 0);
});


test('MIDI microsecond tempo quantization preserves the first downbeat of a selected fragment', async () => {
  const f = fixture(); f.midi.loadMidiBytes(buildClassicalMidiBytes(CLASSICAL_WORKS[0])!);
  f.midi.setLoopRange(5, 8); f.midi.setBpm(180); await f.midi.play();
  const first = f.notes.mock.calls.filter((c) => Math.abs(c.arguments[2]!.time - 10.05) < 1e-6);
  assert.deepEqual(first.map((c) => c.arguments[1]).sort(), [57, 72]);
  f.tick(13.9);
  assert.ok(f.notes.mock.calls.some((c) => c.arguments[1] === 72 && Math.abs(c.arguments[2]!.time - 14.05) < 1e-6));
  f.midi.stop();
});
