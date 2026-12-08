import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import {
  generateMeasureSurgeonPuzzle,
  getMeasureCapacity,
  MEASURE_PUZZLE_FIGURES,
  type MeasureSurgeonPuzzle,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const TOTAL_ROUNDS = 6;

export const MeasureSurgeonGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t } = useI18n();
  const { recordActivity } = useProgress();

  const [mode, setMode] = useState<'complete-bar' | 'identify-meter'>(
    config.surgeonMode ?? 'complete-bar'
  );
  const [level, setLevel] = useState<1 | 2 | 3>(config.level ?? 1);
  const [roundIdx, setRoundIdx] = useState(0);
  const [puzzle, setPuzzle] = useState<MeasureSurgeonPuzzle>(() =>
    generateMeasureSurgeonPuzzle(config.surgeonMode ?? 'complete-bar', config.level ?? 1)
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeBeatIdx, setActiveBeatIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  useEffect(() => () => audioEngine.stopAll(), []);

  useEffect(() => audioEngine.subscribe((snapshot) => {
    if (snapshot.muted) { setIsPlaying(false); setActiveBeatIdx(-1); }
  }), []);

  const restart = useCallback(
    (nextMode: 'complete-bar' | 'identify-meter', nextLevel: 1 | 2 | 3) => {
      audioEngine.stopAll();
      setIsPlaying(false);
      setActiveBeatIdx(-1);
      setRoundIdx(0);
      setScore(0);
      setSelectedId(null);
      setSummary(null);
      mistakesRef.current = [];
      practicedRef.current = [];
      setPuzzle(generateMeasureSurgeonPuzzle(nextMode, nextLevel));
    },
    []
  );

  const isAnswered = selectedId !== null;
  const isCorrect = selectedId === puzzle.correctOptionId;

  const playEvents = (repaired: boolean) => {
    setIsPlaying(true);
    const evs = repaired ? puzzle.repairedEvents : puzzle.existingEvents;
    audioEngine.playRhythmPattern(evs, 88, {
      countInBeats: 0,
      onEventIndex: (idx) => setActiveBeatIdx(idx),
      onDone: () => {
        setActiveBeatIdx(-1);
        setIsPlaying(false);
      },
    });
  };

  const handleSelect = (optId: string) => {
    if (isAnswered || summary) return;
    setSelectedId(optId);

    const concept = {
      conceptKey: `surgeon:${mode}:${puzzle.timeSignature}`,
      labelKey: `${t('games.catalog.measure-surgeon.title')} (${puzzle.timeSignature})`,
    };
    practicedRef.current.push(concept);

    if (optId === puzzle.correctOptionId) {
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
    setActiveBeatIdx(-1);

    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const res = recordActivity({
        gameId: 'measure-surgeon',
        category: 'rhythm',
        score,
        total: TOTAL_ROUNDS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        doinuCapture: {level},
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
      setRoundIdx((i) => i + 1);
      setSelectedId(null);
      setPuzzle(generateMeasureSurgeonPuzzle(mode, level));
    }
  };

  const capacity = getMeasureCapacity(puzzle.timeSignature);
  const existingBeats = puzzle.existingEvents.reduce((s, e) => s + e.beats, 0);
  const filledPct = Math.min(100, Math.round((existingBeats / capacity) * 100));

  const optionLabel = (id: string) => {
    if (mode === 'identify-meter') return id;
    const fig = MEASURE_PUZZLE_FIGURES.find((f) => f.id === id);
    return fig ? t(fig.labelKey) : id;
  };

  const displayedEvents = isAnswered ? puzzle.repairedEvents : puzzle.existingEvents;
  const displayedTimeSig =
    mode === 'identify-meter' && !isAnswered ? undefined : puzzle.timeSignature;
  const noteColors =
    isAnswered && mode === 'complete-bar'
      ? puzzle.repairedEvents.map((_, idx) =>
          idx === puzzle.repairedEvents.length - 1 ? '#059669' : undefined
        )
      : undefined;

  return (
    <GameShell
      title={t('games.catalog.measure-surgeon.title')}
      subtitle={
        mode === 'complete-bar'
          ? t('surgeon.completePrompt', { ts: puzzle.timeSignature })
          : t('surgeon.meterPrompt')
      }
      skill="rhythm"
      currentStep={roundIdx}
      totalSteps={TOTAL_ROUNDS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(mode, level)}
      summary={summary}
      controls={
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
              {t('surgeon.modeLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
              {([
                { id: 'complete-bar' as const, label: t('surgeon.modeComplete') },
                { id: 'identify-meter' as const, label: t('surgeon.modeMeter') },
              ]).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    restart(m.id, level);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mode === m.id
                      ? 'bg-[#B4691E] text-white shadow-xs'
                      : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
              {t('games.levelLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
              {([1, 2, 3] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevel(lvl);
                    restart(mode, lvl);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    level === lvl
                      ? 'bg-[#B4691E] text-white shadow-xs'
                      : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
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
      <div className="music-question-layout">
        {/* VexFlow Rhythm Score + Capacity Bar */}
        <div className="p-6 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 space-y-4">
          <div className="max-w-lg mx-auto">
            <StaffScore
              rhythmEvents={displayedEvents}
              timeSignature={displayedTimeSig}
              highlightIndex={activeBeatIdx}
              noteColors={noteColors}
              width={480}
              height={136}
            />
          </div>

          {mode === 'complete-bar' && (
            <div className="max-w-md mx-auto space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                <span>
                  {t('rhythm.timeSig')}: <strong className="text-slate-900 dark:text-slate-100">{puzzle.timeSignature}</strong>
                </span>
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  {isAnswered
                    ? t('surgeon.repairedMsg', { total: capacity, ts: puzzle.timeSignature })
                    : t('surgeon.missingGap', { beats: puzzle.missingBeats })}
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#EFE2CC] dark:bg-[#3A2B1D] overflow-hidden flex">
                <div
                  className="h-full bg-[#B4691E] transition-all"
                  style={{ width: `${isAnswered ? 100 : filledPct}%` }}
                />
                {!isAnswered && (
                  <div
                    className="h-full bg-[#E69F38]/40 border-l-2 border-dashed border-[#B4691E]"
                    style={{ width: `${100 - filledPct}%` }}
                  />
                )}
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <button
              type="button"
              disabled={isPlaying}
              onClick={() => playEvents(isAnswered || mode === 'identify-meter')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#B4691E] hover:bg-[#965414] text-white disabled:opacity-60 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {isAnswered && mode === 'complete-bar'
                  ? t('surgeon.hearRepaired')
                  : t('surgeon.hearPhrase')}
              </span>
            </button>
          </div>
        </div>

        {/* Answer Options */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {puzzle.optionIds.map((optId) => {
            const isSel = selectedId === optId;
            const isRight = optId === puzzle.correctOptionId;
            let cls =
              'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-amber-500';
            if (isAnswered) {
              if (isRight) {
                cls =
                  'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
              } else if (isSel) {
                cls =
                  'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
              } else {
                cls =
                  'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400';
              }
            }

            return (
              <button
                key={optId}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(optId)}
                className={`py-4 px-3 rounded-xl border-2 text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                  mode === 'identify-meter' ? 'font-mono text-lg' : ''
                } ${cls}`}
              >
                {optionLabel(optId)}
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {isAnswered && (
          <div
            className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            }`}
          >
            <div className="flex items-center gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span className="text-sm font-semibold">
                {isCorrect
                  ? t('games.correctFeedback')
                  : t('games.incorrectFeedback', {
                      answer: optionLabel(puzzle.correctOptionId),
                    })}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#B4691E] hover:bg-[#965414] text-white cursor-pointer"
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
