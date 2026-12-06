import { musikaAudioEngine } from './MusikaAudioEngine';

export interface MetronomeOptions {
  bpm: number;
  beatsPerBar: 2 | 3 | 4 | 6;
  subdivision: 1 | 2 | 3;
  accentFirst: boolean;
  onBeat?: (beat: number, tick: number) => void;
  onStop?: () => void;
}

/** Timers only refill the queue; Web Audio determines when each click sounds. */
export class MusikaMetronome {
  private epoch: number | null = null;
  private unsubscribe: (() => void) | null = null;
  private timer: number | null = null;
  private raf: number | null = null;

  constructor(private engine = musikaAudioEngine) {}

  async start(options: MetronomeOptions): Promise<boolean> {
    this.stop();
    this.engine.stopAll();
    const epoch = this.engine.getPlaybackEpoch();
    this.epoch = epoch;
    this.unsubscribe = this.engine.onPlaybackCancelled(() => {
      this.clear();
      options.onStop?.();
    });
    try {
      const ctx = await this.engine.ensureStarted();
      if (this.epoch !== epoch || !this.engine.isPlaybackCurrent(epoch)) return false;
      const step = 60 / Math.max(40, Math.min(208, options.bpm)) / options.subdivision;
      const origin = ctx.currentTime + 0.05;
      let tick = 0;
      const visuals: { time: number; tick: number }[] = [];
      const refill = () => {
        if (ctx.state !== 'running') return;
        // After a long stall, skip missed ticks instead of playing a burst.
        if (origin + tick * step < ctx.currentTime) {
          tick = Math.ceil((ctx.currentTime - origin) / step);
        }
        while (origin + tick * step < ctx.currentTime + 0.1) {
          const time = origin + tick * step;
          const main = tick % options.subdivision === 0;
          const beat = Math.floor(tick / options.subdivision) % options.beatsPerBar;
          void this.engine.playClick(options.accentFirst && main && beat === 0, !main, time);
          if (main) visuals.push({ time, tick });
          tick++;
        }
      };
      const draw = () => {
        let latest: { time: number; tick: number } | undefined;
        while (visuals.length && visuals[0].time <= ctx.currentTime) latest = visuals.shift();
        if (latest) options.onBeat?.(
          Math.floor(latest.tick / options.subdivision) % options.beatsPerBar, latest.tick);
        this.raf = window.requestAnimationFrame(draw);
      };
      refill();
      this.timer = window.setInterval(refill, 25);
      this.raf = window.requestAnimationFrame(draw);
      return true;
    } catch {
      if (this.epoch === epoch) {
        this.stop();
        options.onStop?.();
      }
      return false;
    }
  }

  private clear(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.epoch = null;
    if (this.timer !== null) window.clearInterval(this.timer);
    if (this.raf !== null) window.cancelAnimationFrame(this.raf);
    this.timer = this.raf = null;
  }

  stop(): void {
    const epoch = this.epoch;
    this.clear();
    // An old component's cleanup must not stop its replacement.
    if (epoch !== null && this.engine.isPlaybackCurrent(epoch)) this.engine.stopAll();
  }
}
