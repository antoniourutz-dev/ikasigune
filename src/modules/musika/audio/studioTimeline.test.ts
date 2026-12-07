import assert from 'node:assert/strict';
import { test, mock } from 'node:test';
import { StudioTimeline, type StudioPlan } from './StudioTimeline';
import { MusikaAudioEngine } from './MusikaAudioEngine';

async function fixture(plan: Partial<StudioPlan> = {}) {
  const original = globalThis.window;
  const intervals = new Map<number, () => void>();
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  globalThis.window = {
    setInterval: (fn: () => void) => { intervals.set(++id, fn); return id; },
    clearInterval: (id: number) => intervals.delete(id),
    requestAnimationFrame: (fn: FrameRequestCallback) => { frames.set(++id, fn); return id; },
    cancelAnimationFrame: (id: number) => frames.delete(id),
    clearTimeout() {},
  } as unknown as Window & typeof globalThis;
  const engine = new MusikaAudioEngine();
  const ctx = { currentTime: 10, state: 'running' };
  mock.method(engine, 'ensureStarted', async () => ctx as AudioContext);
  mock.method(engine, 'preloadInstrument', async () => ({}) as any);
  const notes = mock.method(engine, 'scheduleMidiNote', () => true);
  const timeline = new StudioTimeline(engine);
  const position = mock.fn(), complete = mock.fn(), cancel = mock.fn(), waiting = mock.fn(), loop = mock.fn();
  const config: StudioPlan = { key: 'test', bpm: 120, length: 1, loop: true,
    events: [0, 0.25, 0.5, 0.75].map((beat, i) => ({ id: String(i), beat,
      duration: 0.2, instrument: 'piano', note: 60 + i })), ...plan };
  const callbacks = { position, complete, cancel, waiting, loop };
  await timeline.start(config, callbacks);
  return { timeline, ctx, engine, notes, config, callbacks, intervals, frames,
    tick: (time: number) => { ctx.currentTime = time; [...intervals.values()].forEach((fn) => fn()); },
    cleanup: () => { timeline.stop(); mock.restoreAll(); globalThis.window = original; } };
}

test('lookahead schedules exact sixteenths and crosses the loop without RAF', async () => {
  const f = await fixture();
  try {
    assert.equal(f.notes.mock.calls[0].arguments[2]!.time, 10.05);
    for (let t = 10.025; t < 10.7; t += 0.025) f.tick(t);
    const times = f.notes.mock.calls.map((c) => c.arguments[2]!.time);
    assert.ok(times.length >= 6);
    times.forEach((time, i) => assert.ok(Math.abs(time - (10.05 + i * 0.125)) < 1e-6));
    assert.equal(new Set(times).size, times.length);
    assert.equal(f.callbacks.loop.mock.callCount(), 1);
  } finally { f.cleanup(); }
});

test('swing shifts odd subdivisions but preserves pairs and loop length', async () => {
  const events = [0, 0.295, 0.5, 0.795].map((beat, i) => ({ id: String(i), beat,
    duration: 0.2, instrument: 'piano' as const, note: 60 }));
  const f = await fixture({ events });
  try {
    for (let t = 10.025; t < 10.6; t += 0.025) f.tick(t);
    const times = f.notes.mock.calls.map((c) => c.arguments[2]!.time);
    assert.ok(Math.abs(times[1] - times[0] - 0.1475) < 1e-6);
    assert.ok(Math.abs(times[2] - times[0] - 0.25) < 1e-6);
    assert.ok(Math.abs(times[4] - times[0] - 0.5) < 1e-6);
  } finally { f.cleanup(); }
});

test('pause captures audio position without drawing and resume uses the new tempo', async () => {
  const f = await fixture();
  try {
    f.ctx.currentTime = 10.23;
    f.timeline.stop();
    const position = f.callbacks.position.mock.calls.at(-1)!.arguments[0];
    assert.ok(Math.abs(position - 0.36) < 1e-6);
    assert.equal(f.intervals.size, 0); assert.equal(f.frames.size, 0);
    await f.timeline.start({ ...f.config, bpm: 60 }, f.callbacks, position);
    f.tick(10.36);
    assert.ok(Math.abs(f.notes.mock.calls.at(-1)!.arguments[2]!.time - 10.42) < 1e-6);
    f.timeline.reset();
    await f.timeline.start(f.config, f.callbacks);
    assert.equal(f.notes.mock.calls.at(-1)!.arguments[1], 60);
  } finally { f.cleanup(); }
});

