import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Gamepad2,
  RefreshCw,
  Target,
  Trophy,
} from 'lucide-react';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { GUARDIANS } from '../../guardians/guardianCatalog';
import {
  getMoodForPedagogicalState,
  getPedagogicalStateLabel,
  getWorldTheme,
} from '../../guardians/worldThemes';
import { CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import type { CampusLanguage } from '../i18n';
import {
  loadTodayGuidedSession,
  saveTodayGuidedSession,
  toggleGuidedSessionStep,
  type GuidedSessionStepId,
  type HoyConKimuPlan,
} from '../hoyConKimuEngine';
import { CampusProgressBar } from '../ui/Primitives';
import { KimuDirectorPanel } from './KimuDirectorPanel';

interface HoyConKimuSectionProps {
  plan: HoyConKimuPlan;
  language: CampusLanguage;
}

const UI_TEXT: Record<
  CampusLanguage,
  {
    kicker: string;
    title: string;
    subtitle: string;
    studyNowLabel: string;
    reinforceLabel: string;
    reinforceEmpty: string;
    gameLabel: string;
    nextGoalLabel: string;
    masteryTitle: string;
    masteryHint: string;
    pointsTitle: string;
    pointsHint: string;
    milestonesLabel: string;
    accuracyLabel: string;
    noAccuracyYet: string;
    sessionTitle: string;
    sessionSubtitle: string;
    markDone: string;
    markedDone: string;
    openGameCta: string;
  }
> = {
  es: {
    kicker: 'Hoy con Kimu',
    title: 'Tu ruta de aprendizaje para hoy',
    subtitle:
      'Kimu organiza tu sesión a partir de tu progreso real y te acompaña junto a Ku, Doinu y Bira.',
    studyNowLabel: 'Qué estudiar hoy',
    reinforceLabel: 'Qué conviene reforzar',
    reinforceEmpty:
      'Sin alertas de refuerzo por ahora. Cuando practiques ejercicios, Kimu detectará aquí los temas que conviene consolidar.',
    gameLabel: 'Juego recomendado para tu nivel',
    nextGoalLabel: 'Siguiente objetivo concreto',
    masteryTitle: 'Evidencias de aprendizaje',
    masteryHint: 'Progreso en temas, objetivos musicales con retención y unidades o lecturas completadas',
    pointsTitle: 'Puntos y constancia',
    pointsHint: 'Recompensa lúdica independiente del dominio',
    milestonesLabel: 'hitos registrados',
    accuracyLabel: 'Precisión de las respuestas',
    noAccuracyYet: 'Aún sin intentos',
    sessionTitle: 'Sesión guiada en 6 pasos',
    sessionSubtitle: 'Sigue el ritmo pedagógico paso a paso y marca cada fase al completarla.',
    markDone: 'Marcar paso hecho',
    markedDone: 'Paso completado',
    openGameCta: 'Abrir juego',
  },
  eu: {
    kicker: 'Gaur Kimurekin',
    title: 'Zure gaurko ikaskuntza-ibilbidea',
    subtitle:
      'Kimuk zure benetako aurrerapenetik abiatuta antolatzen du saioa, Ku, Doinu eta Birarekin batera.',
    studyNowLabel: 'Zer ikasi gaur',
    reinforceLabel: 'Zer indartu komeni da',
    reinforceEmpty:
      'Oraingoz ez dago indartzeko alertarik. Ariketak egin ahala, Kimuk hemen erakutsiko ditu sendotu beharreko gaiak.',
    gameLabel: 'Zure mailarako gomendatutako jolasa',
    nextGoalLabel: 'Hurrengo helburu zehatza',
    masteryTitle: 'Ikaskuntzaren ebidentziak',
    masteryHint: 'Gaien aurrerapena, atxikitako musika-helburuak eta osatutako unitateak edo irakurketak',
    pointsTitle: 'Puntuak eta jarraitutasuna',
    pointsHint: 'Jolas-saria, menderatzetik bereizia',
    milestonesLabel: 'mugarri erregistratuta',
    accuracyLabel: 'Erantzunen zehaztasuna',
    noAccuracyYet: 'Saiakerarik ez oraindik',
    sessionTitle: '6 pausoko saio gidatua',
    sessionSubtitle: 'Jarraitu erritmo pedagogikoa pausoz pauso eta markatu amaitutako faseak.',
    markDone: 'Markatu eginda',
    markedDone: 'Pausoa osatuta',
    openGameCta: 'Jolasa ireki',
  },
  en: {
    kicker: 'Today with Kimu',
    title: 'Your learning route for today',
    subtitle:
      'Kimu builds today’s plan from your real progress and hands off to Ku, Doinu, and Bira.',
    studyNowLabel: 'What to study today',
    reinforceLabel: 'What to reinforce',
    reinforceEmpty:
      'No reinforcement alerts right now. As you practise exercises, Kimu will surface topics worth consolidating here.',
    gameLabel: 'Recommended game for your level',
    nextGoalLabel: 'Next concrete goal',
    masteryTitle: 'Learning evidence',
    masteryHint: 'Topic progress, retained musical goals, and completed units or readings',
    pointsTitle: 'Points & streak',
    pointsHint: 'Playful motivation tracked separately from mastery',
    milestonesLabel: 'recorded milestones',
    accuracyLabel: 'Answer accuracy',
    noAccuracyYet: 'No attempts yet',
    sessionTitle: '6-step guided session',
    sessionSubtitle: 'Follow the pedagogical rhythm step by step and check off each stage.',
    markDone: 'Mark step done',
    markedDone: 'Step completed',
    openGameCta: 'Open game',
  },
};

export function HoyConKimuSection({ plan, language }: HoyConKimuSectionProps) {
  const t = UI_TEXT[language];
  const [sessionState, setSessionState] = useState(() => loadTodayGuidedSession(plan.todayKey));
  const [sessionOpen, setSessionOpen] = useState(false);
  const [selectedStepId, setSelectedStepId] = useState<GuidedSessionStepId>(() => {
    const saved = loadTodayGuidedSession(plan.todayKey);
    const firstPending = plan.guidedSessionSteps.find(
      (s) => !saved.completedSteps.includes(s.id)
    );
    return firstPending?.id ?? 'situarse';
  });

  const activeStep = useMemo(
    () =>
      plan.guidedSessionSteps.find((s) => s.id === selectedStepId) ??
      plan.guidedSessionSteps[0],
    [plan.guidedSessionSteps, selectedStepId]
  );

  const handleToggleStep = (stepId: GuidedSessionStepId) => {
    const next = toggleGuidedSessionStep(sessionState, stepId);
    setSessionState(next);
    saveTodayGuidedSession(next);
  };

  const focusTheme = SUBJECT_CHROMATIC_THEMES[plan.studyToday.subjectId];
  const gameTheme = SUBJECT_CHROMATIC_THEMES[plan.recommendedGame.subjectId];
  const activeGuardianWorld =
    activeStep.guardianId === 'kimu'
      ? 'campus'
      : activeStep.guardianId === 'ku'
      ? 'matematicas'
      : activeStep.guardianId === 'doinu'
      ? 'musica'
      : 'euskara';
  const activeStepTheme = getWorldTheme(activeGuardianWorld);
  const completedCount = sessionState.completedSteps.length;

  return (
    <section
      aria-labelledby="hoy-con-kimu-heading"
      className="space-y-6 rounded-2xl border border-[#DCE4CE] bg-white p-6 shadow-xs sm:p-8 dark:border-[#2A3B2B] dark:bg-slate-900"
      data-testid="hoy-con-kimu"
    >
      {/* Header row with Kimu & clear Mastery vs. Points strip */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <div className="shrink-0 rounded-2xl border border-[#DCE4CE] bg-[#F2F5EA] p-2 dark:border-[#2A3B2B] dark:bg-[#172118]">
            <GuardianAvatar guardian="kimu" mood="wave" size={64} />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]">
              {t.kicker}
            </p>
            <h2
              id="hoy-con-kimu-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
            >
              {t.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Explicit Separation: Real Learning Mastery vs. Game Points/XP */}
        <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:min-w-[420px]">
          <div className="rounded-xl border border-[#DCE4CE] bg-[#F7F9F2] px-4 py-3 dark:border-[#2A3B2B] dark:bg-[#141D15]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3F5F22] dark:text-[#A9CE7A]">
              <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.masteryTitle}</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
              {plan.masteryEvidence.totalMasteredMilestones}{' '}
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.milestonesLabel}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t.accuracyLabel}:{' '}
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {plan.masteryEvidence.overallAccuracyPercent !== null
                  ? `${plan.masteryEvidence.overallAccuracyPercent}%`
                  : t.noAccuracyYet}
              </strong>
            </p>
          </div>

          <div className="rounded-xl border border-stone-200/90 bg-stone-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Trophy className="h-3.5 w-3.5 text-[#B4691E] dark:text-[#F0B469]" aria-hidden="true" />
              <span>{t.pointsTitle}</span>
            </div>
            <p className="mt-1 font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
              {plan.gameRewards.totalXp} XP{' '}
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                · {plan.gameRewards.totalStars} ★
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t.pointsHint}
            </p>
          </div>
        </div>
      </div>

      <KimuDirectorPanel key={plan.todayKey} context={plan.director} language={language}/>
      <details className="space-y-4 rounded-xl border border-stone-200 p-3 dark:border-slate-800">
        <summary className="cursor-pointer text-sm font-bold text-slate-700 dark:text-slate-200">{language==='eu'?'Baliabide eta gomendio gehiago':language==='en'?'More resources and recommendations':'Más recursos y recomendaciones'}</summary>
      {/* Core Today Grid: One clear primary recommendation + Reinforcement & Game */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Card 1: Primary Focus Recommendation (prominent 5 cols) */}
        <div
          className={`flex flex-col justify-between gap-4 rounded-2xl border-2 p-5 sm:p-6 shadow-xs lg:col-span-5 ${focusTheme.softBorderClass} ${focusTheme.softSurfaceClass}`}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${focusTheme.accentTextClass}`}>
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.studyNowLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                <span>{plan.studyToday.durationLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{GUARDIANS[plan.studyToday.guardianId].name}</span>
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <GuardianAvatar guardian={plan.studyToday.guardianId} mood="encourage" size={56} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {plan.studyToday.worldName}
                </p>
                <h3 className="font-display text-xl font-bold leading-snug text-slate-950 dark:text-white">
                  {plan.studyToday.title}
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {plan.studyToday.reason}
            </p>
          </div>

          <a
            href={plan.studyToday.href}
            className={`inline-flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-colors ${focusTheme.accentBgClass} ${focusTheme.accentHoverBgClass}`}
          >
            <span>{plan.studyToday.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Card 2: What to reinforce (real performance data) */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <RefreshCw className="h-3.5 w-3.5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
              <span>{t.reinforceLabel}</span>
            </span>

            {plan.reinforceItems.length === 0 ? (
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {t.reinforceEmpty}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {plan.reinforceItems.map((item) => {
                  const itemTheme = SUBJECT_CHROMATIC_THEMES[item.subjectId];
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-stone-50/70 px-3 py-2.5 transition-colors hover:border-stone-300 hover:bg-stone-100/70 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="min-w-0">
                          <p className={`truncate text-xs font-semibold ${itemTheme.accentTextClass}`}>
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {item.detail}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Concrete next goal embedded cleanly at bottom */}
          <div className="space-y-2 border-t border-stone-200/80 pt-3.5 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                <Target className="h-3.5 w-3.5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
                <span>{t.nextGoalLabel}</span>
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                {plan.nextGoal.current}/{plan.nextGoal.target}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {plan.nextGoal.title}
            </p>
            <CampusProgressBar
              percent={plan.nextGoal.percent}
              barClass="bg-[#4B6E2A] dark:bg-[#84B354]"
              label={plan.nextGoal.title}
            />
          </div>
        </div>

        {/* Card 3: Level-appropriate Game */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 lg:col-span-3 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${gameTheme.accentTextClass}`}>
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.gameLabel}</span>
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {plan.recommendedGame.durationLabel ?? plan.recommendedGame.levelLabel}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {plan.recommendedGame.worldName}
              </p>
              <h3 className="font-display text-base font-bold leading-snug text-slate-950 dark:text-white">
                {plan.recommendedGame.gameTitle}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {plan.recommendedGame.description}
              </p>
            </div>
          </div>

          <a
            href={plan.recommendedGame.href}
            className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} w-full justify-between`}
          >
            <span>{t.openGameCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Collapsible 6-Step Guided Learning Session (keeps focus uncluttered) */}
      <div className="border-t border-stone-200/80 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setSessionOpen((v) => !v)}
          aria-expanded={sessionOpen}
          className="flex w-full items-center justify-between gap-3 rounded-xl px-1 py-1.5 text-left transition-colors hover:bg-stone-50 dark:hover:bg-slate-800/60 cursor-pointer"
        >
          <div>
            <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
              {t.sessionTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.sessionSubtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs font-semibold text-[#3F5F22] tabular-nums dark:text-[#A9CE7A]">
              {completedCount} / {plan.guidedSessionSteps.length}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform ${
                sessionOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </div>
        </button>

        {sessionOpen && (
          <div className="mt-4 space-y-4">
            {/* 6 clickable step buttons */}
            <div
              role="tablist"
              aria-label={t.sessionTitle}
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
            >
              {plan.guidedSessionSteps.map((step) => {
                const isDone = sessionState.completedSteps.includes(step.id);
                const isSelected = activeStep.id === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedStepId(step.id)}
                    className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#4B6E2A] bg-[#F2F5EA] text-[#2D4417] dark:border-[#84B354] dark:bg-[#1B281B] dark:text-[#CBE3A8]'
                        : isDone
                        ? 'border-stone-200 bg-stone-50/80 text-slate-600 hover:border-stone-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                        : 'border-stone-200 bg-white text-slate-700 hover:border-stone-300 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono opacity-65">{step.order}.</span> {step.label}
                    </span>
                    {isDone && (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-[#4B6E2A] dark:text-[#84B354]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Step Detail Panel with Guardian Handoff */}
            <div
              role="tabpanel"
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-5 ${activeStepTheme.palette.surfaceBorderClass} ${activeStepTheme.palette.surfaceTintClass}`}
            >
              <div className="flex items-start gap-3.5 sm:items-center">
                <GuardianAvatar
                  guardian={activeStep.guardianId}
                  mood={getMoodForPedagogicalState(activeStep.pedagogicalState)}
                  size={58}
                />
                <div className="min-w-0 space-y-1">
                  <p className={`text-xs font-semibold ${activeStepTheme.palette.accentTextClass}`}>
                    {activeStep.order}. {activeStep.label} · {GUARDIANS[activeStep.guardianId].name} ·{' '}
                    {getPedagogicalStateLabel(activeStep.pedagogicalState, language)}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {activeStep.prompt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleStep(activeStep.id)}
                  aria-pressed={sessionState.completedSteps.includes(activeStep.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    sessionState.completedSteps.includes(activeStep.id)
                      ? 'border-[#4B6E2A] bg-[#4B6E2A] text-white'
                      : 'border-stone-300 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {sessionState.completedSteps.includes(activeStep.id) ? t.markedDone : t.markDone}
                  </span>
                </button>

                <a
                  href={activeStep.href}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-colors ${activeStepTheme.palette.accentBgClass} ${activeStepTheme.palette.accentHoverBgClass}`}
                >
                  <span>{activeStep.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
      </details>
    </section>
  );
}
