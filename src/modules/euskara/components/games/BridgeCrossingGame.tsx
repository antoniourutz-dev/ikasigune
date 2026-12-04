import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Heart,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getEuskaraCompanionById } from '../../data/companions';
import { buildDeclensionRounds, buildVerbRounds } from '../../logic/euskaraEngine';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import type {
  DeclensionChallenge,
  EuskaraChapterId,
  EuskaraProgress,
  VerbDrill,
} from '../../types';
import { EuskaraCompanionAvatar } from '../EuskaraCompanionAvatar';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

interface BridgeCrossingGameProps {
  variant: 'kaia-zubia' | 'erreka-aditzak';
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
}

const TOTAL_STEPS = 6;
const MAX_HEARTS = 3;

function buildCrossingQuestions(
  variant: 'kaia-zubia' | 'erreka-aditzak',
  progress: EuskaraProgress
): CrossingQuestion[] {
  const lang = progress.supportLanguage;
  if (variant === 'kaia-zubia') {
    const scope =
      progress.selectedLevel === 'hasiberriak' || progress.selectedLevel === 'esploratzaileak'
        ? progress.selectedLevel
        : 'all';
    const rounds: DeclensionChallenge[] = buildDeclensionRounds(scope, TOTAL_STEPS);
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

  // erreka-aditzak (A1-B2 verbs including NOR-NORI & NOR-NORI-NORK)
  const scope =
    progress.selectedLevel === 'maisuak' ? 'adituak' : progress.selectedLevel;
  const rounds: VerbDrill[] = buildVerbRounds(scope, TOTAL_STEPS);
  return rounds.map((v) => ({
    id: v.id,
    tag: `${v.verbGroup} · ${v.subjectPronoun}`,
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
  progress,
  onExit,
  onCompleteSession,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [questions, setQuestions] = useState<CrossingQuestion[]>(() =>
    buildCrossingQuestions(variant, progress)
  );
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

  const activeCompanion = getEuskaraCompanionById(progress.selectedCompanion);
  const isCoast = variant === 'kaia-zubia';
  const totalSteps = Math.max(1, questions.length);
  const current = questions[stepIdx];
  const answered = selected !== null;
  const isCorrect = answered && selected === current?.correct;

  // Companion sits on node 0..totalSteps (0 = start shore, totalSteps = lighthouse / far bank)
  const lurStep = useMemo(() => {
    if (summary?.won) return totalSteps;
    if (answered && isCorrect) return Math.min(totalSteps, stepIdx + 1);
    return stepIdx;
  }, [answered, isCorrect, stepIdx, summary, totalSteps]);

  const lurLeftPct = 7 + (lurStep / totalSteps) * 86;

  const restartGame = () => {
    euskaraSfx.tap(soundOn);
    setQuestions(buildCrossingQuestions(variant, progress));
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
    if (answered || !current) return;
    setSelected(option);
    if (option === current.correct) {
      euskaraSfx.correct(soundOn);
      speakBasqueText(current.fullSentenceEu, soundOn);
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      setHopAnim('hop');
      window.setTimeout(() => setHopAnim('idle'), 320);
    } else {
      euskaraSfx.retry(soundOn);
      setStreak(0);
      setHearts((h) => Math.max(0, h - 1));
      setHopAnim('splash');
      window.setTimeout(() => setHopAnim('idle'), 320);
    }
  };

  const handleNext = () => {
    euskaraSfx.tap(soundOn);
    if (hearts <= 0) {
      finishGame(correctCount, 0);
      return;
    }
    if (stepIdx + 1 >= questions.length) {
      finishGame(correctCount, hearts);
      return;
    }
    setStepIdx((i) => i + 1);
    setSelected(null);
  };

  const title = isCoast
    ? t('Kaiako Zubia · Deklinabidea', 'El Puente del Muelle · Declinaciones', 'Harbor Bridge · Declensions')
    : t('Errekako Aditz-Jauzia', 'Salto de Verbos en el Río', 'River Verb Stepping-Stones');

  return (
    <div className="space-y-4">
      {/* Compact Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t('Mapara', 'Al mapa', 'To map')}
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500">
              {t('Urratsa', 'Paso', 'Step')}{' '}
              <span className="font-bold tabular-nums text-emerald-700">
                {Math.min(stepIdx + 1, questions.length)}/{questions.length}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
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
                className={`h-5 w-5 transition-transform duration-200 ${
                  idx < hearts
                    ? 'fill-rose-500 text-rose-500 scale-100'
                    : 'text-slate-200 scale-90'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2D Animated Crossing Stage */}
      <div
        className={`relative overflow-hidden rounded-3xl border shadow-sm ${
          isCoast
            ? 'border-sky-200 bg-gradient-to-b from-sky-100 via-cyan-100 to-teal-200'
            : 'border-emerald-200 bg-gradient-to-b from-emerald-100 via-teal-100 to-emerald-200'
        }`}
      >
        {/* Background scenery */}
        <svg
          viewBox="0 0 900 220"
          preserveAspectRatio="none"
          className="h-44 sm:h-52 w-full block select-none"
          aria-hidden="true"
        >
          {/* Warm sun & soft clouds */}
          <circle cx="775" cy="46" r="34" fill="#FEF08A" opacity="0.35" />
          <circle cx="775" cy="46" r="24" fill="#FEF08A" opacity="0.92" />
          <g fill="#FFFFFF" opacity="0.78">
            <ellipse cx="180" cy="44" rx="34" ry="12" />
            <ellipse cx="204" cy="40" rx="22" ry="11" />
            <ellipse cx="485" cy="36" rx="40" ry="13" />
            <ellipse cx="515" cy="33" rx="24" ry="10" />
          </g>
          {/* Far Basque coastal hills / oak ridge */}
          <path
            d="M0 128 Q 140 72 290 116 Q 460 66 640 112 Q 780 78 900 120 L 900 154 L 0 154 Z"
            fill={isCoast ? '#6EE7B7' : '#34D399'}
            opacity="0.48"
          />
          {/* Water waves */}
          <path
            d="M0 152 Q 150 134 300 152 T 600 152 T 900 152 L 900 220 L 0 220 Z"
            fill={isCoast ? '#0284C7' : '#0D9488'}
            opacity="0.28"
          />
          <path
            d="M0 168 Q 110 152 220 168 T 440 168 T 660 168 T 900 168 L 900 220 L 0 220 Z"
            fill={isCoast ? '#0369A1' : '#0F766E'}
            opacity="0.4"
          />
          {/* Shimmer ripples */}
          <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.45">
            <line x1="170" y1="184" x2="225" y2="184" />
            <line x1="410" y1="194" x2="475" y2="194" />
            <line x1="635" y1="182" x2="695" y2="182" />
          </g>
          {/* Left start shore */}
          <path d="M0 134 L 96 134 L 118 220 L 0 220 Z" fill="#065F46" opacity="0.9" />
          {/* Right finish shore + Lighthouse (coast) or Ancient Oak (forest) */}
          <path d="M800 134 L 900 134 L 900 220 L 782 220 Z" fill="#065F46" opacity="0.9" />
          {isCoast ? (
            <g transform="translate(822, 42)">
              {/* Soft lighthouse glow */}
              <polygon points="26,20 -58,0 -58,42" fill="#FEF08A" opacity="0.22" />
              <rect x="14" y="24" width="24" height="68" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <rect x="14" y="42" width="24" height="14" fill="#DC2626" />
              <rect x="14" y="68" width="24" height="12" fill="#DC2626" />
              <path d="M10 24 L 26 8 L 42 24 Z" fill="#DC2626" />
              <circle cx="26" cy="20" r="5" fill="#FDE047" />
            </g>
          ) : (
            <g transform="translate(812, 44)">
              <rect x="26" y="46" width="14" height="44" rx="4" fill="#78350F" />
              <circle cx="33" cy="36" r="28" fill="#059669" />
              <circle cx="17" cy="44" r="18" fill="#10B981" />
              <circle cx="49" cy="44" r="18" fill="#047857" />
              <circle cx="12" cy="22" r="3" fill="#FEF08A" opacity="0.9" />
              <circle cx="58" cy="18" r="2.5" fill="#FEF08A" opacity="0.85" />
            </g>
          )}
        </svg>

        {/* Bridge Piers / Stepping Stones Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 px-4">
          <div className="relative h-24">
            {/* Connector beam for bridge */}
            {isCoast && (
              <div className="absolute left-[7%] right-[7%] top-12 h-2 rounded-full bg-amber-800/40" />
            )}

            {Array.from({ length: totalSteps + 1 }).map((_, idx) => {
              const leftPct = 7 + (idx / totalSteps) * 86;
              const passed = idx < lurStep;
              const isCurrent = idx === lurStep;
              const isGoal = idx === totalSteps;

              return (
                <div
                  key={idx}
                  style={{ left: `${leftPct}%` }}
                  className="absolute top-8 -translate-x-1/2 flex flex-col items-center"
                >
                  <div
                    className={`flex h-9 w-10 sm:w-12 items-center justify-center border-2 text-xs font-extrabold shadow-sm transition-all duration-200 ${
                      isCoast ? 'rounded-xl' : 'rounded-full'
                    } ${
                      isGoal
                        ? 'border-amber-400 bg-amber-100 text-amber-900'
                        : passed
                          ? 'border-emerald-600 bg-emerald-500 text-white'
                          : isCurrent
                            ? 'border-emerald-700 bg-white text-emerald-800 ring-4 ring-emerald-400/35'
                            : 'border-slate-300 bg-white/85 text-slate-500'
                    }`}
                  >
                    {isGoal ? '★' : idx === 0 ? 'GO' : idx}
                  </div>
                </div>
              );
            })}

            {/* Active Watercolor Companion hopping cleanly */}
            <div
              style={{ left: `${lurLeftPct}%` }}
              className={`absolute -top-7 -translate-x-1/2 transition-all duration-300 ease-out ${
                hopAnim === 'hop'
                  ? '-translate-y-5 scale-110'
                  : hopAnim === 'splash'
                    ? 'translate-y-2 rotate-6'
                    : 'translate-y-0'
              }`}
            >
              <div className="relative">
                {hopAnim === 'hop' && (
                  <span className="pointer-events-none absolute -inset-2 rounded-3xl border-2 border-amber-300/90 animate-ping" />
                )}
                <EuskaraCompanionAvatar
                  companionId={activeCompanion.id}
                  mood={hopAnim === 'hop' || (answered && isCorrect) || summary?.won ? 'celebrate' : 'happy'}
                  accessory={progress.equippedAccessory}
                  size="sm"
                  className="h-14 w-14 border-2 border-white shadow-md"
                />
                {hopAnim === 'hop' && (
                  <span className="absolute -top-3 -right-2 rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-amber-950 shadow">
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

      {/* Main Question / Summary Card */}
      {summary ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <EuskaraCompanionAvatar
              companionId={activeCompanion.id}
              mood={summary.won ? 'celebrate' : 'happy'}
              accessory={progress.equippedAccessory}
              size="lg"
              animated={summary.won}
            />
          </div>
          <div className="mx-auto mb-3 flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-9 w-9 ${
                  n <= summary.stars
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">
            {summary.won
              ? t('Bikain! Beste aldera iritsi zara!', '¡Genial! ¡Has cruzado hasta la otra orilla!', 'Awesome! You crossed safely!')
              : t('Itsasgora igo da! Saiatu berriro!', '¡Subió la marea! ¡Inténtalo de nuevo!', 'The tide rose! Try again!')}
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            {t('Asmatutakoak', 'Aciertos', 'Correct')}:{' '}
            <strong className="tabular-nums text-emerald-700">
              {summary.correct}/{summary.total}
            </strong>{' '}
            ·{' '}
            <strong className="tabular-nums text-emerald-700">+{summary.xpEarned} XP</strong>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={restartGame}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" />
              {t('Berriro jolastu', 'Jugar otra vez', 'Play again')}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              {t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
            </button>
          </div>
        </div>
      ) : current ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {current.tag}
            </span>
            <button
              type="button"
              onClick={() => speakBasqueText(current.fullSentenceEu, soundOn)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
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
                  : 'border-emerald-500 text-emerald-600'
              }`}
            >
              {answered ? current.correct : '______'}
            </span>
            {current.sentenceAfter}
          </p>
          <p className="mt-1.5 text-sm text-slate-500">{current.translation}</p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.options.map((opt) => {
              const isChosen = selected === opt;
              const isRightOpt = opt === current.correct;
              let btnClass =
                'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-emerald-400 hover:bg-emerald-50/60';
              if (answered) {
                if (isRightOpt) {
                  btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20';
                } else if (isChosen) {
                  btnClass = 'border-rose-400 bg-rose-50 text-rose-800';
                } else {
                  btnClass = 'border-slate-100 bg-slate-50 text-slate-400';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelect(opt)}
                  className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-base font-bold transition ${btnClass}`}
                >
                  <span>{opt}</span>
                  {answered && isRightOpt && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  )}
                  {answered && isChosen && !isRightOpt && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div
              className={`mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 ${
                isCorrect
                  ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                  : 'border-amber-200 bg-amber-50/80 text-amber-950'
              }`}
            >
              <div className="text-sm leading-relaxed">
                <strong className="block font-bold">
                  {isCorrect
                    ? t(
                        `Oso ondo! ${activeCompanion.name} aurrera doa!`,
                        `¡Muy bien! ¡${activeCompanion.name} avanza un tramo!`,
                        `Great jump! ${activeCompanion.name} moves forward!`
                      )
                    : t(`Forma zuzena: «${current.correct}»`, `Forma correcta: «${current.correct}»`, `Correct form: "${current.correct}"`)}
                </strong>
                <span className="text-slate-700">{current.explanation}</span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                {hearts <= 0 || stepIdx + 1 >= questions.length
                  ? t('Emaitza ikusi', 'Ver resultado', 'See result')
                  : t('Hurrengo jauzia', 'Siguiente salto', 'Next jump')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
