import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { CAMPUS_UI_CLASSES } from '../../campus/designTokens';
import {
  BookOpen,
  Gamepad2,
  Home,
  Library,
  Maximize2,
  Minimize2,
  Moon,
  Piano,
  Sliders,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { getWorldName } from '../../guardians/worldThemes';
import type {
  AppSection,
  ClefType,
  GameId,
  GameLaunchConfig,
  Language,
  LearningCategory,
} from './types/music';
import { VALID_MUSIKA_GAME_IDS } from './logic/conceptCatalog';
import { I18nProvider, useI18n } from './i18n';
import { ProgressProvider, useProgress } from './store/progressContext';
import { audioEngine } from './audio/audioEngine';
import { musikaMidiEngine } from './audio/MusikaMidiEngine';
import {
  getDailyChallengeForDate,
  getLevelInfo,
  getTodayDateString,
} from './store/progressLogic';
import { HomeView } from './components/views/HomeView';
import type { InstrumentsTabId } from './components/instruments/InstrumentsView';
import type { LabTabId } from './components/lab/LabView';
import { scrollBehavior } from '../../campus/motion';
import {
  SUBJECT_ACTION_BUTTON,
  SUBJECT_ACTION_BUTTON_BASE,
  SUBJECT_BOTTOM_NAV_PADDING,
  SubjectBar,
  SubjectBottomNav,
  type SubjectNavItem,
} from '../../campus/ui/SubjectChrome';
import { getDoinuSkill } from './logic/doinuCompetencies';
import { doinuDueSkills } from './logic/doinuTutor';
import { PERFORMANCE_PATTERNS } from './music/theory';

const GamesCatalogView = lazy(() =>
  import('./components/views/GamesCatalogView').then((m) => ({ default: m.GamesCatalogView }))
);
const CoursesView = lazy(() =>
  import('./components/views/CoursesView').then((m) => ({ default: m.CoursesView }))
);
const InstrumentsView = lazy(() =>
  import('./components/instruments/InstrumentsView').then((m) => ({ default: m.InstrumentsView }))
);
const LabView = lazy(() =>
  import('./components/lab/LabView').then((m) => ({ default: m.LabView }))
);
const SoundLibraryView = lazy(() =>
  import('./components/library/SoundLibraryView').then((m) => ({ default: m.SoundLibraryView }))
);
const ProgressView = lazy(() =>
  import('./components/views/ProgressView').then((m) => ({ default: m.ProgressView }))
);
const GameRunner = lazy(() =>
  import('./components/games/GameRunner').then((m) => ({ default: m.GameRunner }))
);
const DoinuTutorView = lazy(() =>
  import('./components/views/DoinuTutorView').then((m) => ({ default: m.DoinuTutorView }))
);

function MusikaSectionFallback() {
  return (
    <div
      role="status"
      className="grid min-h-[50vh] place-items-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600 dark:border-sky-900 dark:border-t-sky-400"
      />
    </div>
  );
}

const VALID_INSTRUMENTS_TABS: InstrumentsTabId[] = ['orkestra', 'piano', 'catalog'];
const VALID_LAB_TABS: LabTabId[] = ['rhythmLab', 'sequencer', 'metronome', 'audioLab'];

const VALID_MUSIKA_SECTIONS: AppSection[] = [
  'home',
  'tutor',
  'games',
  'courses',
  'instruments',
  'lab',
  'library',
  'progress',
];

const VALID_MUSIKA_FILTERS: LearningCategory[] = [
  'theory',
  'rhythm',
  'ear',
  'culture',
];

function readMusikaHashParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  const hash = window.location.hash || '';
  const qIdx = hash.indexOf('?');
  return qIdx === -1 ? new URLSearchParams() : new URLSearchParams(hash.slice(qIdx + 1));
}

