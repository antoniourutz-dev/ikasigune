import { GameSocialHudContext } from '../../../../guardians/game-ui/IkasiGameKit';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FastForward, Minimize2, X } from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import {
  DEFAULT_COUNTDOWN_SECONDS,
  beginFocusCountdown,
  createInitialCountdownState,
  exitFocusState,
  getCountdownSubtitle,
  skipToLiveState,
  stepCountdownState,
  type CountdownState,
} from '../../utils/playCountdownLogic';

/** Subtle synthesized woodblock/metronome cue for 3-2-1 prep (non-blocking, safe if muted/unavailable). */
function playCountdownTick(stepRemaining: number): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = stepRemaining === 1 ? 880 : 660;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 180);
  } catch {
    // AudioContext blocked or unavailable in headless browser; countdown continues silently.
  }
}

interface UsePlayFocusCountdownOptions {
  /** Called automatically as soon as the 3-2-1 countdown reaches 0 or the user skips. */
  onBeginLive: () => void | Promise<void>;
  /** Called when the user cancels countdown or exits Focus Mode (should pause/stop). */
  onExitFocus: () => void;
  countdownSeconds?: number;
}

export function usePlayFocusCountdown({
  onBeginLive,
  onExitFocus,
  countdownSeconds = DEFAULT_COUNTDOWN_SECONDS,
}: UsePlayFocusCountdownOptions) {
  const [state, setState] = useState<CountdownState>(createInitialCountdownState);
  const timerRef = useRef<number | null>(null);
  const launchRef=useRef<number|null>(null);
  const mountedRef=useRef(true);
  const onBeginLiveRef = useRef(onBeginLive);
  const onExitFocusRef = useRef(onExitFocus);

  useEffect(() => {
    onBeginLiveRef.current = onBeginLive;
  }, [onBeginLive]);

  useEffect(() => {
    onExitFocusRef.current = onExitFocus;
  }, [onExitFocus]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(()=>{mountedRef.current=true;return()=>{mountedRef.current=false;clearTimer();if(launchRef.current!==null)window.clearTimeout(launchRef.current);};},[clearTimer]);

  const startFocusWithCountdown = useCallback(() => {
    clearTimer();
    const next = beginFocusCountdown(countdownSeconds);
    setState(next);
    playCountdownTick(next.remaining);

    timerRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.phase !== 'counting') {
          clearTimer();
          return prev;
        }
        const advanced = stepCountdownState(prev);
        if (advanced.phase === 'live') {
          clearTimer();
          launchRef.current=window.setTimeout(() => {
            if(mountedRef.current)void onBeginLiveRef.current();
          }, 0);
        } else {
          playCountdownTick(advanced.remaining);
        }
        return advanced;
      });
    }, 900);
  }, [clearTimer, countdownSeconds]);

  const skipCountdown = useCallback(() => {
    clearTimer();
    setState((prev) => skipToLiveState(prev));
    void onBeginLiveRef.current();
  }, [clearTimer]);

  const exitFocus = useCallback(() => {
    clearTimer();
    setState(exitFocusState());
    onExitFocusRef.current();
  }, [clearTimer]);

  const setFocusedOnly = useCallback(
    (focused: boolean) => {
      if (!focused) {
        clearTimer();
        setState((prev) =>
          !prev.focused && prev.phase === 'idle' && prev.remaining === 0
            ? prev
            : exitFocusState()
        );
      } else {
        setState((prev) => (prev.focused ? prev : { ...prev, focused: true }));
      }
    },
    [clearTimer]
  );

  // Escape exits expanded Focus Mode cleanly
  useEffect(() => {
    if (!state.focused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        exitFocus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.focused, exitFocus]);

  // Lock background scroll while in Focus Mode
  useEffect(() => {
    if (!state.focused || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [state.focused]);

  return React.useMemo(
    () => ({
      isFocused: state.focused,
      isCountingDown: state.phase === 'counting',
      countdownRemaining: state.remaining,
      startFocusWithCountdown,
      skipCountdown,
      exitFocus,
      setFocusedOnly,
    }),
    [
      state.focused,
      state.phase,
      state.remaining,
      startFocusWithCountdown,
      skipCountdown,
      exitFocus,
      setFocusedOnly,
    ]
  );
}

interface PlayFocusFrameProps {
  isFocused: boolean;
  isCountingDown: boolean;
  countdownRemaining: number;
  title: string;
  language: 'es' | 'eu' | 'en';
  onExitFocus: () => void;
  onSkipCountdown: () => void;
  /** Optional extra controls rendered in the top bar while expanded */
  focusHeaderControls?: React.ReactNode;
  children: React.ReactNode;
}

const LABELS = {
  es: {
    exit: 'Salir de enfoque',
    skip: 'Empezar ya',
    cancel: 'Cancelar',
    focusTag: 'Modo enfoque ampliado',
  },
  eu: {
    exit: 'Irten fokutik',
    skip: 'Hasi orain',
    cancel: 'Utzi',
    focusTag: 'Foku handitua',
  },
  en: {
    exit: 'Exit focus',
    skip: 'Start now',
    cancel: 'Cancel',
    focusTag: 'Expanded focus view',
  },
} as const;

export const PlayFocusFrame: React.FC<PlayFocusFrameProps> = ({
  isFocused,
  isCountingDown,
  countdownRemaining,
  title,
  language,
  onExitFocus,
  onSkipCountdown,
  focusHeaderControls,
  children,
}) => {
  const lbl = LABELS[language];
  const socialHud=React.useContext(GameSocialHudContext);

  if (!isFocused) {
    return <>{children}</>;
  }

  return (
    <div
      data-testid="play-focus-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col bg-[#FBF8F3] dark:bg-[#110E0B] p-3 sm:p-5 overflow-hidden"
    >
      {/* Clean Focus Top Bar */}
      <div className="mx-auto w-full max-w-7xl flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EBDCB8] dark:border-[#2E251B] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <GuardianAvatar guardian="doinu" size={32} className="shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
              {title}
            </h2>
            <p className="text-[11px] font-medium text-[#965414] dark:text-[#F0B469]">
              {lbl.focusTag}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {focusHeaderControls}
          <button
            type="button"
            data-testid="exit-focus-btn"
            onClick={onExitFocus}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#1A1510] text-slate-700 dark:text-slate-200 hover:bg-[#FAF3E6] dark:hover:bg-[#241C13] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lbl.exit}</span>
            <span className="hidden sm:inline text-[10px] font-mono text-slate-400">(Esc)</span>
          </button>
        </div>
      </div>

      {socialHud&&<div className="mx-auto w-full max-w-7xl shrink-0 pt-2">{socialHud}</div>}
      {/* Spacious Expanded Stage Container */}
      <div className="relative mx-auto w-full max-w-7xl flex-1 min-h-0 flex flex-col justify-center pt-3">
        <div className="relative w-full h-full flex flex-col justify-center">
          {children}

          {/* 3-2-1 Preparation Countdown Overlay */}
          {isCountingDown && (
            <div
              data-testid="play-countdown-overlay"
              role="status"
              aria-live="assertive"
              className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-[#16110C]/82 backdrop-blur-sm p-6 text-center text-[#FAF5EB]"
            >
              <div className="flex flex-col items-center gap-4 max-w-md">
                <GuardianAvatar guardian="doinu" mood="encourage" size={68} />

                <div
                  key={countdownRemaining}
                  data-testid="play-countdown-number"
                  className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-4 border-[#E6A84E] bg-[#B4691E]/25 text-5xl sm:text-6xl font-black tabular-nums text-[#FFF7E8] shadow-[0_0_32px_rgba(230,168,78,0.35)]"
                >
                  {countdownRemaining}
                </div>

                <p className="text-base sm:text-lg font-bold text-[#FFF7E8]">
                  {getCountdownSubtitle(countdownRemaining, language)}
                </p>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    data-testid="countdown-skip-btn"
                    onClick={onSkipCountdown}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <FastForward className="w-4 h-4" aria-hidden="true" />
                    <span>{lbl.skip}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="countdown-cancel-btn"
                    onClick={onExitFocus}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-[#FAF5EB] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>{lbl.cancel}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
