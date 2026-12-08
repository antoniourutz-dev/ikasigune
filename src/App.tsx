import { profileStorage } from './campus/localProfiles';
import { skipToCampusContent } from './campus/skipNavigation';
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type ErrorInfo,
  type LazyExoticComponent,
  type ReactNode,
} from 'react';
import { getTodayDateKey } from './campus/dateUtils';
import { hasDirectorRouteToday } from './campus/kimuDirectorKeys';
import {
  CAMPUS_COPY,
  CAMPUS_LAST_SUBJECT_KEY,
  type CampusLanguage,
  type CampusTheme,
  loadCampusLanguage,
  loadCampusProfile,
  loadCampusTheme,
  saveCampusLanguage,
  CAMPUS_LANGUAGE_EVENT,
  saveCampusProfile,
  type CampusAgeBand,
  saveCampusTheme,
  saveStudentDisplayName,
} from './campus/i18n';
import {
  type ActiveSubjectId,
  aggregateCampusStudent,
  type SubjectProgressSnapshot,
} from './campus/studentAggregator';
import {
  type CampusRoute,
  getActiveSubjects,
  isActiveSubjectRoute,
  parseCampusRoute,
  readLastVisitedSubject,
} from './campus/subjectRegistry';
import { CampusHeader } from './campus/components/CampusHeader';
import { CampusHomeView } from './campus/components/CampusHomeView';
import { CampusFooter } from './campus/components/CampusFooter';
import { LocalProfileSwitcher } from './campus/components/LocalProfileSwitcher';

import { STORAGE_KEYS } from './campus/storageKeys';
import {
  getDueSrsCards,
  loadSrsDeck,
  syncSrsDeckFromProgress,
} from './campus/srsEngine';

const LazyCampusAccountPanel=lazy(()=>import('./campus/components/CampusAccountPanel').then(m=>({default:m.CampusAccountPanel})));
const LazyStudentPanelView = lazy(() =>
  import('./campus/components/StudentPanelView').then((m) => ({ default: m.StudentPanelView }))
);
const LazyCampusCommandSearch = lazy(() =>
  import('./campus/components/CampusCommandSearch').then((m) => ({
    default: m.CampusCommandSearch,
  }))
);
const CampusArenaView=lazy(()=>import('./campus/components/CampusArenaView'));

const DYNAMIC_IMPORT_RETRY_KEY = 'ikasigune_dynamic_import_retry';

function isDynamicImportFailure(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('error loading dynamically imported module') ||
    message.includes('ChunkLoadError')
  );
}

function createLazySubject(
  loader: () => Promise<{ default: ComponentType }>
): LazyExoticComponent<ComponentType> {
  return lazy(async () => {
    const delays = [0, 300, 700];
    let lastError: unknown;

    for (let attempt = 0; attempt < delays.length; attempt++) {
      if (delays[attempt] > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, delays[attempt]));
      }
      try {
        const mod = await loader();
        try {
          window.sessionStorage.removeItem(DYNAMIC_IMPORT_RETRY_KEY);
        } catch {
          // Ignore storage restrictions
        }
        return mod;
      } catch (err) {
        lastError = err;
        if (!isDynamicImportFailure(err)) {
          throw err;
        }
      }
    }

    // If a stale browser tab failed to fetch after a dev-server restart or rebuild,
    // recover automatically once with a full reload so fresh module URLs load cleanly.
    if (isDynamicImportFailure(lastError)) {
      try {
        if (!window.sessionStorage.getItem(DYNAMIC_IMPORT_RETRY_KEY)) {
          window.sessionStorage.setItem(DYNAMIC_IMPORT_RETRY_KEY, '1');
          window.location.reload();
          return new Promise(() => {});
        }
      } catch {
        // Fall through to error boundary if sessionStorage is unavailable
      }
    }

    throw lastError;
  });
}

