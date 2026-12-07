import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { MusikaAudioEngine, musikaAudioEngine } from './MusikaAudioEngine';
import { MusikaMidiEngine } from './MusikaMidiEngine';
import { MusikaMetronome } from './MusikaMetronome';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

let intervals: Map<number, () => void>;
let frames: Map<number, FrameRequestCallback>;
let timeouts: Map<number, () => void>;
let nextId: number;
const originalWindow = globalThis.window;
beforeEach(() => {
  intervals = new Map(); frames = new Map(); timeouts = new Map(); nextId = 0;
  globalThis.window = {
    setInterval: (fn: () => void) => { intervals.set(++nextId, fn); return nextId; },
    clearInterval: (id: number) => intervals.delete(id),
    requestAnimationFrame: (fn: FrameRequestCallback) => { frames.set(++nextId, fn); return nextId; },
    cancelAnimationFrame: (id: number) => frames.delete(id),
    setTimeout: (fn: () => void) => { timeouts.set(++nextId, fn); return nextId; },
    clearTimeout: (id: number) => timeouts.delete(id),
  } as unknown as Window & typeof globalThis;
});
afterEach(() => {
  musikaAudioEngine.stopAll();
  musikaAudioEngine.setMuted(false);
  mock.restoreAll();
  globalThis.window = originalWindow;
});

function fixture(engine = new MusikaAudioEngine()) {
  const starts: any[] = [];
  const clicks: any[] = [];
  const param = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const ctx = {
    currentTime: 10, state: 'running', destination: {},
    createOscillator: () => {
      const osc = { frequency: param(), connect() {}, disconnect() {},
        start: mock.fn(), stop: mock.fn(), onended: null };
      clicks.push(osc); return osc;
    },
    createGain: () => ({ gain: param(), connect() {}, disconnect() {} }),
  };
  const inst = { start: (event: unknown) => starts.push(event), stop: mock.fn() };
  // Only the browser/sample boundary is replaced; exercise real engine methods.
  Object.assign(engine, { ctx, loadedInstances: new Map([['piano', inst], ['drums', { ...inst, stop: mock.fn() }]]),
    drumSampleMap: { clave: 'clave', kick: 'kick' } });
  mock.method(engine, 'ensureStarted', async () => ctx as unknown as AudioContext);
  return { engine, ctx, inst, starts, clicks };
}

const score = [{ note: 'C4', beats: 1 }];
const bass = { pitchClass: 'C' as const, accidental: '' as const, octave: 3 };
const rhythm = [{ beatOffset: 0, beats: 1, isRest: false, duration: 'q' as const }];

for (const kind of ['note', 'chord', 'sequence', 'score', 'accompaniment', 'interval', 'drum', 'rhythm', 'feedback'] as const) {
  test(`${kind}: stop during sample load prevents sound and callbacks`, async () => {
    const { engine, inst, starts } = fixture();
    const load = deferred<typeof inst>();
    mock.method(engine, 'preloadInstrument', () => load.promise as any);
    const done = mock.fn();
    const pending = kind === 'note' ? engine.playNote('C4')
      : kind === 'chord' ? engine.playChord(['C4', 'E4'])
      : kind === 'sequence' ? engine.playSequence(['C4'], 400, 'piano', { onDone: done })
      : kind === 'score' ? engine.playScore(score, 96, { onDone: done })
      : kind === 'accompaniment' ? engine.playAccompaniment([{ bass, chord: [bass], beats: 4 }], 96, { withDrums: true, onDone: done })
      : kind === 'interval' ? engine.playInterval(bass, bass)
      : kind === 'drum' ? engine.playDrum('kick')
      : kind === 'rhythm' ? engine.playRhythmPattern(rhythm, 96, { onDone: done })
      : engine.playFeedback(true);
    engine.stopAll();
    load.resolve(inst);
    await pending;
    assert.equal(starts.length, 0);
    assert.equal(timeouts.size, 0);
    assert.equal(done.mock.callCount(), 0);
  });
}

