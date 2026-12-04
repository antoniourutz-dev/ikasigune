import {
  ArrowDownRight,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Search,
  Target,
  Trophy,
} from 'lucide-react';
import {
  CAMPUS_MEDIA,
  CAMPUS_UI_CLASSES,
  SUBJECT_CHROMATIC_THEMES,
} from '../designTokens';
import type { CampusCopy, CampusLanguage } from '../i18n';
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
  ResilientMedia,
} from '../ui/Primitives';

interface CampusHomeViewProps {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
  summary: AggregatedStudentSummary;
  lastVisitedSubject: ActiveSubjectId | null;
  onOpenSearch: () => void;
}

export function CampusHomeView({
  language,
  onChangeLanguage,
  copy,
  summary,
  lastVisitedSubject,
  onOpenSearch,
}: CampusHomeViewProps) {
  const activeSubjects = getActiveSubjects();
  const plannedSubjects = getPlannedSubjects();
  const lastSubject = activeSubjects.find((s) => s.slug === lastVisitedSubject);

  const snapshotById = new Map(summary.subjects.map((s) => [s.subjectId, s]));

  return (
    <main className={`${CAMPUS_UI_CLASSES.container} space-y-12 py-8 sm:space-y-14 sm:py-10 lg:py-12`}>
      {/* 1. Editorial Campus Hero — Balanced 2-Column Split */}
      <section className="grid items-stretch gap-6 lg:grid-cols-[1.08fr_1fr]">
        <div
          className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-7 p-6 sm:p-8 lg:p-10`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-400">
                {copy.home.eyebrow}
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
                      ?.scrollIntoView({ behavior: 'smooth' })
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
                <Trophy className="h-4 w-4 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />
                <span>{copy.home.secondaryCtaPanel}</span>
              </a>
            </div>

            {/* Clean unboxed inline metadata */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-slate-200/80 pt-4 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>{copy.home.subjectsCount}</span>
              <span aria-hidden="true">·</span>
              <span>ES / EU / EN</span>
              <span aria-hidden="true">·</span>
              <span>{copy.footer.localStorageNote}</span>
            </div>
          </div>
        </div>

        {/* Hero Campus Illustration */}
        <ResilientMedia
          src={CAMPUS_MEDIA.heroCampus}
          alt={copy.home.campusCaption}
          fallbackIcon={GraduationCap}
          fallbackTitle="IkasiGune Campus"
          fallbackBgClass="bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"
          className="min-h-[260px] rounded-2xl border border-slate-200/90 sm:min-h-[320px] lg:h-full dark:border-slate-800"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent"
          />
          <p className="absolute bottom-4 left-5 right-5 text-xs font-medium text-white/95 sm:text-sm">
            {copy.home.campusCaption}
          </p>
        </ResilientMedia>
      </section>

      {/* 2. Live Student Progress Strip (4-column full-width row below hero) */}
      <section aria-label={copy.panel.kicker}>
        <a
          href={routeToHref('panel')}
          className="group block rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
        >
          <div className="grid divide-y divide-slate-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800">
            <div className="flex items-center gap-3.5 p-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {copy.home.statsTotalXp}
                </p>
                <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.totalXp} XP
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {summary.campusRank.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {copy.home.statsStreak}
                </p>
                <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.activeStreakDays} {copy.home.daysUnit}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {summary.displayName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {copy.home.statsMissions}
                </p>
                <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.completedDailyMissionsCount} / {summary.totalDailyMissionsCount}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {summary.completedDailyMissionsCount === summary.totalDailyMissionsCount
                    ? copy.home.dailyDone
                    : copy.home.dailyPending}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {copy.home.statsAchievements}
                  </p>
                  <p className="font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
                    {summary.unlockedAchievementsCount} / {summary.totalAchievementsCount}
                  </p>
                  <p className="truncate text-xs font-semibold text-indigo-700 group-hover:underline dark:text-indigo-400">
                    {copy.home.studentBannerAction}
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-700"
                aria-hidden="true"
              />
            </div>
          </div>
        </a>
      </section>

      {/* 2b. Daily Campus Circuit — 1-Click Direct Launch into Today's 3 Missions */}
      <section aria-labelledby="campus-daily-circuit-heading" className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-400">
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

          {/* Active watercolor companions crew */}
          {summary.activeCompanions.length > 0 && (
            <div
              aria-label={copy.home.companionsLabel}
              className="flex items-center gap-2.5 self-start sm:self-auto"
            >
              <div className="flex -space-x-2">
                {summary.activeCompanions.map((comp) => (
                  <img
                    key={`${comp.subjectId}-${comp.name}`}
                    src={comp.imageSrc}
                    alt={`${comp.name} (${comp.subjectLabel})`}
                    title={`${comp.name} · ${comp.subjectLabel}`}
                    className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-xs dark:border-slate-900"
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {summary.activeCompanions.map((c) => c.name).join(' & ')}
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
                    ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/70 dark:bg-emerald-950/20'
                    : 'border-slate-200/90 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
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

                <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-semibold dark:border-slate-800">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      mission.completedToday
                        ? 'text-emerald-700 dark:text-emerald-400'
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

      {/* 3. Active Subject Worlds — Differentiated Chromatic Identities */}
      <section id="asignaturas" className="scroll-mt-24 space-y-6" aria-labelledby="campus-subjects-heading">
        <CampusSectionHeader
          titleId="campus-subjects-heading"
          kicker={copy.home.subjectsKicker}
          title={copy.home.subjectsTitle}
          rightSlot={
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>{copy.home.quickSearchCta}</span>
            </button>
          }
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activeSubjects.map((subject) => {
            const Icon = subject.icon;
            const snap = snapshotById.get(subject.slug as ActiveSubjectId);
            const href = routeToHref(subject.slug as ActiveSubjectId);

            return (
              <article
                key={subject.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                {/* Differentiated chromatic identity strip */}
                <div aria-hidden="true" className={`h-1.5 w-full ${subject.theme.topStripClass}`} />

                {/* Subject Visual */}
                <a href={href} aria-label={`${copy.home.enterPrefix} ${subject.appName}`} className="block">
                  <ResilientMedia
                    src={subject.image}
                    alt={`${subject.appName} — ${subject.subjectLabel[language]}`}
                    fallbackIcon={Icon}
                    fallbackTitle={subject.appName}
                    fallbackBgClass={subject.theme.softSurfaceClass}
                    className="h-52 sm:h-56"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent"
                    />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-white">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>{subject.subjectLabel[language]}</span>
                      </span>
                      <span className="text-xs font-medium text-white/90">
                        {subject.ageRange[language]}
                      </span>
                    </div>
                  </ResilientMedia>
                </a>

                {/* Subject Content */}
                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                        {subject.appName}
                      </h3>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {subject.supportedLanguages.map((l) => l.toUpperCase()).join(' / ')}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {subject.summary[language]}
                    </p>

                    {/* Clean unboxed highlights metadata (zero pills) */}
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {subject.highlights[language].join(' · ')}
                    </p>
                  </div>

                  {/* Live subject progress + primary subject CTA */}
                  <div className="space-y-4 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                    {snap && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                            {copy.home.levelLabel} {snap.level} · {snap.xp} XP
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              snap.dailyMission.completedToday
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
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

      {/* 4. Student Panel Spotlight + Honest Modular Roadmap */}
      <section className="grid gap-6 lg:grid-cols-2" aria-labelledby="campus-roadmap-heading">
        <div
          className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-5 p-6 sm:p-7`}
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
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

        {/* Planned Subject Card (Honest, non-simulated) */}
        {plannedSubjects.map((planned) => {
          const PlannedIcon = planned.icon;
          return (
            <div
              key={planned.id}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-dashed border-slate-300 bg-white/75 p-6 sm:p-7 dark:border-slate-700 dark:bg-slate-900/60"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className={`inline-flex items-center gap-1.5 ${planned.theme.accentTextClass}`}>
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.home.roadmapKicker}</span>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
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

              <div className="border-t border-slate-200/80 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {copy.home.plannedNote}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
