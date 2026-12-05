import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, Volume2, XCircle } from 'lucide-react';
import type { ClefType, GameLaunchConfig } from '../../types/music';
import {
  formatNoteName,
  generateMelodyDetectiveRound,
  type MelodyDetectiveRound,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const TOTAL_ROUNDS = 6;

export const MelodyDetectiveGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const { recordActivity } = useProgress();

  const [clef, setClef] = useState<ClefType>(config.clef ?? 'treble');
  const [level, setLevel] = useState<1 | 2 | 3>(config.level ?? 1);
  const [roundIdx, setRoundIdx] = useState(0);
  const [puzzle, setPuzzle] = useState<MelodyDetectiveRound>(() =>
    generateMelodyDetectiveRound(config.clef ?? 'treble', config.level ?? 1)
  );
  const [playingStep, setPlayingStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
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

  const restart = useCallback((nextClef: ClefType, nextLevel: 1 | 2 | 3) => {
    audioEngine.stopAll();
    setIsPlaying(false);
    setPlayingStep(-1);
    setRoundIdx(0);
    setScore(0);
    setPickedIndex(null);
    setSummary(null);
    mistakesRef.current = [];
    practicedRef.current = [];
    setPuzzle(generateMelodyDetectiveRound(nextClef, nextLevel));
  }, []);

  const playMelody = (which: 'sabotaged' | 'written') => {
    setIsPlaying(true);
    const notes = which === 'sabotaged' ? puzzle.playedNotes : puzzle.writtenNotes;
    audioEngine.playSequence(notes, 560, 'piano', {
      duration: '4n',
      onStep: (idx) => setPlayingStep(idx),
      onDone: () => {
        setPlayingStep(-1);
        setIsPlaying(false);
      },
    });
  };

  const isAnswered = pickedIndex !== null;
  const isCorrect = pickedIndex === puzzle.sabotagedIndex;

  const handlePick = (idx: number) => {
    if (isAnswered || summary) return;
    setPickedIndex(idx);

    const concept = {
      conceptKey: `detective:${clef}:L${level}`,
      labelKey: `${t('games.catalog.melody-detective.title')} (${t(`games.level${level}`)})`,
    };
    practicedRef.current.push(concept);

    if (idx === puzzle.sabotagedIndex) {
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
    setPlayingStep(-1);

    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const res = recordActivity({
        gameId: 'melody-detective',
        category: 'ear',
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
      setRoundIdx((i) => i + 1);
      setPickedIndex(null);
      setPuzzle(generateMelodyDetectiveRound(clef, level));
    }
  };

  const noteColors = isAnswered
    ? puzzle.writtenNotes.map((_, i) =>
        i === puzzle.sabotagedIndex ? '#e11d48' : '#059669'
      )
    : undefined;

  return (
    <GameShell
      title={t('games.catalog.melody-detective.title')}
      subtitle={t('detective.subtitle')}
      currentStep={roundIdx}
      totalSteps={TOTAL_ROUNDS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(clef, level)}
      summary={summary}
      controls={
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('games.clefLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['treble', 'bass'] as ClefType[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setClef(c);
                    restart(c, level);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    clef === c
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t(c === 'treble' ? 'games.clefTreble' : 'games.clefBass')}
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
                    restart(clef, lvl);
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
        {/* Written Score + Audio Playback Controls */}
        <div className="p-6 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-900/60 flex flex-col items-center gap-4">
          <div className="w-full max-w-md">
            <StaffScore
              clef={clef}
              timeSignature="4/4"
              notes={puzzle.writtenNotes}
              highlightIndex={playingStep}
              noteColors={noteColors}
              width={440}
              height={148}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={isPlaying}
              onClick={() => playMelody('sabotaged')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{t('detective.playSabotaged')}</span>
            </button>

            {isAnswered && (
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => playMelody('written')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{t('detective.playWritten')}</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Clickable Suspect Note Slots */}
        <div className="space-y-2.5">
          <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-300">
            {t('detective.pickPrompt')}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {puzzle.writtenNotes.map((note, idx) => {
              const isPlayingNow = playingStep === idx;
              const isSel = pickedIndex === idx;
              const isCulprit = idx === puzzle.sabotagedIndex;

              let cls =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-teal-500';
              if (isPlayingNow && !isAnswered) {
                cls =
                  'bg-violet-50 dark:bg-violet-950/60 border-violet-500 text-violet-900 dark:text-violet-100 scale-[1.02]';
              }
              if (isAnswered) {
                if (isCulprit) {
                  cls =
                    'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-100';
                } else if (isSel) {
                  cls =
                    'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-900 dark:text-amber-100';
                } else {
                  cls =
                    'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handlePick(idx)}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="inline-flex items-center gap-1 text-xs font-mono opacity-75">
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    {t('detective.noteSlot', { n: idx + 1 })}
                  </span>
                  <span className="text-lg font-display font-bold">
                    {formatNoteName(note, notation, true)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Verdict Banner */}
        {isAnswered && (
          <div
            className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <span className="text-sm font-semibold">
                {t(isCorrect ? 'detective.caseSolved' : 'detective.caseMissed', {
                  n: puzzle.sabotagedIndex + 1,
                  written: formatNoteName(
                    puzzle.writtenNotes[puzzle.sabotagedIndex],
                    notation,
                    true
                  ),
                  played: formatNoteName(
                    puzzle.playedNotes[puzzle.sabotagedIndex],
                    notation,
                    true
                  ),
                  dir: t(
                    puzzle.direction === 'higher'
                      ? 'detective.dirHigher'
                      : 'detective.dirLower'
                  ),
                })}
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
