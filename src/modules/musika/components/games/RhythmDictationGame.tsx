import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, Trash2, Undo2, Volume2, XCircle } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import {
  blocksToRhythmEvents,
  generateRandomRhythmBlocks,
  getMeasureCapacity,
  RHYTHM_BLOCKS,
  type RhythmBlock,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const TOTAL_ROUNDS = 5;

export const RhythmDictationGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t } = useI18n();
  const { recordActivity } = useProgress();

  const [timeSig, setTimeSig] = useState<'2/4' | '3/4' | '4/4'>('4/4');
  const [level, setLevel] = useState<1 | 2 | 3>(config.level ?? 1);
  const [round, setRound] = useState(0);
  const [targetBlocks, setTargetBlocks] = useState<RhythmBlock[]>(() =>
    generateRandomRhythmBlocks('4/4', config.level ?? 1)
  );
  const [userBlocks, setUserBlocks] = useState<RhythmBlock[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [activeEventIdx, setActiveEventIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  const capacity = getMeasureCapacity(timeSig);
  const filledBeats = userBlocks.reduce((s, b) => s + b.beats, 0);
  const remainingBeats = Math.max(0, capacity - filledBeats);
  const isFull = Math.abs(remainingBeats) < 0.001;

  const targetEvents = useMemo(() => blocksToRhythmEvents(targetBlocks), [targetBlocks]);
  const userEvents = useMemo(() => blocksToRhythmEvents(userBlocks), [userBlocks]);

  const availableBlocks = useMemo(
    () =>
      RHYTHM_BLOCKS.filter((b) => {
        if (level === 1) return b.id === 'quarter' || b.id === 'two-eighths' || b.id === 'half';
        if (level === 2) return b.id !== 'dotted-quarter-eighth';
        return true;
      }),
    [level]
  );

  const isExactMatch = useMemo(() => {
    if (targetBlocks.length !== userBlocks.length) return false;
    return targetBlocks.every((b, idx) => b.id === userBlocks[idx].id);
  }, [targetBlocks, userBlocks]);

  const restart = useCallback(
    (nextSig: '2/4' | '3/4' | '4/4', nextLevel: 1 | 2 | 3) => {
      audioEngine.stopAll();
      setIsPlaying(false);
      setActiveEventIdx(-1);
      setRound(0);
      setScore(0);
      setChecked(false);
      setSummary(null);
      setUserBlocks([]);
      mistakesRef.current = [];
      practicedRef.current = [];
      setTargetBlocks(generateRandomRhythmBlocks(nextSig, nextLevel));
    },
    []
  );

  const playTarget = () => {
    setIsPlaying(true);
    audioEngine.playRhythmPattern(targetEvents, 84, {
      countInBeats: capacity,
      onDone: () => setIsPlaying(false),
    });
  };

  const playAttempt = () => {
    if (userEvents.length === 0) return;
    setIsPlaying(true);
    audioEngine.playRhythmPattern(userEvents, 84, {
      countInBeats: 0,
      onEventIndex: (idx) => setActiveEventIdx(idx),
      onDone: () => {
        setActiveEventIdx(-1);
        setIsPlaying(false);
      },
    });
  };

  const handleCheck = () => {
    if (!isFull || checked) return;
    setChecked(true);
    const concept = {
      conceptKey: `rhythm-dict:${timeSig}:L${level}`,
      labelKey: `${t('games.catalog.rhythm-dictation.title')} (${timeSig})`,
    };
    practicedRef.current.push(concept);
    if (isExactMatch) {
      setScore((s) => s + 1);
      audioEngine.playFeedback(true);
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  };

  const handleNext = () => {
    audioEngine.stopAll();
    setIsPlaying(false);
    setActiveEventIdx(-1);
    if (round + 1 >= TOTAL_ROUNDS) {
      const res = recordActivity({
        gameId: 'rhythm-dictation',
        category: 'rhythm',
        score,
        total: TOTAL_ROUNDS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
      });
      setSummary({
        score,
        total: TOTAL_ROUNDS,
        xpEarned: res.xpEarned,
        stars: res.stars,
      });
    } else {
      setRound((r) => r + 1);
      setChecked(false);
      setUserBlocks([]);
      setTargetBlocks(generateRandomRhythmBlocks(timeSig, level));
    }
  };

  return (
    <GameShell
      title={t('games.catalog.rhythm-dictation.title')}
      subtitle={t('rhythm.addBlocksHint')}
      currentStep={round}
      totalSteps={TOTAL_ROUNDS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(timeSig, level)}
      summary={summary}
      controls={
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('rhythm.timeSig')}:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['2/4', '3/4', '4/4'] as const).map((sig) => (
                <button
                  key={sig}
                  type="button"
                  onClick={() => {
                    setTimeSig(sig);
                    restart(sig, level);
                  }}
                  className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    timeSig === sig
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sig}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('games.levelLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {([1, 2, 3] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevel(lvl);
                    restart(timeSig, lvl);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    level === lvl
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t(`games.level${lvl}`)}
                </button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <div className="space-y-6">
        {/* Listen CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={playTarget}
              disabled={isPlaying}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{t('rhythm.listenPattern')}</span>
            </button>

            <button
              type="button"
              onClick={playAttempt}
              disabled={isPlaying || userEvents.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{t('rhythm.listenAttempt')}</span>
            </button>
          </div>

          <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            {t('rhythm.beatsFilled', { filled: filledBeats, expected: capacity })}
          </span>
        </div>

        {/* Constructed VexFlow Score */}
        <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="max-w-lg mx-auto">
            <StaffScore
              rhythmEvents={userEvents}
              timeSignature={timeSig}
              highlightIndex={activeEventIdx}
              width={480}
              height={130}
            />
          </div>

          {checked && !isExactMatch && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 text-center">
                {t('rhythm.solutionLabel')}
              </p>
              <div className="max-w-lg mx-auto">
                <StaffScore
                  rhythmEvents={targetEvents}
                  timeSignature={timeSig}
                  width={480}
                  height={125}
                />
              </div>
            </div>
          )}
        </div>

        {/* Rhythmic Block Palette */}
        {!checked && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              {availableBlocks.map((block) => {
                const disabled = block.beats > remainingBeats + 0.001;
                return (
                  <button
                    key={block.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setUserBlocks((prev) => [...prev, block])}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-amber-500 text-sm font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    {t(block.labelKey)}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={userBlocks.length === 0}
                  onClick={() => setUserBlocks((prev) => prev.slice(0, -1))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('rhythm.undoBlock')}</span>
                </button>
                <button
                  type="button"
                  disabled={userBlocks.length === 0}
                  onClick={() => setUserBlocks([])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('rhythm.clearMeasure')}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={!isFull}
                onClick={handleCheck}
                className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 text-white disabled:opacity-40 transition-colors cursor-pointer"
              >
                {t('games.checkAnswer')}
              </button>
            </div>
          </div>
        )}

        {checked && (
          <div
            className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
              isExactMatch
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            }`}
          >
            <div className="flex items-center gap-3">
              {isExactMatch ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              )}
              <span className="text-sm font-semibold">
                {isExactMatch
                  ? t('games.correctFeedback')
                  : t('rhythm.mismatchFeedback')}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 cursor-pointer"
            >
              <span>{t('games.nextQuestion')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
};