test('a later transport wins even when earlier loading finishes last', async () => {
  const { engine, inst, starts } = fixture();
  const old = deferred<typeof inst>();
  let calls = 0;
  mock.method(engine, 'preloadInstrument', () => (++calls === 1 ? old.promise : Promise.resolve(inst)) as any);
  const first = engine.playSequence(['C4']);
  assert.equal(await engine.playScore([{ note: 'G4', beats: 1 }]), true);
  old.resolve(inst);
  assert.equal(await first, false);
  assert.equal(starts.length, 1);
  assert.equal(starts[0].note, 'G4');
  assert.ok(inst.stop.mock.callCount() >= 2);
});

test('interactive notes and chords retain polyphony', async () => {
  const { engine, starts } = fixture();
  await Promise.all([engine.playNote('C4'), engine.playChord(['E4', 'G4'])]);
  assert.equal(starts.length, 3);
  assert.equal(starts[1].time, starts[2].time);
});

test('mute then unmute never resurrects a pending note or future click', async () => {
  const { engine, inst, starts, clicks } = fixture();
  const load = deferred<typeof inst>();
  mock.method(engine, 'preloadInstrument', () => load.promise as any);
  const pending = engine.playNote('C4');
  await engine.playClick(true, false, 12);
  engine.setMuted(true);
  engine.setMuted(false);
  load.resolve(inst);
  assert.equal(await pending, false);
  assert.equal(starts.length, 0);
  assert.equal(clicks[0].stop.mock.callCount(), 2); // natural end + cancellation
});

test('stop while resuming context cancels a click', async () => {
  const { engine, ctx, clicks } = fixture();
  const resume = deferred<AudioContext>();
  mock.method(engine, 'ensureStarted', () => resume.promise);
  const pending = engine.playClick(true);
  engine.stopAll();
  resume.resolve(ctx as unknown as AudioContext);
  await pending;
  assert.equal(clicks.length, 0);
});

test('environmental effects cannot start after cancellation during context resume', async () => {
  const { engine, ctx, starts } = fixture();
  const resume = deferred<AudioContext>();
  mock.method(engine, 'ensureStarted', () => resume.promise);
  const pending = engine.playSmplrSoundEffect('bird_tweet');
  engine.stopAll();
  resume.resolve(ctx as unknown as AudioContext);
  assert.equal(await pending, false);
  assert.equal(starts.length, 0);
});

test('stopping an established sequence clears its callbacks and sampled voices', async () => {
  const { engine, inst } = fixture();
  const done = mock.fn();
  await engine.playSequence(['C4', 'D4'], 400, 'piano', { onDone: done });
  assert.equal(timeouts.size, 3);
  const before = inst.stop.mock.callCount();
  engine.stopAll();
  assert.equal(timeouts.size, 0);
  assert.equal(inst.stop.mock.callCount(), before + 1);
  assert.equal(done.mock.callCount(), 0);
});

test('stop while decoding an uploaded recording prevents a buffer source', async () => {
  const { engine, ctx } = fixture();
  const decode = deferred<AudioBuffer>();
  const create = mock.fn();
  Object.assign(ctx, { decodeAudioData: () => decode.promise, createBufferSource: create });
  const pending = engine.playAudioBlob(new ArrayBuffer(4));
  await Promise.resolve();
  engine.stopAll();
  decode.resolve({} as AudioBuffer);
  assert.equal(await pending, false);
  assert.equal(create.mock.callCount(), 0);
});

function midiFixture() {
  const f = fixture(musikaAudioEngine);
  const midi = new MusikaMidiEngine();
  const bytes = readFileSync('public/musika/library/v1/assets/melody-steps-midi-r1.mid');
  midi.loadMidiBytes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  return { ...f, midi };
}

