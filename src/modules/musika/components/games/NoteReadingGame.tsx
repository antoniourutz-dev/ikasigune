import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { ClefType, GameLaunchConfig, MusicalNote, PitchClass } from '../../types/music';
import {
  formatNoteName,
  formatPitchClass,
  getNotePoolForClef,
  noteKeyId,
  PITCH_CLASSES,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const TOTAL_QUESTIONS = 8;

function pickRandomNote(pool: MusicalNote[], prevId?: string): MusicalNote {
  const candidates = prevId ? pool.filter((n) => noteKeyId(n) !== prevId) : pool;
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(Math.random() * list.length)];
}

export const NoteReadingGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const { recordActivity } = useProgress();

  const [clef, setClef] = useState<ClefType>(config.clef ?? 'treble');
  const [level, setLevel] = useState<1 | 2 | 3>(config.level ?? 1);

  const pool = useMemo(() => getNotePoolForClef(clef, level), [clef, level]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentNote, setCurrentNote] = useState<MusicalNote>(() => pickRandomNote(pool));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  const startFresh = useCallback(
    (nextClef: ClefType, nextLevel: 1 | 2 | 3) => {
      const nextPool = getNotePoolForClef(nextClef, nextLevel);
      setQuestionIndex(0);
      setScore(0);
      setSelectedAnswer(null);
      setSummary(null);
      mistakesRef.current = [];
      practicedRef.current = [];
      setCurrentNote(pickRandomNote(nextPool));
    },
    []
  );

  // Build answer choices: natural pitch classes for level 1-2, plus matching accidental options for level 3
  const answerOptions = useMemo(() => {
    if (level < 3) {
      return PITCH_CLASSES.map((pc) => ({
        key: pc,
        pitchClass: pc,
        accidental: '' as const,
        label: formatPitchClass(pc, notation),
      }));
    }
    const base = PITCH_CLASSES.map((pc) => ({
      key: `${pc}`,
      pitchClass: pc,
      accidental: '' as const,
      label: formatPitchClass(pc, notation),
    }));
    const accidentals: { pc: PitchClass; acc: '#' | 'b' }[] = [
      { pc: 'C', acc: '#' },
      { pc: 'F', acc: '#' },
      { pc: 'G', acc: '#' },
      { pc: 'E', acc: 'b' },
      { pc: 'B', acc: 'b' },
    ];
    return [
      ...base,
      ...accidentals.map((a) => ({
        key: `${a.pc}${a.acc}`,
        pitchClass: a.pc,
        accidental: a.acc,
        label: formatPitchClass(a.pc, notation, a.acc),
      })),
    ];
  }, [level, notation]);

  const expectedKey = `${currentNote.pitchClass}${currentNote.accidental}`;
  const isAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === expectedKey;

  const handleAnswer = useCallback(
    (optionKey: string) => {
      if (isAnswered || summary) return;
      setSelectedAnswer(optionKey);

      const concept = {
        conceptKey: `note:${clef}:${noteKeyId(currentNote)}`,
        labelKey: `${formatNoteName(currentNote, notation, true)} (${t(
          clef === 'treble'
            ? 'games.clefTreble'
            : clef === 'bass'
              ? 'games.clefBass'
              : 'games.clefAlto'
        )})`,
      };
      practicedRef.current.push(concept);

      const ok = optionKey === expectedKey;
      if (ok) {
        setScore((s) => s + 1);
        audioEngine.playNote(currentNote, '4n', 'piano');
      } else {
        mistakesRef.current.push(concept);
        audioEngine.playFeedback(false);
      }
    },
    [isAnswered, summary, clef, currentNote, notation, t, expectedKey]
  );

  const handleNext = useCallback(() => {
    audioEngine.stopAll();
    if (questionIndex + 1 >= TOTAL_QUESTIONS) {
      const res = recordActivity({
        gameId: 'note-reading',
        category: 'theory',
        score,
        total: TOTAL_QUESTIONS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
      });
      setSummary({
        score,
        total: TOTAL_QUESTIONS,
        xpEarned: res.xpEarned,
        stars: res.stars,
      });
    } else {
      setQuestionIndex((i) => i + 1);
      setSelectedAnswer(null);
      setCurrentNote((prev) => pickRandomNote(pool, noteKeyId(prev)));
    }
  }, [questionIndex, recordActivity, score, config.isDailyChallenge, config.sourceLessonId, pool]);

  useEffect(() => () => audioEngine.stopAll(), []);

  // Keyboard support: C D E F G A B to answer, Enter for next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary) return;
      if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (!isAnswered && level < 3) {
        const upper = e.key.toUpperCase() as PitchClass;
        if (PITCH_CLASSES.includes(upper)) {
          handleAnswer(upper);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [summary, isAnswered, level, handleAnswer, handleNext]);

  return (
    <GameShell
      title={t('games.catalog.note-reading.title')}
      subtitle={t('noteReading.prompt')}
      currentStep={questionIndex}
      totalSteps={TOTAL_QUESTIONS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => startFresh(clef, level)}
      summary={summary}
      controls={
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('games.clefLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['treble', 'bass', 'alto'] as ClefType[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setClef(c);
                    startFresh(c, level);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    clef === c
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t(
                    c === 'treble'
                      ? 'games.clefTreble'
                      : c === 'bass'
                        ? 'games.clefBass'
                        : 'games.clefAlto'
                  )}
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
                    startFresh(clef, lvl);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    level === lvl
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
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
        {/* Real VexFlow Staff */}
        <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
          <div className="w-full max-w-sm">
            <StaffScore
              clef={clef}
              notes={[currentNote]}
              width={320}
              height={150}
              ariaLabel={t('noteReading.prompt')}
            />
          </div>
          <button
            type="button"
            onClick={() => audioEngine.playNote(currentNote, '2n', 'piano')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            <span>{t('noteReading.listenNote')}</span>
          </button>
        </div>

        {/* Answer buttons */}
        <div
          className={`grid gap-3 ${
            level === 3 ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6' : 'grid-cols-4 sm:grid-cols-7'
          }`}
        >
          {answerOptions.map((opt) => {
            const isSelected = selectedAnswer === opt.key;
            const isRight = opt.key === expectedKey;
            let stateClasses =
              'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-violet-500 hover:bg-violet-50/50 dark:hover:bg-violet-950/40';
            if (isAnswered) {
              if (isRight) {
                stateClasses =
                  'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
              } else if (isSelected) {
                stateClasses =
                  'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
              } else {
                stateClasses =
                  'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600';
              }
            }

            return (
              <button
                key={opt.key}
                type="button"
                disabled={isAnswered}
                onClick={() => handleAnswer(opt.key)}
                className={`py-3.5 px-3 rounded-xl border-2 text-base font-bold transition-all cursor-pointer disabled:cursor-default ${stateClasses}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {level < 3 && !isAnswered && (
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {t('noteReading.keyboardHint')}
          </p>
        )}

        {/* Instant Feedback Banner */}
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
                  ? `${t('games.correctFeedback')} (${formatNoteName(currentNote, notation, true)})`
                  : t('games.incorrectFeedback', {
                      answer: formatNoteName(currentNote, notation, true),
                    })}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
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