function parseGameLaunchFromParams(params: URLSearchParams): GameLaunchConfig | null {
  const rawGame = params.get('game') as GameId | null;
  if (!rawGame || !(VALID_MUSIKA_GAME_IDS as readonly string[]).includes(rawGame)) {
    return null;
  }
  const config: GameLaunchConfig = { gameId: rawGame };
  const meter=params.get('timeSignature');
  if(rawGame==='rhythm-dictation'&&(meter==='2/4'||meter==='3/4'||meter==='4/4'))config.timeSignature=meter;
  const pattern=params.get('performancePatternId');
  if(rawGame==='rhythm-performance'&&pattern&&PERFORMANCE_PATTERNS.some(p=>p.id===pattern))config.performancePatternId=pattern;
  const lvl = Number(params.get('level'));
  if (lvl === 1 || lvl === 2 || lvl === 3) {
    config.level = lvl;
  }
  const clef = params.get('clef') as ClefType | null;
  if (clef === 'treble' || clef === 'bass' || clef === 'alto') {
    config.clef = clef;
  }
  const earMode = params.get('earMode');
  if (
    earMode === 'pitch-compare' ||
    earMode === 'note-id' ||
    earMode === 'interval' ||
    earMode === 'chord' ||
    earMode === 'instrument' ||
    earMode === 'melody'
  ) {
    config.earMode = earMode;
  }
  const architectMode = params.get('architectMode');
  if (architectMode === 'chord' || architectMode === 'scale' || architectMode === 'key-signature') {
    config.architectMode = architectMode;
  }
  const surgeonMode = params.get('surgeonMode');
  if (surgeonMode === 'complete-bar' || surgeonMode === 'identify-meter') {
    config.surgeonMode = surgeonMode;
  }
  const triviaCategory = params.get('triviaCategory');
  if (
    triviaCategory === 'all' ||
    triviaCategory === 'instruments' ||
    triviaCategory === 'history' ||
    triviaCategory === 'basque' ||
    triviaCategory === 'sound'
  ) {
    config.triviaCategory = triviaCategory;
  }
  return config;
}

