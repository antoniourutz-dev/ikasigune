import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Lightbulb,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { GUARDIANS, type GuardianId, type GuardianMood } from '../guardianCatalog';
import { GuardianAvatar } from '../GuardianAvatar';
import { getGuardianGameTheme } from './gameThemeRegistry';

/* -------------------------------------------------------------------------- */
/* 1. WorldTransition — Scenic breadcrumb linking Map Region → Landmark Game  */
/* -------------------------------------------------------------------------- */
export interface WorldTransitionProps {
  guardian: GuardianId;
  regionName: string;
  landmarkName?: string;
  activityTitle?: string;
  backdropSrc?: string;
  sceneSrc?: string;
}

export function WorldTransition({
  guardian,
  regionName,
  landmarkName,
  activityTitle,
  backdropSrc,
  sceneSrc,
}: WorldTransitionProps) {
  const theme = getGuardianGameTheme(guardian);
  const src = backdropSrc ?? sceneSrc ?? theme.defaultBackdropSrc;
  const resolvedLandmark = landmarkName ?? activityTitle ?? '';
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      data-testid={`world-transition-${guardian}`}
      className={`relative overflow-hidden rounded-2xl border ${theme.borderClass} ${theme.softSurfaceClass}`}
    >
      {!imgErr && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/92 via-[#FFFDF9]/82 to-[#FFFDF9]/65 dark:from-[#121914]/92 dark:via-[#121914]/84 dark:to-[#121914]/68"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className={`h-3.5 w-3.5 shrink-0 ${theme.textAccentClass}`} aria-hidden="true" />
          <span className={`font-bold ${theme.textAccentClass} truncate`}>{regionName}</span>
          {resolvedLandmark && (
            <>
              <span aria-hidden="true" className="text-slate-400">
                /
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">{resolvedLandmark}</span>
            </>
          )}
        </div>
        <span className="hidden sm:inline text-[11px] font-medium text-slate-600 dark:text-slate-300">
          {theme.worldLabel} · {GUARDIANS[guardian].name}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. GameShell — Unified Responsive Stage Wrapper with Fullscreen Focus Mode */
/* -------------------------------------------------------------------------- */
/** Optional HUD rendered inside the game shell, including fullscreen. */
export const GameSocialHudContext=React.createContext<ReactNode>(null);

export interface GameShellProps {
  guardian: GuardianId;
  children: (ctx: { isFocusMode: boolean; toggleFocusMode: () => void }) => ReactNode;
  className?: string;
}

export function GameShell({ guardian, children, className = '' }: GameShellProps) {
  const theme = getGuardianGameTheme(guardian);
  const socialHud=React.useContext(GameSocialHudContext);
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
          // Graceful CSS full-viewport fallback inside sandboxed iframes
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
      data-game-shell={guardian}
      data-game-focus={isFocusMode ? 'true' : 'false'}
      className={
        isFocusMode
          ? `fixed inset-0 z-50 ${theme.focusBgClass} overflow-y-auto p-3 sm:p-5 pb-safe`
          : `space-y-3 sm:space-y-4 ${className}`
      }
    >
      <div
        className={
          isFocusMode ? 'max-w-5xl mx-auto space-y-3 sm:space-y-4' : 'space-y-3 sm:space-y-4'
        }
      >
        {socialHud}
        {children({ isFocusMode, toggleFocusMode })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. GameHUD — Unified Top Bar Across All Math, Euskara & Music Games        */
/* -------------------------------------------------------------------------- */
export interface GameHUDProps {
  guardian: GuardianId;
  title: string;
  regionLabel?: string;
  eyebrow?: string;
  backLabel: string;
  compactBackLabel?: string;
  onBack: () => void;
  onRestart?: () => void;
  restartLabel?: string;
  muted?: boolean;
  onToggleMute?: () => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  statsSlot?: ReactNode;
}

export function GameHUD({
  guardian,
  title,
  regionLabel,
  eyebrow,
  backLabel,
  compactBackLabel = 'Mapa',
  onBack,
  onRestart,
  restartLabel = 'Reiniciar',
  muted,
  onToggleMute,
  isFocusMode,
  onToggleFocusMode,
  statsSlot,
}: GameHUDProps) {
  const theme = getGuardianGameTheme(guardian);
  const socialHud=React.useContext(GameSocialHudContext);
  const resolvedEyebrow = regionLabel ?? eyebrow ?? theme.worldLabel;

  return (
    <header
      data-testid={`game-hud-${guardian}`}
      className={`${theme.cardBgClass} border ${theme.borderClass} rounded-2xl px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-[0_6px_22px_-16px_rgba(15,23,42,0.28)]`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 ${theme.softSurfaceClass} hover:brightness-95 border ${theme.borderClass} rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{compactBackLabel}</span>
          <span className="hidden sm:inline">{socialHud?'Salir de Arena':backLabel}</span>
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <GuardianAvatar guardian={guardian} size={34} className="hidden sm:inline-flex shrink-0" />
          <div className="min-w-0">
            <p className={`text-[11px] sm:text-xs font-semibold truncate ${theme.textAccentClass}`}>
              {resolvedEyebrow}
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight truncate">
              {title}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ml-auto">
        {statsSlot && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {statsSlot}
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {onRestart && !socialHud && (
            <button
              type="button"
              onClick={onRestart}
              aria-label={restartLabel}
              title={restartLabel}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-xl border ${theme.borderClass} ${theme.softSurfaceClass} hover:brightness-95 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all whitespace-nowrap cursor-pointer`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{restartLabel}</span>
            </button>
          )}

          {onToggleMute && (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              title={muted ? 'Activar sonido' : 'Silenciar sonido'}
              className={`inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-xl border ${theme.borderClass} ${theme.softSurfaceClass} hover:brightness-95 text-slate-700 dark:text-slate-200 transition-all cursor-pointer`}
            >
              {muted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}

          {onToggleFocusMode && (
            <button
              type="button"
              onClick={onToggleFocusMode}
              aria-label={
                isFocusMode ? 'Salir de pantalla completa' : 'Ampliar juego a pantalla completa'
              }
              title={isFocusMode ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className={`inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-xl border ${theme.borderClass} ${theme.softSurfaceClass} hover:brightness-95 text-slate-700 dark:text-slate-200 transition-all cursor-pointer`}
            >
              {isFocusMode ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. GameProgress — Unified Step/Progress Bar                                */
/* -------------------------------------------------------------------------- */
export interface GameProgressProps {
  guardian: GuardianId;
  current: number;
  total: number;
  label?: string;
  rightText?: string;
}

export function GameProgress({
  guardian,
  current,
  total,
  label,
  rightText,
}: GameProgressProps) {
  const theme = getGuardianGameTheme(guardian);
  const safeTotal = Math.max(1, total);
  const pct = Math.min(100, Math.max(0, Math.round((current / safeTotal) * 100)));

  return (
    <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
      {label && <span className="shrink-0">{label}</span>}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progreso del reto'}
        className={`h-2 flex-1 rounded-full ${theme.softSurfaceClass} overflow-hidden border ${theme.borderClass}`}
      >
        <div
          className={`h-full ${theme.progressFillClass} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {rightText && <span className={`shrink-0 font-bold ${theme.textAccentClass}`}>{rightText}</span>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. GameScene — Sculpted 2.5D Stage Container                               */
/* -------------------------------------------------------------------------- */
export interface GameSceneProps {
  guardian: GuardianId;
  backdropSrc?: string;
  backdropAlt?: string;
  aspectClass?: string;
  children: ReactNode;
  className?: string;
}

export function GameScene({
  guardian,
  backdropSrc,
  backdropAlt = '',
  aspectClass = 'min-h-[200px]',
  children,
  className = '',
}: GameSceneProps) {
  const theme = getGuardianGameTheme(guardian);
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border ${theme.borderClass} ${theme.softSurfaceClass} shadow-xs ${aspectClass} ${className}`}
    >
      {backdropSrc && !imgErr && (
        <img
          src={backdropSrc}
          alt={backdropAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      )}
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. GuardianCompanion & GameFeedback — Expressive Guidance Strip            */
/* -------------------------------------------------------------------------- */
export interface GuardianCompanionProps {
  guardian: GuardianId;
  mood?: GuardianMood | 'neutral';
  message?: string;
  text?: string;
  title?: string;
  tone?: 'neutral' | 'success' | 'retry';
  kind?: 'info' | 'success' | 'retry';
  actionSlot?: ReactNode;
}

export function GuardianCompanion({
  guardian,
  mood = 'idle',
  message,
  text,
  title,
  tone,
  kind,
  actionSlot,
}: GuardianCompanionProps) {
  const theme = getGuardianGameTheme(guardian);
  const name = GUARDIANS[guardian].name;
  const resolvedTone =
    tone ?? (kind === 'success' ? 'success' : kind === 'retry' ? 'retry' : 'neutral');
  const resolvedText = message ?? text ?? '';
  const resolvedMood: GuardianMood =
    resolvedTone === 'success' ? 'celebrate' : mood === 'neutral' ? 'idle' : mood;

  const toneClasses =
    resolvedTone === 'success'
      ? 'bg-[#EEF7F1] dark:bg-[#13261B] border-[#BBE0C8] dark:border-[#2B5A3E] text-[#17462B] dark:text-[#A7F3D0]'
      : resolvedTone === 'retry'
        ? 'bg-[#FDF5E7] dark:bg-[#291F12] border-[#EBD1A7] dark:border-[#5C4422] text-[#6B3E0E] dark:text-[#FDE68A]'
        : `${theme.softSurfaceClass} ${theme.borderClass} text-slate-800 dark:text-slate-100`;

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${toneClasses}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <GuardianAvatar
          guardian={guardian}
          mood={resolvedMood}
          size={36}
          className="shrink-0"
        />
        <p className="min-w-0">
          <strong className="font-bold">{title ? `${title} · ` : `${name}: `}</strong>
          {resolvedText}
        </p>
      </div>
      {actionSlot && <div className="shrink-0 self-end sm:self-center">{actionSlot}</div>}
    </div>
  );
}

export const GameFeedback = GuardianCompanion;

/* -------------------------------------------------------------------------- */
/* 7. HintPanel — Toggleable Pedagogical Hint Guided by Guardian              */
/* -------------------------------------------------------------------------- */
export interface HintPanelProps {
  guardian: GuardianId;
  open: boolean;
  label?: string;
  title?: string;
  hint: string;
}

export function HintPanel({
  guardian,
  open,
  label,
  title: titleProp,
  hint,
}: HintPanelProps) {
  if (!open) return null;
  const theme = getGuardianGameTheme(guardian);
  const resolvedTitle = label ?? titleProp ?? `Pista de ${GUARDIANS[guardian].name}`;

  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${theme.hintBgClass} ${theme.hintBorderClass} ${theme.hintTextClass}`}
    >
      <Lightbulb className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      <p>
        <strong className="font-bold">{resolvedTitle}:</strong> {hint}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. AnswerOption — Sculpted Tactile Option Button (Dual-Coded)              */
/* -------------------------------------------------------------------------- */
export interface AnswerOptionProps {
  guardian: GuardianId;
  label: ReactNode;
  shortcut?: string;
  indexLabel?: string;
  state?: 'idle' | 'correct' | 'wrong' | 'incorrect' | 'muted';
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

export function AnswerOption({
  guardian,
  label,
  shortcut,
  indexLabel,
  state = 'idle',
  disabled = false,
  onClick,
  className = '',
}: AnswerOptionProps) {
  const theme = getGuardianGameTheme(guardian);
  const resolvedShortcut = shortcut ?? indexLabel;
  const isWrong = state === 'wrong' || state === 'incorrect';

  let visual = `${theme.cardBgClass} ${theme.borderClass} text-slate-900 dark:text-slate-100 hover:brightness-[0.98] dark:hover:brightness-110 border-b-[3px] active:border-b active:translate-y-[2px]`;
  if (state === 'correct') {
    visual = 'bg-[#ECF7F0] dark:bg-[#13291C] border-[#4A9E6B] text-[#17462B] dark:text-[#A7F3D0] ring-2 ring-[#4A9E6B]/20';
  } else if (isWrong) {
    visual = 'bg-[#FDF1F0] dark:bg-[#2E1618] border-[#D96B62] text-[#7A271E] dark:text-[#FECDD3] ring-1 ring-[#D96B62]/30';
  } else if (state === 'muted') {
    visual = 'bg-stone-50 dark:bg-slate-900/60 border-stone-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[52px] px-3.5 py-2.5 rounded-2xl border-2 font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${visual} ${className}`}
    >
      <span className="flex items-center gap-2 min-w-0 text-left">
        {resolvedShortcut && (
          <span className="hidden sm:inline font-mono text-xs font-bold text-slate-400 shrink-0">
            [{resolvedShortcut}]
          </span>
        )}
        <span className="leading-snug">{label}</span>
      </span>
      {state === 'correct' && (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2E7D4F] dark:text-emerald-400" aria-hidden="true" />
      )}
      {isWrong && (
        <XCircle className="h-5 w-5 shrink-0 text-[#C84B42] dark:text-rose-400" aria-hidden="true" />
      )}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. GameControls — Unified Action Bar                                       */
/* -------------------------------------------------------------------------- */
export interface GameControlsProps {
  children: ReactNode;
  className?: string;
}

export function GameControls({ children, className = '' }: GameControlsProps) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2.5 ${className}`}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10. GameResults — Unified Completion / Victory Dialog or Inline Card       */
/* -------------------------------------------------------------------------- */
export interface GameResultsProps {
  guardian: GuardianId;
  open?: boolean;
  mode?: 'modal' | 'inline';
  eyebrow?: string;
  title: string;
  subtitle?: string;
  stars: 0 | 1 | 2 | 3;
  xpEarned: number;
  rewardTitle?: string;
  /** Completed challenges text separated from attempt accuracy (e.g. "6 de 6 retos") */
  challengesSummary?: string;
  /** Honest attempt-based accuracy summary (e.g. "Precisión: 86% (6/7 intentos)") */
  accuracySummary?: string;
  /** Context-aware pedagogical message from the guardian */
  guardianMessage?: string;
  replayLabel?: string;
  restartLabel?: string;
  backLabel?: string;
  extraDetails?: ReactNode;
  extra?: ReactNode;
  onRestart: () => void;
  onBack: () => void;
}

export function GameResults({
  guardian,
  open = true,
  mode = 'modal',
  eyebrow,
  title,
  subtitle,
  stars,
  xpEarned,
  rewardTitle,
  challengesSummary,
  accuracySummary,
  guardianMessage,
  replayLabel,
  restartLabel,
  backLabel = 'Volver al mapa',
  extraDetails,
  extra,
  onRestart,
  onBack,
}: GameResultsProps) {
  if (!open) return null;
  const theme = getGuardianGameTheme(guardian);
  const resolvedReplayLabel = replayLabel ?? restartLabel ?? 'Jugar otra vez';
  const resolvedExtra = extraDetails ?? extra;

  const card = (
    <div
      data-testid={`game-results-${guardian}`}
      className={`${theme.cardBgClass} border ${theme.borderClass} rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl ${
        mode === 'modal' ? 'max-w-md w-full my-auto' : 'w-full'
      }`}
    >
      <div className="flex justify-center">
        <GuardianAvatar
          guardian={guardian}
          mood={stars >= 2 ? 'celebrate' : 'encourage'}
          size={88}
        />
      </div>

      {eyebrow && (
        <div
          className={`inline-flex items-center gap-1.5 text-xs font-bold ${theme.textAccentClass}`}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        {subtitle && <p className="text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={onRestart}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 ${theme.softSurfaceClass} hover:brightness-95 border ${theme.borderClass} rounded-xl transition-all cursor-pointer`}
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{resolvedReplayLabel}</span>
        </button>
        <button
          type="button"
          onClick={onBack}
          style={{ backgroundColor: theme.accentHex }}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white border-b-[3px] border-black/20 hover:brightness-105 active:border-b-0 active:translate-y-[2px] rounded-xl transition-all cursor-pointer"
        >
          <span>{backLabel}</span>
        </button>
      </div>

      <div
        className="flex items-center justify-center gap-2"
        aria-label={`${stars} de 3 estrellas`}
      >
        {[1, 2, 3].map((n) => (
          <Star
            key={n}
            className={`w-8 h-8 ${
              n <= stars ? 'text-amber-500 fill-amber-400' : 'text-stone-200 dark:text-slate-700 fill-stone-100 dark:fill-slate-800'
            }`}
            aria-hidden="true"
          />
        ))}
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-200 tabular-nums">
        <strong className={theme.textAccentClass}>+{xpEarned} XP</strong>
        {rewardTitle && (
          <>
            {' '}
            · <strong className="text-slate-900 dark:text-slate-100">{rewardTitle}</strong>
          </>
        )}
      </p>

      {(challengesSummary || accuracySummary) && (
        <div
          data-testid="game-results-metrics"
          className={`rounded-2xl border ${theme.borderClass} ${theme.softSurfaceClass} px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200 space-y-0.5 tabular-nums`}
        >
          {challengesSummary && (
            <p className="font-semibold text-slate-900 dark:text-slate-100">{challengesSummary}</p>
          )}
          {accuracySummary && <p className="text-slate-600 dark:text-slate-300">{accuracySummary}</p>}
        </div>
      )}

      {guardianMessage && (
        <p
          data-testid="game-results-guardian-message"
          className={`mx-auto max-w-sm text-xs leading-relaxed font-medium ${theme.textAccentClass}`}
        >
          {guardianMessage}
        </p>
      )}

      {resolvedExtra && <div className="pt-1">{resolvedExtra}</div>}


    </div>
  );

  if (mode === 'inline') {
    return card;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      {card}
    </div>
  );
}
