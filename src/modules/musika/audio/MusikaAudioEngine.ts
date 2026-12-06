import type * as Tone from 'tone';
import {
  DrumMachine,
  ElectricPiano,
  Mallet,
  Mellotron,
  Smolken,
  Soundfont,
  SplendidGrandPiano,
  type LoadProgress,
  type NoteEvent,
  type Smplr,
} from 'smplr';
import type { MusicalNote, RhythmEvent } from '../types/music';
import { noteToToneString } from '../music/theory';
import { audioResourcePolicy, idleEvictionKeys, LoadQueue, NoteBudget, ReliableSampleStorage, SAMPLE_CACHE_NAME } from './audioResources';
import {
  computeTuningDetuneCents,
  DEFAULT_A4_HZ,
  getCatalogEntry,
  SOUND_CATALOG,
  type AudioInstrumentId,
} from './soundCatalog';

export type InstrumentLoadStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'error'
  | 'unavailable';

export interface InstrumentRuntimeState {
  status: InstrumentLoadStatus;
  progress: number; // 0..100
  cached: boolean;
  error?: string;
}

export interface AudioEngineSnapshot {
  contextState: 'uninitialized' | 'suspended' | 'running';
  activeInstrument: AudioInstrumentId;
  masterVolume: number; // 0..1
  reverbMix: number; // 0..1
  a4Hz: number;
  tempoBpm: number;
  muted: boolean;
  maxPolyphony: number;
  loadedInstrumentCount: number;
  instruments: Record<AudioInstrumentId, InstrumentRuntimeState>;
  lastError: { instrumentId: AudioInstrumentId; message: string } | null;
}

export interface PlayNoteOptions {
  duration?: number | Tone.Unit.Time;
  velocity?: number; // 1..127
  instrument?: AudioInstrumentId;
  time?: number; // AudioContext time in seconds
  articulation?: 'sustain' | 'staccato';
}

export interface ScoreNoteEvent {
  note: MusicalNote | MusicalNote[] | string | null; // null = rest
  beats: number;
  velocity?: number;
}

type SnapshotListener = (snapshot: AudioEngineSnapshot) => void;

type LoadedSmplrInstance = Smplr & {
  getSampleNames?: () => string[];
  getGroupNames?: () => string[];
  disconnect?: () => void;
};

/**
 * Generates a natural stereo concert-hall impulse response buffer for Web Audio ConvolverNode.
 */
function createConcertHallImpulse(
  ctx: AudioContext,
  durationSec = 1.9,
  decay = 2.6
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      // Warm gentle low-pass filtered noise tail for smooth hall reflections
      const white = Math.random() * 2 - 1;
      lp = lp * 0.65 + white * 0.35;
      data[i] = lp * env * 0.55;
    }
  }
  return impulse;
}

/**
 * Converts Tone.js notation ('4n', '8n', '2n', etc.) or numeric seconds into seconds.
 */
function resolveDurationSec(
  duration: number | Tone.Unit.Time | undefined,
  bpm: number,
  articulation?: 'sustain' | 'staccato'
): number {
  const beatSec = 60 / Math.max(30, bpm);
  let sec = beatSec;
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    sec = duration;
  } else if (typeof duration === 'string') {
    const map: Record<string, number> = {
      '1n': beatSec * 4,
      '2n': beatSec * 2,
      '2n.': beatSec * 3,
      '4n': beatSec,
      '4n.': beatSec * 1.5,
      '8n': beatSec * 0.5,
      '8n.': beatSec * 0.75,
      '16n': beatSec * 0.25,
      '32n': beatSec * 0.125,
      '64n': beatSec * 0.0625,
    };
    sec = map[duration] ?? beatSec;
  }
  if (articulation === 'staccato') {
    return Math.max(0.09, sec * 0.42);
  }
  return Math.max(0.08, sec);
}

/**
 * Centralized high-fidelity musical audio engine for MusikaLab.
 * Uses real multi-sampled acoustic instruments via `smplr` (SplendidGrandPiano,
 * Versilian VCSL Mallet, MusyngKite Soundfonts, and LM-2 DrumMachine), routed
 * through a studio-grade Web Audio bus (Convolver Reverb + DynamicsCompressor
 * anti-clipping limiter) with lazy Tone.js clock integration.
 *
 * Strictly honors the rule: NEVER silently substitute an unavailable or failed
 * real acoustic recording with an artificial oscillator.
 */
export class MusikaAudioEngine {
  private ctx: AudioContext | null = null;
  private instrumentBus: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private readonly policy = audioResourcePolicy(typeof navigator === 'undefined'
    ? undefined : (navigator as Navigator & { deviceMemory?: number }).deviceMemory);
  private storage = new ReliableSampleStorage(this.policy.requestsAtOnce);
  private bankQueue = new LoadQueue(this.policy.banksAtOnce);
  private readonly noteBudget = new NoteBudget(this.policy.notes);
  private sampleGeneration = 0;
  private clearTask: Promise<void> | null = null;
  private retryAfter = new Map<AudioInstrumentId, number>();

  private loadedInstances = new Map<AudioInstrumentId, LoadedSmplrInstance>();
  private loadingPromises = new Map<
    AudioInstrumentId,
    Promise<LoadedSmplrInstance | null>
  >();
  private envInstances = new Map<string, LoadedSmplrInstance>();
  private envLoadingPromises = new Map<string, Promise<LoadedSmplrInstance | null>>();
  private activeBufferSources = new Set<AudioBufferSourceNode>();
  private activeClickSources = new Set<OscillatorNode>();
  // Invalidate audio requests that are still awaiting a sample download or decoding.
  private playbackGeneration = 0;
  private drumSampleMap: Partial<Record<'kick' | 'snare' | 'hihat' | 'clave', string>> = {};