// Build lazy module map dynamically from SUBJECT_REGISTRY so new subjects scale cleanly.
const SUBJECT_LOADERS: Record<string, () => Promise<{ default: ComponentType }>> =
  Object.fromEntries(
    getActiveSubjects()
      .filter((subject) => typeof subject.loader === 'function')
      .map((subject) => [subject.slug, subject.loader!])
  );

const LAZY_SUBJECT_MODULES: Record<string, LazyExoticComponent<ComponentType>> =
  Object.fromEntries(
    Object.entries(SUBJECT_LOADERS).map(([slug, loader]) => [slug, createLazySubject(loader)])
  );

class SubjectErrorBoundary extends Component<
  {
    subjectKey: string;
    onRetry: () => void;
    children: ReactNode;
  },
  { hasError: boolean }
> {
  constructor(props: { subjectKey: string; onRetry: () => void; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { subjectKey: string }): void {
    if (prevProps.subjectKey !== this.props.subjectKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if(import.meta.env.DEV)console.error('Error al cargar aula de IkasiGune:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-[65vh] place-items-center bg-[#F7F8F4] dark:bg-[#0D130E] p-6">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-stone-200 dark:border-[#253327] bg-white dark:bg-[#141B15] p-6 text-center">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F1F5F0]">
              No se pudo cargar este módulo
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Puede deberse a una actualización reciente del servidor. Inténtalo de nuevo o recarga
              la página.
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onRetry();
                }}
                className="rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3B5720]"
              >
                Reintentar
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-stone-50"
              >
                Recargar página
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function LoadingSubject({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="grid min-h-[65vh] place-items-center bg-[#F7F8F4] dark:bg-[#0D130E]"
    >
      <div className="flex flex-col items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
        <div
          aria-hidden="true"
          className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCE4CE] border-t-[#4B6E2A] dark:border-[#2A3B2B] dark:border-t-[#84B354]"
        />
        <span>{label}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<CampusRoute>(() =>
    parseCampusRoute(window.location.hash)
  );
  const [language, setLanguage] = useState<CampusLanguage>(() => loadCampusLanguage());
  const [theme, setTheme] = useState<CampusTheme>(() => loadCampusTheme());
  const [refreshToken, setRefreshToken] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);

  const copy = CAMPUS_COPY[language];

  const handleChangeLanguage = useCallback((nextLang: CampusLanguage) => {
    saveCampusLanguage(nextLang);
    setLanguage(nextLang);
    document.documentElement.lang = nextLang;
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: CampusTheme = prev === 'dark' ? 'light' : 'dark';
      saveCampusTheme(next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }, []);

  const handleBackupRestored = useCallback(() => {
    setLanguage(loadCampusLanguage());
    setTheme(loadCampusTheme());
    setRefreshToken((n) => n + 1);
  }, []);

  // Listen for hash navigation, cross-tab localStorage updates, and global Ctrl/Cmd+K shortcut
  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = parseCampusRoute(window.location.hash);
      setRoute(nextRoute);
      setLanguage(loadCampusLanguage());
      setTheme(loadCampusTheme());
      setRefreshToken((n) => n + 1);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const onStorage = () => {
      setLanguage(loadCampusLanguage());
      setTheme(loadCampusTheme());
      setRefreshToken((n) => n + 1);
    };

    const onProgressChanged = () => {
      setRefreshToken((n) => n + 1);
    };

    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener('ikasigune:prefs-changed', onStorage);
    window.addEventListener('ikasigune:backup-restored', onStorage);
    window.addEventListener(CAMPUS_LANGUAGE_EVENT, onStorage);
    window.addEventListener('ikasigune:progress-changed', onProgressChanged);
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('ikasigune:prefs-changed', onStorage);
      window.removeEventListener('ikasigune:backup-restored', onStorage);
      window.removeEventListener(CAMPUS_LANGUAGE_EVENT, onStorage);
      window.removeEventListener('ikasigune:progress-changed', onProgressChanged);
      window.removeEventListener('keydown', onGlobalKeyDown);
    };
  }, []);

  // Maintain document title, lang, unified dark mode, and last visited subject
  useEffect(() => {
    if (isActiveSubjectRoute(route)) {
      try {
        profileStorage.setItem(CAMPUS_LAST_SUBJECT_KEY, route);
      } catch {
        // Storage unavailable
      }
    }

    document.documentElement.classList.toggle('dark', theme === 'dark');

    document.documentElement.lang =
      route === 'matematicas' ? 'es' : route === 'euskara' ? 'eu' : language;
    document.title = route === 'inicio' ? copy.titles.home : copy.titles[route];
  }, [route, language, theme, copy]);

  const studentSummary = useMemo(() => {
    void refreshToken;
    const todayKey = getTodayDateKey();
    const snapshots: SubjectProgressSnapshot[] = getActiveSubjects()
      .filter((s) => typeof s.readProgress === 'function')
      .map((s) => s.readProgress!(todayKey, language));

    return aggregateCampusStudent({
      snapshots,
      profile: loadCampusProfile(),
      language,
      defaultStudentName: copy.panel.defaultStudentName,
    });
  }, [language, refreshToken, copy.panel.defaultStudentName]);

  const srsDueCount = useMemo(() => {
    void refreshToken;
    if (typeof window === 'undefined') return 0;
    try {
      const safeRead = (k: string) => {
        const raw = profileStorage.getItem(k);
        return raw ? JSON.parse(raw) : null;
      };
      const todayKey = getTodayDateKey();
      const deck = syncSrsDeckFromProgress({
        mathRaw: safeRead(STORAGE_KEYS.abaco),
        musicRaw: safeRead(STORAGE_KEYS.musika),
        euskaraRaw: safeRead(STORAGE_KEYS.euskara),
        existingDeck: loadSrsDeck(),
        todayKey,
        language,
      });
      return getDueSrsCards(deck, todayKey).length;
    } catch {
      return 0;
    }
  }, [refreshToken, language]);

  const lastVisitedSubject: ActiveSubjectId | null = useMemo(() => {
    void refreshToken;
    return readLastVisitedSubject();
  }, [refreshToken]);

  const handleSaveDisplayName = useCallback((newName: string) => {
    saveStudentDisplayName(newName);
    setRefreshToken((n) => n + 1);
  }, []);

  const campusProfile = useMemo(() => {
    void refreshToken;
    return loadCampusProfile();
  }, [refreshToken]);

  const handleSaveProfile = useCallback(
    (profile: { displayName: string; ageBand?: CampusAgeBand }) => {
      saveCampusProfile({ ...profile, welcomeDone: true });
      setRefreshToken((n) => n + 1);
    },
    []
  );

  const handleSkipWelcome = useCallback(() => {
    saveCampusProfile({ welcomeDone: true });
    setRefreshToken((n) => n + 1);
  }, []);

  const [retryNonce, setRetryNonce] = useState(0);

  const handleRetrySubject = useCallback(() => {
    if (isActiveSubjectRoute(route) && SUBJECT_LOADERS[route]) {
      LAZY_SUBJECT_MODULES[route] = createLazySubject(SUBJECT_LOADERS[route]);
      setRetryNonce((n) => n + 1);
    }
  }, [route]);

  const ActiveSubjectComponent =
    isActiveSubjectRoute(route) ? LAZY_SUBJECT_MODULES[route] : null;

  const skipToMainLabel =
    language === 'eu'
      ? 'Joan eduki nagusira'
      : language === 'en'
      ? 'Skip to main content'
      : 'Saltar al contenido principal';

  const returnToPlan = isActiveSubjectRoute(route)&&hasDirectorRouteToday(route)&&<div className="border-b border-[#C7D8B7] bg-[#F0F6E9] px-4 py-2 text-center dark:border-[#354B34] dark:bg-[#151F16]"><a href="#/" className="inline-flex min-h-[36px] items-center gap-2 text-sm font-bold text-[#3F5F22] underline-offset-4 hover:underline dark:text-[#A9CE7A]">{language==='eu'?'Itzuli Kimuren ibilbidera':language==='en'?'Back to Kimu’s learning path':'Volver a mi recorrido con Kimu'}</a></div>;
  const practiceRoute = route === 'musica' || route === 'arena';
  const accountAndProfile = (
    <>
      {window.location.origin==='https://ikasigune.vercel.app' && <Suspense fallback={null}><LazyCampusAccountPanel language={language}/></Suspense>}

      <LocalProfileSwitcher language={language} displayName={studentSummary.displayName} canSwitch={route==='inicio'||route==='panel'}/>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F4] text-[#141C16] dark:bg-[#0D130E] dark:text-[#F1F5F0]">
      <a
        href="#ikasigune-main"
        onClick={(event) => skipToCampusContent(event, document.getElementById('ikasigune-main'))}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[#4B6E2A] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {skipToMainLabel}
      </a>

      <CampusHeader
        route={route}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        copy={copy}
        totalXp={studentSummary.totalXp}
        lastVisitedSubject={lastVisitedSubject}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {!practiceRoute && accountAndProfile}

      {route === 'inicio' && (
        <>
          <div id="ikasigune-main" tabIndex={-1} className="flex-1 focus:outline-none">
            <CampusHomeView
              language={language}
              onChangeLanguage={handleChangeLanguage}
              copy={copy}
              summary={studentSummary}
              lastVisitedSubject={lastVisitedSubject}
              srsDueCount={srsDueCount}
              onOpenSearch={() => setSearchOpen(true)}
              profile={campusProfile}
              onSaveProfile={handleSaveProfile}
              onSkipWelcome={handleSkipWelcome}
            />
          </div>
          <CampusFooter
            language={language}
            onChangeLanguage={handleChangeLanguage}
            copy={copy}
          />
        </>
      )}

      {route === 'panel' && (
        <>
          <div id="ikasigune-main" tabIndex={-1} className="flex-1 focus:outline-none">
            <Suspense fallback={<LoadingSubject label={copy.loading.subject} />}>
              <LazyStudentPanelView
                language={language}
                onChangeLanguage={handleChangeLanguage}
                copy={copy}
                summary={studentSummary}
                onSaveDisplayName={handleSaveDisplayName}
                onBackupRestored={handleBackupRestored}
              />
            </Suspense>
          </div>
          <CampusFooter
            language={language}
            onChangeLanguage={handleChangeLanguage}
            copy={copy}
          />
        </>
      )}

      {route === 'arena' && (
        <>
          <div id="ikasigune-main" tabIndex={-1} className="flex-1 focus:outline-none">
            <SubjectErrorBoundary subjectKey="arena" onRetry={()=>window.location.reload()}>
              <Suspense fallback={<LoadingSubject label={copy.loading.subject}/>}>
                <CampusArenaView language={language} initialName={studentSummary.displayName}/>
              </Suspense>
            </SubjectErrorBoundary>
          </div>
          <CampusFooter language={language} onChangeLanguage={handleChangeLanguage} copy={copy}/>
        </>
      )}

      {ActiveSubjectComponent && (
        <div id="ikasigune-main" tabIndex={-1} className="flex-1 focus:outline-none">
          {route !== 'musica' && returnToPlan}
          <SubjectErrorBoundary
            subjectKey={`${route}-${retryNonce}`}
            onRetry={handleRetrySubject}
          >
            <Suspense fallback={<LoadingSubject label={copy.loading.subject} />}>
              <ActiveSubjectComponent key={`${route}-${retryNonce}`} />
            </Suspense>
          </SubjectErrorBoundary>
          {route === 'musica' && returnToPlan}
        </div>
      )}

      {practiceRoute && accountAndProfile}

      {searchOpen && (
        <Suspense fallback={null}>
          <LazyCampusCommandSearch
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            language={language}
            copy={copy}
          />
        </Suspense>
      )}
    </div>
  );
}