test('long stalls skip overdue notes without bursts or drifting the origin', async () => {
  const f = await fixture();
  try {
    const before = f.notes.mock.callCount();
    f.tick(30.01);
    assert.ok(f.notes.mock.callCount() - before <= 1);
    f.notes.mock.calls.slice(before).forEach((c) => assert.ok(c.arguments[2]!.time >= 30.01));
    assert.ok(Math.abs(f.notes.mock.calls.at(-1)!.arguments[2]!.time - 30.05) < 1e-6);
  } finally { f.cleanup(); }
});

test('wait mode holds at chords, ignores wrong IDs and releases only after every key', async () => {
  const f = await fixture({ wait: true, loop: false, events: [
    { id: 'a', beat: 0, duration: 0.2, instrument: 'piano', note: 60 },
    { id: 'b', beat: 0, duration: 0.2, instrument: 'piano', note: 64 },
    { id: 'c', beat: 0.5, duration: 0.2, instrument: 'piano', note: 67 },
  ] });
  try {
    f.tick(10.06); f.tick(20);
    assert.equal(f.timeline.position(), 0);
    assert.deepEqual(f.callbacks.waiting.mock.calls[0].arguments[0], ['a', 'b']);
    f.timeline.satisfy('wrong'); f.timeline.satisfy('a'); f.tick(21);
    assert.equal(f.timeline.position(), 0);
    f.timeline.satisfy('b'); f.tick(21.3);
    assert.ok(Math.abs(f.timeline.position() - 0.5) < 1e-6);
    assert.equal(f.notes.mock.callCount(), 0);
    f.timeline.satisfy('c'); f.tick(22);
    assert.equal(f.callbacks.complete.mock.callCount(), 1);
    assert.equal(f.intervals.size, 0);
  } finally { f.cleanup(); }
});

test('mute cancels loading and queued playback; old cleanup cannot stop replacement', async () => {
  const f = await fixture();
  try {
    let resolve!: (value: any) => void;
    mock.method(f.engine, 'preloadInstrument', () => new Promise((done) => { resolve = done; }));
    const pending = f.timeline.start(f.config, f.callbacks);
    await Promise.resolve();
    f.engine.setMuted(true); f.engine.setMuted(false);
    resolve({});
    assert.equal(await pending, false);
    assert.equal(f.intervals.size, 0);
    const epoch = f.engine.getPlaybackEpoch();
    f.timeline.stop();
    assert.equal(f.engine.getPlaybackEpoch(), epoch);
  } finally { f.cleanup(); }
});

test('waiting piano loops revisit the first chord and paused keys cannot release it', async () => {
  const f = await fixture({ wait: true, events: [
    { id: 'a', beat: 0, duration: 0.2, instrument: 'piano', note: 60 },
  ] });
  try {
    f.tick(10.06);
    f.timeline.stop();
    assert.doesNotThrow(() => f.timeline.satisfy('a'));
    await f.timeline.start(f.config, f.callbacks, 0);
    f.tick(10.12);
    f.timeline.satisfy('a');
    f.tick(10.8);
    assert.equal(f.callbacks.loop.mock.callCount(), 1);
    assert.deepEqual(f.callbacks.waiting.mock.calls.at(-1)!.arguments[0], ['a']);
    assert.equal(f.timeline.position(), 0);
  } finally { f.cleanup(); }
});

test('finite playback completes exactly once without RAF', async () => {
  const f = await fixture({ loop: false });
  try {
    f.tick(10.6); f.tick(11);
    assert.equal(f.callbacks.complete.mock.callCount(), 1);
    assert.equal(f.callbacks.position.mock.calls.at(-1)!.arguments[0], 1);
    assert.equal(f.intervals.size, 0);
  } finally { f.cleanup(); }
});
