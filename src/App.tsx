import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react';
import { getTodayDateKey } from './modules/abaco/math/dailyChallenge';
import {
  CAMPUS_COPY,
  CAMPUS_LAST_SUBJECT_KEY,
  type CampusLanguage,
  loadCampusLanguage,
  loadCampusProfile,
  saveCampusLanguage,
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
  parseCampusRoute,
  readLastVisitedSubject,
} from './campus/subjectRegistry';
import { CampusHeader } from './campus/components/CampusHeader';
import { CampusHomeView } from './campus/components/CampusHomeView';
import { StudentPanelView } from './campus/components/StudentPanelView';
import { CampusFooter } from './campus/components/CampusFooter';

// Build lazy module map dynamically from SUBJECT_REGISTRY so new subjects scale cleanly.
const LAZY_SUBJECT_MODULES: Record<string, LazyExoticComponent<ComponentType>> =
  Object.fromEntries(
    getActiveSubjects()
      .filter((subject) => typeof subject.loader === 'function')
      .map((subject) => [subject.slug, lazy(subject.loader!)])
  );

function LoadingSubject({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="grid min-h-[65vh] place-items-center bg-[#F8FAFC] dark:bg-[#0B1120]"
    >
      <div className="flex flex-col items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
        <div
          aria-hidden="true"
          className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-700 dark:border-indigo-900 dark:border-t-indigo-400"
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
  const [refreshToken, setRefreshToken] = useState(0);

  const copy = CAMPUS_COPY[language];

  const handleChangeLanguage = useCallback((nextLang: CampusLanguage) => {
    saveCampusLanguage(nextLang);
    setLanguage(nextLang);
    document.documentElement.lang = nextLang;
  }, []);

  // Listen for hash navigation and cross-tab localStorage updates
  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = parseCampusRoute(window.location.hash);
      setRoute(nextRoute);
      // Re-sync language (in case changed inside MusikaLab) & refresh live student progress
      setLanguage(loadCampusLanguage());
      setRefreshToken((n) => n + 1);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const onStorage = () => {
      setLanguage(loadCampusLanguage());
      setRefreshToken((n) => n + 1);
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener('ikasigune:prefs-changed', onStorage);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('ikasigune:prefs-changed', onStorage);
    };
  }, []);

  // Maintain document title, lang, dark-mode isolation, and last visited subject
  useEffect(() => {
    if (route !== 'inicio' && route !== 'panel') {
      try {
        window.localStorage.setItem(CAMPUS_LAST_SUBJECT_KEY, route);
      } catch {
        // Storage unavailable
      }
    }

    // Ensure light-only views never inherit MusikaLab's .dark class
    if (route !== 'musica') {
      document.documentElement.classList.remove('dark');
    }

    document.documentElement.lang =
      route === 'matematicas' ? 'es' : route === 'euskara' ? 'eu' : language;
    document.title = route === 'inicio' ? copy.titles.home : copy.titles[route];
  }, [route, language, copy]);

  const studentSummary = useMemo(() => {
    // refreshToken intentionally triggers recalculation from localStorage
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

  const lastVisitedSubject: ActiveSubjectId | null = useMemo(() => {
    void refreshToken;
    return readLastVisitedSubject();
  }, [refreshToken]);

  const handleSaveDisplayName = useCallback((newName: string) => {
    saveStudentDisplayName(newName);
    setRefreshToken((n) => n + 1);
  }, []);

  const ActiveSubjectComponent =
    route !== 'inicio' && route !== 'panel' ? LAZY_SUBJECT_MODULES[route] : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      <CampusHeader
        route={route}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        copy={copy}
        totalXp={studentSummary.totalXp}
        lastVisitedSubject={lastVisitedSubject}
      />

      {route === 'inicio' && (
        <>
          <div className="flex-1">
            <CampusHomeView
              language={language}
              onChangeLanguage={handleChangeLanguage}
              copy={copy}
              summary={studentSummary}
              lastVisitedSubject={lastVisitedSubject}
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
          <div className="flex-1">
            <StudentPanelView
              language={language}
              onChangeLanguage={handleChangeLanguage}
              copy={copy}
              summary={studentSummary}
              onSaveDisplayName={handleSaveDisplayName}
            />
          </div>
          <CampusFooter
            language={language}
            onChangeLanguage={handleChangeLanguage}
            copy={copy}
          />
        </>
      )}

      {ActiveSubjectComponent && (
        <div className="flex-1">
          <Suspense fallback={<LoadingSubject label={copy.loading.subject} />}>
            <ActiveSubjectComponent />
          </Suspense>
        </div>
      )}
    </div>
  );
}
