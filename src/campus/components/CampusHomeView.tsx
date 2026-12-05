import { useMemo } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Layers,
  Search,
  Target,
  Trophy,
} from 'lucide-react';
import {
  CAMPUS_UI_CLASSES,
  SUBJECT_CHROMATIC_THEMES,
} from '../designTokens';
import type { CampusAgeBand, CampusCopy, CampusLanguage, CampusProfileStorage } from '../i18n';
import { CampusWelcomeCard } from './CampusWelcomeCard';
import type {
  ActiveSubjectId,
  AggregatedStudentSummary,
} from '../studentAggregator';
import {
  getActiveSubjects,
  getPlannedSubjects,
  getSubjectBySlug,
  routeToHref,
} from '../subjectRegistry';
import {
  CampusProgressBar,
  CampusSectionHeader,
  LanguageSwitcher,
} from '../ui/Primitives';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { GuardianGestures, useGuardianGesture } from '../../guardians/GuardianGestures';
import { GUARDIANS, SUBJECT_GUARDIANS } from '../../guardians/guardianCatalog';
import { GUARDIAN_COPY } from '../../guardians/guardianCopy';
import { WorldBackdrop } from '../../guardians/WorldBackdrop';
import { getWorldName } from '../../guardians/worldThemes';
import { buildHoyConKimuFromStorage } from '../hoyConKimuEngine';
import { HoyConKimuSection } from './HoyConKimuSection';
import { scrollBehavior } from '../motion';

interface CampusHomeViewProps {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
  summary: AggregatedStudentSummary;
  lastVisitedSubject: ActiveSubjectId | null;
  onOpenSearch: () => void;
  profile: CampusProfileStorage;
  onSaveProfile: (profile: { displayName: string; ageBand?: CampusAgeBand }) => void;
  onSkipWelcome: () => void;
}

