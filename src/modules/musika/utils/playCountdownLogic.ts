export const DEFAULT_COUNTDOWN_SECONDS = 3;

export type CountdownPhase = 'idle' | 'counting' | 'live';

export interface CountdownState {
  phase: CountdownPhase;
  remaining: number;
  focused: boolean;
}

export function createInitialCountdownState(): CountdownState {
  return {
    phase: 'idle',
    remaining: 0,
    focused: false,
  };
}

export function beginFocusCountdown(
  seconds: number = DEFAULT_COUNTDOWN_SECONDS
): CountdownState {
  const safeSeconds = Math.max(1, Math.min(5, Math.round(seconds)));
  return {
    phase: 'counting',
    remaining: safeSeconds,
    focused: true,
  };
}

export function stepCountdownState(state: CountdownState): CountdownState {
  if (state.phase !== 'counting') return state;
  if (state.remaining <= 1) {
    return {
      phase: 'live',
      remaining: 0,
      focused: state.focused,
    };
  }
  return {
    phase: 'counting',
    remaining: state.remaining - 1,
    focused: state.focused,
  };
}

export function skipToLiveState(state: CountdownState): CountdownState {
  return {
    phase: 'live',
    remaining: 0,
    focused: state.focused || true,
  };
}

export function exitFocusState(): CountdownState {
  return {
    phase: 'idle',
    remaining: 0,
    focused: false,
  };
}

export function getCountdownSubtitle(
  remaining: number,
  lang: 'es' | 'eu' | 'en'
): string {
  if (lang === 'eu') {
    if (remaining >= 3) return 'Prestatu… jarri eskuak eta adi pantailari';
    if (remaining === 2) return 'Hartu arnasa eta entzun pultsua';
    return 'Hasi goaz!';
  }
  if (lang === 'en') {
    if (remaining >= 3) return 'Get ready… hands in position';
    if (remaining === 2) return 'Eyes on the stage and feel the pulse';
    return 'Here we go!';
  }
  if (remaining >= 3) return 'Prepárate… coloca tus manos';
  if (remaining === 2) return 'Atento al escenario y siente el pulso';
  return '¡Vamos allá!';
}
