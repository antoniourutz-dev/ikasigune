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

/**
 * Optional browser speech synthesis helper for Basque words/sentences.
 * Fails silently in headless browsers or when speechSynthesis is unavailable.
 */
export function speakBasqueText(text: string, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    // Only on-device voices: network voices (e.g. Chrome's "Google …" voices) would send
    // the learner's text to a third-party service.
    const voices = window.speechSynthesis.getVoices().filter((v) => v.localService);
    const euVoice = voices.find((v) => v.lang.toLowerCase().startsWith('eu'));
    const esVoice = voices.find((v) => v.lang.toLowerCase().startsWith('es'));
    const voice = euVoice ?? esVoice ?? voices[0];
    if (!voice) return;
    utterance.voice = voice;
    utterance.lang = euVoice ? euVoice.lang : 'eu-ES';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful silent fallback
  }
}

export function stopBasqueSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}
