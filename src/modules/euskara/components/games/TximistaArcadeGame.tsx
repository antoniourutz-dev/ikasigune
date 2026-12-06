import { useBiraArena,biraRng } from '../../logic/biraSocial';
import React, { useEffect, useRef, useState } from 'react';
import { Flame, Play, Timer, Trophy, Zap } from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import {
  AnswerOption,
  GameHUD,
  GameResults,
  GameShell,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import { getContextualGuardianFeedback } from '../../../../guardians/guardianFeedback';
import { UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
import {
  buildTximistaPrompt,
  computeComboMultiplier,
  type TximistaPrompt,
} from '../../logic/memoryAndArcadeEngine';
import { euskaraSfx } from '../../logic/soundFx';
import { checkCatalogAnswer } from '../../logic/hitzbiraCatalog';
import { recordReviewAttempt } from '../../logic/biraReviewStore';
import type { EuskaraProgress } from '../../types';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

interface TximistaArcadeGameProps {
  catalogPilot?: boolean;
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

const TOTAL_SECONDS = 60;

export const TximistaArcadeGame: React.FC<TximistaArcadeGameProps> = ({
  progress,
  catalogPilot = false,
  onExit,
  onCompleteSession,
}) => {
  const arena=useBiraArena();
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
  const promptAt=(idx:number,excluded:ReadonlySet<string>)=>buildTximistaPrompt(lang,arena?biraRng(arena.seed,'lightning:'+idx):Math.random,excluded,!arena&&catalogPilot,arena?progress.selectedLevel:undefined);
  const [prompt, setPrompt] = useState<TximistaPrompt>(() => promptAt(0,new Set()));
  const [flash, setFlash] = useState<'none' | 'good' | 'bad'>('none');
  const [summary, setSummary] = useState<{
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
    isNewRecord: boolean;
  } | null>(null);

  const recentIdsRef = useRef<Set<string>>(new Set());
  const statsRef = useRef({ score: 0, correct: 0, attempted: 0, c1Solved: 0 });
  const finishedRef = useRef(false);
  const deadlineRef=useRef<number|null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const answerLockedRef = useRef(false);

  useEffect(() => {
    if(!arena)statsRef.current = { score, correct, attempted, c1Solved };
  }, [score, correct, attempted, c1Solved,arena]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    if(deadlineRef.current===null)deadlineRef.current=performance.now()+TOTAL_SECONDS*1000;
    const tick=()=>{
      const left=Math.max(0,Math.ceil((deadlineRef.current!-performance.now())/1000));
      setSecondsLeft(left);
      if(left>0||finishedRef.current)return;
      finishedRef.current=true;
      window.clearInterval(interval);
      if(flashTimerRef.current!==null)window.clearTimeout(flashTimerRef.current);
      const s=statsRef.current;
      const stars:0|1|2|3=s.score>=220?3:s.score>=120?2:s.correct>=3?1:0;
      const isNewRecord=!arena&&!catalogPilot&&s.score>progress.tximistaBestScore&&s.score>0;
      const res=onCompleteSession({mode:'tximista-arcade',chapterId:'erloju-tximista',title:'Atzizki-Erlojua (Tximista 60s)',correct:s.correct,total:Math.max(1,s.attempted),overrideStars:stars,grammarAdded:s.correct,tximistaScore:s.score,c1SolvedAdded:s.c1Solved});
      euskaraSfx.victory(soundOn);
      setSummary({xpEarned:res.xpEarned,stars:res.stars,isNewRecord});setPhase('done');
    };
    const interval=window.setInterval(tick,100);
    return()=>window.clearInterval(interval);
  },[phase,onCompleteSession,progress.tximistaBestScore,soundOn,catalogPilot,arena]);

  const startRun = () => {
    if(arena&&phase!=='ready')return;
    deadlineRef.current=performance.now()+TOTAL_SECONDS*1000;
    statsRef.current={score:0,correct:0,attempted:0,c1Solved:0};
    euskaraSfx.tap(soundOn);
    finishedRef.current = false;
    answerLockedRef.current = false;
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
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
    const first = promptAt(0,new Set());
    recentIdsRef.current.add(first.id);
    setPrompt(first);
    setPhase('playing');
  };

  const handleAnswer = (choice: string) => {
    if (phase !== 'playing' || answerLockedRef.current || finishedRef.current || (deadlineRef.current!==null&&performance.now()>=deadlineRef.current)) return;
    answerLockedRef.current = true;
    const isHit = prompt.catalogItem?checkCatalogAnswer(prompt.catalogItem,choice):choice === prompt.correctOption;
    if(!arena&&prompt.catalogItem)recordReviewAttempt(prompt.catalogItem,isHit,'plaza');
    if(arena){const stats=statsRef.current;stats.attempted++;if(isHit){stats.correct++;stats.score+=20*computeComboMultiplier(streak+1);if(prompt.isC1)stats.c1Solved++;}}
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
      if(finishedRef.current)return;
      setFlash('none');
      if (!arena&&recentIdsRef.current.size > 16) recentIdsRef.current.clear();
      const next = promptAt(statsRef.current.attempted,recentIdsRef.current);
      if(arena&&recentIdsRef.current.has(next.id))recentIdsRef.current.clear();
      recentIdsRef.current.add(next.id);
      setPrompt(next);
      answerLockedRef.current = false;
    }, 220);
  };

  const multiplier = computeComboMultiplier(streak);
  const timePct = Math.round((secondsLeft / TOTAL_SECONDS) * 100);
  const title = t('Atzizki-Erlojua · Tximista 60s', 'Reloj Relámpago · Arcade 60s', 'Lightning Clock · 60s Arcade');

  return (
    <GameShell guardian="bira">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="bira"
            regionName="Hiriko Plaza eta Kultura · Erlojua"
            activityTitle={title}
            sceneSrc={UNIFIED_WORLD_SCENES.biraPlazaMap}
          />

          <GameHUD
            guardian="bira"
            backLabel={t('Mapara', 'Al mapa', 'To map')}
            eyebrow={arena?'Arena · Tximista':catalogPilot ? 'Hiriko Plaza · HitzBira / ' + t('Proba','Piloto','Pilot') : `Hiriko Plaza · ${t('Errekorra', 'Récord', 'Best')}: ${progress.tximistaBestScore} pts`}
            title={title}
            onBack={onExit}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <div className="flex items-center gap-3 text-xs sm:text-sm font-extrabold tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#0B666D]">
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
            }
          />

          {/* Timer Bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className={`h-full transition-all duration-300 ${
                secondsLeft <= 10 ? 'bg-rose-500' : 'bg-[#0F7E86]'
              }`}
              style={{ width: `${timePct}%` }}
            />
          </div>

          {phase === 'ready' && (
            <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-7 sm:p-9 text-center shadow-2xs">
              <div className="mx-auto mb-4 flex justify-center">
                <GuardianAvatar guardian="bira" mood="encourage" size={84} />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                {t('Prest 60 segundoko tximistarako?', '¿Listo para 60 segundos a toda velocidad?', 'Ready for a 60-second Basque sprint?')}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 leading-relaxed">
                {arena?t('Aukeratutako mailako edo beheragoko erronkak. Segidak biderkatzailea ×4raino igotzen du!','Retos del nivel seleccionado o inferior. ¡Las rachas elevan el multiplicador hasta ×4!','Challenges at the chosen level or below. Streaks raise the multiplier up to ×4!'):t(
                  'Deklinabideak, aditzak, B2 lokailuak eta C1 esapideak nahastuta. Jarraian asmatuz gero, biderkatzailea ×4raino igotzen da!',
                  'Declinaciones, verbos, conectores B2 y modismos C1 mezclados. Cada racha sube tu multiplicador hasta ×4.',
                  'Rapid-fire mix of declensions, verbs, B2 connectors, and C1 idioms. Build streaks up to ×4 multiplier!'
                )}
              </p>
              <button
                type="button"
                onClick={startRun}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F7E86] hover:bg-[#0B666D] px-7 py-3.5 text-base font-extrabold text-white shadow-xs transition cursor-pointer"
              >
                <Play className="h-5 w-5 fill-current" />
                {t('Hasi 60s erronka!', '¡Empezar 60 segundos!', 'Start 60s sprint!')}
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div
              className={`rounded-2xl border-2 bg-[#FFFDF9] p-6 sm:p-8 shadow-2xs transition-colors duration-150 ${
                flash === 'good'
                  ? 'border-emerald-500 bg-emerald-50/40'
                  : flash === 'bad'
                    ? 'border-rose-400 bg-rose-50/40'
                    : 'border-[#CFE7E6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[#0B666D]">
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
                {prompt.options.map((opt, idx) => (
                  <AnswerOption
                    key={opt}
                    guardian="bira"
                    indexLabel={String(idx + 1)}
                    label={opt}
                    disabled={flash !== 'none'}
                    onClick={() => handleAnswer(opt)}
                  />
                ))}
              </div>
            </div>
          )}

          <GameResults
            guardian="bira"
            open={!arena&&phase === 'done' && Boolean(summary)}
            eyebrow={
              summary?.isNewRecord
                ? t('Errekor berria!', '¡Nuevo récord personal!', 'New personal record!')
                : 'Hiriko Plaza · Tximista 60s'
            }
            title={`${score} pts`}
            subtitle={`${t('Asmatutakoak', 'Aciertos', 'Correct')}: ${correct}/${attempted} · ${t('Bolada onena', 'Mejor racha', 'Best streak')}: ${bestStreak}`}
            stars={summary?.stars ?? 0}
            xpEarned={summary?.xpEarned ?? 0}
            guardianMessage={
              summary
                ? getContextualGuardianFeedback({
                    guardian: 'bira',
                    skill: 'declensions',
                    outcome:
                      summary.stars >= 2
                        ? 'success'
                        : summary.stars === 1
                          ? 'partial'
                          : 'retry',
                    language: lang,
                  })
                : undefined
            }
            rewardTitle={summary?.isNewRecord ? t('Errekor berria', 'Nuevo récord', 'New record') : undefined}
            onRestart={startRun}
            onBack={onExit}
            restartLabel={t('Beste 60 segundo', 'Otros 60 segundos', 'Another 60 seconds')}
            backLabel={t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
            extra={
              summary?.isNewRecord ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  {t('Zure marka gainditu duzu!', '¡Has superado tu mejor marca!', 'You beat your personal best!')}
                </div>
              ) : undefined
            }
          />
        </>
      )}
    </GameShell>
  );
};