export function CampusHomeView({
  language,
  onChangeLanguage,
  copy,
  summary,
  lastVisitedSubject,
  onOpenSearch,
  profile,
  onSaveProfile,
  onSkipWelcome,
}: CampusHomeViewProps) {
  const activeSubjects = getActiveSubjects();
  const plannedSubjects = getPlannedSubjects();
  const lastSubject = activeSubjects.find((s) => s.slug === lastVisitedSubject);
  const guardianCopy = GUARDIAN_COPY[language];
  const kimuGesture = useGuardianGesture();

  const snapshotById = new Map(summary.subjects.map((s) => [s.subjectId, s]));
  const campusWorldName = getWorldName('campus', language);

  const hoyPlan = useMemo(
    () => buildHoyConKimuFromStorage(summary, language),
    [summary, language]
  );

  return (
    <main className={`${CAMPUS_UI_CLASSES.container} space-y-12 py-8 sm:space-y-14 sm:py-10 lg:py-12`}>
      {!profile.welcomeDone && (
        <CampusWelcomeCard
          copy={copy}
          initialName={profile.displayName}
          initialAgeBand={profile.ageBand}
          onSave={onSaveProfile}
          onSkip={onSkipWelcome}
        />
      )}

      {/* 1. Editorial Campus Hero — El bosque de Kimu */}
      <section className="grid items-stretch gap-6 lg:grid-cols-[1.08fr_1fr]">
        <div
          className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-7 p-6 sm:p-8 lg:p-10`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]">
                {campusWorldName} · {copy.home.eyebrow}
              </p>
              <LanguageSwitcher
                language={language}
                onChange={onChangeLanguage}
                ariaLabel={copy.footer.languageLabel}
              />
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-[2.75rem]">
              {copy.home.heroTitle}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {copy.home.heroSubtitle}
            </p>
          </div>

          <div className="space-y-5">
            {/* Single dominant Primary CTA + quiet secondary action */}
            <div className="flex flex-wrap items-center gap-3">
              {lastSubject ? (
                <a
                  href={routeToHref(lastSubject.slug as ActiveSubjectId)}
                  className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} px-5`}
                >
                  <span>
                    {copy.home.primaryCtaResume} {lastSubject.subjectLabel[language]}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('asignaturas')
                      ?.scrollIntoView({ behavior: scrollBehavior() })
                  }
                  className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} px-5`}
                >
                  <span>{copy.home.primaryCtaExplore}</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <a
                href={routeToHref('panel')}
                className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary}`}
              >
                <Trophy className="h-4 w-4 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
                <span>{copy.home.secondaryCtaPanel}</span>
              </a>
            </div>

            {/* Clean unboxed inline metadata */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-stone-200/80 pt-4 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>{copy.home.subjectsCount}</span>
              <span aria-hidden="true">·</span>
              <span>ES / EU / EN</span>
              <span aria-hidden="true">·</span>
              <span>{copy.footer.localStorageNote}</span>
            </div>
          </div>
        </div>

        {/* Kimu Welcome Showcase — El bosque de Kimu */}
        <aside
          aria-labelledby="kimu-welcome"
          className="relative isolate flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE4CE] bg-[#F2F5EA] p-6 sm:p-8 dark:border-[#2A3B2B] dark:bg-[#172118]"
        >
          <WorldBackdrop
            world="campus"
            className="absolute inset-x-0 bottom-0 -z-10 h-44 w-full text-[#3F5F22] dark:text-[#A9CE7A]"
          />
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]">
              {guardianCopy.roles.kimu}
            </p>
            <span className="font-display text-xs font-semibold tracking-[0.18em] text-[#3F5F22] dark:text-[#A9CE7A]">
              IKASIGUNE
            </span>
          </div>
          <div className="flex items-center gap-2 py-4 sm:gap-4">
            <div className="min-w-0 flex-1 space-y-3">
              <h2
                id="kimu-welcome"
                className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-3xl dark:text-white"
              >
                {guardianCopy.introduction}
              </h2>
              <p className="text-sm leading-relaxed text-[#2D4417]/85 dark:text-[#D5E6BC]/85">
                {guardianCopy.welcome}
              </p>
            </div>
            <div className="w-32 shrink-0 sm:w-48 lg:w-44 xl:w-52">
              <GuardianAvatar
                key={kimuGesture.revision}
                guardian="kimu"
                size={224}
                mood={kimuGesture.mood}
                eager
              />
            </div>
          </div>
          <GuardianGestures guardian="kimu" language={language} {...kimuGesture} />
          <p className="border-t border-[#3F5F22]/15 pt-4 text-sm leading-relaxed text-[#2D4417]/85 dark:border-[#A9CE7A]/15 dark:text-[#D5E6BC]/85">
            {lastSubject ? guardianCopy.returnBody : guardianCopy.welcomeBody}
          </p>
        </aside>
      </section>

      {/* 2. «Hoy con Kimu» — Evidence-based Pedagogical Hub & 6-Step Session */}
      <HoyConKimuSection plan={hoyPlan} language={language} />

      {/* 3. Active Subject Worlds — Las montañas de Ku · El valle de los sonidos · El río de las palabras */}
      <section id="asignaturas" className="scroll-mt-24 space-y-6" aria-labelledby="campus-subjects-heading">
        <CampusSectionHeader
          titleId="campus-subjects-heading"
          kicker={copy.home.subjectsKicker}
          title={copy.home.subjectsTitle}
          rightSlot={
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-stone-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
              <span>{copy.home.quickSearchCta}</span>
            </button>
          }
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activeSubjects.map((subject) => {
            const Icon = subject.icon;
            const snap = snapshotById.get(subject.slug as ActiveSubjectId);
            const href = routeToHref(subject.slug as ActiveSubjectId);
            const guardianId = SUBJECT_GUARDIANS[subject.slug as ActiveSubjectId];
            const guardian = GUARDIANS[guardianId];
            const worldId = subject.slug as ActiveSubjectId;

            return (
              <article
                key={subject.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                {/* Differentiated world chromatic identity strip */}
                <div aria-hidden="true" className={`h-1.5 w-full ${subject.theme.topStripClass}`} />

                {/* Subject World & Guardian Header */}
                <a
                  href={href}
                  aria-label={`${subject.worldName[language]} · ${guardian.name} — ${copy.home.enterPrefix} ${subject.appName}`}
                  className={`relative isolate grid h-52 grid-cols-[0.95fr_1.05fr] items-center gap-2 overflow-hidden px-5 pb-9 pt-4 ${guardian.surface}`}
                >
                  <WorldBackdrop
                    world={worldId}
                    className={`absolute inset-x-0 bottom-0 -z-10 h-36 w-full ${guardian.ink}`}
                  />
                  <div className={`min-w-0 space-y-1.5 ${guardian.ink}`}>
                    <p className="text-[11px] font-semibold tracking-wide">
                      {subject.worldName[language]}
                    </p>
                    <p className="font-display text-2xl font-bold tracking-tight">
                      {guardian.name}
                    </p>
                    <p className="text-xs font-medium leading-relaxed opacity-85">
                      {guardianCopy.gestures[guardianId]}
                    </p>
                  </div>
                  <GuardianAvatar guardian={guardianId} size={160} />
                  <div
                    className={`absolute inset-x-5 bottom-3.5 flex items-center justify-between gap-2 ${guardian.ink}`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{subject.subjectLabel[language]}</span>
                    </span>
                    <span className="text-[11px] font-medium">{subject.ageRange[language]}</span>
                  </div>
                </a>

                {/* Subject Content */}
                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                        {subject.appName}
                      </h3>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {subject.supportedLanguages.map((l) => l.toUpperCase()).join(' / ')}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {subject.summary[language]}
                    </p>

                    {/* Clean unboxed highlights metadata (zero pills) */}
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {subject.highlights[language].join(' · ')}
                    </p>
                  </div>

                  {/* Live subject progress + primary subject CTA */}
                  <div className="space-y-4 border-t border-stone-200/80 pt-4 dark:border-slate-800">
                    {snap && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                            {copy.home.levelLabel} {snap.level} · {snap.xp} XP
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              snap.dailyMission.completedToday
                                ? 'text-[#3F5F22] dark:text-[#A9CE7A]'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {snap.dailyMission.completedToday ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {snap.dailyMission.completedToday
                                ? copy.home.dailyDone
                                : copy.home.dailyPending}
                            </span>
                          </span>
                        </div>
                        <CampusProgressBar
                          percent={snap.levelPercent}
                          barClass={subject.theme.progressBarClass}
                          label={`${subject.appName} ${copy.home.levelLabel} ${snap.level}`}
                        />
                      </div>
                    )}

                    <a
                      href={href}
                      className={`inline-flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors ${subject.theme.accentBgClass} ${subject.theme.accentHoverBgClass}`}
                    >
                      <span>
                        {copy.home.enterPrefix} {subject.appName}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Daily Campus Circuit — 1-Click Direct Launch into Today's 3 Missions */}
      <section aria-labelledby="campus-daily-circuit-heading" className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]">
              {copy.home.dailyCircuitKicker} · {summary.completedDailyMissionsCount}/
              {summary.totalDailyMissionsCount}
            </p>
            <h2
              id="campus-daily-circuit-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white"
            >
              {summary.completedDailyMissionsCount === summary.totalDailyMissionsCount
                ? copy.home.dailyCircuitAllDone
                : copy.home.dailyCircuitTitle}
            </h2>
          </div>

          {summary.activeCompanions.length > 0 && (
            <div
              aria-label={copy.home.companionsLabel}
              className="flex items-center gap-2.5 self-start sm:self-auto"
            >
              <div className="flex gap-1">
                {summary.activeCompanions.map((comp) => (
                  <GuardianAvatar
                    key={`${comp.subjectId}-${comp.name}`}
                    guardian={SUBJECT_GUARDIANS[comp.subjectId]}
                    size={38}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {summary.activeCompanions.map((c) => c.name).join(' · ')}
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {summary.dailyMissions.map((mission) => {
            const theme = SUBJECT_CHROMATIC_THEMES[mission.themeKey];
            const subjectDef = getSubjectBySlug(mission.subjectId);
            const SubjectIcon = subjectDef?.icon ?? Target;

            return (
              <a
                key={mission.id}
                href={mission.dailyHref}
                className={`group flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  mission.completedToday
                    ? 'border-[#DCE4CE] bg-[#F2F5EA]/60 dark:border-[#2A3B2B] dark:bg-[#172118]/40'
                    : 'border-stone-200/90 bg-white hover:border-stone-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className={`inline-flex items-center gap-1.5 ${theme.accentTextClass}`}>
                      <SubjectIcon className="h-4 w-4" aria-hidden="true" />
                      <span>{mission.subjectLabel}</span>
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      +{mission.rewardXp} XP
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    {mission.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {mission.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-stone-200/70 pt-3 text-xs font-semibold dark:border-slate-800">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      mission.completedToday
                        ? 'text-[#3F5F22] dark:text-[#A9CE7A]'
                        : theme.accentTextClass
                    }`}
                  >
                    {mission.completedToday ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.home.dailyCircuitDoneCta}</span>
                      </>
                    ) : (
                      <span>{copy.home.dailyCircuitCta}</span>
                    )}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 5. Live Student Summary Strip + Honest Modular Roadmap */}
      <section className="space-y-6" aria-labelledby="campus-roadmap-heading">
        <a
          href={routeToHref('panel')}
          className="group block rounded-2xl border border-stone-200/90 bg-white transition-colors hover:border-[#4B6E2A]/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#84B354]/50"
        >
          <div className="grid divide-y divide-stone-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800">
            <div className="flex items-center gap-3.5 p-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F2F5EA] text-[#3F5F22] dark:bg-[#172118] dark:text-[#A9CE7A]">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {copy.home.statsTotalXp}
                </p>
                <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.totalXp} XP
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                  {summary.campusRank.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FAF3E6] text-[#965414] dark:bg-[#1E1812] dark:text-[#F0B469]">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {copy.home.statsStreak}
                </p>
                <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.activeStreakDays} {copy.home.daysUnit}
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                  {summary.displayName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EBF6F6] text-[#0B6870] dark:bg-[#122427] dark:text-[#6FD3D8]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {copy.home.statsMissions}
                </p>
                <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.completedDailyMissionsCount} / {summary.totalDailyMissionsCount}
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                  {summary.completedDailyMissionsCount === summary.totalDailyMissionsCount
                    ? copy.home.dailyDone
                    : copy.home.dailyPending}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F0EFF6] text-[#4B456B] dark:bg-[#1D1B2B] dark:text-[#C0B9E0]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {copy.home.statsAchievements}
                  </p>
                  <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                    {summary.unlockedAchievementsCount} / {summary.totalAchievementsCount}
                  </p>
                  <p className="truncate text-xs font-semibold text-[#3F5F22] group-hover:underline dark:text-[#A9CE7A]">
                    {copy.home.studentBannerAction}
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#3F5F22]"
                aria-hidden="true"
              />
            </div>
          </div>
        </a>

        <div className="grid gap-6 lg:grid-cols-2">
          <div
            className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-5 p-6 sm:p-7`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#3F5F22] dark:text-[#A9CE7A]">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>{copy.panel.kicker}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">
                {copy.home.studentBannerTitle}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {copy.home.studentBannerBody}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 pt-4 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                {summary.unlockedAchievementsCount}/{summary.totalAchievementsCount}{' '}
                {copy.home.statsAchievements.toLowerCase()} · {summary.totalXp} XP
              </span>
              <a
                href={routeToHref('panel')}
                className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary}`}
              >
                <span>{copy.home.studentBannerAction}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {plannedSubjects.map((planned) => {
            const PlannedIcon = planned.icon;
            return (
              <div
                key={planned.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-dashed border-stone-300 bg-white/80 p-6 sm:p-7 dark:border-slate-700 dark:bg-slate-900/60"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className={`inline-flex items-center gap-1.5 ${planned.theme.accentTextClass}`}>
                      <Layers className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.home.roadmapKicker}</span>
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {copy.home.plannedStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${planned.theme.softSurfaceClass} ${planned.theme.accentTextClass}`}
                    >
                      <PlannedIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2
                      id="campus-roadmap-heading"
                      className="font-display text-xl font-bold text-slate-900 dark:text-white"
                    >
                      {copy.home.plannedTitle}
                    </h2>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {copy.home.plannedDescription}
                  </p>
                </div>

                <div className="border-t border-stone-200/80 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {copy.home.plannedNote}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
