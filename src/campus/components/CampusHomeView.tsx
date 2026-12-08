import { lazy, Suspense, useMemo } from 'react';
import { ArrowRight, CheckCircle2, Clock, Gamepad2, Search } from 'lucide-react';
import { CAMPUS_MEDIA, CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import type { CampusAgeBand, CampusCopy, CampusLanguage, CampusProfileStorage } from '../i18n';
import { CampusWelcomeCard } from './CampusWelcomeCard';
import type { ActiveSubjectId, AggregatedStudentSummary } from '../studentAggregator';
import { getActiveSubjects, getPlannedSubjects, getSubjectBySlug, routeToHref } from '../subjectRegistry';
import { LanguageSwitcher } from '../ui/Primitives';
import { CampusDisclosure } from '../ui/CampusDisclosure';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { GUARDIANS, SUBJECT_GUARDIANS } from '../../guardians/guardianCatalog';
import { GUARDIAN_COPY } from '../../guardians/guardianCopy';
import type { AmbientSparkPoint, ScenarioStationNode } from '../../guardians/WorldScenarioStage';
import { getWorldName } from '../../guardians/worldThemes';

const LazyWorldScenarioStage=lazy(()=>import('../../guardians/WorldScenarioStage').then(m=>({default:m.WorldScenarioStage})));
const LazyHoyConKimuWidget = lazy(() => import('./HoyConKimuWidget'));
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
  const t = (es: string, eu: string, en: string) => language === 'eu' ? eu : language === 'en' ? en : es;
  const guardianCopy = GUARDIAN_COPY[language];

  const snapshotById = new Map(summary.subjects.map((s) => [s.subjectId, s]));
  const campusWorldName = getWorldName('campus', language);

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
    <main data-testid="campus-home" className={`${CAMPUS_UI_CLASSES.container} space-y-4 py-3 sm:space-y-8 sm:py-7`}>
      <section className="flex flex-wrap items-start justify-between gap-3" aria-labelledby="campus-welcome">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="hidden text-xs font-semibold tracking-wide text-[#3F5F22] sm:block dark:text-[#A9CE7A]">{campusWorldName}</p>
          <h1 id="campus-welcome" className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {t('Aprende a tu ritmo', 'Ikasi zure erritmoan', 'Learn at your own pace')}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t('Matemáticas, música y euskera.', 'Matematika, musika eta euskara.', 'Mathematics, music and Basque.')}
          </p>
        </div>
        <div className="hidden sm:block">
          <LanguageSwitcher language={language} onChange={onChangeLanguage} ariaLabel={copy.footer.languageLabel}/>
        </div>
      </section>

      <div className="grid gap-4 sm:gap-8 min-[100rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[100rem]:items-start">
        <div className="min-w-0 space-y-4">
          <Suspense fallback={<div role="status" className="rounded-2xl border border-[#DCE4CE] bg-white p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">{t('Preparando tu recorrido…', 'Zure ibilbidea prestatzen…', 'Preparing your learning path…')}</div>}>
            <LazyHoyConKimuWidget summary={summary} language={language}/>
          </Suspense>

          {/* Optional profile setup after the first learning action, so it never pushes it below the fold. */}
          {!profile.welcomeDone && (
            <CampusWelcomeCard
              copy={copy}
              initialName={profile.displayName}
              initialAgeBand={profile.ageBand}
              onSave={onSaveProfile}
              onSkip={onSkipWelcome}
            />
          )}

          {srsDueCount > 0 && (
            <a href="#/panel?tab=alumno&focus=srs" className={`flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100 ${CAMPUS_UI_CLASSES.focusRing}`}>
              <Clock className="size-5 shrink-0" aria-hidden="true"/>
              <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{t('Repaso pendiente', 'Egiteke dagoen errepasoa', 'Review due')} · {srsDueCount}</span><span className="text-xs">{t('Consulta los conceptos pendientes de reforzar.', 'Ikusi indartu beharreko kontzeptuak.', 'Review concepts that need reinforcement.')}</span></span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true"/>
            </a>
          )}
        </div>
        <section data-testid="campus-subjects" aria-labelledby="campus-subjects-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 id="campus-subjects-heading" className="font-display text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">{t('Explora las asignaturas', 'Arakatu ikasgaiak', 'Explore subjects')}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('Elige un mundo para practicar por tu cuenta.', 'Aukeratu mundu bat zure kabuz praktikatzeko.', 'Choose a world to practise independently.')}</p>
            </div>
            <button type="button" onClick={onOpenSearch} className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary}`}><Search className="size-4" aria-hidden="true"/>{copy.home.quickSearchCta}</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeSubjects.map(subject => {
              const slug = subject.slug as ActiveSubjectId;
              const snap = snapshotById.get(slug);
              const guardianId = SUBJECT_GUARDIANS[slug];
              const Icon = subject.icon;
              const isLast = lastSubject?.slug === slug;
              return (
                <article key={slug} className={`flex min-w-0 flex-col overflow-hidden ${CAMPUS_UI_CLASSES.surfaceCard}`}>
                  <div className="relative aspect-[2.4/1] overflow-hidden bg-stone-200 dark:bg-slate-800">
                    <img src={SUBJECT_DIORAMA_BY_SLUG[slug]} srcSet={srcSetFor(SUBJECT_DIORAMA_BY_SLUG[slug])} sizes="(min-width: 1024px) 33vw, 100vw" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 to-transparent" aria-hidden="true"/>
                    <p className="absolute bottom-3 left-3 right-20 text-xs font-semibold text-white">{subject.worldName[language]}</p>
                    <div className="absolute bottom-1 right-2"><GuardianAvatar guardian={guardianId} size={62} decorative/></div>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="min-w-0">
                      <p className={`flex flex-wrap items-center gap-1.5 text-xs font-bold ${subject.theme.accentTextClass}`}><Icon className="size-4 shrink-0" aria-hidden="true"/>{subject.subjectLabel[language]} · {GUARDIANS[guardianId].name}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-950 dark:text-white">{subject.appName}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{subject.summary[language]}</p>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span>{subject.ageRange[language]} · {subject.supportedLanguages.map(l=>l.toUpperCase()).join('/')}</span>
                      {snap && <span className="font-semibold tabular-nums">{copy.home.levelLabel} {snap.level} · {snap.xp} XP</span>}
                    </div>
                    <a data-testid={`subject-entry-${slug}`} href={routeToHref(slug)} className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} w-full justify-between text-left`}>
                      <span>{isLast ? t('Volver a', 'Itzuli hona:', 'Back to') : copy.home.enterPrefix} {subject.appName}</span><ArrowRight className={`size-4 shrink-0 ${subject.theme.accentTextClass}`} aria-hidden="true"/>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <a href={routeToHref('arena')} className={`flex min-h-[48px] items-center gap-3 rounded-xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 ${CAMPUS_UI_CLASSES.focusRing}`}>
            <Gamepad2 className="size-5 shrink-0 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true"/>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-900 dark:text-white">IkasiGune Arena</span><span className="text-xs text-slate-600 dark:text-slate-300">{t('Juegos y actividades para compartir.', 'Partekatzeko jolasak eta jarduerak.', 'Games and activities to share.')}</span></span><ArrowRight className="size-4 shrink-0" aria-hidden="true"/>
          </a>
        </section>
      </div>

      <section aria-label={t('Más opciones del campus', 'Campuseko aukera gehiago', 'More campus options')} className="space-y-3">
        <CampusDisclosure testId="campus-daily-challenges" title={t('Retos diarios opcionales', 'Eguneroko aukerako erronkak', 'Optional daily challenges')}
          description={`${summary.completedDailyMissionsCount}/${summary.totalDailyMissionsCount} ${t('retos completados · independientes del itinerario de Kimu', 'erronka osatuta · Kimuren ibilbidetik bereizita', 'challenges completed · separate from Kimu’s learning path')}`}>
          <div className="grid gap-3 md:grid-cols-3">
            {summary.dailyMissions.map(mission => {
              const theme = SUBJECT_CHROMATIC_THEMES[mission.themeKey];
              const Icon = getSubjectBySlug(mission.subjectId)?.icon ?? Clock;
              return <a key={mission.id} href={mission.dailyHref} className={`flex min-w-0 flex-col gap-2 rounded-xl border border-stone-200 p-3 dark:border-slate-700 ${CAMPUS_UI_CLASSES.focusRing}`}>
                <span className={`flex flex-wrap items-center gap-1.5 text-xs font-bold ${theme.accentTextClass}`}><Icon className="size-4 shrink-0" aria-hidden="true"/>{mission.subjectLabel} · +{mission.rewardXp} XP</span>
                <span className="font-semibold text-slate-900 dark:text-white">{mission.title}</span>
                <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{mission.description}</span>
                <span className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs font-semibold">{mission.completedToday ? <><CheckCircle2 className="size-4" aria-hidden="true"/>{copy.home.dailyCircuitDoneCta}</> : copy.home.dailyCircuitCta}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/></span>
              </a>;
            })}
          </div>
        </CampusDisclosure>
        <CampusDisclosure testId="campus-world-map" title={t('Mapa de los mundos', 'Munduen mapa', 'World map')} description={t('Descubre el bosque de Kimu, Ku, Doinu y Bira.', 'Ezagutu Kimu, Ku, Doinu eta Biraren munduak.', 'Discover the worlds of Kimu, Ku, Doinu and Bira.')} defer>
        <Suspense fallback={<p role="status" className="p-4 text-sm">{t('Cargando mapa…','Mapa kargatzen…','Loading map…')}</p>}><LazyWorldScenarioStage
          worldTheme="campus"
          imageSrc={CAMPUS_MEDIA.heroCampus}
          imageAlt={t('El bosque de Kimu y los caminos hacia Ku, Doinu y Bira', 'Kimuren basoa eta Ku, Doinu eta Birarengana doazen bideak', 'Kimu’s forest and the paths to Ku, Doinu and Bira')}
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
        </Suspense></CampusDisclosure>
        <CampusDisclosure testId="campus-roadmap" title={t('Próximamente en el campus', 'Laster campusean', 'Coming to the campus')}>
          {plannedSubjects.map(planned => <div key={planned.id} className="space-y-1 p-2"><p className={`text-xs font-bold ${planned.theme.accentTextClass}`}>{copy.home.plannedStatus}</p><p className="text-base font-bold text-slate-900 dark:text-white">{copy.home.plannedTitle}</p><p className="text-sm text-slate-600 dark:text-slate-300">{copy.home.plannedDescription}</p><p className="text-xs text-slate-500 dark:text-slate-400">{copy.home.plannedNote}</p></div>)}
        </CampusDisclosure>
      </section>
    </main>
  );
}
