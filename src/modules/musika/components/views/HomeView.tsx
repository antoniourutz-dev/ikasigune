import React, { useMemo } from 'react';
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
  Trophy,
} from 'lucide-react';
import {
  WorldScenarioStage,
  type AmbientSparkPoint,
  type ScenarioStationNode,
} from '../../../../guardians/WorldScenarioStage';
import { GUARDIANS } from '../../../../guardians/guardianCatalog';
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

const DOINU_VALLEY_DIORAMA = IMAGES.musicaValleDoinu.src;

const DOINU_AMBIENT_POINTS: AmbientSparkPoint[] = [
  { x: 31, y: 71, kind: 'ripple' },
  { x: 35, y: 31, kind: 'mote' },
  { x: 76, y: 20, kind: 'beacon' },
];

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
    valleyStations: {
      amphitheaterTitle: 'Anfiteatro del Ritmo',
      amphitheaterSub: 'Laboratorio de ritmos',
      amphitheaterGoal: 'Patrones de percusión de 16 pasos, pulso, compases y polirritmias.',
      cavernTitle: 'Caverna del Oído',
      cavernSub: 'Entrenamiento auditivo',
      cavernGoal: 'Reconocimiento de instrumentos, notas, intervalos, acordes y melodías.',
      workshopTitle: 'Taller de Luthería',
      workshopSub: 'Piano interactivo',
      workshopGoal: 'Canciones reales con partitura sincronizada, manos separadas y modo espera.',
      towerTitle: 'Torre Melódica',
      towerSub: 'Teoría y juegos musicales',
      towerGoal: 'Lectura en pentagrama, claves, escalas y retos interactivos de teoría.',
      greeting:
        'Soy Doinu. Cada rincón del valle resuena con una disciplina musical: elige un espacio en el mapa o abre un estudio.',
      hint: 'Pulsa un espacio acústico',
      action: 'Entrar al espacio',
    },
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
    valleyStations: {
      amphitheaterTitle: 'Erritmoaren Anfiteatroa',
      amphitheaterSub: 'Erritmo laborategia',
      amphitheaterGoal: '16 urratseko perkusio-patroiak, pultsua eta konpasak osatzeko erronkak.',
      cavernTitle: 'Entzumenaren Kobazuloa',
      cavernSub: 'Entzumen-entrenamendua',
      cavernGoal: 'Instrumentuak, notak, tarteak, akordeak eta sekuentzia melodikoak ezagutzea.',
      workshopTitle: 'Luthier Tailerra',
      workshopSub: 'Piano interaktiboa',
      workshopGoal: 'Benetako abestiak partitura sinkronizatuarekin eta esku bereiziekin.',
      towerTitle: 'Dorre Melodikoa',
      towerSub: 'Teoria eta jolasak',
      towerGoal: 'Pentagrama-irakurketa, klabeak, eskalak eta musika-teoria jolastuz.',
      greeting:
        'Doinu naiz. Haraneko txoko bakoitzak musika-gaitasun bat lantzen du: aukeratu gune bat mapan.',
      hint: 'Sakatu gune akustiko bat',
      action: 'Gunera sartu',
    },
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
    valleyStations: {
      amphitheaterTitle: 'Rhythm Amphitheater',
      amphitheaterSub: 'Rhythm Lab',
      amphitheaterGoal: '16-step percussion patterns, pulse control, and measure challenges.',
      cavernTitle: 'Echo Cavern',
      cavernSub: 'Ear Training',
      cavernGoal: 'Recognize instruments, pitches, intervals, chords, and melodic lines.',
      workshopTitle: 'Luthier Workshop',
      workshopSub: 'Interactive Piano',
      workshopGoal: 'Real songs with synchronized sheet music, separate hands, and wait mode.',
      towerTitle: 'Melodic Tower',
      towerSub: 'Theory & Games',
      towerGoal: 'Staff reading, clefs, scales, and interactive music theory games.',
      greeting:
        'I am Doinu. Each acoustic landmark in the valley opens a live music studio—pick a place on the map to begin.',
      hint: 'Select an acoustic landmark',
      action: 'Enter space',
    },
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

  const valleyCopy = STUDIO_COPY[language].valleyStations;

  const valleyStations: ScenarioStationNode[] = useMemo(
    () => [
      {
        id: 'rhythm',
        order: 1,
        title: valleyCopy.amphitheaterTitle,
        subtitle: valleyCopy.amphitheaterSub,
        kind: 'amphitheater',
        cefrOrTag: t('home.areaRhythmTitle'),
        durationLabel: '~4 min',
        learningGoal: valleyCopy.amphitheaterGoal,
        description: valleyCopy.amphitheaterGoal,
        mapX: 31,
        mapY: 71,
        stars: 0,
        maxStars: 0,
        progressText: `${t('home.statsLevel')} ${levelInfo.level} · ${progress.xp} XP`,
        labelPlacement: 'bottom',
      },
      {
        id: 'ear',
        order: 2,
        title: valleyCopy.cavernTitle,
        subtitle: valleyCopy.cavernSub,
        kind: 'cavern',
        cefrOrTag: t('home.areaEarTitle'),
        durationLabel: '~4 min',
        learningGoal: valleyCopy.cavernGoal,
        description: valleyCopy.cavernGoal,
        mapX: 36,
        mapY: 44,
        stars: 0,
        maxStars: 0,
        progressText: `${t('home.statsLevel')} ${levelInfo.level} · ${progress.xp} XP`,
        labelPlacement: 'top',
      },
      {
        id: 'instruments',
        order: 3,
        title: valleyCopy.workshopTitle,
        subtitle: valleyCopy.workshopSub,
        kind: 'workshop',
        cefrOrTag: t('home.areaInstrumentsTitle'),
        durationLabel: '~5 min',
        learningGoal: valleyCopy.workshopGoal,
        description: valleyCopy.workshopGoal,
        mapX: 65,
        mapY: 73,
        stars: 0,
        maxStars: 0,
        progressText: `${t('home.statsLevel')} ${levelInfo.level} · ${progress.xp} XP`,
        labelPlacement: 'bottom',
      },
      {
        id: 'theory',
        order: 4,
        title: valleyCopy.towerTitle,
        subtitle: valleyCopy.towerSub,
        kind: 'chime',
        cefrOrTag: t('home.areaTheoryTitle'),
        durationLabel: '~4 min',
        learningGoal: valleyCopy.towerGoal,
        description: valleyCopy.towerGoal,
        mapX: 73,
        mapY: 36,
        stars: 0,
        maxStars: 0,
        progressText: `${t('home.statsLevel')} ${levelInfo.level} · ${progress.xp} XP`,
        labelPlacement: 'top',
      },
    ],
    [valleyCopy, t, levelInfo.level, progress.xp]
  );

  const handleLaunchValleyStation = (stationId: string) => {
    if (stationId === 'rhythm') {
      onOpenStudio({ kind: 'rhythmLab' });
      return;
    }
    if (stationId === 'ear') {
      onOpenStudio({ kind: 'ear' });
      return;
    }
    if (stationId === 'instruments') {
      onOpenStudio({ kind: 'piano' });
      return;
    }
    onNavigate('games', 'theory');
  };

  return (
    <div className="space-y-8">
      {/* Compact Header + Direct Courses / Daily Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EBDCB8] bg-[#FAF3E6] text-[#965414] dark:border-[#3B2E1E] dark:bg-[#241C13] dark:text-[#F0B469]">
            <Music2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {getWorldName('musica', language)} · {t('home.heroTitle')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t('home.heroSubtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{t('home.continueLearning')}</span>
          </button>
          <button
            type="button"
            onClick={() => onLaunchGame(daily.config)}
            className="inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF3E6]/70 dark:bg-[#241C13] text-slate-800 dark:text-slate-100 hover:bg-[#FAF3E6] dark:hover:bg-[#2F2418] transition-colors whitespace-nowrap cursor-pointer"
          >
            <CalendarCheck2 className="w-3.5 h-3.5 shrink-0 text-[#B4691E] dark:text-[#F0B469]" aria-hidden="true" />
            <span>{t('home.openDailyChallenge')}</span>
          </button>
        </div>
      </div>

      {/* Centerpiece 16:9 Sculpted 3D Acoustic Valley Diorama (Doinu) */}
      <WorldScenarioStage
        worldTheme="musica"
        imageSrc={DOINU_VALLEY_DIORAMA}
        imageAlt="Diorama 3D de El valle de la resonancia de Doinu con anfiteatro de ritmo, caverna acústica, taller de luthería y torre melódica"
        regionTitle={getWorldName('musica', language)}
        regionTag={t('home.welcome', { name: progress.displayName })}
        regionTagline={t('home.guardianDescription')}
        guardianId="doinu"
        guardianName={GUARDIANS.doinu.name}
        guardianRole={t('home.guardianRole')}
        guardianGreeting={valleyCopy.greeting}
        ambientPoints={DOINU_AMBIENT_POINTS}
        trailStationIds={['rhythm', 'ear', 'instruments', 'theory']}
        actionLabel={valleyCopy.action}
        hintLabel={valleyCopy.hint}
        stations={valleyStations}
        onLaunchStation={handleLaunchValleyStation}
      />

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
              className="h-full bg-[#B4691E] dark:bg-[#E09B4B]"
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

      {/* Interactive Studios Direct Access */}
      <section className="space-y-4" aria-label={STUDIO_COPY[language].heading}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {STUDIO_COPY[language].heading}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {STUDIO_COPY[language].subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#965414] dark:text-[#F0B469] hover:underline cursor-pointer"
          >
            <span>{t('home.viewAllGames')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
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
                className="group p-5 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] hover:border-[#B4691E] dark:hover:border-[#E09B4B] text-left flex flex-col justify-between gap-4 transition-all cursor-pointer"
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
                      className="p-1 rounded-md text-slate-400 hover:text-amber-500 cursor-pointer"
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
              <Trophy className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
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
