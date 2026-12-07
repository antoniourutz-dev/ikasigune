import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, CheckCircle2, XCircle } from 'lucide-react';
import type { ClefType, GameLaunchConfig, MusicalNote } from '../../types/music';
import {
  formatNoteName,
  getNotePoolForClef,
  getStaffPosition,
  noteKeyId,
  staffPositionToNote,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const TOTAL_ROUNDS = 6;
const MIN_POS = -2;
const MAX_POS = 10;

function pickTarget(clef: ClefType, level: 1 | 2 | 3, prevId?: string): MusicalNote {
  const pool = getNotePoolForClef(clef, level === 3 ? 2 : level).filter(
    (n) => n.accidental === ''
  );
  const filtered = prevId ? pool.filter((n) => noteKeyId(n) !== prevId) : pool;
  const list = filtered.length > 0 ? filtered : pool;
  return list[Math.floor(Math.random() * list.length)];
}

export const NotePlacementGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const { recordActivity } = useProgress();

  const [clef, setClef] = useState<ClefType>(config.clef ?? 'treble');
  const [round, setRound] = useState(0);
  const [targetNote, setTargetNote] = useState<MusicalNote>(() =>
    pickTarget(config.clef ?? 'treble', config.level ?? 1)
  );
  const [placedPos, setPlacedPos] = useState<number>(4); // middle line default
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  const placedNote = useMemo(() => staffPositionToNote(placedPos, clef), [placedPos, clef]);
  const targetPos = useMemo(() => getStaffPosition(targetNote, clef), [targetNote, clef]);
  const isCorrect = placedPos === targetPos;

  const describeStaffSlot = useCallback(
    (pos: number): string => {
      if (pos < 0) return t('notePlacement.slotBelow', { n: Math.abs(pos) });
      if (pos > 8) return t('notePlacement.slotAbove', { n: pos - 8 });
      if (pos % 2 === 0) return t('notePlacement.slotLine', { n: pos / 2 + 1 });
      return t('notePlacement.slotSpace', { n: (pos + 1) / 2 });
    },
    [t]
  );

  const restart = useCallback(
    (nextClef: ClefType) => {
      audioEngine.stopAll();
      setRound(0);
      setScore(0);
      setChecked(false);
      setSummary(null);
      setPlacedPos(4);
      mistakesRef.current = [];
      practicedRef.current = [];
      setTargetNote(pickTarget(nextClef, config.level ?? 1));
    },
    [config.level]
  );

  const movePosition = useCallback(
    (nextPos: number) => {
      if (checked) return;
      const clamped = Math.max(MIN_POS, Math.min(MAX_POS, nextPos));
      setPlacedPos(clamped);
      const n = staffPositionToNote(clamped, clef);
      audioEngine.playNote(n, '8n', 'piano');
    },
    [checked, clef]
  );

  const handleCheck = useCallback(() => {
    if (checked) return;
    setChecked(true);
    const concept = {
      conceptKey: `place:${clef}:${noteKeyId(targetNote)}`,
      labelKey: formatNoteName(targetNote, notation, true),
    };
    practicedRef.current.push(concept);
    if (placedPos === targetPos) {
      setScore((s) => s + 1);
      audioEngine.playFeedback(true);
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  }, [checked, clef, targetNote, notation, placedPos, targetPos]);

  const handleNext = useCallback(() => {
    audioEngine.stopAll();
    if (round + 1 >= TOTAL_ROUNDS) {
      const res = recordActivity({
        gameId: 'note-placement',
        category: 'theory',
        score,
        total: TOTAL_ROUNDS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        doinuCapture: {level:config.level??1},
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
      setTargetNote((prev) => pickTarget(clef, config.level ?? 1, noteKeyId(prev)));
    }
  }, [
    round,
    recordActivity,
    score,
    config.isDailyChallenge,
    config.sourceLessonId,
    config.level,
    clef,
  ]);

  // Keyboard support: ArrowUp / ArrowDown to position note, Enter to check/advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary) return;
      if (e.key === 'ArrowUp' && !checked) {
        e.preventDefault();
        movePosition(placedPos + 1);
      } else if (e.key === 'ArrowDown' && !checked) {
        e.preventDefault();
        movePosition(placedPos - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (checked) handleNext();
        else handleCheck();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [summary, checked, placedPos, movePosition, handleCheck, handleNext]);

  useEffect(() => () => audioEngine.stopAll(), []);

  const positionsTopToBottom = useMemo(() => {
    const arr: number[] = [];
    for (let p = MAX_POS; p >= MIN_POS; p--) arr.push(p);
    return arr;
  }, []);

  return (
    <GameShell
      title={t('games.catalog.note-placement.title')}
      subtitle={t('notePlacement.instruction')}
      skill="theory"
      currentStep={round}
      totalSteps={TOTAL_ROUNDS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(clef)}
      summary={summary}
      controls={
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
            {t('games.clefLabel')}:
          </span>
          <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
            {(['treble', 'bass', 'alto'] as ClefType[]).map((c) => (
              <button
                key={c}
                aria-pressed={clef === c}
                type="button"
                onClick={() => {
                  if (c === clef) return;
                  setClef(c);
                  restart(c);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  clef === c
                    ? 'bg-[#B4691E] text-white shadow-xs'
                    : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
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
      }
    >
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t('notePlacement.prompt', {
              note: formatNoteName(targetNote, notation, true),
            })}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400" data-testid="placement-slot-indicator">
            {checked
              ? t('notePlacement.selectedPosition', {
                  note: formatNoteName(placedNote, notation, true),
                })
              : describeStaffSlot(placedPos)}
          </p>
        </div>

        {/* Two-zone interactive VexFlow preview + direct staff height selector */}
        <div className="grid md:grid-cols-[1fr_220px] gap-6 items-center">
          <div className="p-6 rounded-xl bg-[#FFFDF9] dark:bg-[#1E1711] border border-[#E6D3B3] dark:border-[#4A3726] flex flex-col items-center justify-center">
            <div className="w-full max-w-sm">
              <StaffScore
                clef={clef}
                notes={checked && !isCorrect ? [placedNote, targetNote] : [placedNote]}
                noteColors={
                  checked
                    ? isCorrect
                      ? ['#059669']
                      : ['#e11d48', '#059669']
                    : ['#B4691E']
                }
                width={340}
                height={165}
                ariaLabel={t('notePlacement.tapStaff')}
              />
            </div>

            <div className="flex items-center gap-3 mt-4">
              <button
                type="button"
                disabled={checked || placedPos <= MIN_POS}
                onClick={() => movePosition(placedPos - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FAF1DF]/70 dark:bg-[#2A1F16] text-[#3B2616] dark:text-[#FDF6E9] hover:bg-[#FAF1DF] disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
                <span>{t('notePlacement.moveDown')}</span>
              </button>
              <button
                type="button"
                disabled={checked || placedPos >= MAX_POS}
                onClick={() => movePosition(placedPos + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FAF1DF]/70 dark:bg-[#2A1F16] text-[#3B2616] dark:text-[#FDF6E9] hover:bg-[#FAF1DF] disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
                <span>{t('notePlacement.moveUp')}</span>
              </button>
            </div>
          </div>

          {/* Direct clickable staff ladder (lines & spaces — note names hidden until checked!) */}
          <div
            className="flex flex-col gap-0.5 p-3 rounded-xl bg-[#FFFDF9] dark:bg-[#1E1711] border border-[#E6D3B3] dark:border-[#4A3726]"
            role="radiogroup"
            aria-label={t('notePlacement.tapStaff')}
          >
            {positionsTopToBottom.map((pos) => {
              const isLine = pos % 2 === 0 && pos >= 0 && pos <= 8;
              const isSelected = pos === placedPos;
              const isTarget = checked && pos === targetPos;
              const posNote = staffPositionToNote(pos, clef);
              return (
                <button
                  key={pos}
                  type="button"
                  disabled={checked}
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={
                    checked
                      ? formatNoteName(posNote, notation, true)
                      : describeStaffSlot(pos)
                  }
                  onClick={() => movePosition(pos)}
                  className={`relative h-6 w-full flex items-center justify-between px-3 rounded text-xs font-mono transition-colors cursor-pointer ${
                    isTarget
                      ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-semibold'
                      : isSelected
                        ? 'bg-[#B4691E] text-white font-semibold'
                        : 'hover:bg-[#FAF1DF] dark:hover:bg-[#35261A] text-[#6B543F] dark:text-[#C7AE8D]'
                  }`}
                >
                  {isLine && !isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 top-1/2 h-px bg-[#DFC9A6] dark:bg-[#4A3726] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">
                    {isLine ? `L${pos / 2 + 1}` : '·'}
                  </span>
                  <span className="relative z-10">
                    {checked
                      ? formatNoteName(posNote, notation, true)
                      : isSelected
                        ? '●'
                        : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action / Feedback */}
        {!checked ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleCheck}
              className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white shadow-[0_3px_0_#7A420E] transition-colors cursor-pointer"
            >
              {t('games.checkAnswer')}
            </button>
          </div>
        ) : (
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
                      answer: formatNoteName(targetNote, notation, true),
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
