import { playBasqueAudio, stopBasqueAudio } from './basqueAudio';
let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  volume = 0.065,
  delaySec = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Audio feedback is optional
  }
}

export const euskaraSfx = {
  tap(enabled: boolean) {
    if (!enabled) return;
    playTone(392, 0.07, 'sine', 0.045, 0);
  },
  correct(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.11, 'triangle', 0.07, 0);
    playTone(659.25, 0.14, 'triangle', 0.075, 0.08);
  },
  retry(enabled: boolean) {
    if (!enabled) return;
    playTone(293.66, 0.14, 'sine', 0.055, 0);
  },
  victory(enabled: boolean) {
    if (!enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      playTone(n, 0.2, 'triangle', 0.075, idx * 0.09);
    });
  },
};

/** Optional Basque-only pronunciation. Other languages are not substitutes. */
export function speakBasqueText(text:string,enabled:boolean):void{
  if(enabled)playBasqueAudio(text);
}
export function stopBasqueSpeech():void{stopBasqueAudio();}
