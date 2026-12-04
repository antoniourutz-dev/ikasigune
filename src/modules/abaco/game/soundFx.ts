let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delaySec = 0,
  endFreq?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  } catch {
    // Audio playback is optional and fails silently in restricted environments
  }
}

export const gameSfx = {
  jump(muted: boolean) {
    if (muted) return;
    playTone(320, 0.14, 'triangle', 0.07, 0, 560);
  },
  success(muted: boolean) {
    if (muted) return;
    playTone(523.25, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.18, 'triangle', 0.09, 0.18);
  },
  pour(muted: boolean) {
    if (muted) return;
    playTone(380, 0.1, 'sine', 0.06, 0, 480);
  },
  step(muted: boolean) {
    if (muted) return;
    playTone(260, 0.06, 'sine', 0.04, 0, 300);
  },
  beacon(muted: boolean) {
    if (muted) return;
    playTone(440, 0.16, 'sine', 0.08, 0, 880);
    playTone(660, 0.2, 'triangle', 0.07, 0.08, 990);
  },
  gentleRetry(muted: boolean) {
    if (muted) return;
    playTone(280, 0.14, 'sine', 0.06, 0, 210);
  },
  launch(muted: boolean) {
    if (muted) return;
    playTone(190, 0.22, 'sawtooth', 0.055, 0, 620);
    playTone(340, 0.18, 'triangle', 0.05, 0.04, 740);
  },
  laser(muted: boolean) {
    if (muted) return;
    playTone(980, 0.18, 'sawtooth', 0.05, 0, 260);
    playTone(1320, 0.14, 'sine', 0.055, 0.03, 520);
  },
  impact(muted: boolean) {
    if (muted) return;
    playTone(150, 0.18, 'triangle', 0.09, 0, 55);
    playTone(587.33, 0.12, 'sine', 0.07, 0.04, 880);
  },
  combo(streak: number, muted: boolean) {
    if (muted) return;
    const base = 440 * Math.pow(1.06, Math.min(streak, 8));
    playTone(base, 0.11, 'triangle', 0.08, 0);
    playTone(base * 1.25, 0.14, 'triangle', 0.085, 0.07);
    if (streak >= 3) {
      playTone(base * 1.5, 0.18, 'sine', 0.09, 0.14);
    }
  },
  victory(muted: boolean) {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, 'triangle', 0.09, idx * 0.1);
    });
  },
};
