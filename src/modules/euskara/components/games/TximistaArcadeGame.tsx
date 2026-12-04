import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, Play, RotateCcw, Star, Timer, Trophy, Zap } from 'lucide-react';
import {
  buildTximistaPrompt,
  computeComboMultiplier,
  type TximistaPrompt,
} from '../../logic/memoryAndArcadeEngine';
import { euskaraSfx } from '../../logic/soundFx';
import type { EuskaraProgress } from '../../types';
import { EuskaraCompanionAvatar } from '../EuskaraCompanionAvatar';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

interface TximistaArcadeGameProps {
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

const TOTAL_SECONDS = 60;

export const TximistaArcadeGame: React.FC<TximistaArcadeGameProps> = ({
  progress,
  onExit,
  onCompleteSession,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [c1Solved, setC1Solved] = useState(0);
  const [prompt, setPrompt] = useState<TximistaPrompt>(() => buildTximistaPrompt(lang));
  const [flash, setFlash] = useState<'none' | 'good' | 'bad'>('none');
  const [summary, setSummary] = useState<{
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
    isNewRecord: boolean;
  } | null>(null);

  const recentIdsRef = useRef<Set<string>>(new Set());
  const statsRef = useRef({ score: 0, correct: 0, attempted: 0, c1Solved: 0 });
  const finishedRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    statsRef.current = { score, correct, attempted, c1Solved };
  }, [score, correct, attempted, c1Solved]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!finishedRef.current) {
            finishedRef.current = true;
            const s = statsRef.current;
            const stars: 0 | 1 | 2 | 3 =
              s.score >= 220 ? 3 : s.score >= 120 ? 2 : s.correct >= 3 ? 1 : 0;
            const isNewRecord = s.score > progress.tximistaBestScore && s.score > 0;
            const res = onCompleteSession({
              mode: 'tximista-arcade',
              chapterId: 'erloju-tximista',
              title: 'Atzizki-Erlojua (Tximista 60s)',
              correct: s.correct,
              total: Math.max(1, s.attempted),
              overrideStars: stars,
              grammarAdded: s.correct,
              tximistaScore: s.score,
              c1SolvedAdded: s.c1Solved,
            });
            euskaraSfx.victory(soundOn);
            setSummary({ xpEarned: res.xpEarned, stars: res.stars, isNewRecord });
            setPhase('done');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, onCompleteSession, progress.tximistaBestScore, soundOn]);

  const startRun = () => {
    euskaraSfx.tap(soundOn);
    finishedRef.current = false;
    recentIdsRef.current = new Set();
    setSecondsLeft(TOTAL_SECONDS);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrect(0);
    setAttempted(0);
    setC1Solved(0);
    setFlash('none');
    setSummary(null);
    const first = buildTximistaPrompt(lang);
    recentIdsRef.current.add(first.id);
    setPrompt(first);
    setPhase('playing');
  };

  const handleAnswer = (choice: string) => {
    if (phase !== 'playing') return;
    const isHit = choice === prompt.correctOption;
    setAttempted((a) => a + 1);

    if (isHit) {
      const nextStreak = streak + 1;
      const mult = computeComboMultiplier(nextStreak);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrect((c) => c + 1);
      setScore((sc) => sc + 20 * mult);
      if (prompt.isC1) setC1Solved((c) => c + 1);
      setFlash('good');
      euskaraSfx.correct(soundOn);
    } else {
      setStreak(0);
      setFlash('bad');
      euskaraSfx.retry(soundOn);
    }

    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setFlash('none');
      if (recentIdsRef.current.size > 16) recentIdsRef.current.clear();
      const next = buildTximistaPrompt(lang, Math.random, recentIdsRef.current);
      recentIdsRef.current.add(next.id);
      setPrompt(next);
    }, 220);
  };

  const multiplier = computeComboMultiplier(streak);
  const timePct = Math.round((secondsLeft / TOTAL_SECONDS) * 100);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t('Mapara', 'Al mapa', 'To map')}
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {t('Atzizki-Erlojua · Tximista 60s', 'Reloj Relámpago · Arcade 60s', 'Lightning Clock · 60s Arcade')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('Zure errekorra', 'Tu récord personal', 'Personal best')}:{' '}
              <strong className="tabular-nums text-emerald-700">{progress.tximistaBestScore} pts</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums">
          <span className="inline-flex items-center gap-1 text-emerald-700">
            <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
            {score} pts
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Flame className="h-4 w-4" />
            ×{multiplier}
          </span>
          <span
            className={`inline-flex items-center gap-1 ${
              secondsLeft <= 10 ? 'text-rose-600' : 'text-slate-800'
            }`}
          >
            <Timer className="h-4 w-4" />
            {secondsLeft}s
          </span>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full transition-all duration-300 ${
            secondsLeft <= 10 ? 'bg-rose-500' : 'bg-emerald-600'
          }`}
          style={{ width: `${timePct}%` }}
        />
      </div>

      {phase === 'ready' && (
        <div className="rounded-3xl border border-emerald-200 bg-white p-7 sm:p-9 text-center shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <EuskaraCompanionAvatar
              companionId={progress.selectedCompanion}
              mood="happy"
              accessory={progress.equippedAccessory}
              size="lg"
            />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">
            {t('Prest 60 segundoko tximistarako?', '¿Listo para 60 segundos a toda velocidad?', 'Ready for a 60-second Basque sprint?')}
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 leading-relaxed">
            {t(
              'Deklinabideak, aditzak, B2 lokailuak eta C1 esapideak nahastuta. Jarraian asmatuz gero, biderkatzailea ×4raino igotzen da!',
              'Declinaciones, verbos, conectores B2 y modismos C1 mezclados. Cada racha sube tu multiplicador hasta ×4.',
              'Rapid-fire mix of declensions, verbs, B2 connectors, and C1 idioms. Build streaks up to ×4 multiplier!'
            )}
          </p>
          <button
            type="button"
            onClick={startRun}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Play className="h-5 w-5 fill-current" />
            {t('Hasi 60s erronka!', '¡Empezar 60 segundos!', 'Start 60s sprint!')}
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <div
          className={`rounded-3xl border-2 bg-white p-6 sm:p-8 shadow-sm transition-colors duration-150 ${
            flash === 'good'
              ? 'border-emerald-500 bg-emerald-50/40'
              : flash === 'bad'
                ? 'border-rose-400 bg-rose-50/40'
                : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <span>{prompt.tag}</span>
            <span className="tabular-nums text-slate-500">
              {t('Bolada', 'Racha', 'Streak')}: {streak}
            </span>
          </div>
          <p className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
            {prompt.promptEu}
          </p>
          <p className="mt-1.5 text-sm text-slate-500">{prompt.hintText}</p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prompt.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(opt)}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50/80 px-4 py-3.5 text-left text-base font-bold text-slate-900 transition hover:border-emerald-500 hover:bg-emerald-50 active:scale-[0.99]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && summary && (
        <div className="rounded-3xl border border-emerald-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <EuskaraCompanionAvatar
              companionId={progress.selectedCompanion}
              mood={summary.stars >= 2 ? 'celebrate' : 'happy'}
              accessory={progress.equippedAccessory}
              size="lg"
              animated={summary.stars >= 2}
            />
          </div>
          <div className="mx-auto mb-3 flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-9 w-9 ${
                  n <= summary.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          {summary.isNewRecord && (
            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700">
              <Trophy className="h-4 w-4 text-amber-500" />
              {t('Errekor berria!', '¡Nuevo récord personal!', 'New personal record!')}
            </p>
          )}
          <h3 className="text-3xl font-black text-slate-900 tabular-nums">{score} pts</h3>
          <p className="mt-2 text-sm text-slate-600">
            {t('Asmatutakoak', 'Aciertos', 'Correct')}:{' '}
            <strong className="tabular-nums text-slate-900">
              {correct}/{attempted}
            </strong>{' '}
            · {t('Bolada onena', 'Mejor racha', 'Best streak')}:{' '}
            <strong className="tabular-nums text-amber-600">{bestStreak}</strong> ·{' '}
            <strong className="tabular-nums text-emerald-700">+{summary.xpEarned} XP</strong>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startRun}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" />
              {t('Beste 60 segundo', 'Otros 60 segundos', 'Another 60 seconds')}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
