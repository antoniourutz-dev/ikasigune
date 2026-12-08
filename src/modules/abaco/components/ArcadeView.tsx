import { useCallback, useEffect, useRef, useState } from 'react';
import { Brain, CheckCircle2, Clock, Flame, Heart, Play, RotateCcw, Trophy, XCircle, Zap } from 'lucide-react';
import { AGE_TRACKS, AgeTrackId, getTrackById } from '../math/curriculum';
import {
  MathProblem,
  evaluateAnswer,
  generateArcadeProblem,
  generateMentalMathStrategyProblem,
  generateTablesArcadeProblem,
} from '../math/problemGenerator';
import { StudentProgress } from '../math/progressStore';

interface IndividualArcadeProps {
  arena?: never;
  progress: StudentProgress;
  onSelectTrack: (trackId: AgeTrackId) => void;
  onCompleteArcade: (
    trackId: AgeTrackId,
    score: number,
    correct: number,
    total: number
  ) => { isNewRecord: boolean; xpEarned: number };
}

type ArcadeMode = 'mental' | 'contrarreloj' | 'supervivencia' | 'tablas';
export type ArenaArcadeRun = {
  mode: 'contrarreloj' | 'tablas';
  trackId: AgeTrackId;
  questionAt: (roundIndex: number) => MathProblem;
  onFinish: (result: {score:number;correct:number;total:number;bestCombo:number}) => void;
};
type ArcadeViewProps = IndividualArcadeProps | {
  arena: ArenaArcadeRun;
  progress?: never;
  onSelectTrack?: never;
  onCompleteArcade?: never;
};
type GamePhase = 'intro' | 'playing' | 'results';

