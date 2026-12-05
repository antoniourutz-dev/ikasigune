import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, Loader2, RotateCcw, Star, Trophy } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  audioEngine,
  getCatalogEntry,
  musikaAudioEngine,
  type AudioEngineSnapshot,
  type AudioInstrumentId,
} from '../../audio/audioEngine';

interface GameShellProps {
  title: string;
  subtitle?: string;
  currentStep?: number;
  totalSteps?: number;
  score?: number;
  onExit: () => void;
  onRestart: () => void;
  isDailyChallenge?: boolean;
  controls?: React.ReactNode;
  summary?: {
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
    extraDetails?: React.ReactNode;
  } | null;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  subtitle,
  currentStep,
  totalSteps,
  score,
  onExit,
  onRestart,
  isDailyChallenge,
  controls,
  summary,
  children,
}) => {
  const { t, language } = useI18n();
  const [audioSnap, setAudioSnap] = useState<AudioEngineSnapshot>(() =>
    musikaAudioEngine.getSnapshot()
  );

  useEffect(() => {
    const unsub = musikaAudioEngine.subscribe(setAudioSnap);
    return () => {
      unsub();
      audioEngine.stopAll();
    };
  }, []);

  const loadingInstrument = (
    Object.keys(audioSnap.instruments) as AudioInstrumentId[]
  ).find((id) => audioSnap.instruments[id]?.status === 'loading');

  const progressPct =
    currentStep !== undefined && totalSteps && totalSteps > 0
      ? Math.min(100, Math.round((currentStep / totalSteps) * 100))
      : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.stopAll();
              onExit();
            }}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t('games.backToGames')}</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isDailyChallenge && (
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              {t('home.dailyChallenge')}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.stopAll();
              onRestart();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t('games.restart')}</span>
          </button>
        </div>
      </div>

      {/* Non-intrusive sample loading indicator (only shown while downloading) */}
      {loadingInstrument && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/80 dark:bg-violet-950/40 text-xs font-medium text-violet-800 dark:text-violet-200 tabular-nums"
        >
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>
            {t('lab.audioLab.loadingNotice', {
              name: getCatalogEntry(loadingInstrument).name[language],
              pct: audioSnap.instruments[loadingInstrument].progress,
            })}
          </span>
        </div>
      )}

      {/* Honest Audio Load Error Alert (never silently fakes with oscillators) */}
      {audioSnap.lastError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-900 dark:text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <div>
              <p className="font-bold">{t('lab.audioLab.errorBannerTitle')}</p>
              <p className="mt-0.5">
                {audioSnap.lastError.message} {t('lab.audioLab.errorNoFallback')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => musikaAudioEngine.clearError()}
            className="font-semibold underline shrink-0 cursor-pointer"
          >
            {t('lab.audioLab.dismiss')}
          </button>
        </div>
      )}

      {/* Config toolbar */}
      {controls && !summary && (
        <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {controls}
        </div>
      )}

      {/* Progress bar */}
      {progressPct !== null && !summary && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
            <span>
              {t('games.questionOf', {
                current: Math.min((currentStep ?? 0) + 1, totalSteps ?? 1),
                total: totalSteps ?? 1,
              })}
            </span>
            {score !== undefined && (
              <span>
                {t('games.scoreLabel')}: <strong className="text-slate-900 dark:text-slate-100">{score}</strong>
              </span>
            )}
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-violet-700 dark:bg-violet-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Summary or Game Stage */}
      {summary ? (
        <section className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {t('games.roundComplete')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              {t('games.scoreLabel')}: {summary.score} / {summary.total} ·{' '}
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {t('games.earnedXp', { xp: summary.xpEarned })}
              </span>
            </p>
          </div>

          <div className="flex items-center justify-center gap-2" aria-label={`${summary.stars} / 3`}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-8 h-8 ${
                  n <= summary.stars
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-300 dark:text-slate-700'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>

          {summary.extraDetails && <div className="pt-2">{summary.extraDetails}</div>}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onRestart}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('games.playAgain')}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('games.backToGames')}
            </button>
          </div>
        </section>
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {children}
        </div>
      )}
    </div>
  );
};
