import { ActivityMetrics, ActivityProgress, ActivitySurface } from '../../../../campus/ui/ActivityUI';
import { activityStyles } from '../../../../campus/ui/activityStyles';
import { useMusicArena } from '../../games/musicSocial';
import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, Loader2, RotateCcw, Star } from 'lucide-react';
import { useI18n } from '../../i18n';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import { GameSocialHudContext,WorldTransition } from '../../../../guardians/game-ui/IkasiGameKit';
import { UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
import { getWorldName } from '../../../../guardians/worldThemes';
import { getContextualGuardianFeedback } from '../../../../guardians/guardianFeedback';
import type { LearningCategory } from '../../types/music';
import {
  audioEngine,
  getCatalogEntry,
  musikaAudioEngine,
  type AudioEngineSnapshot,
  type AudioInstrumentId,
} from '../../audio/audioEngine';

const activity=activityStyles('musica');

interface GameShellProps {
  title: string;
  subtitle?: string;
  /** Pedagogical skill category so Doinu gives rhythm/ear/theory/culture-specific feedback */
  skill?: LearningCategory;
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
  skill,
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
  const arena=useMusicArena(),socialHud=React.useContext(GameSocialHudContext);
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

  const worldName = getWorldName('musica', language);

  const stage = <ActivitySurface subject="musica" className="[@media(max-height:500px)]:p-1">{children}</ActivitySurface>;

  return (
    <div data-testid="music-activity-shell" className={summary ? "max-w-5xl mx-auto space-y-3" : "music-game-layout max-w-practice mx-auto min-w-0 space-y-3"}>
      {arena && socialHud && <div className="music-social-hud">{socialHud}</div>}
      {!arena && !summary && stage}
      <div className="music-game-tools min-w-0 space-y-3">
        {/* Subtle 2.5D Doinu Acoustic Amphitheater Context Banner */}
        <WorldTransition
          guardian="doinu"
          regionName={worldName}
          activityTitle={title}
          sceneSrc={UNIFIED_WORLD_SCENES.doinuAmphitheaterStage}
        />

        {/* Unified Doinu Sandstone & Copper Game HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FFFDF9] dark:bg-[#181410] px-3.5 py-2.5 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                audioEngine.stopAll();
                onExit();
              }}
              className={activity.secondary}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{arena?'Arena':t('games.backToGames')}</span>
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <GuardianAvatar guardian="doinu" size={34} className="hidden sm:inline-flex shrink-0" />
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 break-words">
                    {title}
                  </h1>
                  <span className="hidden xl:inline text-[11px] font-semibold text-[#965414] dark:text-[#F0B469] shrink-0">
                    · {worldName}
                  </span>
                </div>
                {subtitle && (
                  <p className="hidden md:block text-xs text-slate-600 dark:text-slate-400 truncate max-w-xl">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isDailyChallenge && (
              <span className="text-xs font-bold text-[#965414] dark:text-[#F0B469]">
                {t('home.dailyChallenge')}
              </span>
            )}
            {!arena&&<button
              type="button"
              onClick={() => {
                audioEngine.stopAll();
                onRestart();
              }}
              className={activity.secondary}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('games.restart')}</span>
            </button>}
          </div>
        </div>

        {/* Non-intrusive real sample loading indicator */}
        {loadingInstrument && (
          <div
            role="status"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#EBDCB8] dark:border-[#4A3822] bg-[#FAF1DF]/90 dark:bg-[#261D12] text-xs font-medium text-[#7A420E] dark:text-[#F0B469] tabular-nums"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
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
            className="flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-900 dark:text-rose-200"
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

        {/* Compact Config Toolbar */}
        {controls && !summary && !arena && (
          <div className="flex flex-wrap items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E]">
            {controls}
          </div>
        )}

        {/* Slim Sandstone & Copper Progress Bar */}
        {progressPct !== null && !summary && (
          <ActivityProgress subject="musica" label={t('games.questionOf',{current:Math.min((currentStep??0)+1,totalSteps??1),total:totalSteps??1})}
            completed={currentStep??0} total={totalSteps??1} detail={score!==undefined?<>{t('games.scoreLabel')}: {score}</>:undefined}/>
        )}
      </div>

      {/* Summary or Unified Sandstone Game Stage */}
      {summary ? (
        <ActivitySurface subject="musica" kind="result" className="text-center space-y-5">
          <div className="flex justify-center">
            <GuardianAvatar
              guardian="doinu"
              mood={summary.stars >= 2 ? 'celebrate' : 'encourage'}
              size={84}
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#965414] dark:text-[#F0B469]">
              {worldName}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              {t('games.roundComplete')}
            </h2>
            <ActivityMetrics subject="musica" metrics={[
              {label:t('games.scoreLabel'),value:`${summary.score} / ${summary.total}`,detail:`${Math.round(summary.score/Math.max(1,summary.total)*100)}%`,kind:'evidence'},
              {label:language==='eu'?'Saria':language==='en'?'Reward':'Recompensa',value:t('games.earnedXp',{xp:summary.xpEarned}),kind:'reward'},
            ]}/>
            <p
              data-testid="doinu-contextual-feedback"
              className="mx-auto max-w-md text-xs leading-relaxed text-[#965414] dark:text-[#F0B469]"
            >
              {getContextualGuardianFeedback({
                guardian: 'doinu',
                skill: skill ?? 'general',
                outcome:
                  summary.stars >= 2 ? 'success' : summary.stars === 1 ? 'partial' : 'retry',
                language,
              })}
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
              className={activity.primary}
            >
              {t('games.playAgain')}
            </button>
            <button
              type="button"
              onClick={onExit}
              className={activity.secondary}
            >
              {t('games.backToGames')}
            </button>
          </div>
        </ActivitySurface>
      ) : arena ? stage : null}
    </div>
  );
};
