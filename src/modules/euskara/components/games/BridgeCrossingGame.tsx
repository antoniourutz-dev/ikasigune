import { useBiraArena,biraRng } from '../../logic/biraSocial';
import React, { useEffect,useMemo,useRef,useState } from 'react';
import {
  ArrowRight,
  Flame,
  Heart,
  Volume2,
} from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import {
  AnswerOption,
  GameFeedback,
  GameHUD,
  GameProgress,
  GameResults,
  GameShell,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import { getContextualGuardianFeedback } from '../../../../guardians/guardianFeedback';
import { UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
import { buildDeclensionRounds, buildVerbRounds } from '../../logic/euskaraEngine';
import { buildCatalogGameRounds, catalogPrompt, catalogFeedback, catalogPresentation } from '../../logic/catalogGameAdapter';
import { checkCatalogAnswer } from '../../logic/hitzbiraCatalog';
import { recordReviewAttempt } from '../../logic/biraReviewStore';
import type { CatalogPracticeItem } from '../../logic/hitzbiraCatalogTypes';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import type {
  DeclensionChallenge,
  EuskaraChapterId,
  EuskaraProgress,
  VerbDrill,
} from '../../types';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

interface BridgeCrossingGameProps {
  variant: 'kaia-zubia' | 'erreka-aditzak';
  catalogPilot?: boolean;
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

interface CrossingQuestion {
  id: string;
  tag: string;
  sentenceBefore: string;
  sentenceAfter: string;
  correct: string;
  options: [string, string, string, string];
  translation: string;
  explanation: string;
  fullSentenceEu: string;
  catalogItem?: CatalogPracticeItem;
}

const TOTAL_STEPS = 6;
const MAX_HEARTS = 3;

function buildCrossingQuestions(
  variant: 'kaia-zubia' | 'erreka-aditzak',
  progress: EuskaraProgress,
  catalogPilot = false,
  seed?:number
): CrossingQuestion[] {
  const lang = progress.supportLanguage;
  if (catalogPilot && seed===undefined) {
    const coast = variant === 'kaia-zubia';
    const rounds = buildCatalogGameRounds(coast ? 'kostaldea' : 'basoa', coast ? 'declension' : 'aux', TOTAL_STEPS, {allowPilot:true,level:progress.selectedLevel,contextual:true});
    if (rounds.length === TOTAL_STEPS) return rounds.map(({item,options})=>{
      const view=catalogPresentation(item,lang);
      return {id:item.id,tag:catalogPrompt(item,lang),sentenceBefore:view.sentenceBefore,sentenceAfter:view.sentenceAfter,
        correct:item.answer,options,translation:view.hint,explanation:catalogFeedback(item,lang),fullSentenceEu:view.fullSentence,catalogItem:item};
    });
  }
  if (variant === 'kaia-zubia') {
    const scope =
      progress.selectedLevel === 'hasiberriak' || progress.selectedLevel === 'esploratzaileak'
        ? progress.selectedLevel
        : 'all';
    const rounds: DeclensionChallenge[] = buildDeclensionRounds(seed===undefined?scope:progress.selectedLevel,TOTAL_STEPS,seed===undefined?Math.random:biraRng(seed,'bridge'),seed!==undefined);
    return rounds.map((d) => ({
      id: d.id,
      tag: d.caseLabel,
      sentenceBefore: d.sentenceBefore,
      sentenceAfter: d.sentenceAfter,
      correct: d.correctForm,
      options: d.options,
      translation: lang === 'en' ? d.translationEn : d.translationEs,
      explanation:
        lang === 'eu' ? d.explanationEu : lang === 'en' ? d.explanationEn : d.explanationEs,
      fullSentenceEu: `${d.sentenceBefore}${d.correctForm}${d.sentenceAfter}`,
    }));
  }

  const scope =
    progress.selectedLevel === 'maisuak' ? 'adituak' : progress.selectedLevel;
  const rounds: VerbDrill[] = buildVerbRounds(seed===undefined?scope:progress.selectedLevel,TOTAL_STEPS,seed===undefined?Math.random:biraRng(seed,'river'),seed!==undefined);
  return rounds.map((v) => ({
    id: v.id,
    tag: `${v.verbGroup.replace(/\s*\(C1\)$/,'')} · ${v.subjectPronoun}`,
    sentenceBefore: v.sentenceBefore,
    sentenceAfter: v.sentenceAfter,
    correct: v.correctForm,
    options: v.options,
    translation: lang === 'en' ? v.translationEn : v.translationEs,
    explanation: lang === 'eu' ? v.tipEu : lang === 'en' ? v.tipEn : v.tipEs,
    fullSentenceEu: `${v.sentenceBefore}${v.correctForm}${v.sentenceAfter}`,
  }));
}

export const BridgeCrossingGame: React.FC<BridgeCrossingGameProps> = ({
  variant,
  catalogPilot = false,
  progress,
  onExit,
  onCompleteSession,
}) => {
  const arena=useBiraArena();
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [questions, setQuestions] = useState<CrossingQuestion[]>(() =>
    buildCrossingQuestions(variant, progress, catalogPilot,arena?.seed)
  );
  const answeredRef=useRef(false),advancedRef=useRef(-1),animationRef=useRef<number|null>(null);
  useEffect(()=>()=>{if(animationRef.current!==null)window.clearTimeout(animationRef.current);},[]);
  const [stepIdx, setStepIdx] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hopAnim, setHopAnim] = useState<'idle' | 'hop' | 'splash'>('idle');
  const [summary, setSummary] = useState<{
    won: boolean;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
    correct: number;
    total: number;
  } | null>(null);

  const isCoast = variant === 'kaia-zubia';
  const totalSteps = Math.max(1, questions.length);
  const current = questions[stepIdx];
  const answered = selected !== null;
  const isCorrect = answered && !!current && (current.catalogItem ? checkCatalogAnswer(current.catalogItem, selected!) : selected === current.correct);

  const biraStep = useMemo(() => {
    if (summary?.won) return totalSteps;
    if (answered && isCorrect) return Math.min(totalSteps, stepIdx + 1);
    return stepIdx;
  }, [answered, isCorrect, stepIdx, summary, totalSteps]);

  const biraLeftPct = 8 + (biraStep / totalSteps) * 84;
  const stageBackdropSrc = isCoast
    ? UNIFIED_WORLD_SCENES.biraCoastStage
    : UNIFIED_WORLD_SCENES.biraForestMap;

  const restartGame = () => {
    if(arena)return;
    answeredRef.current=false;advancedRef.current=-1;
    if(animationRef.current!==null)window.clearTimeout(animationRef.current);
    euskaraSfx.tap(soundOn);
    setQuestions(buildCrossingQuestions(variant, progress, catalogPilot));
    setStepIdx(0);
    setHearts(MAX_HEARTS);
    setCorrectCount(0);
    setStreak(0);
    setSelected(null);
    setHopAnim('idle');
    setSummary(null);
  };

  const finishGame = (finalCorrect: number, finalHearts: number) => {
    const won = finalHearts > 0 && finalCorrect >= 3;
    const chapterId: EuskaraChapterId = variant;
    const overrideStars: 0 | 1 | 2 | 3 = !won
      ? finalCorrect >= 2
        ? 1
        : 0
      : finalCorrect === questions.length && finalHearts === MAX_HEARTS
        ? 3
        : finalCorrect >= 4
          ? 2
          : 1;

    const result = onCompleteSession({
      mode: variant,
      chapterId,
      title: isCoast ? 'Kaiako Zubia' : 'Errekako Aditz-Jauzia',
      correct: finalCorrect,
      total: questions.length,
      overrideStars,
      grammarAdded: finalCorrect,
    });
    if (won) euskaraSfx.victory(soundOn);
    setSummary({
      won,
      xpEarned: result.xpEarned,
      stars: result.stars,
      correct: finalCorrect,
      total: questions.length,
    });
  };

  const handleSelect = (option: string) => {
    if (answered || !current || answeredRef.current) return;
    answeredRef.current=true;setSelected(option);
    const hit=current.catalogItem ? checkCatalogAnswer(current.catalogItem, option) : option === current.correct;
    if(!arena&&current.catalogItem)recordReviewAttempt(current.catalogItem,hit,variant==='kaia-zubia'?'kostaldea':'basoa');
    if (hit) {
      euskaraSfx.correct(soundOn);
      speakBasqueText(current.fullSentenceEu, soundOn);
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      setHopAnim('hop');
      if(animationRef.current!==null)window.clearTimeout(animationRef.current);
      animationRef.current=window.setTimeout(() => setHopAnim('idle'), 320);
    } else {
      euskaraSfx.retry(soundOn);
      setStreak(0);
      setHearts((h) => Math.max(0, h - 1));
      setHopAnim('splash');
      if(animationRef.current!==null)window.clearTimeout(animationRef.current);
      animationRef.current=window.setTimeout(() => setHopAnim('idle'), 320);
    }
  };

  const handleNext = () => {
    if(!answered||summary||advancedRef.current===stepIdx)return;
    advancedRef.current=stepIdx;
    arena?.event({kind:'round',index:stepIdx+1});
    euskaraSfx.tap(soundOn);
    if (hearts <= 0) {
      finishGame(correctCount, 0);
      return;
    }
    if (stepIdx + 1 >= questions.length) {
      finishGame(correctCount, hearts);
      return;
    }
    answeredRef.current=false;
    setStepIdx((i) => i + 1);
    setSelected(null);
  };

  const title = isCoast
    ? t('Kaiako Zubia · Deklinabidea', 'El Puente del Muelle · Declinaciones', 'Harbor Bridge · Declensions')
    : t('Errekako Aditz-Jauzia', 'Salto de Verbos en el Río', 'River Verb Stepping-Stones');

  const regionName = isCoast
    ? 'Itsasaldeko Herria · Kaiako Zubia'
    : 'Harana eta Basoa · Erreka';

  return (
    <GameShell guardian="bira">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="bira"
            regionName={regionName}
            activityTitle={title}
            sceneSrc={stageBackdropSrc}
          />

          <GameHUD
            guardian="bira"
            backLabel={t('Mapara', 'Al mapa', 'To map')}
            eyebrow={catalogPilot ? regionName + ' · HitzBira / ' + t('Proba','Piloto','Pilot') : regionName}
            title={title}
            onBack={onExit}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <div className="flex items-center gap-3">
                <span className="text-slate-700">
                  {t('Urratsa', 'Paso', 'Step')}{' '}
                  <strong className="text-[#0B666D]">
                    {Math.min(stepIdx + 1, questions.length)}/{questions.length}
                  </strong>
                </span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 tabular-nums">
                    <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
                    {streak}×
                  </span>
                )}
                <div className="flex items-center gap-1" aria-label={t('Bihotzak', 'Vidas', 'Hearts')}>
                  {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
                    <Heart
                      key={idx}
                      className={`h-4 w-4 transition-transform duration-200 ${
                        idx < hearts
                          ? 'fill-rose-500 text-rose-500 scale-100'
                          : 'text-slate-200 scale-90'
                      }`}
                    />
                  ))}
                </div>
              </div>
            }
          />

          <GameProgress
            guardian="bira"
            current={biraStep}
            total={totalSteps}
            label={t('Zubiaren aurrerapena', 'Travesía del puente', 'Bridge crossing')}
          />

          {/* 2.5D Sculpted Basque Coastal / River Diorama Stage */}
          <div className="relative overflow-hidden rounded-2xl border border-[#CFE7E6] bg-[#E8F4F3] shadow-sm">
            <div className="relative h-24 sm:h-56 w-full overflow-hidden">
              <img
                src={stageBackdropSrc}
                alt={
                  isCoast
                    ? 'Diorama 2.5D del puente de piedra caliza y faro de Itsasaldeko Herria con Bira'
                    : 'Diorama 2.5D del río y robledal vasco de Harana eta Basoa con Bira'
                }
                className="h-full w-full object-cover object-center scale-[1.04] select-none"
              />
              {/* Soft sunlit atmospheric vignette so carved stone piers read cleanly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E2A30]/10 via-transparent to-[#0B3B40]/55"
              />
            </div>

            {/* Sculpted Limestone Bridge Piers / Stepping Stones Overlay */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3.5 px-4 sm:px-6">
              <div className="relative h-24">
                {/* Warm stone & timber span beam */}
                <div
                  className={`absolute left-[8%] right-[8%] top-[52px] h-2 rounded-full ${
                    isCoast
                      ? 'bg-[#EAE0CE]/85 shadow-xs'
                      : 'bg-[#0F7E86]/45'
                  }`}
                />

                {Array.from({ length: totalSteps + 1 }).map((_, idx) => {
                  const leftPct = 8 + (idx / totalSteps) * 84;
                  const passed = idx < biraStep;
                  const isCurrent = idx === biraStep;
                  const isGoal = idx === totalSteps;

                  return (
                    <div
                      key={idx}
                      style={{ left: `${leftPct}%` }}
                      className="absolute top-9 -translate-x-1/2 flex flex-col items-center"
                    >
                      <div
                        className={`flex h-9 w-10 sm:w-12 items-center justify-center border-2 text-xs font-extrabold shadow-sm transition-all duration-200 ${
                          isCoast ? 'rounded-xl' : 'rounded-full'
                        } ${
                          isGoal
                            ? 'border-[#C66E4E] bg-[#FDF2E6] text-[#9A4E2F]'
                            : passed
                              ? 'border-[#0B666D] bg-[#0F7E86] text-white'
                              : isCurrent
                                ? 'border-[#0F7E86] bg-[#FFFDF9] text-[#0B666D] ring-4 ring-[#7CCFD1]/55'
                                : 'border-[#D7CEBE] bg-[#FAF6EE]/95 text-slate-600'
                        }`}
                      >
                        {isGoal ? '★' : idx === 0 ? 'GO' : idx}
                      </div>
                    </div>
                  );
                })}

                {/* Official Bira Guardian gliding & hopping across the piers */}
                <div
                  style={{ left: `${biraLeftPct}%` }}
                  className={`absolute -top-6 -translate-x-1/2 transition-all duration-300 ease-out ${
                    hopAnim === 'hop'
                      ? '-translate-y-5 scale-110'
                      : hopAnim === 'splash'
                        ? 'translate-y-2 rotate-6'
                        : 'translate-y-0'
                  }`}
                >
                  <div className="relative">
                    {hopAnim === 'hop' && (
                      <span className="pointer-events-none absolute -inset-2 rounded-full border-2 border-[#7CCFD1] animate-ping" />
                    )}
                    <GuardianAvatar
                      guardian="bira"
                      mood={hopAnim === 'hop' || (answered && isCorrect) || summary?.won ? 'celebrate' : 'encourage'}
                      size={56}
                      className="drop-shadow-[0_6px_10px_rgba(9,54,58,0.45)]"
                    />
                    {hopAnim === 'hop' && (
                      <span className="absolute -top-2.5 -right-2 rounded-md bg-[#E6A84E] px-1.5 py-0.5 text-[10px] font-black text-[#3B260A] shadow">
                        +1 ★
                      </span>
                    )}
                    {hopAnim === 'splash' && (
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                        Plast!
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Question Card */}
          {!summary && current && (
            <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 sm:p-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B666D]">
                  {current.tag}
                </span>
                <button
                  type="button"
                  disabled={!!current.catalogItem && !answered}
                  onClick={() => speakBasqueText(current.fullSentenceEu, soundOn)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#D8EEEC] transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {t('Entzun', 'Escuchar', 'Listen')}
                </button>
              </div>

              <p className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {current.sentenceBefore}
                <span
                  className={`mx-1 inline-block min-w-[92px] border-b-2 px-2 py-0.5 text-center transition-colors ${
                    answered
                      ? isCorrect
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 rounded-md'
                        : 'border-rose-500 bg-rose-50 text-rose-700 rounded-md'
                      : 'border-[#0F7E86] text-[#0B666D]'
                  }`}
                >
                  {answered ? current.correct : '______'}
                </span>
                {current.sentenceAfter}
              </p>
              <p className="mt-1.5 text-sm text-slate-500">{current.translation}</p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {current.options.map((opt, idx) => {
                  const isChosen = selected === opt;
                  const isRightOpt = current.catalogItem ? checkCatalogAnswer(current.catalogItem,opt) : opt === current.correct;
                  const optState = !answered
                    ? 'idle'
                    : isRightOpt
                      ? 'correct'
                      : isChosen
                        ? 'incorrect'
                        : 'idle';

                  return (
                    <AnswerOption
                      key={opt}
                      guardian="bira"
                      indexLabel={String(idx + 1)}
                      label={opt}
                      state={optState}
                      disabled={answered}
                      onClick={() => handleSelect(opt)}
                    />
                  );
                })}
              </div>

              {answered && (
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <GameFeedback
                      guardian="bira"
                      kind={isCorrect ? 'success' : 'retry'}
                      title={
                        isCorrect
                          ? t(
                              'Oso ondo! Bira aurrera doa!',
                              '¡Muy bien! ¡Bira avanza un tramo!',
                              'Great jump! Bira moves forward!'
                            )
                          : t(
                              `Forma zuzena: «${current.correct}»`,
                              `Forma correcta: «${current.correct}»`,
                              `Correct form: "${current.correct}"`
                            )
                      }
                      text={current.explanation}
                    />
                  </div>
                  <button
                    type="button"
                    data-game-advance
                    onClick={handleNext}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F7E86] hover:bg-[#0B666D] px-5 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
                  >
                    {hearts <= 0 || stepIdx + 1 >= questions.length
                      ? t('Emaitza ikusi', 'Ver resultado', 'See result')
                      : t('Hurrengo jauzia', 'Siguiente salto', 'Next jump')}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          <GameResults
            guardian="bira"
            open={!arena&&Boolean(summary)}
            eyebrow={regionName}
            title={
              summary?.won
                ? t(
                    'Bikain! Beste aldera iritsi zara!',
                    '¡Genial! ¡Has cruzado hasta la otra orilla!',
                    'Awesome! You crossed safely!'
                  )
                : t(
                    'Itsasgora igo da! Saiatu berriro!',
                    '¡Subió la marea! ¡Inténtalo de nuevo!',
                    'The tide rose! Try again!'
                  )
            }
            subtitle={
              summary
                ? `${t('Asmatutakoak', 'Aciertos', 'Correct')}: ${summary.correct}/${summary.total}`
                : undefined
            }
            stars={summary?.stars ?? 0}
            xpEarned={summary?.xpEarned ?? 0}
            guardianMessage={
              summary
                ? getContextualGuardianFeedback({
                    guardian: 'bira',
                    skill: isCoast ? 'declensions' : 'verbs',
                    outcome: summary.won
                      ? summary.stars >= 2
                        ? 'success'
                        : 'partial'
                      : 'retry',
                    language: lang,
                  })
                : undefined
            }
            onRestart={restartGame}
            onBack={onExit}
            restartLabel={t('Berriro jolastu', 'Jugar otra vez', 'Play again')}
            backLabel={t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
          />
        </>
      )}
    </GameShell>
  );
};
