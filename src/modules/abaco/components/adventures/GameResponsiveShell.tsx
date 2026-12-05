import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';

interface GameHudHeaderProps {
  backLabel: string;
  compactBackLabel?: string;
  eyebrow: string;
  eyebrowColorClass: string;
  title: string;
  borderClass?: string;
  muted: boolean;
  onToggleMute: () => void;
  onBackToMap: () => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  statsSlot?: ReactNode;
}

export function GameHudHeader({
  backLabel,
  compactBackLabel = 'Mapa',
  eyebrow,
  eyebrowColorClass,
  title,
  borderClass = 'border-slate-200',
  muted,
  onToggleMute,
  onBackToMap,
  isFocusMode,
  onToggleFocusMode,
  statsSlot,
}: GameHudHeaderProps) {
  return (
    <div
      className={`bg-white border ${borderClass} rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onBackToMap}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{compactBackLabel}</span>
          <span className="hidden sm:inline">{backLabel}</span>
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <GuardianAvatar guardian="ku" size={34} className="hidden sm:inline-flex shrink-0" />
          <div className="min-w-0">
            <div className={`text-[11px] sm:text-xs font-semibold truncate ${eyebrowColorClass}`}>
              {eyebrow} · Las montañas de Ku
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
              {title}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 ml-auto">
        {statsSlot && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono font-semibold tabular-nums">
            {statsSlot}
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            title={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            {muted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFocusMode}
            aria-label={isFocusMode ? 'Salir de pantalla completa' : 'Ampliar juego a pantalla completa'}
            title={isFocusMode ? 'Salir de pantalla completa' : 'Pantalla completa'}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            {isFocusMode ? (
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameStageFrameProps {
  children: (ctx: { isFocusMode: boolean; toggleFocusMode: () => void }) => ReactNode;
}

/**
 * Provides full-screen / focus-mode adaptation across desktop, tablet, and
 * mobile browsers (including iOS Safari and sandboxed iframes via CSS fallback).
 */
export function GameStageFrame({ children }: GameStageFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFocusMode(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!isFocusMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFocusMode(false);
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFocusMode]);

  const toggleFocusMode = useCallback(() => {
    setIsFocusMode((prev) => {
      const next = !prev;
      const el = containerRef.current;
      if (next && el && typeof el.requestFullscreen === 'function') {
        el.requestFullscreen().catch(() => {
          // Graceful CSS full-viewport fallback on iOS/restricted iframes
        });
      } else if (!next && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      return next;
    });
  }, []);

  return (
    <div
      ref={containerRef}
      data-game-focus={isFocusMode ? 'true' : 'false'}
      className={
        isFocusMode
          ? 'fixed inset-0 z-50 bg-[#F6F5F9] overflow-y-auto p-3 sm:p-5 pb-safe'
          : 'space-y-3 sm:space-y-5'
      }
    >
      <div className={isFocusMode ? 'max-w-5xl mx-auto space-y-3 sm:space-y-4' : 'space-y-3 sm:space-y-5'}>
        {children({ isFocusMode, toggleFocusMode })}
      </div>
    </div>
  );
}

interface GameVictoryModalProps {
  open: boolean;
  eyebrow: string;
  title: string;
  stars: 1 | 2 | 3;
  xpEarned: number;
  rewardTitle: string;
  accentHex: string;
  borderClass?: string;
  replayLabel?: string;
  onRestart: () => void;
  onBackToMap: () => void;
}

/**
 * Viewport-safe Victory Dialog so victory cards NEVER clip inside short
 * panoramic 2D canvases on mobile phones or landscape tablets.
 */
export function GameVictoryModal({
  open,
  eyebrow,
  title,
  stars,
  xpEarned,
  rewardTitle,
  accentHex,
  borderClass = 'border-amber-300',
  replayLabel = 'Jugar otra vez',
  onRestart,
  onBackToMap,
}: GameVictoryModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        className={`bg-white border ${borderClass} rounded-2xl p-5 sm:p-6 max-w-md w-full text-center space-y-4 shadow-2xl my-auto`}
      >
        <div className="flex justify-center">
          <GuardianAvatar guardian="ku" mood="celebrate" size={84} />
        </div>
        <div
          style={{ color: accentHex }}
          className="inline-flex items-center gap-1.5 text-xs font-bold"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          {eyebrow}
        </div>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          {title}
        </h3>
        <div
          className="flex items-center justify-center gap-2"
          role="img"
          aria-label={`${stars} de 3 estrellas`}
        >
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-8 h-8 ${
                n <= stars
                  ? 'text-amber-500 fill-amber-400'
                  : 'text-slate-200 fill-slate-100'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>
        <p className="text-sm text-slate-600">
          Ganaste <strong className="text-[#58527A]">+{xpEarned} XP</strong> y desbloqueaste el título{' '}
          <strong className="text-slate-900">{rewardTitle}</strong>.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {replayLabel}
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            style={{ backgroundColor: accentHex }}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white border-b-[3px] border-black/25 hover:brightness-105 active:border-b-0 active:translate-y-[2px] rounded-xl transition-all"
          >
            Volver al mapa
          </button>
        </div>
      </div>
    </div>
  );
}
