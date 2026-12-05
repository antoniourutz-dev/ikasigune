import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Drum,
  Headphones,
  Music2,
  Piano,
  RotateCcw,
  Star,
  Target,
} from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import {
  ACHIEVEMENTS,
  getAdaptiveReviewConcepts,
  getLevelInfo,
} from '../../store/progressLogic';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const AVATARS = [
  { id: 'clef', icon: Music2, label: 'Sol' },
  { id: 'piano', icon: Piano, label: 'Piano' },
  { id: 'drum', icon: Drum, label: 'Ritmo' },
  { id: 'ear', icon: Headphones, label: 'Oído' },
];

export const ProgressView: React.FC<{
  onLaunchGame: (config: GameLaunchConfig) => void;
}> = ({ onLaunchGame }) => {
  const { t } = useI18n();
  const { progress, updateProfile, resetProgress } = useProgress();
  const [nameInput, setNameInput] = useState(progress.displayName);
  const [confirmReset, setConfirmReset] = useState(false);

  const levelInfo = getLevelInfo(progress.xp);
  const totalStars = progress.attempts.reduce((sum, a) => sum + a.stars, 0);
  const weakConcepts = getAdaptiveReviewConcepts(progress.conceptStats, 5);

  // Weekly missions computed from real data
  const distinctGamesPlayed = new Set(progress.attempts.map((a) => a.gameId)).size;
  const missions = [
    {
      label: t('progress.mission1'),
      done: distinctGamesPlayed >= 3,
      detail: `${Math.min(3, distinctGamesPlayed)}/3`,
    },
    {
      label: t('progress.mission2'),
      done: progress.completedDailyDates.length >= 1,
      detail: `${Math.min(1, progress.completedDailyDates.length)}/1`,
    },
    {
      label: t('progress.mission3'),
      done: progress.savedCompositions.length >= 1,
      detail: `${Math.min(1, progress.savedCompositions.length)}/1`,
    },
  ];

  const launchWeakConceptPractice = (conceptKey: string) => {
    if (conceptKey.startsWith('note:bass')) {
      onLaunchGame({ gameId: 'note-reading', clef: 'bass', level: 2 });
    } else if (conceptKey.startsWith('note:alto')) {
      onLaunchGame({ gameId: 'note-reading', clef: 'alto', level: 2 });
    } else if (conceptKey.startsWith('note:')) {
      onLaunchGame({ gameId: 'note-reading', clef: 'treble', level: 2 });
    } else if (conceptKey.startsWith('place:')) {
      onLaunchGame({ gameId: 'note-placement', clef: 'treble', level: 1 });
    } else if (conceptKey.startsWith('rhythm-dict:')) {
      onLaunchGame({ gameId: 'rhythm-dictation', level: 2 });
    } else if (conceptKey.startsWith('rhythm-perf:')) {
      onLaunchGame({ gameId: 'rhythm-performance', level: 2 });
    } else if (conceptKey.startsWith('ear:interval')) {
      onLaunchGame({ gameId: 'ear-training', earMode: 'interval', level: 2 });
    } else if (conceptKey.startsWith('ear:chord')) {
      onLaunchGame({ gameId: 'ear-training', earMode: 'chord', level: 2 });
    } else if (conceptKey.startsWith('ear:')) {
      onLaunchGame({ gameId: 'ear-training', earMode: 'pitch-compare', level: 1 });
    } else {
      onLaunchGame({ gameId: 'music-trivia', triviaCategory: 'all' });
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
          {t('progress.title')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
          {t('progress.subtitle')}
        </p>
      </header>

      {/* Profile + Stats Summary */}
      <section className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('progress.profileTitle')}
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="student-name"
                className="text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {t('progress.nameLabel')}
              </label>
              <input
                id="student-name"
                type="text"
                value={nameInput}
                maxLength={24}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  updateProfile({ displayName: e.target.value });
                }}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                {t('progress.avatarLabel')}
              </span>
              <div className="flex items-center gap-2">
                {AVATARS.map((av) => {
                  const Icon = av.icon;
                  const active = progress.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      aria-label={av.label}
                      onClick={() => updateProfile({ avatarId: av.id })}
                      className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-700 border-violet-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              <span>
                {t('progress.levelProgress', {
                  level: levelInfo.level,
                  current: levelInfo.currentLevelXp,
                  next: levelInfo.nextLevelXp,
                })}
              </span>
              <span>{levelInfo.percent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-violet-700 dark:bg-violet-500 transition-all"
                style={{ width: `${levelInfo.percent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1 tabular-nums">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('home.statsXp')}</p>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{progress.xp}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('progress.totalActivities')}</p>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{progress.attempts.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60">
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('progress.totalStars')}</p>
              <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{totalStars}</p>
            </div>
          </div>
        </div>

        {/* Weekly Missions */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('progress.missionsTitle')}
          </h2>
          <div className="space-y-3">
            {missions.map((m, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {m.done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Target className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {m.label}
                  </span>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 shrink-0 tabular-nums">
                  {m.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Adaptive Review Queue */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('progress.adaptiveTitle')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('progress.adaptiveSubtitle')}
          </p>
        </div>

        {weakConcepts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('progress.adaptiveEmpty')}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {weakConcepts.map((item) => (
              <div
                key={item.conceptKey}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.labelKey}
                  </p>
                  <p className="text-xs text-rose-700 dark:text-rose-400 tabular-nums">
                    {t('progress.errorRate', {
                      rate: Math.round(item.errorRate * 100),
                      errors: item.errors,
                      attempts: item.attempts,
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => launchWeakConceptPractice(item.conceptKey)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 text-white cursor-pointer"
                >
                  {t('progress.practiceWeakness')}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Achievements Collection */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t('progress.achievementsTitle')} ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border space-y-2 ${
                  unlocked
                    ? 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-800'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`w-5 h-5 ${unlocked ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {unlocked ? t('progress.unlocked') : t('progress.locked')}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t(ach.titleKey)}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t(ach.descKey)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity History + Reset */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('progress.recentHistory')}
          </h2>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('progress.resetConfirm')}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setNameInput('Músico');
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 text-white cursor-pointer"
              >
                {t('progress.resetConfirmAsk')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {t('progress.cancel')}
              </button>
            </div>
          )}
        </div>

        {progress.attempts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('progress.noHistory')}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {progress.attempts.slice(0, 10).map((att) => (
              <div
                key={att.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3 text-sm tabular-nums"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {t(`games.catalog.${att.gameId}.title`)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(att.timestamp).toLocaleDateString()} · {att.score}/{att.total}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= att.stars
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    +{att.xpEarned} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