function AppContent() {
  const { t, language, setLanguage, notation, setNotation, theme, toggleTheme } = useI18n();
  const { progress } = useProgress();
  const tutorLabel=language==='eu'?'Doinuren tutorea':language==='en'?'Doinu’s tutor':'Tutor de Doinu';
  const [tutorSkill,setTutorSkill]=useState<string|undefined>(()=>getDoinuSkill(readMusikaHashParams().get('skill'))?.id);

  const [section, setSection] = useState<AppSection>(() => {
    const params = readMusikaHashParams();
    if (params.get('daily') === '1' || parseGameLaunchFromParams(params)) return 'games';
    const sec = params.get('section') as AppSection | null;
    return sec && VALID_MUSIKA_SECTIONS.includes(sec) ? sec : 'home';
  });
  const [gamesFilter, setGamesFilter] = useState<LearningCategory | undefined>(() => {
    const f = readMusikaHashParams().get('filter') as LearningCategory | null;
    return f && VALID_MUSIKA_FILTERS.includes(f) ? f : undefined;
  });
  const [activeGame, setActiveGame] = useState<GameLaunchConfig | null>(() => {
    const params = readMusikaHashParams();
    if (params.get('daily') === '1') {
      return getDailyChallengeForDate(getTodayDateString()).config;
    }
    return parseGameLaunchFromParams(params);
  });
  const [instrumentsTab, setInstrumentsTab] = useState<InstrumentsTabId>(() => {
    const tab = readMusikaHashParams().get('tab') as InstrumentsTabId | null;
    return tab && VALID_INSTRUMENTS_TABS.includes(tab) ? tab : 'orkestra';
  });
  const [labTab, setLabTab] = useState<LabTabId>(() => {
    const tab = readMusikaHashParams().get('tab') as LabTabId | null;
    return tab && VALID_LAB_TABS.includes(tab) ? tab : 'rhythmLab';
  });
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const levelInfo = getLevelInfo(progress.xp);

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((snap) => {
      setAudioError(snap.lastError?.message ?? null);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const applyHashParams = () => {
      const params = readMusikaHashParams();
      if (params.get('daily') === '1') {
        musikaMidiEngine.stop();
        audioEngine.stopAll();
        setActiveGame(getDailyChallengeForDate(getTodayDateString()).config);
        setSection('games');
        return;
      }
      const deepGame = parseGameLaunchFromParams(params);
      if (deepGame) {
        musikaMidiEngine.stop();
        audioEngine.stopAll();
        setActiveGame(deepGame);
        setSection('games');
        return;
      }
      const sec = params.get('section') as AppSection | null;
      const f = params.get('filter') as LearningCategory | null;
      const tab = params.get('tab');
      if (sec && VALID_MUSIKA_SECTIONS.includes(sec)) {
        musikaMidiEngine.stop();
        audioEngine.stopAll();
        setActiveGame(null);
        setGamesFilter(f && VALID_MUSIKA_FILTERS.includes(f) ? f : undefined);
        if (sec === 'instruments' && tab && VALID_INSTRUMENTS_TABS.includes(tab as InstrumentsTabId)) {
          setInstrumentsTab(tab as InstrumentsTabId);
        }
        if (sec === 'lab' && tab && VALID_LAB_TABS.includes(tab as LabTabId)) {
          setLabTab(tab as LabTabId);
        }
        if(sec==='tutor')setTutorSkill(getDoinuSkill(params.get('skill'))?.id);
        setSection(sec);
      } else if (!sec) {
        musikaMidiEngine.stop();
        audioEngine.stopAll();
        setActiveGame(null);
        setGamesFilter(undefined);
        setSection('home');
      }
    };
    window.addEventListener('hashchange', applyHashParams);
    return () => {
      window.removeEventListener('hashchange', applyHashParams);
      musikaMidiEngine.stop();
      audioEngine.stopAll();
      audioEngine.setMuted(false);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const navigate = (nextSection: AppSection, filter?: LearningCategory) => {
    musikaMidiEngine.stop();
    audioEngine.stopAll();
    setActiveGame(null);
    setGamesFilter(filter);
    if(nextSection==='tutor')setTutorSkill(undefined);
    setSection(nextSection);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const openStudio = (
    target:
      | { kind: 'orkestra' }
      | { kind: 'piano' }
      | { kind: 'rhythmLab' }
      | { kind: 'ear' }
  ) => {
    musikaMidiEngine.stop();
    audioEngine.stopAll();
    if (target.kind === 'ear') {
      setActiveGame({ gameId: 'ear-training', earMode: 'instrument' });
      setSection('games');
    } else if (target.kind === 'orkestra') {
      setActiveGame(null);
      setInstrumentsTab('orkestra');
      setSection('instruments');
    } else if (target.kind === 'piano') {
      setActiveGame(null);
      setInstrumentsTab('piano');
      setSection('instruments');
    } else {
      setActiveGame(null);
      setLabTab('rhythmLab');
      setSection('lab');
    }
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const launchGame = (config: GameLaunchConfig) => {
    musikaMidiEngine.stop();
    audioEngine.stopAll();
    setActiveGame(config);
    setSection('games');
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const launchTutorGame=(config:GameLaunchConfig,skillId:string)=>{
    musikaMidiEngine.stop();audioEngine.stopAll();setTutorSkill(skillId);setSection('tutor');setActiveGame(config);window.scrollTo({top:0,behavior:scrollBehavior()});
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in embedded iframe
    }
  };

  const navItems: SubjectNavItem<AppSection>[] = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'tutor', label: tutorLabel, compactLabel: language === 'eu' ? 'Tutorea' : 'Tutor', icon: BookOpen },
    { id: 'games', label: t('nav.games'), icon: Gamepad2 },
    { id: 'courses', label: t('nav.courses'), icon: BookOpen },
    { id: 'instruments', label: t('nav.instruments'), icon: Piano },
    { id: 'lab', label: t('nav.lab'), icon: Sliders },
    { id: 'library', label: t('nav.library'), shortLabel: t('nav.libraryShort'), compactLabel: t('nav.libraryShort'), icon: Library },
    { id: 'progress', label: t('nav.progress'), icon: Trophy },
  ];
  const activeTab = activeGame ? null : section;

  return (
    <div className="min-h-[calc(100dvh-67px)] bg-[#FBF8F3] dark:bg-[#120F0C] text-[#1A1612] dark:text-[#F5F1EB]">
      <SubjectBar
        themeKey="musica"
        label={t('app.name')}
        tabsFrom="xl"
        onBrandClick={() => navigate('home')}
        brand={
          <>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#EBDCB8] bg-[#FAF3E6] dark:border-[#3B2E1E] dark:bg-[#241C13]">
              <GuardianAvatar guardian="doinu" size={28} decorative eager />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-base font-bold tracking-tight whitespace-nowrap sm:text-lg">
                {t('app.name')}
              </span>
              <span className="hidden truncate text-[11px] font-medium text-[#965414] sm:block dark:text-[#F0B469]">
                {getWorldName('musica', language)}
              </span>
            </span>
          </>
        }
        items={navItems}
        activeId={activeTab}
        onNavigate={(id) => navigate(id)}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('progress')}
              title={t('courses.levelPrefix', { n: levelInfo.level })}
              className={`hidden tabular-nums sm:inline-flex xl:hidden 2xl:inline-flex ${SUBJECT_ACTION_BUTTON_BASE}`}
            >
              <span>{t('courses.levelPrefix', { n: levelInfo.level })}</span>
              <span className="text-[#965414] dark:text-[#F0B469]">{progress.xp} XP</span>
            </button>
            <button
              type="button"
              onClick={() => setNotation(notation === 'latin' ? 'anglo' : 'latin')}
              aria-label={`${t('app.notationLabel')}: ${notation === 'latin' ? t('app.notationLatin') : t('app.notationAnglo')}`}
              title={t('app.notationLabel')}
              className={SUBJECT_ACTION_BUTTON}
            >
              {notation === 'latin' ? 'Do' : 'C'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
              title={theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
              className={SUBJECT_ACTION_BUTTON}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? t('app.soundOff') : t('app.soundOn')}
              aria-pressed={muted}
              title={muted ? t('app.soundOff') : t('app.soundOn')}
              className={SUBJECT_ACTION_BUTTON}
            >
              {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t('app.exitFullscreen') : t('app.fullscreen')}
              title={isFullscreen ? t('app.exitFullscreen') : t('app.fullscreen')}
              className={`hidden md:inline-flex ${SUBJECT_ACTION_BUTTON_BASE}`}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
            </button>
          </>
        }
      />

      {/* Main Content Workspace */}
      <main
        className={`min-w-0 px-4 sm:px-6 lg:px-8 ${activeGame ? 'pb-6' : SUBJECT_BOTTOM_NAV_PADDING.xl} ${
          activeGame || section === 'instruments' || section === 'lab'
            ? 'pt-2.5 sm:pt-3.5'
            : 'pt-5 sm:pt-7'
        }`}
      >
        <div className="max-w-subject mx-auto">
          {audioError && (
            <div
              role="alert"
              className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100"
            >
              <span>
                {language === 'eu'
                  ? `Ezin izan da benetako instrumentu-lagina deskargatu (${audioError}). Egiaztatu internet konexioa edo ikastetxeko suebakia.`
                  : language === 'en'
                  ? `Could not download acoustic instrument samples (${audioError}). Please check your internet connection or school firewall.`
                  : `No se pudieron descargar las muestras reales del instrumento (${audioError}). Revisa la conexión o el cortafuegos del centro.`}
              </span>
              <button
                type="button"
                onClick={() => setAudioError(null)}
                aria-label={language === 'eu' ? 'Itxi abisua' : language === 'en' ? 'Dismiss notice' : 'Cerrar aviso'}
                className="shrink-0 rounded-lg px-2 py-0.5 font-bold hover:bg-amber-200/60 dark:hover:bg-amber-900/60 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}
          <Suspense fallback={<MusikaSectionFallback />}>
          {activeGame ? (
            <GameRunner
              config={activeGame}
              onExit={() => {
                audioEngine.stopAll();
                setActiveGame(null);
              }}
            />
          ) : section === 'tutor' ? (
            <DoinuTutorView key={tutorSkill??'auto'} progress={progress} initialSkill={tutorSkill} onLaunch={launchTutorGame} onBack={()=>navigate('home')}/>
          ) : section === 'home' ? (
            <>
              <section className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EBDCB8] bg-white p-4 dark:border-[#3B2E1E] dark:bg-[#181410]"><div><p className="text-xs font-bold uppercase text-[#965414] dark:text-[#F0B469]">{tutorLabel}</p><p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">{doinuDueSkills(progress,getTodayDateString()).length?doinuDueSkills(progress,getTodayDateString()).length+' '+(language==='eu'?'gaurko errepasoak':language==='en'?'reviews due today':'repasos pendientes hoy'):(language==='eu'?'Zure musika-gaitasunak landu':language==='en'?'Practise your musical skills':'Practica tus competencias musicales')}</p></div><button type="button" className="min-h-[42px] rounded-xl bg-[#965414] px-4 py-2 text-sm font-bold text-white" onClick={()=>navigate('tutor')}>{tutorLabel}</button></section>
              <HomeView onNavigate={navigate} onLaunchGame={launchGame} onOpenStudio={openStudio}/>
            </>
          ) : section === 'games' ? (
            <GamesCatalogView
              initialFilter={gamesFilter}
              onLaunchGame={launchGame}
            />
          ) : section === 'courses' ? (
            <CoursesView onLaunchGame={launchGame} />
          ) : section === 'instruments' ? (
            <InstrumentsView initialTab={instrumentsTab} />
          ) : section === 'lab' ? (
            <LabView initialTab={labTab} />
          ) : section === 'library' ? (
            <SoundLibraryView />
          ) : (
            <ProgressView onLaunchGame={launchGame} />
          )}
          </Suspense>
        </div>
      </main>

      {/* A running game gets the whole screen, as in Ábaco Vivo; its shell has its own exit. */}
      {!activeGame && (
      <SubjectBottomNav
        themeKey="musica"
        label={t('app.name')}
        tabsFrom="xl"
        items={navItems}
        activeId={activeTab}
        onNavigate={(id) => navigate(id)}
      />
      )}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ProgressProvider>
        <AppContent />
      </ProgressProvider>
    </I18nProvider>
  );
}