  private activeTimeouts: number[] = [];
  private listeners = new Set<SnapshotListener>();

  private activeInstrument: AudioInstrumentId = 'piano';
  private masterVolume = 0.85;
  private reverbMix = 0.22;
  private a4Hz = DEFAULT_A4_HZ;
  private tempoBpm = 96;
  private isMuted = false;
  private maxPolyphony = this.policy.notes;
  private lastError: { instrumentId: AudioInstrumentId; message: string } | null = null;
  private instrumentStates: Record<AudioInstrumentId, InstrumentRuntimeState>;

  constructor() {
    const initial = {} as Record<AudioInstrumentId, InstrumentRuntimeState>;
    for (const entry of SOUND_CATALOG) {
      initial[entry.id] = {
        status: entry.availability === 'unavailable' ? 'unavailable' : 'idle',
        progress: 0,
        cached: false,
      };
    }
    this.instrumentStates = initial;
  }

  subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): AudioEngineSnapshot {
    const clonedStates = {} as Record<AudioInstrumentId, InstrumentRuntimeState>;
    for (const key of Object.keys(this.instrumentStates) as AudioInstrumentId[]) {
      clonedStates[key] = { ...this.instrumentStates[key] };
    }
    return {
      contextState: !this.ctx
        ? 'uninitialized'
        : this.ctx.state === 'running'
          ? 'running'
          : 'suspended',
      activeInstrument: this.activeInstrument,
      masterVolume: this.masterVolume,
      reverbMix: this.reverbMix,
      a4Hz: this.a4Hz,
      tempoBpm: this.tempoBpm,
      muted: this.isMuted,
      maxPolyphony: this.maxPolyphony,
      loadedInstrumentCount: this.loadedInstances.size,
      instruments: clonedStates,
      lastError: this.lastError ? { ...this.lastError } : null,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  /**
   * Initializes and resumes the shared Web Audio Context ONLY upon user gesture,
   * complying strictly with browser autoplay policies across desktop, iOS, and Android.
   */
  async ensureStarted(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const rawCtx = new AudioCtx({ latencyHint: 'interactive' });
      this.ctx = rawCtx;
      // Publish a fully connected master bus before yielding to a concurrent caller.
      this.buildMasterBus(rawCtx);

      // Sync Tone.js context lazily ONLY after user gesture so zero autoplay warnings occur on load
      try {
        const ToneMod = await import('tone');
        ToneMod.setContext(rawCtx);
      } catch {
        // Tone context sync optional if already set
      }

    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.emit();
    return this.ctx;
  }

  private buildMasterBus(ctx: AudioContext): void {
    this.instrumentBus = ctx.createGain();
    this.instrumentBus.gain.value = 1;

    this.dryGain = ctx.createGain();
    this.wetGain = ctx.createGain();
    this.convolver = ctx.createConvolver();
    this.convolver.buffer = createConcertHallImpulse(ctx);

    this.masterGain = ctx.createGain();
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-10, ctx.currentTime);
    this.compressor.knee.setValueAtTime(18, ctx.currentTime);
    this.compressor.ratio.setValueAtTime(4, ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.004, ctx.currentTime);
    this.compressor.release.setValueAtTime(0.18, ctx.currentTime);

    // Parallel Dry + Concert Hall Reverb -> Master Gain -> Compressor Limiter -> Destination
    this.instrumentBus.connect(this.dryGain);
    this.dryGain.connect(this.masterGain);

    this.instrumentBus.connect(this.convolver);
    this.convolver.connect(this.wetGain);
    this.wetGain.connect(this.masterGain);

    this.masterGain.connect(this.compressor);
    this.compressor.connect(ctx.destination);

    this.applyBusParams();
  }

  private applyBusParams(): void {
    if (!this.ctx || !this.masterGain || !this.dryGain || !this.wetGain) return;
    const now = this.ctx.currentTime;
    const effectiveMaster = this.isMuted ? 0 : this.masterVolume;
    this.masterGain.gain.setTargetAtTime(effectiveMaster, now, 0.015);
    this.dryGain.gain.setTargetAtTime(1 - this.reverbMix * 0.35, now, 0.02);
    this.wetGain.gain.setTargetAtTime(this.reverbMix * 0.72, now, 0.02);
  }

  getActiveInstrument(): AudioInstrumentId {
    return this.activeInstrument;
  }

  setInstrument(id: AudioInstrumentId): void {
    this.activeInstrument = id;
    this.lastError = null;
    this.emit();
  }

  setMasterVolume(volume01: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume01));
    this.applyBusParams();
    this.emit();
  }

  setReverbMix(mix01: number): void {
    this.reverbMix = Math.max(0, Math.min(1, mix01));
    this.applyBusParams();
    this.emit();
  }

  setTuningA4(hz: number): void {
    this.a4Hz = Math.max(415, Math.min(466, Math.round(hz * 10) / 10));
    this.emit();
  }

  getTuningA4(): number {
    return this.a4Hz;
  }

  setTempo(bpm: number): void {
    this.tempoBpm = Math.max(40, Math.min(220, Math.round(bpm)));
    this.emit();
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.applyBusParams();
    this.emit();
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  clearError(): void {
    this.lastError = null;
    this.emit();
  }

  /**
   * Progressively loads and caches a single real sampled instrument on demand.
   * Never downloads the entire sound library on app launch.
   * Never substitutes a missing/failed recording with an artificial oscillator.
   */
  async preloadInstrument(
    id: AudioInstrumentId,
    options?: { automatic?: boolean }
  ): Promise<LoadedSmplrInstance | null> {
    if (this.clearTask) return null;
    const entry = getCatalogEntry(id);

    if (entry.availability === 'unavailable' || entry.driver === 'unavailable') {
      const msg =
        entry.unavailableReason?.es ??
        'Real recording unavailable for this instrument.';
      this.instrumentStates[id] = {
        status: 'unavailable',
        progress: 0,
        cached: false,
        error: msg,
      };
      this.lastError = { instrumentId: id, message: msg };
      this.emit();
      return null;
    }

    const existing = this.loadedInstances.get(id);
    if (existing) {
      this.loadedInstances.delete(id);
      this.loadedInstances.set(id, existing);
      return existing;
    }

    const inflight = this.loadingPromises.get(id);
    if (inflight) {
      return inflight;
    }

    if (options?.automatic && (this.retryAfter.get(id) ?? 0) > Date.now()) return null;

    const generation = this.sampleGeneration;
    const storage = this.storage;
    // Create/resume the audio context from the original user gesture.
    const started = this.ensureStarted();
    void started.catch(() => {});
    const loadTask = this.bankQueue.run(async (): Promise<LoadedSmplrInstance | null> => {
      let inst: LoadedSmplrInstance | undefined;
      try {
        if (generation !== this.sampleGeneration) return null;
        const ctx = await started;
        if (generation !== this.sampleGeneration) return null;
        const dest = this.instrumentBus ?? ctx.destination;

        this.instrumentStates[id] = {
          status: 'loading',
          progress: 8,
          cached: false,
        };
        this.emit();

        const onLoadProgress = (p: LoadProgress) => {
          if (generation !== this.sampleGeneration) return;
          const pct =
            p.total > 0 ? Math.min(99, Math.round((p.loaded / p.total) * 100)) : 50;
          if (this.instrumentStates[id].progress === Math.max(8, pct)) return;
          this.instrumentStates[id] = {
            status: 'loading',
            progress: Math.max(8, pct),
            cached: false,
          };
          this.emit();
        };

        if (entry.driver === 'SplendidGrandPiano') {
          inst = SplendidGrandPiano(ctx, {
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 105,
            decayTime: 0.45,
            onLoadProgress,
          });
        } else if (entry.driver === 'ElectricPiano') {
          inst = ElectricPiano(ctx, {
            instrument: entry.smplrInstrument,
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 105,
            onLoadProgress,
          });
        } else if (entry.driver === 'Mellotron') {
          inst = Mellotron(ctx, {
            instrument: entry.smplrInstrument,
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 104,
            onLoadProgress,
          });
        } else if (entry.driver === 'Smolken') {
          inst = Smolken(ctx, {
            instrument: entry.smplrInstrument,
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 108,
            onLoadProgress,
          });
        } else if (entry.driver === 'Mallet') {
          inst = Mallet(ctx, {
            instrument: entry.smplrInstrument,
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 108,
            onLoadProgress,
          });
        } else if (entry.driver === 'DrumMachine') {
          inst = DrumMachine(ctx, {
            instrument: entry.smplrInstrument,
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 105,
            onLoadProgress,
          });
        } else {
          inst = Soundfont(ctx, {
            instrument: entry.smplrInstrument,
            kit: entry.smplrKit ?? 'MusyngKite',
            destination: dest,
            storage,
            maxVoices: this.policy.voicesPerBank,
            volume: 104,
            onLoadProgress,
          });
        }

        await inst.ready;
        if (generation !== this.sampleGeneration) {
          inst.dispose();
          return null;
        }
        this.retryAfter.delete(id);

        if (entry.driver === 'DrumMachine') {
          this.resolveDrumSamples(inst);
        }

        this.loadedInstances.set(id, inst);
        this.instrumentStates[id] = {
          status: 'ready',
          progress: 100,
          cached: true,
        };
        if (this.lastError?.instrumentId === id) {
          this.lastError = null;
        }
        this.emit();
        return inst;
      } catch (err) {
        try { inst?.dispose(); } catch { /* Failed or already disposed. */ }
        if (generation !== this.sampleGeneration) return null;
        this.retryAfter.set(id, Date.now() + 5000);
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo descargar la grabación real del instrumento.';
        this.instrumentStates[id] = {
          status: 'error',
          progress: 0,
          cached: false,
          error: msg,
        };
        this.lastError = { instrumentId: id, message: msg };
        this.emit();
        return null;
      } finally {
        if (generation === this.sampleGeneration) this.loadingPromises.delete(id);
      }
    });

    this.loadingPromises.set(id, loadTask);
    this.instrumentStates[id] = { status: 'loading', progress: 0, cached: false };
    this.emit();
    return loadTask;
  }

  private resolveDrumSamples(inst: LoadedSmplrInstance): void {
    const groups = inst.getGroupNames?.() ?? [];
    const samples = inst.getSampleNames?.() ?? [];
    const all = [...groups, ...samples];

    const findMatch = (patterns: RegExp[], fallback: string): string => {
      for (const re of patterns) {
        const hit = all.find((name) => re.test(name));
        if (hit) return hit;
      }
      return all[0] ?? fallback;
    };

    this.drumSampleMap = {
      kick: findMatch([/^kick$/i, /kick/i, /bd/i, /bass/i], 'kick'),
      snare: findMatch([/^snare$/i, /snare/i, /sd/i], 'snare'),
      hihat: findMatch([/hihat-close/i, /chh/i, /hihat/i, /hh/i, /hat/i], 'hihat-close'),
      clave: findMatch([/rim/i, /clave/i, /cowbell/i, /cabasa/i, /clap/i], 'rim'),
    };
  }

  private buildSmplrEvent(
    note: MusicalNote | string,
    opts: {
      durationSec: number;
      velocity: number;
      time?: number;
    }
  ): NoteEvent {
    const pitch = typeof note === 'string' ? note : noteToToneString(note);
    const detune = computeTuningDetuneCents(this.a4Hz);
    return {
      note: pitch,
      velocity: Math.max(1, Math.min(127, Math.round(opts.velocity))),
      duration: opts.durationSec,
      detune: detune !== 0 ? detune : undefined,
      time: opts.time,
    };
  }

  /**
   * Reserve global overlapping note slots before passing work to smplr.
   * Each bank additionally enforces an actual sample-voice cap.
   */
  private startSample(inst: LoadedSmplrInstance, event: NoteEvent): boolean {
    if (this.isMuted) return false;
    const opts = typeof event === 'object' ? event : { note: event };
    const now = this.ctx?.currentTime ?? 0;
    const token = this.noteBudget.reserve(now, opts.time ?? now, Math.max(0.06, opts.duration ?? 1) + 0.15);
    if (!token) return false;
    try {
      inst.start(event);
      return true;
    } catch {
      this.noteBudget.release(token);
      return false;
    }
  }

  /**
   * Plays a single real sampled note.
   * Supports both rich PlayNoteOptions and legacy (note, duration, timbre, time) call signature.
   */
  async playNote(
    note: MusicalNote | string,
    durationOrOpts: Tone.Unit.Time | number | PlayNoteOptions = '4n',
    instrument?: AudioInstrumentId,
    time?: number
  ): Promise<boolean> {
    if (this.isMuted) return false;
    const generation = this.playbackGeneration;

    const isOptsObj =
      typeof durationOrOpts === 'object' &&
      durationOrOpts !== null &&
      ('instrument' in durationOrOpts ||
        'velocity' in durationOrOpts ||
        'duration' in durationOrOpts ||
        'articulation' in durationOrOpts ||
        'time' in durationOrOpts);

    const opts: PlayNoteOptions = isOptsObj
      ? (durationOrOpts as PlayNoteOptions)
      : {
          duration: durationOrOpts as Tone.Unit.Time | number,
          instrument,
          time,
        };

    const targetInstId = opts.instrument ?? this.activeInstrument;
    const inst = await this.preloadInstrument(targetInstId, { automatic: true });
    if (generation !== this.playbackGeneration || this.isMuted) return false;
    if (!inst) return false;

    const entry = getCatalogEntry(targetInstId);
    const durationSec = resolveDurationSec(
      opts.duration,
      this.tempoBpm,
      opts.articulation
    );
    const velocity = opts.velocity ?? entry.velocityRange.default;

    return this.startSample(inst, 
      this.buildSmplrEvent(note, {
        durationSec,
        velocity,
        time: opts.time,
      })
    );
  }

  /**
   * Plays a polyphonic real sampled chord simultaneously on the exact same AudioContext clock tick.
   */
  async playChord(
    notes: (MusicalNote | string)[],
    durationOrOpts: Tone.Unit.Time | number | PlayNoteOptions = '2n',
    instrument?: AudioInstrumentId
  ): Promise<boolean> {
    if (this.isMuted || notes.length === 0) return false;
    const generation = this.playbackGeneration;

    const isOptsObj =
      typeof durationOrOpts === 'object' &&
      durationOrOpts !== null &&
      ('instrument' in durationOrOpts ||
        'velocity' in durationOrOpts ||
        'duration' in durationOrOpts ||
        'articulation' in durationOrOpts ||
        'time' in durationOrOpts);

    const opts: PlayNoteOptions = isOptsObj
      ? (durationOrOpts as PlayNoteOptions)
      : {
          duration: durationOrOpts as Tone.Unit.Time | number,
          instrument,
        };

    const targetInstId = opts.instrument ?? this.activeInstrument;
    const inst = await this.preloadInstrument(targetInstId);
    if (generation !== this.playbackGeneration || this.isMuted) return false;
    if (!inst || !this.ctx) return false;

    const entry = getCatalogEntry(targetInstId);
    const durationSec = resolveDurationSec(
      opts.duration,
      this.tempoBpm,
      opts.articulation
    );
    // Gentle polyphonic velocity scaling to avoid saturation on dense chords
    const baseVel = opts.velocity ?? entry.velocityRange.default;
    const polyVel = Math.max(
      28,
      Math.round(baseVel * Math.min(1, 0.92 - (notes.length - 2) * 0.04))
    );
    const startTime = opts.time ?? this.ctx.currentTime + 0.01;

    let allScheduled = true;
    for (const n of notes) {
      allScheduled = this.startSample(inst, 
        this.buildSmplrEvent(n, {
          durationSec,
          velocity: polyVel,
          time: startTime,
        })
      ) && allScheduled;
    }
    return allScheduled;
  }

  /**
   * Plays a melodic sequence, scale, or arpeggio with sample-accurate Web Audio scheduling
   * and synchronized UI step callbacks.
   */
  async playSequence(
    notes: (MusicalNote | string)[],
    stepMs = 420,
    instrument: AudioInstrumentId = this.activeInstrument,
    options?: {
      duration?: Tone.Unit.Time | number;
      velocity?: number;
      articulation?: 'sustain' | 'staccato';
      onStep?: (index: number) => void;
      onDone?: () => void;
    }
  ): Promise<boolean> {
    if (notes.length === 0) return false;
    this.clearScheduledTimeouts();
    const generation = this.playbackGeneration;

    const inst = await this.preloadInstrument(instrument);
    if (generation !== this.playbackGeneration) return false;
    if (!inst || !this.ctx) {
      options?.onDone?.();
      return false;
    }

    const entry = getCatalogEntry(instrument);
    const stepSec = Math.max(0.06, stepMs / 1000);
    const durationSec = options?.duration
      ? resolveDurationSec(options.duration, this.tempoBpm, options.articulation)
      : Math.max(0.12, stepSec * (options?.articulation === 'staccato' ? 0.5 : 0.92));
    const velocity = options?.velocity ?? entry.velocityRange.default;

    const startAudioTime = this.ctx.currentTime + 0.04;

    let allScheduled = !this.isMuted;
    notes.forEach((n, idx) => {
      const offsetSec = idx * stepSec;
      if (!this.isMuted) {
        allScheduled = this.startSample(inst, 
          this.buildSmplrEvent(n, {
            durationSec,
            velocity,
            time: startAudioTime + offsetSec,
          })
        ) && allScheduled;
      }

      const uiTid = window.setTimeout(() => {
        options?.onStep?.(idx);
      }, Math.round((offsetSec + 0.03) * 1000));
      this.activeTimeouts.push(uiTid);
    });

    const doneTid = window.setTimeout(() => {
      options?.onStep?.(-1);
      options?.onDone?.();
    }, Math.round((notes.length * stepSec + 0.14) * 1000));
    this.activeTimeouts.push(doneTid);

    return allScheduled;
  }

  async playScale(
    notes: MusicalNote[],
    bpm = this.tempoBpm,
    options?: {
      instrument?: AudioInstrumentId;
      ascendingAndDescending?: boolean;
      velocity?: number;
      onStep?: (index: number) => void;
      onDone?: () => void;
    }
  ): Promise<boolean> {
    const seq = options?.ascendingAndDescending
      ? [...notes, ...[...notes].slice(0, -1).reverse()]
      : notes;
    const stepMs = Math.round((60000 / Math.max(40, bpm)) * 0.5); // Eighth-note pace
    return this.playSequence(seq, stepMs, options?.instrument ?? this.activeInstrument, {
      velocity: options?.velocity,
      onStep: options?.onStep,
      onDone: options?.onDone,
    });
  }

  async playArpeggio(
    notes: MusicalNote[],
    bpm = this.tempoBpm,
    options?: {
      instrument?: AudioInstrumentId;
      velocity?: number;
      resolveChordAtEnd?: boolean;
      onStep?: (index: number) => void;
      onDone?: () => void;
    }
  ): Promise<boolean> {
    const instId = options?.instrument ?? this.activeInstrument;
    const stepMs = Math.round((60000 / Math.max(40, bpm)) * 0.5);
    const ok = await this.playSequence(notes, stepMs, instId, {
      velocity: options?.velocity,
      onStep: options?.onStep,
      onDone: () => {
        if (options?.resolveChordAtEnd) {
          void this.playChord(notes, {
            duration: (60 / bpm) * 1.8,
            velocity: options.velocity,
            instrument: instId,
          });
        }
        options?.onDone?.();
      },
    });
    return ok;
  }

  /**
   * Performs a complete notated musical score (notes, chords, and rests with beat durations)
   * synchronized to Web Audio clock + live score cursor/highlight callback.
   */
  async playScore(
    events: ScoreNoteEvent[],
    bpm = this.tempoBpm,
    options?: {
      instrument?: AudioInstrumentId;
      velocity?: number;
      onEvent?: (index: number) => void;
      onDone?: () => void;
    }
  ): Promise<boolean> {
    if (events.length === 0) return false;
    this.clearScheduledTimeouts();
    const generation = this.playbackGeneration;

    const instId = options?.instrument ?? this.activeInstrument;
    const inst = await this.preloadInstrument(instId);
    if (generation !== this.playbackGeneration) return false;
    if (!inst || !this.ctx) {
      options?.onDone?.();
      return false;
    }

    const entry = getCatalogEntry(instId);
    const beatSec = 60 / Math.max(40, bpm);
    const baseTime = this.ctx.currentTime + 0.05;
    let cursorSec = 0;

    let allScheduled = !this.isMuted;
    events.forEach((ev, idx) => {
      const durSec = Math.max(0.08, ev.beats * beatSec);
      const startAt = baseTime + cursorSec;
      const vel = ev.velocity ?? options?.velocity ?? entry.velocityRange.default;

      if (!this.isMuted && ev.note !== null) {
        const list = Array.isArray(ev.note) ? ev.note : [ev.note];
        for (const n of list) {
          allScheduled = this.startSample(inst, 
            this.buildSmplrEvent(n, {
              durationSec: durSec * 0.92,
              velocity: vel,
              time: startAt,
            })
          ) && allScheduled;
        }
      }

      const uiTid = window.setTimeout(() => {
        options?.onEvent?.(idx);
      }, Math.round((cursorSec + 0.04) * 1000));
      this.activeTimeouts.push(uiTid);

      cursorSec += durSec;
    });

    const doneTid = window.setTimeout(() => {
      options?.onEvent?.(-1);
      options?.onDone?.();
    }, Math.round((cursorSec + 0.16) * 1000));
    this.activeTimeouts.push(doneTid);

    return allScheduled;
  }

  /**
   * Plays a synchronized real-sampled harmonic + rhythmic accompaniment progression.
   */
  async playAccompaniment(
    progression: { bass: MusicalNote; chord: MusicalNote[]; beats: number }[],
    bpm = this.tempoBpm,
    options?: {
      instrument?: AudioInstrumentId;
      withDrums?: boolean;
      onChordIndex?: (index: number) => void;
      onDone?: () => void;
    }
  ): Promise<boolean> {
    if (progression.length === 0) return false;
    this.clearScheduledTimeouts();
    const generation = this.playbackGeneration;

    const instId = options?.instrument ?? 'piano';
    const [inst, drums] = await Promise.all([
      this.preloadInstrument(instId),
      options?.withDrums ? this.preloadInstrument('drums') : Promise.resolve(null),
    ]);
    if (generation !== this.playbackGeneration) return false;

    if (!inst || !this.ctx) {
      options?.onDone?.();
      return false;
    }

    const beatSec = 60 / Math.max(40, bpm);
    const baseTime = this.ctx.currentTime + 0.06;
    let cursorBeats = 0;

    let allScheduled = !this.isMuted;
    progression.forEach((bar, barIdx) => {
      const barStartSec = baseTime + cursorBeats * beatSec;

      if (!this.isMuted) {
        // Bass note on beat 1
        allScheduled = this.startSample(inst, 
          this.buildSmplrEvent(bar.bass, {
            durationSec: bar.beats * beatSec * 0.92,
            velocity: 88,
            time: barStartSec,
          })
        ) && allScheduled;

        // Chord comping on beats 1 and 3 (or 2 & 3 for waltz)
        const chordHits = bar.beats === 3 ? [1, 2] : [0, 2];
        for (const h of chordHits) {
          if (h < bar.beats) {
            for (const n of bar.chord) {
              allScheduled = this.startSample(inst, 
                this.buildSmplrEvent(n, {
                  durationSec: beatSec * 0.95,
                  velocity: 74,
                  time: barStartSec + h * beatSec,
                })
              ) && allScheduled;
            }
          }
        }

        // Sampled percussion accompaniment
        if (drums) {
          for (let b = 0; b < bar.beats; b++) {
            const t = barStartSec + b * beatSec;
            if (b === 0 && this.drumSampleMap.kick) {
              allScheduled = this.startSample(drums, { note: this.drumSampleMap.kick, velocity: 92, time: t }) && allScheduled;
            } else if ((b === 1 || b === 3) && bar.beats === 4 && this.drumSampleMap.snare) {
              allScheduled = this.startSample(drums, { note: this.drumSampleMap.snare, velocity: 78, time: t }) && allScheduled;
            }
            if (this.drumSampleMap.hihat) {
              allScheduled = this.startSample(drums, { note: this.drumSampleMap.hihat, velocity: 64, time: t }) && allScheduled;
              allScheduled = this.startSample(drums, {
                note: this.drumSampleMap.hihat,
                velocity: 48,
                time: t + beatSec * 0.5,
              }) && allScheduled;
            }
          }
        }
      }

      const uiTid = window.setTimeout(() => {
        options?.onChordIndex?.(barIdx);
      }, Math.round((cursorBeats * beatSec + 0.05) * 1000));
      this.activeTimeouts.push(uiTid);

      cursorBeats += bar.beats;
    });

    const doneTid = window.setTimeout(() => {
      options?.onChordIndex?.(-1);
      options?.onDone?.();
    }, Math.round((cursorBeats * beatSec + 0.2) * 1000));
    this.activeTimeouts.push(doneTid);

    return allScheduled;
  }

  async playInterval(
    n1: MusicalNote,
    n2: MusicalNote,
    harmonicAfter = true,
    instrument: AudioInstrumentId = 'piano'
  ): Promise<boolean> {
    if (this.isMuted) return false;
    this.clearScheduledTimeouts();
    const generation = this.playbackGeneration;
    const inst = await this.preloadInstrument(instrument);
    if (generation !== this.playbackGeneration || this.isMuted) return false;
    if (!inst || !this.ctx) return false;

    const now = this.ctx.currentTime + 0.02;
    let allScheduled = true;
    allScheduled = this.startSample(inst, this.buildSmplrEvent(n1, { durationSec: 0.58, velocity: 92, time: now })) && allScheduled;
    allScheduled = this.startSample(inst, 
      this.buildSmplrEvent(n2, { durationSec: 0.58, velocity: 92, time: now + 0.55 })
    ) && allScheduled;

    if (harmonicAfter) {
      allScheduled = this.startSample(inst, 
        this.buildSmplrEvent(n1, { durationSec: 1.05, velocity: 84, time: now + 1.2 })
      ) && allScheduled;
      allScheduled = this.startSample(inst, 
        this.buildSmplrEvent(n2, { durationSec: 1.05, velocity: 84, time: now + 1.2 })
      ) && allScheduled;
    }
    return allScheduled;
  }

  /**
   * Plays a real sampled percussion hit from `smplr`'s LM-2 DrumMachine.
   */
  async playDrum(
    track: 'kick' | 'snare' | 'hihat' | 'clave',
    time?: number
  ): Promise<boolean> {
    if (this.isMuted) return false;
    const generation = this.playbackGeneration;
    const drums = await this.preloadInstrument('drums', { automatic: true });
    if (generation !== this.playbackGeneration || this.isMuted) return false;
    if (!drums) return false;

    const sampleName = this.drumSampleMap[track];
    if (!sampleName) return false;

    return this.startSample(drums, {
      note: sampleName,
      velocity: track === 'hihat' ? 76 : 98,
      time,
    });
  }

  /**
   * Precision digital metronome utility pulse (explicitly a metronome click, not an acoustic instrument).
   */
  async playClick(
    accent: boolean,
    subdivision = false,
    time?: number
  ): Promise<void> {
    if (this.isMuted) return;
    const generation = this.playbackGeneration;
    const ctx = await this.ensureStarted();
    if (generation !== this.playbackGeneration || this.isMuted) return;
    const t = time ?? ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : subdivision ? 720 : 960, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.34 : subdivision ? 0.16 : 0.24, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

    osc.connect(gain);
    gain.connect(this.masterGain ?? ctx.destination);
    this.activeClickSources.add(osc);
    osc.onended = () => {
      this.activeClickSources.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(t);
    osc.stop(t + 0.036);
  }

  async playRhythmPattern(
    events: RhythmEvent[],
    bpm: number,
    options?: {
      countInBeats?: number;
      onEventIndex?: (idx: number) => void;
      onCountIn?: (beat: number) => void;
      onDone?: (success: boolean) => void;
    }
  ): Promise<void> {
    this.clearScheduledTimeouts();
    const generation = this.playbackGeneration;
    const [ctx, drums] = await Promise.all([
      this.ensureStarted(),
      this.preloadInstrument('drums'),
    ]);
    if (generation !== this.playbackGeneration) return;
    if (!drums || !this.drumSampleMap.clave) { options?.onDone?.(false); return; }
    let allScheduled = !this.isMuted;

    const beatSec = 60 / Math.max(40, bpm);
    const countIn = options?.countInBeats ?? 0;
    const baseTime = ctx.currentTime + 0.05;

    for (let c = 0; c < countIn; c++) {
      const clickAt = baseTime + c * beatSec;
      void this.playClick(c === 0, false, clickAt);
      const tid = window.setTimeout(() => {
        options?.onCountIn?.(c + 1);
      }, Math.round((c * beatSec + 0.04) * 1000));
      this.activeTimeouts.push(tid);
    }

    const patternBaseOffsetSec = countIn * beatSec;

    events.forEach((ev, idx) => {
      const offsetSec = patternBaseOffsetSec + ev.beatOffset * beatSec;
      const playAt = baseTime + offsetSec;
      if (!ev.isRest && !this.isMuted && drums && this.drumSampleMap.clave) {
        allScheduled = this.startSample(drums, {
          note: this.drumSampleMap.clave,
          velocity: 102,
          time: playAt,
        }) && allScheduled;
      }

      const tid = window.setTimeout(() => {
        options?.onEventIndex?.(idx);
      }, Math.round((offsetSec + 0.04) * 1000));
      this.activeTimeouts.push(tid);
    });

    const totalBeats = events.reduce((sum, e) => sum + e.beats, 0);
    const doneTid = window.setTimeout(() => {
      options?.onEventIndex?.(-1);
      options?.onDone?.(allScheduled && !this.isMuted);
    }, Math.round((patternBaseOffsetSec + totalBeats * beatSec + 0.16) * 1000));
    this.activeTimeouts.push(doneTid);
  }

  /**
   * Subtle UI feedback chime using already-loaded real piano/mallet samples (or non-intrusive gentle cue).
   */
  async playFeedback(correct: boolean): Promise<void> {
    if (this.isMuted) return;
    const generation = this.playbackGeneration;
    const preferred: AudioInstrumentId = this.loadedInstances.has('xylophone')
      ? 'xylophone'
      : 'piano';
    const inst = this.loadedInstances.get(preferred); // Optional feedback must not download a whole bank.
    if (generation !== this.playbackGeneration || this.isMuted) return;
    if (!inst || !this.ctx) return;

    const now = this.ctx.currentTime + 0.01;
    if (correct) {
      this.startSample(inst, this.buildSmplrEvent('C5', { durationSec: 0.18, velocity: 78, time: now }));
      this.startSample(inst, 
        this.buildSmplrEvent('G5', { durationSec: 0.35, velocity: 82, time: now + 0.11 })
      );
    } else {
      this.startSample(inst, this.buildSmplrEvent('F3', { durationSec: 0.18, velocity: 72, time: now }));
      this.startSample(inst, 
        this.buildSmplrEvent('E3', { durationSec: 0.3, velocity: 70, time: now + 0.12 })
      );
    }
  }

  setMaxPolyphony(limit: number): void {
    if (!Number.isFinite(limit)) return;
    this.maxPolyphony = Math.max(8, Math.min(64, Math.round(limit)));
    this.noteBudget.setLimit(this.maxPolyphony);
    this.emit();
  }

  getMaxPolyphony(): number {
    return this.maxPolyphony;
  }

  /**
   * Releases an instrument's decoded buffers from RAM while keeping browser CacheStorage intact.
   */
  evictInstrument(id: AudioInstrumentId): void {
    const inst = this.loadedInstances.get(id);
    if (inst) {
      try {
        inst.dispose();
      } catch {
        // Ignore teardown errors
      }
      this.loadedInstances.delete(id);
      if (this.instrumentStates[id] && this.instrumentStates[id].status !== 'unavailable') {
        this.instrumentStates[id] = {
          status: 'idle',
          progress: 0,
          cached: false,
        };
      }
      this.emit();
    }
  }

  /**
   * Clears both RAM-loaded sample banks and browser CacheStorage sample cache.
   */
  async clearSampleCache(): Promise<void> {
    if (this.clearTask) return this.clearTask;
    const clear = Promise.resolve().then(async () => {
      this.sampleGeneration++;
      this.stopAll();
      const oldStorage = this.storage;
      this.loadedInstances.forEach(inst => { try { inst.dispose(); } catch { /* Already disposed. */ } });
      this.envInstances.forEach(inst => { try { inst.dispose(); } catch { /* Already disposed. */ } });
      this.loadedInstances.clear();
      this.envInstances.clear();
      this.loadingPromises.clear();
      this.envLoadingPromises.clear();
      this.retryAfter.clear();
      this.drumSampleMap = {};
      this.lastError = null;
      for (const entry of SOUND_CATALOG) {
        this.instrumentStates[entry.id] = {
          status: entry.availability === 'unavailable' ? 'unavailable' : 'idle',
          progress: 0,
          cached: false,
        };
      }
      await oldStorage.close();
      try {
        if (typeof caches !== 'undefined') await caches.delete(SAMPLE_CACHE_NAME);
      } catch { /* CacheStorage may be unavailable in private browsing. */ }
      this.storage = new ReliableSampleStorage(this.policy.requestsAtOnce);
      this.bankQueue = new LoadQueue(this.policy.banksAtOnce);
    });
    this.clearTask = clear;
    try {
      await clear;
    } finally {
      this.clearTask = null;
      this.emit();
    }
  }

  /**
   * Plays a verified `smplr` MusyngKite Soundfont environmental/educational sound
   * (e.g. 'bird_tweet', 'seashore', 'applause', 'telephone_ring', 'helicopter', 'tinkle_bell', 'whistle').
   */
  async playSmplrSoundEffect(
    smplrName: string,
    opts?: { midi?: number; durationSec?: number; velocity?: number }
  ): Promise<boolean> {
    if (this.isMuted || this.clearTask) return false;
    const generation = this.playbackGeneration;
    const inst = await this.preloadSoundEffect(smplrName);
    if (!inst || generation !== this.playbackGeneration || this.isMuted) return false;
    return this.startSample(inst, {
      note: opts?.midi ?? 60,
      velocity: Math.max(1, Math.min(127, Math.round(opts?.velocity ?? 96))),
      duration: opts?.durationSec ?? 1.8,
    });
  }

  private preloadSoundEffect(name: string): Promise<LoadedSmplrInstance | null> {
    const existing = this.envInstances.get(name);
    if (existing) {
      this.envInstances.delete(name);
      this.envInstances.set(name, existing);
      return Promise.resolve(existing);
    }
    const inflight = this.envLoadingPromises.get(name);
    if (inflight) return inflight;
    const generation = this.sampleGeneration;
    const storage = this.storage;
    const started = this.ensureStarted();
    void started.catch(() => {});
    const task = this.bankQueue.run(async () => {
      let inst: LoadedSmplrInstance | undefined;
      try {
        const ctx = await started;
        if (generation !== this.sampleGeneration) return null;
        inst = Soundfont(ctx, {
          instrument: name,
          kit: 'MusyngKite',
          destination: this.instrumentBus ?? ctx.destination,
          storage,
          maxVoices: this.policy.voicesPerBank,
          volume: 105,
        });
        await inst.ready;
        if (generation !== this.sampleGeneration) { inst.dispose(); return null; }
        this.envInstances.set(name, inst);
        return inst;
      } catch {
        try { inst?.dispose(); } catch { /* Already disposed. */ }
        return null;
      } finally {
        if (generation === this.sampleGeneration) this.envLoadingPromises.delete(name);
      }
    });
    this.envLoadingPromises.set(name, task);
    return task;
  }

  /**
   * Decodes and plays a user-uploaded real WAV/MP3/OGG ArrayBuffer through the master studio bus.
   */
  async playAudioBlob(
    bytes: ArrayBuffer,
    opts?: { startSec?: number; durationSec?: number; gain?: number; playbackRate?: number }
  ): Promise<boolean> {
    if (this.isMuted) return false;
    const generation = this.playbackGeneration;
    try {
      const ctx = await this.ensureStarted();
      const decoded = await ctx.decodeAudioData(bytes.slice(0));
      if (generation !== this.playbackGeneration || this.isMuted) return false;
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      if (opts?.playbackRate) src.playbackRate.value = opts.playbackRate;

      const gainNode = ctx.createGain();
      gainNode.gain.value = opts?.gain ?? 1;
      src.connect(gainNode);
      gainNode.connect(this.masterGain ?? ctx.destination);

      this.activeBufferSources.add(src);
      src.onended = () => {
        this.activeBufferSources.delete(src);
        src.disconnect();
        gainNode.disconnect();
      };

      const start = Math.max(0, opts?.startSec ?? 0);
      if (opts?.durationSec !== undefined && opts.durationSec > 0) {
        src.start(0, start, opts.durationSec);
      } else {
        src.start(0, start);
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Schedules a single MIDI note directly on a loaded real sampled instrument at exact AudioContext time.
   */
  scheduleMidiNote(
    instrumentId: AudioInstrumentId,
    midi: number,
    opts: { time: number; durationSec: number; velocity: number }
  ): boolean {
    if (this.isMuted) return false;
    const inst = this.loadedInstances.get(instrumentId);
    if (!inst) return false;
    const detune = computeTuningDetuneCents(this.a4Hz);
    this.loadedInstances.delete(instrumentId);
    this.loadedInstances.set(instrumentId, inst);
    return this.startSample(inst, {
      note: Math.max(21, Math.min(108, Math.round(midi))),
      velocity: Math.max(1, Math.min(127, Math.round(opts.velocity))),
      duration: Math.max(0.06, opts.durationSec),
      detune: detune !== 0 ? detune : undefined,
      time: opts.time,
    });
  }

  clearScheduledTimeouts(): void {
    for (const id of this.activeTimeouts) {
      window.clearTimeout(id);
    }
    this.activeTimeouts = [];
  }

  stopAll(): void {
    this.playbackGeneration++;
    this.noteBudget.clear();
    this.clearScheduledTimeouts();
    this.activeClickSources.forEach((osc) => {
      try { osc.stop(); } catch { /* Already stopped. */ }
    });
    this.activeClickSources.clear();
    this.loadedInstances.forEach((inst) => {
      try {
        inst.stop();
      } catch {
        // Ignore stop errors on unstarted instruments
      }
    });
    this.envInstances.forEach((inst) => {
      try {
        inst.stop();
      } catch {
        // Ignore stop errors
      }
    });
    this.activeBufferSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    this.activeBufferSources.clear();
    // Only trim when playback has explicitly stopped: orchestras and MIDI pieces
    // may legitimately need more simultaneous banks than the idle memory budget.
    for (const id of idleEvictionKeys(this.loadedInstances.keys(), this.policy.idleBanks, new Set<AudioInstrumentId>(['piano', 'drums', this.activeInstrument]))) {
      this.evictInstrument(id);
    }
    for (const name of idleEvictionKeys(this.envInstances.keys(), this.policy.idleEffects, new Set<string>())) {
      try { this.envInstances.get(name)?.dispose(); } catch { /* Already disposed. */ }
      this.envInstances.delete(name);
    }
  }
}

export const musikaAudioEngine = new MusikaAudioEngine();