export function ArcadeView({ progress, onSelectTrack, onCompleteArcade, arena }: ArcadeViewProps) {
  const selectedTrack = arena ? arena.trackId : progress!.selectedTrack;
  const arenaActive = !!arena;
  const [mode, setMode] = useState<ArcadeMode>(arena?.mode ?? 'mental');
  const [phase, setPhase] = useState<GamePhase>(arena ? 'playing' : 'intro');

  const [problem, setProblem] = useState<MathProblem>(() =>
    arena ? arena.questionAt(0) : generateMentalMathStrategyProblem(0)
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [lives, setLives] = useState(3);
  const [flash, setFlash] = useState<null | { ok: boolean; text: string }>(null);
  const [resultMeta, setResultMeta] = useState<{ isNewRecord: boolean; xpEarned: number }>({
    isNewRecord: false,
    xpEarned: 0,
  });

  const finishedRef = useRef(false);
  const deadlineRef = useRef<number | null>(null);
  const answeredRoundRef = useRef(-1);
  const activeTrack = getTrackById(selectedTrack);

  const finishGame = useCallback(
    (finalScore: number, finalCorrect: number, finalTotal: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (arena) {
        arena.onFinish({score: finalScore, correct: finalCorrect, total: finalTotal, bestCombo});
      } else {
        const meta = onCompleteArcade!(selectedTrack, finalScore, finalCorrect, finalTotal);
        setResultMeta(meta);
      }
      setPhase('results');
    },
    [arena, onCompleteArcade, selectedTrack, bestCombo]
  );

  // Countdown timer for timed modes (contrarreloj & tablas)
  const isTimedMode = mode === 'contrarreloj' || mode === 'tablas';

  useEffect(() => {
    if (phase !== 'playing' || !isTimedMode) return;
    if (arenaActive) {
      const deadline = performance.now() + 60000;
      deadlineRef.current = deadline;
      const id = window.setInterval(() => setTimeLeft(Math.max(0, Math.ceil((deadline - performance.now()) / 1000))), 100);
      return () => { window.clearInterval(id); deadlineRef.current = null; };
    }
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isTimedMode, arenaActive]);

  useEffect(() => {
    if (phase === 'playing' && isTimedMode && timeLeft === 0) {
      finishGame(score, correctCount, totalAnswered);
    }
  }, [phase, isTimedMode, timeLeft, score, correctCount, totalAnswered, finishGame]);

  const makeNextQuestion = useCallback(
    (nextRound: number) => {
      if (arena) return arena.questionAt(nextRound);
      if (mode === 'mental') {
        return generateMentalMathStrategyProblem(nextRound);
      }
      if (mode === 'tablas') {
        return generateTablesArcadeProblem(nextRound);
      }
      return generateArcadeProblem(selectedTrack, nextRound);
    },
    [arena, mode, selectedTrack]
  );

  const startGame = () => {
    finishedRef.current = false;
    answeredRoundRef.current = -1;
    setRoundIndex(0);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setTotalAnswered(0);
    setTimeLeft(60);
    setLives(3);
    setFlash(null);
    setProblem(makeNextQuestion(0));
    setPhase('playing');
  };

  const handleChoice = useCallback(
    (choice: string) => {
      if (phase !== 'playing' || finishedRef.current) return;
      if (arena) {
        if (deadlineRef.current !== null && performance.now() >= deadlineRef.current) {
          finishGame(score, correctCount, totalAnswered);
          return;
        }
        if (answeredRoundRef.current === roundIndex) return;
        answeredRoundRef.current = roundIndex;
      }
      const isOk = evaluateAnswer(problem, choice);
      const nextTotal = totalAnswered + 1;
      setTotalAnswered(nextTotal);

      if (isOk) {
        const nextCombo = combo + 1;
        const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 3));
        const gained = 20 * multiplier;
        const nextScore = score + gained;
        const nextCorrect = correctCount + 1;

        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setFlash({ ok: true, text: `+${gained} pts (×${multiplier})` });

        const nextIdx = roundIndex + 1;
        setRoundIndex(nextIdx);
        setProblem(makeNextQuestion(nextIdx));
      } else {
        setCombo(0);
        setFlash({ ok: false, text: `Era ${problem.expectedDisplay}` });

        if (mode === 'supervivencia') {
          const nextLives = lives - 1;
          setLives(nextLives);
          if (nextLives <= 0) {
            finishGame(score, correctCount, nextTotal);
            return;
          }
        }
        const nextIdx = roundIndex + 1;
        setRoundIndex(nextIdx);
        setProblem(makeNextQuestion(nextIdx));
      }
    },
    [
      phase,
      arena,
      problem,
      totalAnswered,
      combo,
      score,
      correctCount,
      roundIndex,
      makeNextQuestion,
      mode,
      lives,
      finishGame,
    ]
  );

  // Keyboard shortcuts 1-4 while playing
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < problem.choices.length) {
        handleChoice(problem.choices[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, problem, handleChoice]);

  const multiplier = Math.min(4, 1 + Math.floor(combo / 3));

  return (
    <section data-ku-arcade={phase} className="max-w-practice mx-auto px-4 sm:px-6 py-2 sm:py-5 space-y-4">
      {!arena && phase === 'intro' && (
        <div className="bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-6 sm:p-8 space-y-7">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-[#58527A]">
              Entrenamiento de agilidad mental · Multiplicador por rachas
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#232033] [text-wrap:balance]">
              Desafío Relámpago
            </h1>
            <p className="text-sm text-[#58536B] leading-relaxed">
              Combina todos los temas de tu etapa en rondas rápidas. Encadena aciertos consecutivos para subir tu multiplicador hasta ×4 y supera tu marca personal.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#ECEAF4]">
            <div className="text-xs text-[#6E6A85]">
              Atajo de teclado: pulsa <strong className="font-mono text-[#232033]">1, 2, 3 o 4</strong> durante la partida para responder más rápido.
            </div>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#58527A] hover:bg-[#484366] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Empezar Desafío
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#ECEAF4]">
            {/* Track selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#433E61]">1. Etapa de preguntas</div>
              <div className="space-y-2">
                {AGE_TRACKS.map((t) => {
                  const active = t.id === selectedTrack;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTrack?.(t.id)}
                      aria-pressed={active}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between ${
                        active
                          ? 'border-[#58527A] bg-[#F5F4FA] text-[#232033]'
                          : 'border-[#DCD9EA] bg-[#FFFDF9] hover:bg-[#F5F4FA] text-[#433E61]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">{t.name}</div>
                        <div className="text-xs text-slate-500">{t.ageRange} · {t.stageLabel}</div>
                      </div>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        Récord: {progress?.arcadeBestScore[t.id] ?? 0} pts
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mode selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700">2. Modo de entrenamiento</div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setMode('mental')}
                  aria-pressed={mode === 'mental'}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${
                    mode === 'mental'
                      ? 'border-[#059669] bg-emerald-50/50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Brain className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                    Cálculo Mental Sin Prisa (M03 · Sin reloj)
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Sin cronómetro ni vidas: entrena dobles, complementos, compensación y descomposición con estrategias visibles.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('contrarreloj')}
                  aria-pressed={mode === 'contrarreloj'}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${
                    mode === 'contrarreloj'
                      ? 'border-[#58527A] bg-[#F5F4FA]'
                      : 'border-[#DCD9EA] bg-[#FFFDF9] hover:bg-[#F5F4FA]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#232033]">
                    <Clock className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                    Contrarreloj opcional (60 segundos)
                  </div>
                  <p className="text-xs text-[#58536B] mt-1">
                    Resuelve tantos ejercicios como puedas antes de que el reloj llegue a cero.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('supervivencia')}
                  aria-pressed={mode === 'supervivencia'}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${
                    mode === 'supervivencia'
                      ? 'border-[#58527A] bg-[#F5F4FA]'
                      : 'border-[#DCD9EA] bg-[#FFFDF9] hover:bg-[#F5F4FA]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#232033]">
                    <Heart className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                    Supervivencia (3 vidas)
                  </div>
                  <p className="text-xs text-[#58536B] mt-1">
                    Sin límite de tiempo, pero la dificultad crece y cada fallo cuesta una vida.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('tablas')}
                  aria-pressed={mode === 'tablas'}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${
                    mode === 'tablas'
                      ? 'border-[#58527A] bg-[#F5F4FA]'
                      : 'border-[#DCD9EA] bg-[#FFFDF9] hover:bg-[#F5F4FA]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#232033]">
                    <Zap className="w-4 h-4 text-amber-600" aria-hidden="true" />
                    Rayo de Tablas (2–10 · 60 s)
                  </div>
                  <p className="text-xs text-[#58536B] mt-1">
                    Ráfaga exclusiva de tablas de multiplicar y factores ocultos para entrenar reflejos.
                  </p>
                </button>
              </div>
            </div>
          </div>


        </div>
      )}

      {phase === 'playing' && (
        <div className="bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* HUD Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-5">
              <div>
                <div className="text-xs text-slate-500">Puntaje</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {score}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Combo</div>
                <div className="inline-flex items-center gap-1 font-mono text-lg font-bold text-amber-700 tabular-nums">
                  <Flame className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  ×{multiplier} ({combo})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {mode === 'mental' ? (
                <div className="text-right">
                  <div className="text-xs text-slate-500">Ritmo</div>
                  <div className="text-sm font-semibold text-[#059669]">
                    Sin cronómetro · Comprensión
                  </div>
                </div>
              ) : isTimedMode ? (
                <div className="text-right">
                  <div className="text-xs text-slate-500">Tiempo</div>
                  <div
                    className={`font-mono text-2xl font-bold tabular-nums ${
                      timeLeft <= 10 ? 'text-[#DC2626]' : 'text-[#58527A]'
                    }`}
                  >
                    {timeLeft}s
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5" aria-label={`${lives} vidas restantes`}>
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <Heart
                      key={idx}
                      className={`w-5 h-5 ${
                        idx < lives ? 'text-[#DC2626] fill-[#DC2626]' : 'text-slate-200'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              )}

              {!arena && <button
                type="button"
                onClick={() => finishGame(score, correctCount, totalAnswered)}
                className="px-3 py-1.5 text-xs font-medium text-[#433E61] hover:text-[#232033] border border-[#DCD9EA] rounded-lg hover:bg-[#F5F4FA] transition-colors"
              >
                Terminar
              </button>}
            </div>
          </div>

          {/* Timer bar */}
          {isTimedMode && (
            <div className="h-2 w-full bg-[#ECEAF4] rounded-full overflow-hidden">
              <div
                style={{ width: `${(timeLeft / 60) * 100}%` }}
                className={`h-full transition-all duration-300 ${
                  timeLeft <= 10 ? 'bg-[#DC2626]' : 'bg-[#58527A]'
                }`}
              />
            </div>
          )}

          {/* Live feedback banner */}
          <div className="min-h-[28px] flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {mode === 'mental'
                ? 'Cálculo Mental Sin Prisa (M03)'
                : mode === 'tablas'
                ? 'Rayo de Tablas (2–10)'
                : activeTrack.name}{' '}
              · Pregunta #{roundIndex + 1} · Nivel {problem.difficulty}
            </span>
            {flash && (
              <span
                className={`inline-flex items-center gap-1 font-mono font-semibold ${
                  flash.ok ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {flash.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {flash.text}
              </span>
            )}
          </div>

          {/* Active Question */}
          <div className="py-4 space-y-3 text-center">
            <p className="font-display text-xl sm:text-2xl font-bold text-slate-900 max-w-2xl mx-auto">
              {problem.prompt}
            </p>
            {problem.expression && (
              <div className="inline-block font-mono text-2xl font-bold text-[#433E61] bg-[#F5F4FA] border border-[#DCD9EA] px-5 py-2.5 rounded-xl tabular-nums">
                {problem.expression}
              </div>
            )}
            {mode === 'mental' && (problem.strategyNote || problem.hints[0]) && (
              <div className="max-w-xl mx-auto text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-4 py-2.5 text-left">
                <strong>Estrategia sugerida:</strong> {problem.strategyNote ?? problem.hints[0]}
              </div>
            )}
          </div>

          {/* 4 Fast Answer Choices */}
          <div className="grid grid-cols-2 gap-3.5 max-w-xl mx-auto">
            {problem.choices.map((choice, idx) => (
              <button
                key={`${problem.id}-${choice}`}
                type="button"
                onClick={() => handleChoice(choice)}
                className="group relative min-h-[64px] px-5 py-4 rounded-xl border-2 border-[#DCD9EA] bg-[#F5F4FA] hover:bg-white hover:border-[#58527A] transition-colors flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58527A]"
              >
                <span className="absolute left-3 top-2 text-[11px] font-mono text-[#6E6A85] group-hover:text-[#58527A]">
                  {idx + 1}
                </span>
                <span className="font-mono text-xl font-bold text-[#232033] tabular-nums">
                  {choice}
                  {problem.unit ? ` ${problem.unit}` : ''}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!arena && phase === 'results' && (
        <div className="bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 mx-auto">
            <Trophy className="w-8 h-8" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            {resultMeta.isNewRecord && (
              <div className="text-xs font-semibold text-amber-700">
                ¡Nuevo récord personal en {activeTrack.name}!
              </div>
            )}
            <h2 className="font-display text-3xl font-bold text-[#232033] tabular-nums">
              {score} puntos
            </h2>
            <p className="text-sm text-[#58536B]">
              Ganaste <strong className="font-mono text-[#58527A]">+{resultMeta.xpEarned} XP</strong> para tu perfil matemático.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto py-4 border-y border-[#ECEAF4]">
            <div>
              <div className="text-xs text-[#6E6A85]">Aciertos</div>
              <div className="font-mono text-xl font-bold text-[#232033] tabular-nums mt-0.5">
                {correctCount}/{totalAnswered}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6E6A85]">Precisión</div>
              <div className="font-mono text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                {totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6E6A85]">Mejor racha</div>
              <div className="font-mono text-xl font-bold text-amber-700 tabular-nums mt-0.5">
                {bestCombo}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#58527A] hover:bg-[#484366] rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Jugar otra ronda
            </button>
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="px-4 py-2.5 text-sm font-medium text-[#433E61] bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] rounded-xl transition-colors"
            >
              Cambiar modo o edad
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
