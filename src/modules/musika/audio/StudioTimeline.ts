import { musikaAudioEngine } from './MusikaAudioEngine';
import type { AudioInstrumentId } from './soundCatalog';
import type { MusicalNote } from '../types/music';

export interface StudioEvent {
  id: string;
  beat: number;
  duration: number;
  instrument: AudioInstrumentId;
  note?: MusicalNote | string | number;
  drum?: 'kick' | 'snare' | 'hihat' | 'clave';
  velocity?: number;
}
export interface StudioPlan {
  key: string;
  bpm: number;
  length: number;
  loop: boolean;
  wait?: boolean;
  events: StudioEvent[];
}
export interface StudioCallbacks {
  position: (beat: number) => void;
  cancel: () => void;
  complete?: () => void;
  waiting?: (ids: string[]) => void;
  loop?: () => void;
}

/** Shared audio-clock transport. RAF is an observer, never an audio trigger. */
export class StudioTimeline {
  private epoch: number | null = null;
  private unsubscribe?: () => void;
  private timer?: number;
  private frame?: number;
  private ctx?: AudioContext;
  private plan?: StudioPlan;
  private callbacks?: StudioCallbacks;
  private originTime = 0;
  private originBeat = 0;
  private through = 0;
  private held: number | null = null;
  private waitingIds: string[] = [];
  private satisfied = new Set<string>();
  private cycle = 0;

  constructor(private engine = musikaAudioEngine) {}

  async start(plan: StudioPlan, callbacks: StudioCallbacks, position = 0): Promise<boolean> {
    this.stop();
    if (this.plan?.key !== plan.key) this.satisfied.clear();
    this.plan = plan;
    this.callbacks = callbacks;
    this.engine.stopAll();
    const epoch = this.engine.getPlaybackEpoch();
    this.epoch = epoch;
    this.unsubscribe = this.engine.onPlaybackCancelled(() => {
      if (this.ctx) { this.originBeat = this.position(); callbacks.position(this.originBeat); }
      this.clear(); this.ctx = undefined;
      callbacks.cancel();
    });
    try {
      const ctx = await this.engine.ensureStarted();
      const loaded = await Promise.all([...new Set(plan.events.map((e) => e.instrument))]
        .map((id) => this.engine.preloadInstrument(id)));
      if (this.epoch !== epoch) return false;
      if (loaded.some((inst) => !inst) || this.engine.getMuted()) {
        this.stop(); callbacks.cancel(); return false;
      }
      this.ctx = ctx;
      this.originTime = ctx.currentTime + 0.05;
      this.originBeat = Math.max(0, Math.min(position, plan.length));
      this.through = this.originBeat - 1e-7;
      this.held = null;
      this.cycle = 0;
      this.refill();
      if (this.epoch !== epoch) return false;
      this.timer = window.setInterval(() => this.refill(), 25);
      const draw = () => {
        callbacks.position(this.position());
        if (this.epoch === epoch) this.frame = window.requestAnimationFrame(draw);
      };
      this.frame = window.requestAnimationFrame(draw);
      return true;
    } catch {
      if (this.epoch === epoch) { this.stop(); callbacks.cancel(); }
      return false;
    }
  }

  private absolute(time = this.ctx!.currentTime): number {
    return this.held ?? this.originBeat + Math.max(0, time - this.originTime) * this.plan!.bpm / 60;
  }

  position(): number {
    if (!this.ctx || !this.plan) return this.originBeat;
    const abs = this.absolute();
    return this.plan.loop ? abs % this.plan.length : Math.min(abs, this.plan.length);
  }

  private refill(): void {
    const ctx = this.ctx!, plan = this.plan!, cb = this.callbacks!;
    if (ctx.state !== 'running' || this.held !== null) return;
    let abs = this.absolute();
    if (plan.wait) {
      // Input barriers stop the clock, even when no animation frame is drawn.
      const base = this.cycle * plan.length;
      const next = plan.events.filter((e) => !this.satisfied.has(e.id) && base + e.beat >= this.originBeat - 1e-6)
        .sort((a, b) => a.beat - b.beat)[0];
      if (next && abs >= base + next.beat) {
        this.held = base + next.beat;
        this.waitingIds = plan.events.filter((e) => Math.abs(e.beat - next.beat) < 1e-6 && !this.satisfied.has(e.id)).map((e) => e.id);
        cb.position(this.position()); cb.waiting?.([...this.waitingIds]);
        return;
      }
    }
    if (!plan.loop && abs >= plan.length) {
      cb.position(plan.length);
      this.clear(); cb.complete?.(); return;
    }
    const cycle = Math.floor(abs / plan.length);
    if (cycle > this.cycle) {
      this.cycle = cycle; this.satisfied.clear(); cb.loop?.();
      if (plan.wait) { this.refill(); return; }
    }
    if (plan.wait) return;
    const horizon = this.absolute(ctx.currentTime + 0.12);
    const end = plan.loop ? horizon : Math.min(horizon, plan.length - 1e-7);
    for (let cycle = Math.floor(Math.max(0, this.through, abs - 1e-7) / plan.length); cycle <= Math.floor(end / plan.length); cycle++) {
      for (const e of plan.events) {
        const beat = cycle * plan.length + e.beat;
        if (beat <= this.through || beat > end) continue;
        const time = this.originTime + (beat - this.originBeat) * 60 / plan.bpm;
        // A stalled main thread must not burst overdue notes or move the grid.
        if (time < ctx.currentTime) continue;
        if (e.drum) void this.engine.playDrum(e.drum, time);
        else if (typeof e.note === 'number') this.engine.scheduleMidiNote(e.instrument, e.note,
          { time, durationSec: e.duration * 60 / plan.bpm, velocity: e.velocity ?? 94 });
        else if (e.note) void this.engine.playNote(e.note,
          { time, duration: e.duration * 60 / plan.bpm, instrument: e.instrument, velocity: e.velocity ?? 94 });
      }
    }
    this.through = Math.max(this.through, end);
  }

  satisfy(id: string): void {
    if (this.epoch === null || !this.ctx || this.held === null || !this.waitingIds.includes(id)) return;
    this.satisfied.add(id);
    this.waitingIds = this.waitingIds.filter((item) => item !== id);
    this.callbacks?.waiting?.([...this.waitingIds]);
    if (!this.waitingIds.length) {
      this.originBeat = this.held;
      this.originTime = this.ctx!.currentTime + 0.03;
      this.held = null;
    }
  }

  reset(): void { this.stop(); this.satisfied.clear(); this.originBeat = 0; this.ctx = undefined; }

  private clear(): void {
    this.unsubscribe?.(); this.unsubscribe = undefined;
    this.epoch = null;
    if (this.timer !== undefined) window.clearInterval(this.timer);
    if (this.frame !== undefined) window.cancelAnimationFrame(this.frame);
    this.timer = this.frame = undefined;
  }

  stop(): void {
    const epoch = this.epoch;
    if (epoch !== null && this.ctx) this.callbacks?.position(this.position());
    this.clear();
    this.ctx = undefined;
    if (epoch !== null && this.engine.isPlaybackCurrent(epoch)) this.engine.stopAll();
  }
}
