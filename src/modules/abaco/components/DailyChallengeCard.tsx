import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { gameSfx } from '../game/soundFx';
import { TopicId } from '../math/curriculum';
import {
  DAILY_CHALLENGE_XP,
  generateDailyChallenge,
  getRecent7DayKeys,
  getTodayDateKey,
} from '../math/dailyChallenge';
import { StudentProgress } from '../math/progressStore';
import { KiboAvatar } from './KiboAvatar';
import { ProblemVisual } from './ProblemVisual';

interface DailyChallengeCardProps {
  progress: StudentProgress;
  onCompleteDaily: (correct: number, total: number) => {
    xpEarned: number;
    alreadyCompletedToday: boolean;
  };
  onTopicMissed?: (topicId: TopicId) => void;
  autoStartDaily?: boolean;
}

export function DailyChallengeCard({
  progress,
  onCompleteDaily,
  onTopicMissed,
  autoStartDaily = false,
}: DailyChallengeCardProps) {
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const recentDays = useMemo(() => getRecent7DayKeys(todayKey), [todayKey]);
  const dailySet = useMemo(
    () =>
      generateDailyChallenge(
        progress.selectedTrack,
        todayKey,
        progress.selectedInterest
      ),
    [progress.selectedTrack, todayKey, progress.selectedInterest]
  );

  const completedToday = progress.completedDailyDates.includes(todayKey);

  const [phase, setPhase] = useState<'idle' | 'playing' | 'summary'>(() =>
    autoStartDaily && !completedToday ? 'playing' : 'idle'
  );

  useEffect(() => {
    if (autoStartDaily && !completedToday) {
      setPhase('playing');
    }
  }, [autoStartDaily, completedToday]);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXpSummary, setEarnedXpSummary] = useState<number>(0);

  // Reset inline session cleanly when student switches age stage
  useEffect(() => {
    setPhase('idle');
    setStepIndex(0);
    setSelectedChoice(null);
    setShowHint(false);
    setCorrectCount(0);
  }, [progress.selectedTrack]);

  const currentItem = dailySet.items[stepIndex];
  const isAnswered = selectedChoice !== null;
  const isChoiceCorrect =
    isAnswered && selectedChoice === currentItem.problem.expectedDisplay;

  const handleStart = () => {
    gameSfx.step(progress.soundEnabled);
    setPhase('playing');
    setStepIndex(0);
    setSelectedChoice(null);
    setShowHint(false);
    setCorrectCount(0);
    setEarnedXpSummary(0);
  };

  const handlePickChoice = (choice: string) => {
    if (isAnswered) return;
    setSelectedChoice(choice);
    if (choice === currentItem.problem.expectedDisplay) {
      gameSfx.success(progress.soundEnabled);
      setCorrectCount((c) => c + 1);
    } else {
      gameSfx.gentleRetry(progress.soundEnabled);
      onTopicMissed?.(currentItem.topicId);
    }
  };

  const handleNextStep = () => {
    if (stepIndex < dailySet.items.length - 1) {
      gameSfx.step(progress.soundEnabled);
      setStepIndex((i) => i + 1);
      setSelectedChoice(null);
      setShowHint(false);
    } else {
      gameSfx.victory(progress.soundEnabled);
      const result = onCompleteDaily(correctCount, dailySet.items.length);
      setEarnedXpSummary(result.xpEarned);
      setPhase('summary');
    }
  };

  const cardBorderClass =
    progress.selectedTrack === 'exploradores'
      ? 'bg-white border-2 border-[#EEDFC8]'
      : progress.selectedTrack === 'constructores'
      ? 'bg-white border border-teal-200'
      : 'bg-white border border-slate-200';

  return (
    <section
      aria-label="Reto del Día y racha diaria"
      className={`rounded-2xl p-5 sm:p-6 space-y-5 ${cardBorderClass}`}
    >
      {/* Top Row: Daily Challenge Title + 7-Day Streak Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1 font-bold text-[#C2410C]">
              <Flame className="w-4 h-4 fill-orange-400 text-[#C2410C]" aria-hidden="true" />
              <span className="tabular-nums">
                Racha diaria: {progress.dailyStreak}{' '}
                {progress.dailyStreak === 1 ? 'día' : 'días'}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              {dailySet.estimatedMinutes} min
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-bold text-[#2563EB] tabular-nums">
              +{DAILY_CHALLENGE_XP} XP
            </span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Reto del Día · {dailySet.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">{dailySet.subtitle}</p>
        </div>

        {/* 7-Day Visual Streak Strip */}
        <div className="flex min-w-0 flex-wrap items-center justify-between lg:justify-end gap-4">
          <div className="flex items-center gap-1.5" aria-label="Actividad de los últimos 7 días">
            {recentDays.map((day) => {
              const done =
                progress.completedDailyDates.includes(day.dateKey) ||
                (day.isToday && progress.lastActiveDate === todayKey);
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-1">
                  <div
                    title={
                      day.isToday
                        ? done
                          ? 'Hoy: completado'
                          : 'Hoy: pendiente'
                        : done
                        ? 'Día activo'
                        : 'Sin actividad'
                    }
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      done
                        ? 'bg-[#C2410C] text-white'
                        : day.isToday
                        ? 'bg-orange-50 border-2 border-dashed border-[#C2410C] text-[#C2410C]'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ) : day.isToday ? (
                      <Flame className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" aria-hidden="true" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      day.isToday ? 'text-[#C2410C]' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.isToday ? 'Hoy' : day.shortDay}
                  </span>
                </div>
              );
            })}
          </div>

          {phase === 'idle' && (
            <button
              type="button"
              onClick={handleStart}
              className={`inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                completedToday
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-[#C2410C] hover:bg-[#9A3412] text-white border-b-[3px] border-[#9A3412] active:border-b-0 active:translate-y-[2px]'
              }`}
            >
              {completedToday ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  ¡Reto de hoy superado! Repetir
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Jugar Reto de hoy
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Idle Preview: 3 Mini-Steps Roadmap */}
      {phase === 'idle' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {dailySet.items.map((item) => (
            <div
              key={item.stepNumber}
              className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-500">
                  {item.stepLabel}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {item.topicTitle}
                </div>
              </div>
              {completedToday ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Playing Phase: Interactive 3-Question Inline Mini-Session */}
      {phase === 'playing' && currentItem && (
        <div className="pt-4 border-t border-slate-200/80 space-y-5">
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <span className="font-mono text-[#C2410C]">
                Reto {stepIndex + 1} de {dailySet.items.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentItem.topicTitle}</span>
            </div>
            <div className="flex items-center gap-2">
              {!isAnswered && !showHint && (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  Pista de Ku
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase('idle')}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Cerrar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5">
              <ProblemVisual visual={currentItem.problem.visual} />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {currentItem.problem.prompt}
                </p>
                {currentItem.problem.expression && (
                  <div className="font-mono text-lg sm:text-xl font-bold text-[#2563EB] tabular-nums">
                    {currentItem.problem.expression}
                  </div>
                )}
              </div>

              {showHint && !isAnswered && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950">
                  <strong className="font-bold">Pista de Ku:</strong>{' '}
                  {currentItem.problem.hints[0]}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                {currentItem.problem.choices.map((choice) => {
                  const isExpected = choice === currentItem.problem.expectedDisplay;
                  const isPicked = selectedChoice === choice;
                  let btnStyle =
                    'bg-slate-50 hover:bg-blue-50 border-slate-200 hover:border-[#2563EB] text-slate-900';
                  if (isAnswered) {
                    if (isExpected) {
                      btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    } else if (isPicked && !isExpected) {
                      btnStyle = 'bg-amber-50 border-amber-400 text-amber-950';
                    } else {
                      btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
                    }
                  }
                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handlePickChoice(choice)}
                      className={`px-4 py-3 text-sm sm:text-base font-bold font-mono tabular-nums rounded-xl border-2 transition-all ${btnStyle}`}
                    >
                      {choice}
                      {currentItem.problem.unit ? ` ${currentItem.problem.unit}` : ''}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isChoiceCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="text-xs sm:text-sm leading-relaxed">
                    <strong className="font-bold">
                      {isChoiceCorrect ? '¡Genial! ' : '¡Buen intento! '}
                    </strong>
                    {currentItem.problem.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl whitespace-nowrap shrink-0"
                  >
                    {stepIndex < dailySet.items.length - 1
                      ? 'Siguiente reto'
                      : 'Ver recompensa'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary Phase: Streak & XP Celebration */}
      {phase === 'summary' && (
        <div className="pt-4 border-t border-emerald-200/80 bg-[#F2FCF7] -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 px-5 sm:px-6 py-5 rounded-b-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <KiboAvatar
              companionId={progress.selectedCompanion}
              mood="celebrate"
              accessoryId={progress.kiboAccessoryId}
              size="md"
              surfaceBgClass="bg-white"
              celebrateRing
            />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>
                  ¡Reto del Día completado! · {correctCount}/{dailySet.items.length} aciertos
                </span>
              </div>
              <div className="font-display text-lg font-bold text-slate-900">
                {earnedXpSummary > 0
                  ? `+${earnedXpSummary} XP ganados · Racha encendida (${progress.dailyStreak} ${
                      progress.dailyStreak === 1 ? 'día' : 'días'
                    })`
                  : `¡Buen repaso extra! Tu racha sigue en ${progress.dailyStreak} ${
                      progress.dailyStreak === 1 ? 'día' : 'días'
                    }`}
              </div>
              <p className="text-xs text-slate-600">
                Mañana Ku tendrá 3 retos nuevos esperándote para alargar la racha.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Repetir
            </button>
            <button
              type="button"
              onClick={() => setPhase('idle')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl whitespace-nowrap"
            >
              Listo
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
