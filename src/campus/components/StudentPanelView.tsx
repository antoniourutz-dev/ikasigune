import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  HardDrive,
  Lock,
  Pencil,
  Target,
  Trophy,
} from 'lucide-react';
import {
  CAMPUS_UI_CLASSES,
  SUBJECT_CHROMATIC_THEMES,
} from '../designTokens';
import type { CampusCopy, CampusLanguage } from '../i18n';
import type {
  ActiveSubjectId,
  AggregatedStudentSummary,
} from '../studentAggregator';
import { getSubjectBySlug, routeToHref } from '../subjectRegistry';
import {
  CampusProgressBar,
  CampusSectionHeader,
  LanguageSwitcher,
} from '../ui/Primitives';

interface StudentPanelViewProps {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
  summary: AggregatedStudentSummary;
  onSaveDisplayName: (name: string) => void;
}

type AchievementFilter = 'all' | ActiveSubjectId | 'unlocked';

function formatShortDate(timestampMs: number, language: CampusLanguage): string {
  if (!timestampMs) return '';
  try {
    const locale = language === 'eu' ? 'eu-ES' : language === 'en' ? 'en-US' : 'es-ES';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
    }).format(new Date(timestampMs));
  } catch {
    return '';
  }
}

export function StudentPanelView({
  language,
  onChangeLanguage,
  copy,
  summary,
  onSaveDisplayName,
}: StudentPanelViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(summary.displayName);
  const [nameSavedFeedback, setNameSavedFeedback] = useState(false);
  const [achievementFilter, setAchievementFilter] = useState<AchievementFilter>('all');

  const handleSubmitName = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    onSaveDisplayName(trimmed);
    setEditingName(false);
    setNameSavedFeedback(true);
    window.setTimeout(() => setNameSavedFeedback(false), 2200);
  };

  const filteredAchievements = summary.achievements.filter((ach) => {
    if (achievementFilter === 'all') return true;
    if (achievementFilter === 'unlocked') return ach.unlocked;
    return ach.subjectId === achievementFilter;
  });

  const initials = summary.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'IK';

  return (
    <main className={`${CAMPUS_UI_CLASSES.container} space-y-12 py-8 sm:space-y-14 sm:py-10`}>
      {/* 1. Student Identity & Campus Rank Hero Card */}
      <section className={`${CAMPUS_UI_CLASSES.surfaceCard} p-6 sm:p-8`}>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              aria-hidden="true"
              className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-indigo-700 font-display text-2xl font-bold text-white"
            >
              {initials}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-400">
                {copy.panel.kicker}
              </p>

              {editingName ? (
                <form
                  onSubmit={handleSubmitName}
                  className="flex flex-wrap items-center gap-2 pt-0.5"
                >
                  <label htmlFor="campus-student-name" className="sr-only">
                    {copy.panel.editNameLabel}
                  </label>
                  <input
                    id="campus-student-name"
                    type="text"
                    maxLength={32}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder={copy.panel.editNamePlaceholder}
                    autoFocus
                    className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="submit"
                    className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} min-h-[40px] py-1.5 text-xs`}
                  >
                    {copy.panel.saveName}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(summary.displayName);
                      setEditingName(false);
                    }}
                    className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} min-h-[40px] py-1.5 text-xs`}
                  >
                    ✕
                  </button>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                    {summary.displayName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(summary.displayName);
                      setEditingName(true);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {nameSavedFeedback ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>{copy.panel.savedName}</span>
                      </>
                    ) : (
                      <>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.panel.changeName}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <p className="max-w-xl text-sm text-slate-600 dark:text-slate-400">
                {copy.panel.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start">
            <LanguageSwitcher
              language={language}
              onChange={onChangeLanguage}
              ariaLabel={copy.footer.languageLabel}
            />
          </div>
        </div>

        {/* Campus Rank Progress */}
        <div className="mt-7 space-y-2.5 border-t border-slate-200/80 pt-6 dark:border-slate-800">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className="font-display font-bold text-slate-950 dark:text-white">
              {copy.panel.campusRankLabel} {summary.campusRank.rankNumber} ·{' '}
              {summary.campusRank.title}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {summary.campusRank.xpToNextRank} {copy.panel.nextRankXp}
            </span>
          </div>
          <CampusProgressBar
            percent={summary.campusRank.progressPercent}
            barClass="bg-indigo-700 dark:bg-indigo-400"
            label={`${copy.panel.campusRankLabel} ${summary.campusRank.rankNumber}`}
          />
        </div>

        {/* 4 Summary Metrics */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.totalXpLabel}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              {summary.totalXp} XP
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.bestStreakLabel}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              <Flame className="h-5 w-5 text-amber-600" aria-hidden="true" />
              <span>
                {summary.activeStreakDays} {copy.home.daysUnit}
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.missionsTodayLabel}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              <Target className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <span>
                {summary.completedDailyMissionsCount} / {summary.totalDailyMissionsCount}
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.achievementsLabel}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              <Trophy className="h-5 w-5 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />
              <span>
                {summary.unlockedAchievementsCount} / {summary.totalAchievementsCount}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Daily Missions across Active Subjects */}
      <section className="space-y-5" aria-labelledby="panel-missions-heading">
        <CampusSectionHeader
          titleId="panel-missions-heading"
          kicker={copy.panel.missionsTodayLabel}
          title={copy.panel.missionsSectionTitle}
          subtitle={copy.panel.missionsSectionSub}
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {summary.dailyMissions.map((mission) => {
            const theme = SUBJECT_CHROMATIC_THEMES[mission.themeKey];
            const subjectDef = getSubjectBySlug(mission.subjectId);
            const SubjectIcon = subjectDef?.icon ?? Target;

            return (
              <article
                key={mission.id}
                className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div aria-hidden="true" className={`h-1 w-full ${theme.topStripClass}`} />
                <div className="flex flex-1 flex-col justify-between gap-5 px-6 pb-6 pt-2">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className={`inline-flex items-center gap-1.5 ${theme.accentTextClass}`}>
                        <SubjectIcon className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {mission.subjectLabel} · {mission.appName}
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                        +{mission.rewardXp} XP
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      {mission.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {mission.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        mission.completedToday
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {mission.completedToday ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {mission.completedToday
                          ? copy.panel.missionDoneLabel
                          : copy.panel.missionPendingLabel}
                      </span>
                    </span>

                    <a
                      href={routeToHref(mission.subjectId)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${theme.accentBgClass} ${theme.accentHoverBgClass}`}
                    >
                      <span>{copy.panel.missionGoCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Progress by Subject */}
      <section className="space-y-5" aria-labelledby="panel-subjects-heading">
        <CampusSectionHeader
          titleId="panel-subjects-heading"
          kicker={copy.home.subjectsKicker}
          title={copy.panel.subjectsSectionTitle}
          subtitle={copy.panel.subjectsSectionSub}
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {summary.subjects.map((snap) => {
            const theme = SUBJECT_CHROMATIC_THEMES[snap.themeKey];
            const subjectDef = getSubjectBySlug(snap.subjectId);
            const Icon = subjectDef?.icon ?? Trophy;

            return (
              <div
                key={snap.subjectId}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div aria-hidden="true" className={`h-1.5 w-full ${theme.topStripClass}`} />
                <div className="space-y-5 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${theme.softSurfaceClass} ${theme.accentTextClass}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className={`text-xs font-semibold ${theme.accentTextClass}`}>
                          {snap.subjectLabel}
                        </p>
                        <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                          {snap.appName}
                        </h3>
                      </div>
                    </div>

                    <a
                      href={routeToHref(snap.subjectId)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${theme.accentBgClass} ${theme.accentHoverBgClass}`}
                    >
                      <span>{copy.panel.openSubjectCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                      <span className="text-slate-700 dark:text-slate-200">
                        {copy.home.levelLabel} {snap.level} · {snap.levelTitle}
                      </span>
                      <span className={theme.accentTextClass}>{snap.xp} XP</span>
                    </div>
                    <CampusProgressBar
                      percent={snap.levelPercent}
                      barClass={theme.progressBarClass}
                      label={`${snap.appName} ${copy.home.levelLabel} ${snap.level}`}
                    />
                  </div>

                  <dl className="grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-4 sm:grid-cols-4 dark:border-slate-800">
                    {snap.metrics.map((metric) => (
                      <div key={metric.label}>
                        <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {metric.label}
                        </dt>
                        <dd className="mt-0.5 font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Real Achievements Catalog with Functional Filter Tabs */}
      <section className="space-y-5" aria-labelledby="panel-achievements-heading">
        <CampusSectionHeader
          titleId="panel-achievements-heading"
          kicker={`${summary.unlockedAchievementsCount} / ${summary.totalAchievementsCount}`}
          title={copy.panel.achievementsSectionTitle}
          subtitle={copy.panel.achievementsSectionSub}
          rightSlot={
            <div
              role="group"
              aria-label={copy.panel.achievementsSectionTitle}
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
            >
              {(
                [
                  { id: 'all', label: copy.panel.filterAll },
                  { id: 'matematicas', label: copy.nav.math },
                  { id: 'musica', label: copy.nav.music },
                  { id: 'euskara', label: copy.nav.euskara },
                  { id: 'unlocked', label: copy.panel.filterUnlocked },
                ] as { id: AchievementFilter; label: string }[]
              ).map((tab) => {
                const active = achievementFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAchievementFilter(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          }
        />

        {filteredAchievements.length === 0 ? (
          <div className={`${CAMPUS_UI_CLASSES.surfaceCard} p-8 text-center text-sm text-slate-600 dark:text-slate-400`}>
            {copy.panel.recentEmpty}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAchievements.map((ach) => {
              const theme = SUBJECT_CHROMATIC_THEMES[ach.themeKey];
              return (
                <article
                  key={ach.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 transition-colors ${
                    ach.unlocked
                      ? 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                      : 'border-slate-200/70 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${theme.accentTextClass}`}>
                        {ach.subjectLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          ach.unlocked
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {ach.unlocked ? (
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {ach.unlocked
                            ? copy.panel.unlockedStatus
                            : copy.panel.lockedStatus}
                        </span>
                      </span>
                    </div>

                    <h3
                      className={`font-display text-base font-bold ${
                        ach.unlocked
                          ? 'text-slate-950 dark:text-white'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ach.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {ach.description}
                    </p>
                  </div>

                  <p className="border-t border-slate-200/70 pt-2.5 font-mono text-[11px] font-medium text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
                    {ach.progressLabel}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Recent Activity + Local Storage Transparency */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]" aria-labelledby="panel-recent-heading">
        <div className={`${CAMPUS_UI_CLASSES.surfaceCard} p-6`}>
          <div className="mb-4 space-y-1">
            <h2
              id="panel-recent-heading"
              className="font-display text-xl font-bold text-slate-950 dark:text-white"
            >
              {copy.panel.recentSectionTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {copy.panel.recentSectionSub}
            </p>
          </div>

          {summary.recentActivities.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
              {copy.panel.recentEmpty}
            </p>
          ) : (
            <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {summary.recentActivities.map((item) => {
                const theme = SUBJECT_CHROMATIC_THEMES[item.themeKey];
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-semibold ${theme.accentTextClass}`}>
                          {item.subjectLabel}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{item.detail}</span>
                        {item.timestampMs > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{formatShortDate(item.timestampMs, language)}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                      +{item.xpEarned} XP
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-4 p-6`}>
          <div className="space-y-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <HardDrive className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {copy.panel.storageNoticeTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {copy.panel.storageNoticeBody}
            </p>
          </div>

          <div className="border-t border-slate-200/80 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Ábaco Vivo · MusikaLab · Euskara Gunea
          </div>
        </div>
      </section>
    </main>
  );
}
