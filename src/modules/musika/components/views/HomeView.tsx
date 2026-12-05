import React from 'react';
import {
  ArrowRight,
  Award,
  CalendarCheck2,
  CheckCircle2,
  Drum,
  Flame,
  Headphones,
  Layers,
  Music2,
  Piano,
  Play,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import { GuardianGestures, useGuardianGesture } from '../../../../guardians/GuardianGestures';
import { GUARDIANS } from '../../../../guardians/guardianCatalog';
import { WorldBackdrop } from '../../../../guardians/WorldBackdrop';
import { getWorldName } from '../../../../guardians/worldThemes';
import type { AppSection, GameLaunchConfig, LearningCategory } from '../../types/music';
import { GAME_CATALOG } from '../../data/curriculum';
import {
  ACHIEVEMENTS,
  getDailyChallengeForDate,
  getLevelInfo,
  getTodayDateString,
} from '../../store/progressLogic';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';
import { IMAGES } from '../../../../assets/images';
import { srcSetFor } from '../../../../assets/images';

const AREA_IMAGES = {
  theory: IMAGES.cardMusicTheory.src,
  rhythm: IMAGES.cardRhythmLab.src,
  ear: IMAGES.cardEarTraining.src,
  instruments: IMAGES.cardInstrumentsLab.src,
};

type StudioTarget =
  | { kind: 'orkestra' }
  | { kind: 'piano' }
  | { kind: 'rhythmLab' }
  | { kind: 'ear' };

const STUDIO_COPY = {
  es: {
    heading: 'Estudios interactivos',
    subtitle: 'Explora la orquesta, practica canciones al piano, entrena el oído y crea ritmos.',
    open: 'Abrir estudio',
    items: [
      {
        kind: 'orkestra' as const,
        title: 'Orkestra',
        desc: 'Orquesta virtual para escuchar cada instrumento, combinar secciones y reconocer familias.',
        icon: Layers,
      },
      {
        kind: 'piano' as const,
        title: 'Piano interactivo',
        desc: 'Canciones reales con partitura sincronizada, manos separadas y velocidad configurable.',
        icon: Piano,
      },
      {
        kind: 'ear' as const,
        title: 'Entrenamiento auditivo',
        desc: 'Reconocimiento de instrumentos, notas, intervalos, acordes y secuencias melódicas.',
        icon: Headphones,
      },
      {
        kind: 'rhythmLab' as const,
        title: 'Laboratorio de ritmos',
        desc: 'Patrones de percusión de 16 pasos, bancos creativos y retos de completar compases.',
        icon: Drum,
      },
    ],
  },
  eu: {
    heading: 'Estudio interaktiboak',
    subtitle: 'Esploratu orkestra, praktikatu abestiak pianoan, landu entzumena eta sortu erritmoak.',
    open: 'Estudioa ireki',
    items: [
      {
        kind: 'orkestra' as const,
        title: 'Orkestra',
        desc: 'Orkestra birtuala instrumentuak bereizita entzuteko, nahasteko eta familiak ezagutzeko.',
        icon: Layers,
      },
      {
        kind: 'piano' as const,
        title: 'Piano interaktiboa',
        desc: 'Benetako abestiak partitura sinkronizatuarekin, esku bereiziekin eta abiadura doigarriarekin.',
        icon: Piano,
      },
      {
        kind: 'ear' as const,
        title: 'Entzumen-entrenamendua',
        desc: 'Instrumentuak, notak, tarteak, akordeak eta sekuentzia melodikoak ezagutzeko.',
        icon: Headphones,
      },
      {
        kind: 'rhythmLab' as const,
        title: 'Erritmo laborategia',
        desc: '16 urratseko perkusio-patroiak, banku sortzaileak eta konpasak osatzeko erronkak.',
        icon: Drum,
      },
    ],
  },
  en: {
    heading: 'Interactive Studios',
    subtitle: 'Explore the virtual orchestra, practice real piano songs, train your ear, and build rhythms.',
    open: 'Open studio',
    items: [
      {
        kind: 'orkestra' as const,
        title: 'Orkestra',
        desc: 'Virtual orchestra to solo instruments, blend sections, and identify musical families.',
        icon: Layers,
      },
      {
        kind: 'piano' as const,
        title: 'Interactive Piano',
        desc: 'Real songs with synchronized sheet music, separate hands, and adjustable speed.',
        icon: Piano,
      },
      {
        kind: 'ear' as const,
        title: 'Ear Training',
        desc: 'Recognition of instruments, notes, intervals, chords, and melodic sequences.',
        icon: Headphones,
      },
      {
        kind: 'rhythmLab' as const,
        title: 'Rhythm Lab',
        desc: '16-step percussion drum machine, pattern banks, and complete-the-measure challenges.',
        icon: Drum,
      },
    ],
  },
};

interface HomeViewProps {
  onNavigate: (section: AppSection, gamesFilter?: LearningCategory) => void;
  onLaunchGame: (config: GameLaunchConfig) => void;
  onOpenStudio: (target: StudioTarget) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onLaunchGame,
  onOpenStudio,
}) => {
  const { t, language } = useI18n();
  const doinuGesture = useGuardianGesture();
  const { progress, toggleFavorite } = useProgress();

  const levelInfo = getLevelInfo(progress.xp);
  const todayStr = getTodayDateString();
  const daily = getDailyChallengeForDate(todayStr);
  const dailyDone = progress.completedDailyDates.includes(todayStr);

  const favoriteGameItems = GAME_CATALOG.filter((g) =>
    progress.favoriteGames.includes(g.id)
  );
  const recommendedGames = GAME_CATALOG.slice(0, 4);
  const recentUnlocked = ACHIEVEMENTS.filter((a) =>
    progress.unlockedAchievements.includes(a.id)
  ).slice(0, 3);

  const areas = [
    {
      id: 'theory',
      title: t('home.areaTheoryTitle'),
      desc: t('home.areaTheoryDesc'),
      img: AREA_IMAGES.theory,
      accent: 'text-sky-700 dark:text-sky-400',
      onClick: () => onNavigate('games', 'theory'),
    },
    {
      id: 'rhythm',
      title: t('home.areaRhythmTitle'),
      desc: t('home.areaRhythmDesc'),
      img: AREA_IMAGES.rhythm,
      accent: 'text-amber-700 dark:text-amber-400',
      onClick: () => onNavigate('games', 'rhythm'),
    },
    {
      id: 'ear',
      title: t('home.areaEarTitle'),
      desc: t('home.areaEarDesc'),
      img: AREA_IMAGES.ear,
      accent: 'text-emerald-700 dark:text-emerald-400',
      onClick: () => onNavigate('games', 'ear'),
    },
    {
      id: 'instruments',
      title: t('home.areaInstrumentsTitle'),
      desc: t('home.areaInstrumentsDesc'),
      img: AREA_IMAGES.instruments,
      accent: 'text-rose-700 dark:text-rose-400',
      onClick: () => onNavigate('instruments'),
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Split — El valle de los sonidos */}
      <section className="grid lg:grid-cols-[1.15fr_1fr] gap-6 items-stretch">
        <div className="p-7 sm:p-9 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8]/90 dark:border-[#2E251B] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-[#965414] dark:text-[#F0B469]">
              {getWorldName('musica', language)} · {t('home.welcome', { name: progress.displayName })}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {t('home.heroTitle')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              {t('home.heroSubtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex max-w-full items-center gap-2 px-5 py-3 text-left text-sm font-semibold rounded-xl bg-[#A25E18] hover:bg-[#945414] text-white transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('home.continueLearning')}</span>
            </button>
            <button
              type="button"
              onClick={() => onLaunchGame(daily.config)}
              className="inline-flex max-w-full items-center gap-2 px-5 py-3 text-left text-sm font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF3E6]/70 dark:bg-[#241C13] text-slate-800 dark:text-slate-100 hover:bg-[#FAF3E6] dark:hover:bg-[#2F2418] transition-colors cursor-pointer"
            >
              <CalendarCheck2 className="w-4 h-4 shrink-0 text-[#A25E18] dark:text-[#F0B469]" aria-hidden="true" />
              <span>{t('home.openDailyChallenge')}</span>
            </button>
          </div>
        </div>

        {/* Doinu offers real entry points without interrupting practice. */}
        <aside
          aria-labelledby="doinu-home-title"
          className="relative isolate overflow-hidden min-w-0 rounded-2xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF3E6] dark:bg-[#1E1812] p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <WorldBackdrop
            world="musica"
            className="absolute inset-x-0 bottom-0 -z-10 h-44 w-full text-[#965414] dark:text-[#F0B469]"
          />
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-semibold text-[#965414] dark:text-[#F0B469]">
                {t('home.guardianRole')}
              </p>
              <h2 id="doinu-home-title" className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {GUARDIANS.doinu.name}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t('home.guardianDescription')}
              </p>
            </div>
            <GuardianAvatar key={doinuGesture.revision} guardian="doinu" size={112} mood={doinuGesture.mood} className="shrink-0" eager />
          </div>

          <GuardianGestures guardian="doinu" language={language} {...doinuGesture} />
          <nav aria-label={t('home.guardianRoutesLabel')} className="grid gap-2">
            {[
              { label: 'home.guardianListen', icon: Headphones, onClick: () => onNavigate('games', 'ear') },
              { label: 'home.guardianRhythm', icon: Timer, onClick: () => onNavigate('games', 'rhythm') },
              { label: 'home.guardianCreate', icon: Music2, onClick: () => onNavigate('lab') },
            ].map(({ label, icon: Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-[#EBDCB8]/90 dark:border-[#3B2E1E] bg-white/85 dark:bg-[#181410]/90 px-3.5 py-3 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-[#A25E18] dark:hover:border-[#E09B4B] hover:bg-white dark:hover:bg-[#241C13] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A25E18] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#181410] cursor-pointer"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#965414] dark:text-[#F0B469]" aria-hidden="true" />
                <span className="min-w-0 flex-1">{t(label)}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#965414] dark:text-[#F0B469]" aria-hidden="true" />
              </button>
            ))}
          </nav>
        </aside>
      </section>

      {/* Progress Strip + Daily Challenge Row */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8]/80 dark:border-[#2E251B] space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('home.statsXp')}
          </p>
          <p
            data-testid="home-xp"
            className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums"
          >
            {progress.xp} XP
          </p>
          <div className="h-1.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div
              className="h-full bg-[#A25E18] dark:bg-[#E09B4B]"
              style={{ width: `${levelInfo.percent}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('home.statsLevel')}
          </p>
          <p className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {levelInfo.level}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('home.statsStreak')}
          </p>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" aria-hidden="true" />
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {progress.streakDays} {t('home.statsDays')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onLaunchGame(daily.config)}
          className="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-left flex flex-col justify-between gap-2 hover:border-amber-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {dailyDone ? t('home.dailyCompleted') : t('home.dailyChallenge')}
            </span>
            {dailyDone && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            )}
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {t(daily.titleKey)}
          </p>
          <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
            {t('home.dailyReward', { xp: daily.bonusXp })}
          </span>
        </button>
      </section>

      {/* Interactive Studios Showcase */}
      <section className="space-y-4" aria-label={STUDIO_COPY[language].heading}>
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {STUDIO_COPY[language].heading}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {STUDIO_COPY[language].subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STUDIO_COPY[language].items.map((studio) => {
            const Icon = studio.icon;
            return (
              <button
                key={studio.kind}
                type="button"
                data-testid={`home-studio-${studio.kind}`}
                onClick={() => onOpenStudio({ kind: studio.kind })}
                className="group p-5 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] hover:border-[#A25E18] dark:hover:border-[#E09B4B] text-left flex flex-col justify-between gap-4 transition-all cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF3E6] dark:bg-[#261D14] border border-[#EBDCB8]/90 dark:border-[#3B2E1E] flex items-center justify-center text-[#965414] dark:text-[#F0B469]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {studio.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {studio.desc}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#965414] dark:text-[#F0B469] group-hover:translate-x-0.5 transition-transform">
                  <span>{STUDIO_COPY[language].open}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Learning Areas with Original Editorial Illustrations */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t('home.categoriesTitle')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#965414] dark:text-[#F0B469] hover:underline cursor-pointer"
          >
            <span>{t('home.viewAllGames')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {areas.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={area.onClick}
              className="group rounded-2xl overflow-hidden bg-white dark:bg-[#181410] border border-[#EBDCB8]/80 dark:border-[#2E251B] hover:border-[#A25E18] dark:hover:border-[#E09B4B] text-left flex flex-col transition-all cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={area.img}
                  srcSet={srcSetFor(area.img)}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  alt={area.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {area.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {area.desc}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-semibold ${area.accent}`}>
                  <span>{t('home.exploreArea')}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended Games */}
      <section className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          {t('home.recommendedGames')}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendedGames.map((item) => {
            const isFav = progress.favoriteGames.includes(item.id);
            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {t(`games.catalog.${item.id}.title`)}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-label={isFav ? t('games.favoriteRemove') : t('games.favoriteAdd')}
                      className="p-1 rounded-md text-slate-500 dark:text-slate-400 hover:text-amber-500 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t(`games.catalog.${item.id}.desc`)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onLaunchGame(item.defaultConfig)}
                  className="w-full py-2 px-4 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {t('games.play')}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Favorites + Recent Achievements */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('home.favoritesTitle')}
          </h2>
          {favoriteGameItems.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t('home.noFavorites')}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {favoriteGameItems.map((g) => (
                <div key={g.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {t(`games.catalog.${g.id}.title`)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {progress.bestScores[g.id] !== undefined
                        ? `${t('games.bestScore')}: ${progress.bestScores[g.id]}%`
                        : t('games.notPlayed')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchGame(g.defaultConfig)}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                  >
                    {t('games.play')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t('home.recentAchievements')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-semibold text-[#965414] dark:text-[#F0B469] hover:underline cursor-pointer"
            >
              {t('home.viewProgress')}
            </button>
          </div>
          {recentUnlocked.length === 0 ? (
            <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <Trophy className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <p>{t('home.noAchievements')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentUnlocked.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800"
                >
                  <Award className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {t(ach.titleKey)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t(ach.descKey)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
