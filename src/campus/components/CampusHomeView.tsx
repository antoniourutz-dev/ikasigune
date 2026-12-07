import { profileStorageKey } from '../localProfiles';
import { useEffect, useMemo, useState } from 'react';
import {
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
  CAMPUS_MEDIA,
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
import { GUARDIANS, SUBJECT_GUARDIANS } from '../../guardians/guardianCatalog';
import { GUARDIAN_COPY } from '../../guardians/guardianCopy';
import {
  WorldScenarioStage,
  type AmbientSparkPoint,
  type ScenarioStationNode,
} from '../../guardians/WorldScenarioStage';
import { getWorldName } from '../../guardians/worldThemes';
import { buildHoyConKimuFromStorage } from '../hoyConKimuEngine';
import { BIRA_TUTOR_KEY, BIRA_TUTOR_EVENT } from '../../modules/euskara/logic/biraTutor';
import { getTodayDateKey } from '../../modules/abaco/math/dailyBasics';
import { HoyConKimuSection } from './HoyConKimuSection';
import { srcSetFor } from '../../assets/images';

const CAMPUS_AMBIENT_POINTS: AmbientSparkPoint[] = [
  { x: 47, y: 55, kind: 'mote' },
  { x: 64, y: 27, kind: 'beacon' },
  { x: 76, y: 74, kind: 'shimmer' },
];

const SUBJECT_DIORAMA_BY_SLUG: Record<ActiveSubjectId, string> = {
  matematicas: CAMPUS_MEDIA.mathWorld,
  musica: CAMPUS_MEDIA.musicWorld,
  euskara: CAMPUS_MEDIA.euskaraWorld,
};

interface CampusHomeViewProps {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
  summary: AggregatedStudentSummary;
  lastVisitedSubject: ActiveSubjectId | null;
  srsDueCount?: number;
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
  srsDueCount = 0,
  onOpenSearch,
  profile,
  onSaveProfile,
  onSkipWelcome,
}: CampusHomeViewProps) {
  const activeSubjects = getActiveSubjects();
  const plannedSubjects = getPlannedSubjects();
  const lastSubject = activeSubjects.find((s) => s.slug === lastVisitedSubject);
  const guardianCopy = GUARDIAN_COPY[language];

  const snapshotById = new Map(summary.subjects.map((s) => [s.subjectId, s]));
  const campusWorldName = getWorldName('campus', language);

  const [tutorRevision,setTutorRevision]=useState(0);
  const [todayKey,setTodayKey]=useState(getTodayDateKey);
  useEffect(()=>{
    const refresh=()=>{setTutorRevision(n=>n+1);setTodayKey(getTodayDateKey());};
    const storage=(event:StorageEvent)=>{if(event.key===profileStorageKey(BIRA_TUTOR_KEY)||event.key===null)refresh();};
    window.addEventListener(BIRA_TUTOR_EVENT,refresh);window.addEventListener('storage',storage);window.addEventListener('focus',refresh);
    const timer=window.setInterval(()=>setTodayKey(getTodayDateKey()),60000);
    return()=>{window.removeEventListener(BIRA_TUTOR_EVENT,refresh);window.removeEventListener('storage',storage);window.removeEventListener('focus',refresh);window.clearInterval(timer);};
  },[]);
  const hoyPlan = useMemo(
    () => buildHoyConKimuFromStorage(summary, language,todayKey),
    [summary, language,todayKey,tutorRevision]
  );

  const campusStations: ScenarioStationNode[] = useMemo(() => {
    const coords: Record<
      ActiveSubjectId,
      { x: number; y: number; kind: 'world-math' | 'world-music' | 'world-euskara'; labelPlacement: 'top' | 'bottom' }
    > = {
      matematicas: { x: 33, y: 36, kind: 'world-math', labelPlacement: 'top' },
      musica: { x: 61, y: 41, kind: 'world-music', labelPlacement: 'top' },
      euskara: { x: 66, y: 68, kind: 'world-euskara', labelPlacement: 'bottom' },
    };

    return activeSubjects.map((subject, idx) => {
      const slug = subject.slug as ActiveSubjectId;
      const snap = snapshotById.get(slug);
      const guardianId = SUBJECT_GUARDIANS[slug];
      const guardian = GUARDIANS[guardianId];
      const pos = coords[slug];
      return {
        id: slug,
        order: idx + 1,
        title: subject.worldName[language],
        subtitle: `${guardian.name} · ${subject.appName}`,
        kind: pos.kind,
        cefrOrTag: `${subject.subjectLabel[language]} · ${subject.ageRange[language]}`,
        learningGoal: subject.summary[language],
        description: subject.summary[language],
        mapX: pos.x,
        mapY: pos.y,
        stars: 0,
        maxStars: 0,
        progressText: snap
          ? `${copy.home.levelLabel} ${snap.level} · ${snap.xp} XP`
          : subject.highlights[language].join(' · '),
        labelPlacement: pos.labelPlacement,
        actionLabel: `${copy.home.enterPrefix} ${subject.appName}`,
      };
    });
  }, [activeSubjects, snapshotById, language, copy.home.levelLabel, copy.home.enterPrefix]);

  const handleEnterWorld = (stationId: string) => {
    const slug = stationId as ActiveSubjectId;
    window.location.hash = routeToHref(slug);
  };

  return (
    <main className={`${CAMPUS_UI_CLASSES.container} space-y-10 py-6 sm:space-y-12 sm:py-8 lg:py-10`}>
      {!profile.welcomeDone && (
        <CampusWelcomeCard
          copy={copy}
          initialName={profile.displayName}
          initialAgeBand={profile.ageBand}
          onSave={onSaveProfile}
          onSkip={onSkipWelcome}
        />
      )}

      {/* 1. Sculpted Campus Hero — El bosque del conocimiento (Kimu) */}
      <section className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]">
                {campusWorldName} · {copy.home.eyebrow}
              </p>
              <LanguageSwitcher
                language={language}
                onChange={onChangeLanguage}
                ariaLabel={copy.footer.languageLabel}
              />
            </div>

            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {copy.home.heroTitle}
            </h1>

            <p className="text-sm leading-snug text-slate-600 dark:text-slate-300 max-w-2xl">
              {copy.home.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {lastSubject && (
              <a
                href={routeToHref(lastSubject.slug as ActiveSubjectId)}
                className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} px-4`}
              >
                <span>
                  {copy.home.primaryCtaResume} {lastSubject.subjectLabel[language]}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href={routeToHref('panel')}
              className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary}`}
            >
              <Trophy className="h-4 w-4 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
              <span>{copy.home.secondaryCtaPanel}</span>
            </a>
          </div>
        </div>

        <HoyConKimuSection key={hoyPlan.todayKey} plan={hoyPlan} language={language}/>
        <WorldScenarioStage
          worldTheme="campus"
          imageSrc={CAMPUS_MEDIA.heroCampus}
          imageAlt="Diorama 3D de El bosque del conocimiento de Kimu con miradores hacia las montañas de Ku, el valle de Doinu y el río de Bira"
          regionTitle={campusWorldName}
          regionTag={copy.home.subjectsCount}
          regionTagline={guardianCopy.introduction}
          guardianId="kimu"
          guardianName={GUARDIANS.kimu.name}
          guardianRole={guardianCopy.roles.kimu}
          guardianGreeting={lastSubject ? guardianCopy.returnBody : guardianCopy.welcome}
          ambientPoints={CAMPUS_AMBIENT_POINTS}
          trailStationIds={['matematicas', 'musica', 'euskara']}
          stations={campusStations}
          onLaunchStation={handleEnterWorld}
          actionLabel={copy.home.primaryCtaExplore}
          hintLabel={
            language === 'eu'
              ? 'Aukeratu mundu bat mapan'
              : language === 'en'
                ? 'Choose a world on the map'
                : 'Elige un mundo en el mapa'
          }
          panelLabels={{
            whatYouLearn:
              language === 'eu'
                ? 'Zer aurkituko duzu'
                : language === 'en'
                  ? 'Inside this world'
                  : 'Qué explorarás',
            close:
              language === 'eu'
                ? 'Itxi xehetasuna'
                : language === 'en'
                  ? 'Close details'
                  : 'Cerrar detalle',
          }}
        />
      </section>

      {/* 2b. Smart Spaced-Repetition Callout (Leitner / SM-2) */}
      {srsDueCount > 0 && (
        <section
          aria-label={
            language === 'eu'
              ? 'Gaurko errepaso adimenduna (SRS)'
              : language === 'en'
              ? 'Smart spaced review due today'
              : 'Repaso inteligente pendiente hoy (SRS)'
          }
        >
          <a
            href="#/panel?tab=alumno&focus=srs"
            className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300/80 bg-amber-50/85 px-5 py-4 transition-colors hover:border-amber-400 hover:bg-amber-50 dark:border-amber-800/80 dark:bg-amber-950/35 dark:hover:border-amber-700"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-600 font-mono text-sm font-bold text-white tabular-nums">
                {srsDueCount}
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-amber-950 dark:text-amber-100">
                  {language === 'eu'
                    ? `Errepaso Adimenduna (SRS): ${srsDueCount} kontzeptu gaur prest`
                    : language === 'en'
                    ? `Smart Spaced Review (SRS): ${srsDueCount} concept${srsDueCount === 1 ? '' : 's'} due today`
                    : `Repaso Inteligente (SRS): ${srsDueCount} ${srsDueCount === 1 ? 'concepto listo' : 'conceptos listos'} hoy`}
                </p>
                <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
                  {language === 'eu'
                    ? 'Leitner / SM-2 algoritmoak indartzeko puntuak hauteman ditu zure ikasgaietan.'
                    : language === 'en'
                    ? 'Leitner / SM-2 spaced repetition prioritized weak spots across your subjects.'
                    : 'Repetición espaciada Leitner / SM-2 basada en tus errores recientes entre asignaturas.'}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-amber-800 whitespace-nowrap shrink-0">
              <span>
                {language === 'eu'
                  ? 'Hasi errepasoa'
                  : language === 'en'
                  ? 'Review now'
                  : 'Repasar ahora'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </section>
      )}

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
            const slug = subject.slug as ActiveSubjectId;
            const snap = snapshotById.get(slug);
            const href = routeToHref(slug);
            const guardianId = SUBJECT_GUARDIANS[slug];
            const guardian = GUARDIANS[guardianId];
            const dioramaSrc = SUBJECT_DIORAMA_BY_SLUG[slug];

            return (
              <article
                key={subject.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                {/* Sculpted 3D World Diorama Preview + Official Guardian */}
                <a
                  href={href}
                  aria-label={`${subject.worldName[language]} · ${guardian.name} — ${copy.home.enterPrefix} ${subject.appName}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-stone-200"
                >
                  <img
                    src={dioramaSrc}
                    srcSet={srcSetFor(dioramaSrc)}
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    alt={subject.worldName[language]}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-20 text-white">
                    <p className="text-[11px] font-semibold tracking-wide text-white/85">
                      {subject.worldName[language]}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-white">
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{subject.subjectLabel[language]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-white/85">{subject.ageRange[language]}</span>
                    </div>
                  </div>
                  <div className="pointer-events-none absolute bottom-2 right-2.5">
                    <GuardianAvatar guardian={guardianId} size={74} />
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
                        {guardian.name} · {subject.supportedLanguages.map((l) => l.toUpperCase()).join('/')}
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