for (const action of ['pause', 'stop', 'replace', 'mute', 'seek', 'reload'] as const) {
  test(`MIDI ${action} during preload cancels the pending start`, async () => {
    const { engine, midi, inst } = midiFixture();
    const load = deferred<typeof inst>();
    mock.method(engine, 'preloadInstrument', () => load.promise as any);
    const pending = midi.play();
    assert.equal(midi.getSnapshot().isPreloading, true);
    if (action === 'replace') engine.stopAll();
    else if (action === 'mute') engine.setMuted(true);
    else if (action === 'seek') midi.seekToMeasure(1);
    else if (action === 'reload') {
      const bytes = readFileSync('public/musika/library/v1/assets/triple-beat-midi-r1.mid');
      midi.loadMidiBytes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    }
    else midi[action]();
    load.resolve(inst);
    await pending;
    assert.equal(midi.getSnapshot().isPlaying, false);
    assert.equal(midi.getSnapshot().isPreloading, false);
    assert.equal(intervals.size, 0);
    assert.equal(frames.size, 0);
  });
}

test('MIDI repeated play while context resumes installs only one scheduler', async () => {
  const { engine, midi, ctx } = midiFixture();
  const resume = deferred<AudioContext>();
  mock.method(engine, 'ensureStarted', () => resume.promise);
  const first = midi.play();
  await Promise.resolve(); await Promise.resolve();
  const second = midi.play();
  resume.resolve(ctx as unknown as AudioContext);
  await Promise.all([first, second]);
  assert.equal(intervals.size, 1);
  assert.equal(frames.size, 1);
  ctx.currentTime += 0.75; // no RAF: pause must still use the audio position
  midi.pause();
  assert.ok(Math.abs(midi.getSnapshot().currentTimeSec - 0.7) < 0.001);
  assert.equal(intervals.size, 0);
  await midi.play();
  assert.equal(intervals.size, 1);
  midi.stop();
  assert.equal(midi.getSnapshot().currentTimeSec, 0);
});

test('MIDI fails closed when an active sample bank fails to load', async () => {
  const { engine, midi } = midiFixture();
  mock.method(engine, 'preloadInstrument', async () => null);
  await midi.play();
  assert.equal(midi.getSnapshot().isPlaying, false);
  assert.equal(midi.getSnapshot().isPreloading, false);
  assert.equal(intervals.size, 0);
});

test('metronome schedules on the audio grid, skips stalled ticks, and draws only due beats', async () => {
  const { engine, ctx } = fixture();
  const click = mock.method(engine, 'playClick', async () => {});
  const beat = mock.fn();
  const metronome = new MusikaMetronome(engine);
  assert.equal(await metronome.start({ bpm: 120, beatsPerBar: 4, subdivision: 2, accentFirst: true, onBeat: beat }), true);
  assert.deepEqual(click.mock.calls[0].arguments, [true, false, 10.05]);
  const frame = frames.values().next().value!;
  frame(0);
  assert.equal(beat.mock.callCount(), 0);
  ctx.currentTime = 10.06;
  frame(0);
  assert.deepEqual(beat.mock.calls[0].arguments, [0, 0]);
  ctx.currentTime = 10.24;
  intervals.values().next().value!();
  assert.deepEqual(click.mock.calls[1].arguments, [false, true, 10.3]);
  ctx.currentTime = 12.02; // simulate a long main-thread stall
  const before = click.mock.callCount();
  intervals.values().next().value!();
  assert.equal(click.mock.callCount(), before + 1);
  assert.deepEqual(click.mock.calls.at(-1)!.arguments, [true, false, 12.05]);
  metronome.stop();
  assert.equal(intervals.size, 0);
});

test('metronome cancellation during resume and stale cleanup preserve the new owner', async () => {
  const { engine, ctx } = fixture();
  const resume = deferred<AudioContext>();
  mock.method(engine, 'ensureStarted', () => resume.promise);
  const old = new MusikaMetronome(engine);
  const next = new MusikaMetronome(engine);
  const options = { bpm: 96, beatsPerBar: 4 as const, subdivision: 1 as const, accentFirst: true };
  const pending = old.start(options);
  old.stop();
  const replacement = next.start(options);
  resume.resolve(ctx as unknown as AudioContext);
  assert.equal(await pending, false);
  assert.equal(await replacement, true);
  old.stop();
  assert.equal(intervals.size, 1);
  engine.setMuted(true);
  assert.equal(intervals.size, 0);
  assert.equal(frames.size, 0);
});
