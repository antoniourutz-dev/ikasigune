import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { CAMPUS_UI_CLASSES } from '../../campus/designTokens';
import {
  BookOpen,
  Gamepad2,
  Home,
  Library,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Piano,
  Sliders,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const musicMenuButton=useRef<HTMLButtonElement>(null);
  const musicNavLabel=language==='eu'?'MusikaLab nabigazioa':language==='en'?'MusikaLab navigation':'Navegación de MusikaLab';
  useEffect(()=>{
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape'&&mobileMenuOpen){setMobileMenuOpen(false);musicMenuButton.current?.focus();}};
    window.addEventListener('keydown',onKey);
    return()=>window.removeEventListener('keydown',onKey);
  },[mobileMenuOpen]);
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
    setMobileMenuOpen(false);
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
    setMobileMenuOpen(false);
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
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const launchTutorGame=(config:GameLaunchConfig,skillId:string)=>{
    musikaMidiEngine.stop();audioEngine.stopAll();setTutorSkill(skillId);setSection('tutor');setActiveGame(config);setMobileMenuOpen(false);window.scrollTo({top:0,behavior:scrollBehavior()});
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

  const navItems: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'tutor', label:tutorLabel, icon: BookOpen },
    { id: 'games', label: t('nav.games'), icon: Gamepad2 },
    { id: 'courses', label: t('nav.courses'), icon: BookOpen },
    { id: 'instruments', label: t('nav.instruments'), icon: Piano },
    { id: 'lab', label: t('nav.lab'), icon: Sliders },
    { id: 'library', label: t('nav.library'), icon: Library },
    { id: 'progress', label: t('nav.progress'), icon: Trophy },
  ];

  const SidebarControls = () => (
    <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
      {/* Language Selector */}
      <div className="space-y-1">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {t('app.languageLabel')}
        </span>
        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
          {(['es', 'eu', 'en'] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                language === lang
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Notation Selector */}
      <div className="space-y-1">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {t('app.notationLabel')}
        </span>
        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setNotation('latin')}
            className={`py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              notation === 'latin'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t('app.notationLatin')}
          </button>
          <button
            type="button"
            onClick={() => setNotation('anglo')}
            className={`py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              notation === 'anglo'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t('app.notationAnglo')}
          </button>
        </div>
      </div>

      {/* Utility Icon Row: Theme, Sound, Classroom Fullscreen */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
          title={theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
          className="flex-1 flex items-center justify-center py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? t('app.soundOff') : t('app.soundOn')}
          title={muted ? t('app.soundOff') : t('app.soundOn')}
          className="flex-1 flex items-center justify-center py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? t('app.exitFullscreen') : t('app.fullscreen')}
          title={isFullscreen ? t('app.exitFullscreen') : t('app.fullscreen')}
          className="flex-1 flex items-center justify-center py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100dvh-67px)] flex flex-col lg:flex-row bg-[#FBF8F3] dark:bg-[#120F0C] text-[#1A1612] dark:text-[#F5F1EB]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-[calc(100dvh-67px)] lg:overflow-y-auto bg-white dark:bg-[#181410] border-r border-[#EBDCB8]/80 dark:border-[#2E251B] p-4 justify-between gap-4">
        <div className="space-y-4">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FAF3E6] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] flex items-center justify-center shrink-0">
              <GuardianAvatar guardian="doinu" size={32} eager />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap leading-tight">
                {t('app.name')}
              </span>
              <span className="block text-[11px] font-medium text-[#965414] dark:text-[#F0B469] truncate">
                {getWorldName('musica', language)}
              </span>
            </div>
          </button>

          {/* Navigation */}
          <nav aria-label={musicNavLabel} className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id && !activeGame;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive?'page':undefined}
                  className={`${CAMPUS_UI_CLASSES.navigationControl} w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#FAF3E6] dark:bg-[#261D14] text-[#965414] dark:text-[#F0B469]'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-stone-100/80 dark:hover:bg-stone-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mini XP + Preferences Footer */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => navigate('progress')}
            className="w-full p-3 rounded-xl bg-[#FAF3E6]/65 dark:bg-[#1E1812] border border-[#EBDCB8]/90 dark:border-[#3B2E1E] text-left hover:border-[#A25E18] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
              <span className="text-slate-800 dark:text-slate-200">
                {t('courses.levelPrefix', { n: levelInfo.level })}
              </span>
              <span className="text-[#965414] dark:text-[#F0B469]">{progress.xp} XP</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-[#A25E18] dark:bg-[#E09B4B]"
                style={{ width: `${levelInfo.percent}%` }}
              />
            </div>
          </button>

          <SidebarControls />
        </div>
      </aside>

      {/* Mobile Header */}
      <section aria-label="MusikaLab" className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white dark:bg-[#181410] border-b border-[#EBDCB8]/80 dark:border-[#2E251B]">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FAF3E6] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] flex items-center justify-center">
            <GuardianAvatar guardian="doinu" size={26} eager />
          </div>
          <span className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {t('app.name')}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('app.lightMode') : t('app.darkMode')}
            className={`${CAMPUS_UI_CLASSES.navigationControl} grid min-w-11 place-items-center p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            ref={musicMenuButton}
            aria-label={mobileMenuOpen?(language==='eu'?'Itxi MusikaLab menua':language==='en'?'Close MusikaLab menu':'Cerrar menú de MusikaLab'):(language==='eu'?'Ireki MusikaLab menua':language==='en'?'Open MusikaLab menu':'Abrir menú de MusikaLab')}
            aria-controls="musika-mobile-navigation"
            aria-expanded={mobileMenuOpen}
            className={`${CAMPUS_UI_CLASSES.navigationControl} grid min-w-11 place-items-center p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </section>

      {/* Nonmodal disclosure, like the campus menu. No overlay or trapped focus. */}
      {mobileMenuOpen && (
        <div id="musika-mobile-navigation" className="lg:hidden space-y-4 border-b border-[#EBDCB8] bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <nav aria-label={musicNavLabel} className="grid gap-1 sm:grid-cols-2">
            {navItems.map(item=>{
              const Icon=item.icon;
              const isActive=section===item.id&&!activeGame;
              return <button key={item.id} type="button" onClick={()=>navigate(item.id)} aria-current={isActive?'page':undefined} className={`${CAMPUS_UI_CLASSES.navigationControl} flex min-w-0 items-center gap-3 px-3 py-2 text-left text-sm font-semibold ${isActive?'bg-[#FAF3E6] text-[#965414] dark:bg-[#261D14] dark:text-[#F0B469]':'text-slate-600 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}><Icon className="size-4 shrink-0" aria-hidden="true"/><span>{item.label}</span></button>;
            })}
          </nav>
          <SidebarControls/>
        </div>
      )}

      {/* Main Content Workspace */}
      <main
        className={`flex-1 min-w-0 px-4 sm:px-6 lg:px-8 ${
          activeGame || section === 'instruments' || section === 'lab'
            ? 'py-2.5 sm:py-3.5'
            : 'py-5 sm:py-7'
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
