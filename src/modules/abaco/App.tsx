import { clearTransferForSubject } from '../../campus/transferChecks';
import { profileStorage } from '../../campus/localProfiles';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AgeTrackId, LabId, TopicId, TOPICS, getTopicsForTrack } from './math/curriculum';
import { InterestId } from './math/interests';
import { buildPracticeSessionRecord, type PracticeSessionMetrics } from './math/practiceSession';
import {
  AdventureCompletionMetrics,
  StudentProgress,
  ViewMode,
  completeOnboarding,
  createInitialProgress,
  getLevelInfo,
  getUnlockedKiboAccessories,
  loadProgress,
  markLabExplored,
  markLabInquiryCompleted,
  recordAdventureComplete,
  recordArcadeResult,
  recordCompletedSession,
  recordDailyChallengeComplete,
  recordKiboHighFive,
  recordKiboRiddleSolved,
  recordPracticeAnswer,
  recordTopicNeedsReview,
  reopenOnboarding,
  saveProgress,
  setKiboAccessory,
  setSoundEnabled,
  setViewMode,
} from './math/progressStore';
import {
  AdventureChapterId,
  AdventureWorldId,
  getAdventureChapterById,
} from './game/adventureEngine';
import { AppView, TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CurriculumView } from './components/CurriculumView';
import { applyKuObservation, kuDueTopics, type KuObservation } from './math/kuTutor';
import { hasKuDiagnostic } from './math/kuCompetencies';
import { getTodayDateKey } from './math/dailyChallenge';
import { KiboMilestoneEvent, KiboMilestoneToast } from './components/KiboMilestoneToast';

const KnowledgeMapView = lazy(() =>
  import('./components/KnowledgeMapView').then((m) => ({ default: m.KnowledgeMapView }))
);
const PracticeView = lazy(() =>
  import('./components/PracticeView').then((m) => ({ default: m.PracticeView }))
);
const KuTutorView = lazy(() =>
  import('./components/KuTutorView').then((m) => ({ default: m.KuTutorView }))
);
const LabsView = lazy(() =>
  import('./components/labs/LabsView').then((m) => ({ default: m.LabsView }))
);
const AdventureHubView = lazy(() =>
  import('./components/adventures/AdventureHubView').then((m) => ({ default: m.AdventureHubView }))
);
const ProgressView = lazy(() =>
  import('./components/ProgressView').then((m) => ({ default: m.ProgressView }))
);

function AbacoViewFallback() {
  return (
    <div role="status" className="grid min-h-[55vh] place-items-center p-8">
      <div
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"
      />
    </div>
  );
}
import {
  CompanionId,
  KIBO_ACCESSORIES,
  KiboAccessoryId,
  getDefaultCompanionForTrack,
  getStageTheme,
} from './math/stageTheme';
import { scrollBehavior } from '../../campus/motion';
import {
  abacoTrackToAgeBand,
  adoptCampusName,
  ageBandToAbacoTrack,
  getCampusAgeBand,
  shareAgeBandWithCampus,
  shareNameWithCampus,
} from '../../campus/sharedProfile';

const ABACO_PLACEHOLDER_NAMES = ['Estudiante'];

/** Loads Ábaco Vivo progress, filling name and age stage from the campus profile. */
function loadProgressWithCampusProfile(): StudentProgress {
  const progress = loadProgress();
  const studentName = adoptCampusName(progress.studentName, ABACO_PLACEHOLDER_NAMES);
  const band = getCampusAgeBand();
  const selectedTrack =
    !progress.onboardingCompleted && band ? ageBandToAbacoTrack(band) : progress.selectedTrack;
  if (studentName === progress.studentName && selectedTrack === progress.selectedTrack) {
    return progress;
  }
  return { ...progress, studentName, selectedTrack };
}

function readAbacoHashParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  const hash = window.location.hash || '';
  const qIdx = hash.indexOf('?');
  if (qIdx !== -1) {
    return new URLSearchParams(hash.slice(qIdx + 1));
  }
  return new URLSearchParams(window.location.search);
}

const VALID_ABACO_VIEWS: AppView[] = [
  'ruta',
  'mapa',
  'tutor',
  'practica',
  'laboratorios',
  'desafio',
  'progreso',
];

function resolveInitialView(): AppView {
  const params = readAbacoHashParams();
  if (params.get('autostart') === '1') {
    return 'practica';
  }
  const viewParam = params.get('view') as AppView | null;
  if (viewParam && VALID_ABACO_VIEWS.includes(viewParam)) {
    return viewParam;
  }
  if (params.get('chapter') || params.get('world')) {
    return 'desafio';
  }
  if (params.get('lab')) {
    return 'laboratorios';
  }
  if (params.get('topic')) {
    return 'practica';
  }
  return 'ruta';
}

export default function App() {
  const [progress, setProgressState] = useState<StudentProgress>(() => loadProgressWithCampusProfile());
  const progressRef = useRef(progress);
  // Apply progress transactions synchronously in event order. React may defer
  // rendering, so a return value must never depend on when a state updater runs.
  const setProgress = useCallback((update: StudentProgress | ((prev: StudentProgress) => StudentProgress)) => {
    const next = typeof update === 'function' ? update(progressRef.current) : update;
    progressRef.current = next;
    setProgressState(next);
  }, []);
  const [view, setView] = useState<AppView>(() => resolveInitialView());
  const [kuTopic,setKuTopic]=useState<TopicId|undefined>(()=>{const id=readAbacoHashParams().get('topic') as TopicId|null;return id&&hasKuDiagnostic(id)?id:undefined;});
  const [autoStartDaily, setAutoStartDaily] = useState<boolean>(
    () => readAbacoHashParams().get('daily') === '1'
  );
  const [activeTopicId, setActiveTopicId] = useState<TopicId>(() => {
    const paramTopic = readAbacoHashParams().get('topic') as TopicId | null;
    if (paramTopic && TOPICS.some(t=>t.id===paramTopic)) return paramTopic;
    const initial = loadProgressWithCampusProfile();
    const trackTopics = getTopicsForTrack(initial.selectedTrack);
    return trackTopics[0]?.id ?? 'tablas-multiplicar';
  });
  const [activeLabId, setActiveLabId] = useState<LabId>(
    () => (readAbacoHashParams().get('lab') as LabId | null) ?? 'tablas-multiplicar'
  );
  const [adventureLaunch, setAdventureLaunch] = useState<{
    world?: AdventureWorldId;
    chapterId?: AdventureChapterId;
    nonce: number;
  } | null>(() => {
    const params = readAbacoHashParams();
    const world = params.get('world') as AdventureWorldId | null;
    const chapterId = params.get('chapter') as AdventureChapterId | null;
    if (world || chapterId) {
      return { world: world ?? undefined, chapterId: chapterId ?? undefined, nonce: Date.now() };
    }
    return null;
  });
  const [isPlayingAdventureGame, setIsPlayingAdventureGame] = useState(false);
  const [milestoneToast, setMilestoneToast] = useState<KiboMilestoneEvent | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Apply deep-link hash params on hashchange (e.g. from Campus Search or Daily Missions)
  useEffect(() => {
    const applyDeepLink = () => {
      const params = readAbacoHashParams();
      const viewParam = params.get('view') as AppView | null;
      const labParam = params.get('lab') as LabId | null;
      const topicParam = params.get('topic') as TopicId | null;
      const worldParam = params.get('world') as AdventureWorldId | null;
      const chapterParam = params.get('chapter') as AdventureChapterId | null;
      const isDaily = params.get('daily') === '1';

      if (labParam) setActiveLabId(labParam);
      if (topicParam && TOPICS.some(t=>t.id===topicParam)) setActiveTopicId(topicParam);
      if(viewParam==='tutor')setKuTopic(topicParam&&hasKuDiagnostic(topicParam)?topicParam:undefined);
      if (worldParam || chapterParam) {
        setAdventureLaunch({
          world: worldParam ?? undefined,
          chapterId: chapterParam ?? undefined,
          nonce: Date.now(),
        });
      }
      if (viewParam && VALID_ABACO_VIEWS.includes(viewParam)) {
        setView(viewParam);
      } else if (worldParam || chapterParam) {
        setView('desafio');
      } else if (labParam) {
        setView('laboratorios');
      } else if (topicParam) {
        setView('practica');
      } else if (isDaily) {
        setView('ruta');
        setAutoStartDaily(true);
        window.setTimeout(() => {
          document.getElementById('abaco-daily-challenge')?.scrollIntoView({ behavior: scrollBehavior() });
        }, 120);
      }
    };

    if (readAbacoHashParams().get('daily') === '1') {
      window.setTimeout(() => {
        document.getElementById('abaco-daily-challenge')?.scrollIntoView({ behavior: scrollBehavior() });
      }, 180);
    }

    const onExternalReload = () => setProgress(loadProgressWithCampusProfile());
    window.addEventListener('hashchange', applyDeepLink);
    window.addEventListener('ikasigune:backup-restored', onExternalReload);
    return () => {
      window.removeEventListener('hashchange', applyDeepLink);
      window.removeEventListener('ikasigune:backup-restored', onExternalReload);
    };
  }, []);

  const handleSelectKiboAccessory = useCallback((accessoryId: KiboAccessoryId) => {
    setProgress((prev) => setKiboAccessory(prev, accessoryId));
  }, []);

  /**
   * Checks whether transitioning from `prev` to `next` unlocked a new Ku accessory
   * or crossed a new XP level, and pops a cheerful non-blocking Ku celebration toast.
   */
  const detectAndCelebrateMilestone = useCallback(
    (
      prev: StudentProgress,
      next: StudentProgress,
      fallbackEvent?: Omit<KiboMilestoneEvent, 'id'>
    ) => {
      const prevAccessories = getUnlockedKiboAccessories(prev);
      const nextAccessories = getUnlockedKiboAccessories(next);
      const newlyUnlockedId = nextAccessories.find((id) => !prevAccessories.includes(id));

      if (newlyUnlockedId) {
        const acc = KIBO_ACCESSORIES.find((a) => a.id === newlyUnlockedId);
        if (acc) {
          setMilestoneToast({
            id: `acc-${newlyUnlockedId}-${Date.now()}`,
            eyebrow: '¡Nuevo distintivo con Ku!',
            title: `Desbloqueaste: ${acc.name}`,
            message: 'Ya está en tu colección. Puedes seleccionarlo para que acompañe a Ku.',
            actionLabel: `Elegir ${acc.shortTag}`,
            onAction: () => handleSelectKiboAccessory(acc.id),
          });
          return;
        }
      }

      const prevLevel = getLevelInfo(prev.xp).level;
      const nextLevelInfo = getLevelInfo(next.xp);
      if (nextLevelInfo.level > prevLevel) {
        setMilestoneToast({
          id: `lvl-${nextLevelInfo.level}-${Date.now()}`,
          eyebrow: '¡Subida de nivel!',
          title: `Nivel ${nextLevelInfo.level} · ${nextLevelInfo.title}`,
          message: `¡Choca esos cinco! Ya sumas ${next.xp} XP y tu progreso no para de crecer.`,
        });
        return;
      }

      if (fallbackEvent) {
        setMilestoneToast({
          ...fallbackEvent,
          id: `evt-${Date.now()}`,
        });
      }
    },
    [handleSelectKiboAccessory]
  );

  const handleSelectTrack = useCallback((trackId: AgeTrackId) => {
    setProgress((prev) => ({
      ...prev,
      selectedTrack: trackId,
      selectedCompanion: getDefaultCompanionForTrack(trackId),
    }));
  }, []);

  const handleSelectCompanion = useCallback((companionId: CompanionId) => {
    setProgress((prev) => ({ ...prev, selectedCompanion: companionId }));
  }, []);

  const handleSelectInterest = useCallback((interestId: InterestId) => {
    setProgress((prev) => ({ ...prev, selectedInterest: interestId }));
  }, []);

  const handleCompleteOnboarding = useCallback(
    (payload: { studentName: string; trackId: AgeTrackId; interestId: InterestId }) => {
      shareNameWithCampus(payload.studentName, ABACO_PLACEHOLDER_NAMES);
      shareAgeBandWithCampus(abacoTrackToAgeBand(payload.trackId));
      setProgress((prev) => {
        const next = completeOnboarding(prev, payload);
        const nameGreeting =
          next.studentName !== 'Estudiante' ? `, ${next.studentName}` : '';
        setMilestoneToast({
          id: `onboard-${Date.now()}`,
          eyebrow: '¡Todo listo!',
          title: `¡Bienvenido a Ábaco Vivo${nameGreeting}!`,
          message: 'Ya he preparado tu mundo, tu Reto del Día y tus misiones. ¡Cuando quieras empezamos!',
        });
        return next;
      });
    },
    []
  );

  const handleSkipOnboarding = useCallback(() => {
    setProgress((prev) => ({ ...prev, onboardingCompleted: true }));
  }, []);

  const handleReopenOnboarding = useCallback(() => {
    setProgress((prev) => reopenOnboarding(prev));
    setView('ruta');
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }, []);

  const handleSetViewMode = useCallback((mode: ViewMode) => {
    setProgress((prev) => setViewMode(prev, mode));
  }, []);

  const handleToggleSound = useCallback((enabled: boolean) => {
    setProgress((prev) => setSoundEnabled(prev, enabled));
  }, []);

  const handleTopicMissedInDaily = useCallback((topicId: TopicId) => {
    setProgress((prev) => recordTopicNeedsReview(prev, topicId));
  }, []);

  const handleStartTopic = useCallback((topicId: TopicId) => {
    setActiveTopicId(topicId);
    setView('practica');
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }, []);

  const handleOpenLab = useCallback((labId: LabId) => {
    setActiveLabId(labId);
    setView('laboratorios');
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }, []);

  const handleOpenAdventure = useCallback(
    (world?: AdventureWorldId, chapterId?: AdventureChapterId) => {
      if (world) {
        setProgress((prev) => ({
          ...prev,
          selectedTrack: world,
          selectedCompanion: getDefaultCompanionForTrack(world),
        }));
      }
      setAdventureLaunch({ world, chapterId, nonce: Date.now() });
      setView('desafio');
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
    },
    []
  );

  const openKuTutor=useCallback((topic?:TopicId)=>{
    setKuTopic(topic);setView('tutor');window.scrollTo({top:0,behavior: scrollBehavior()});
  },[]);
  const observeKu=useCallback((observation:KuObservation)=>{
    setProgress(prev=>({...prev,kuTutor:applyKuObservation(prev.kuTutor,observation)}));
  },[]);
  const handleQuickPractice = useCallback(() => {
    const due=kuDueTopics(progress,getTodayDateKey())[0];if(due){openKuTutor(due.topicId);return;}
    const trackTopics = getTopicsForTrack(progress.selectedTrack);
    const recommended =
      trackTopics.find((t) => (progress.topics[t.id]?.mastery ?? 0) < 80) ?? trackTopics[0];
    if (recommended) {
      handleStartTopic(recommended.id);
    }
  }, [progress, handleStartTopic, openKuTutor]);

  const handleAnswerSubmitted = useCallback(
    (topicId: TopicId, isCorrect: boolean, usedHint: boolean, usedSecondChance = false) => {
      const prev = progressRef.current;
      const res = recordPracticeAnswer(prev, topicId, isCorrect, usedHint, usedSecondChance);
      setProgress(res.next);
      if (isCorrect) detectAndCelebrateMilestone(prev, res.next);
      return { xpDelta: res.xpDelta };
    },
    [detectAndCelebrateMilestone]
  );

  const handleSessionComplete = useCallback(
    (topicTitle: string, session: PracticeSessionMetrics, totalChallenges: number) => {
      setProgress((prev) =>
        recordCompletedSession(prev, buildPracticeSessionRecord(topicTitle, session, totalChallenges))
      );
    },
    []
  );

  const handleLabExplored = useCallback(
    (labId: LabId) => {
      setProgress((prev) => {
        const next = markLabExplored(prev, labId);
        detectAndCelebrateMilestone(prev, next);
        return next;
      });
    },
    [detectAndCelebrateMilestone]
  );

  const handleLabInquiryCompleted = useCallback(
    (labId: LabId) => {
      setProgress((prev) => {
        const next = markLabInquiryCompleted(prev, labId);
        detectAndCelebrateMilestone(prev, next);
        return next;
      });
    },
    [detectAndCelebrateMilestone]
  );

  const handleCompleteArcade = useCallback(
    (trackId: AgeTrackId, score: number, correct: number, total: number) => {
      let meta = { isNewRecord: false, xpEarned: 0 };
      setProgress((prev) => {
        const res = recordArcadeResult(prev, trackId, score, correct, total);
        meta = { isNewRecord: res.isNewRecord, xpEarned: res.xpEarned };
        detectAndCelebrateMilestone(prev, res.next);
        return res.next;
      });
      return meta;
    },
    [detectAndCelebrateMilestone]
  );

  const handleCompleteAdventure = useCallback(
    (
      chapterId: AdventureChapterId,
      stars: 1 | 2 | 3,
      xpEarned: number,
      solvedCount: number,
      metrics?: AdventureCompletionMetrics
    ) => {
      const chapter = getAdventureChapterById(chapterId);
      setProgress((prev) => {
        const res = recordAdventureComplete(
          prev,
          chapterId,
          stars,
          xpEarned,
          solvedCount,
          metrics
        );
        detectAndCelebrateMilestone(prev, res.next, {
          eyebrow: '¡Aventura superada!',
          title: `${chapter.shortTitle} · ${stars} ${stars === 1 ? 'estrella' : 'estrellas'}`,
          message: `¡Ganaste +${xpEarned} XP jugando conmigo! Cada estrella nos acerca a nuevos accesorios.`,
        });
        return res.next;
      });
    },
    [detectAndCelebrateMilestone]
  );

  const handleCompleteDailyChallenge = useCallback(
    (correct: number, total: number) => {
      let resultMeta = { xpEarned: 0, alreadyCompletedToday: false };
      setProgress((prev) => {
        const res = recordDailyChallengeComplete(prev, prev.selectedTrack, correct, total);
        resultMeta = {
          xpEarned: res.xpEarned,
          alreadyCompletedToday: res.alreadyCompletedToday,
        };
        if (!res.alreadyCompletedToday) {
          detectAndCelebrateMilestone(prev, res.next, {
            eyebrow: '¡Reto del Día completado!',
            title: `Racha diaria: ${res.next.dailyStreak} ${
              res.next.dailyStreak === 1 ? 'día' : 'días'
            } (+${res.xpEarned} XP)`,
            message: '¡Qué constancia! Vuelve mañana para mantener encendida tu llama matemática.',
          });
        }
        return res.next;
      });
      return resultMeta;
    },
    [detectAndCelebrateMilestone]
  );

  const handleUpdateName = useCallback((studentName: string) => {
    shareNameWithCampus(studentName, ABACO_PLACEHOLDER_NAMES);
    setProgress((prev) => ({ ...prev, studentName }));
  }, []);

  const handleKiboHighFive = useCallback(() => {
    setProgress((prev) => {
      const next = recordKiboHighFive(prev);
      detectAndCelebrateMilestone(prev, next);
      return next;
    });
  }, [detectAndCelebrateMilestone]);

  const handleKiboRiddleSolved = useCallback(() => {
    setProgress((prev) => {
      const next = recordKiboRiddleSolved(prev);
      detectAndCelebrateMilestone(prev, next);
      return next;
    });
  }, [detectAndCelebrateMilestone]);

  const handleResetProgress = useCallback(() => {
    clearTransferForSubject(profileStorage,'matematicas');
    const fresh = createInitialProgress();
    setProgress(fresh);
  }, []);

  const stageTheme = getStageTheme(progress.selectedTrack);
  const inActiveGameView = view === 'desafio' && isPlayingAdventureGame;

  const handleNavigate = useCallback(
    (nextView: AppView) => {
      if (nextView === 'desafio') {
        setAdventureLaunch({
          world: progress.selectedTrack,
          nonce: Date.now(),
        });
      }
      if (nextView !== 'desafio') {
        setIsPlayingAdventureGame(false);
      }
      setView(nextView);
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
    },
    [progress.selectedTrack]
  );

  return (
    <div lang="es" className={`abaco-module-root min-h-[calc(100dvh-67px)] flex flex-col text-[#0F172A] transition-colors ${stageTheme.pageBgClass}`}>
      <TopBar
        activeView={view}
        onNavigate={handleNavigate}
        onQuickPractice={handleQuickPractice}
      />

      <main className={`flex-1 ${inActiveGameView ? '' : 'pb-[72px] lg:pb-0'}`}>
        {view === 'ruta' && progress.onboardingCompleted && <div className="mx-auto max-w-subject px-4 pt-5 sm:px-6"><section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCD9EA] bg-white p-4"><div><p className="text-xs font-bold uppercase text-[#58527A]">Ku · Tutor matemático</p><p className="mt-1 text-sm font-bold text-slate-900">{kuDueTopics(progress,getTodayDateKey()).length?kuDueTopics(progress,getTodayDateKey()).length+' temas con repaso pendiente':'Tu mapa de aprendizaje y práctica sin opciones'}</p></div><button type="button" className="min-h-[42px] rounded-xl bg-[#58527A] px-4 py-2 text-sm font-bold text-white" onClick={()=>openKuTutor()}>Abrir tutor de Ku</button></section></div>}
        <Suspense fallback={<AbacoViewFallback />}>
        {view === 'tutor' && <KuTutorView key={progress.selectedTrack+':'+(kuTopic??'auto')} progress={progress} initialTopicId={kuTopic} onObserve={observeKu} onPractice={handleStartTopic} onBack={()=>setView('ruta')}/>}
        {view === 'ruta' && (
          <CurriculumView
            progress={progress}
            onSelectTrack={handleSelectTrack}
            onSelectCompanion={handleSelectCompanion}
            onSelectInterest={handleSelectInterest}
            onStartTopic={handleStartTopic}
            onOpenLab={handleOpenLab}
            onOpenMap={() => {
              setView('mapa');
              window.scrollTo({ top: 0, behavior: scrollBehavior() });
            }}
            onStartArcade={() => handleOpenAdventure(progress.selectedTrack)}
            onLaunchAdventure={handleOpenAdventure}
            onKiboHighFive={handleKiboHighFive}
            onKiboRiddleSolved={handleKiboRiddleSolved}
            onSelectKiboAccessory={handleSelectKiboAccessory}
            onUpdateStudentName={handleUpdateName}
            onCompleteOnboarding={handleCompleteOnboarding}
            onSkipOnboarding={handleSkipOnboarding}
            onReopenOnboarding={handleReopenOnboarding}
            onSetViewMode={handleSetViewMode}
            onToggleSound={handleToggleSound}
            onTopicMissedInDaily={handleTopicMissedInDaily}
            onCompleteDailyChallenge={handleCompleteDailyChallenge}
            autoStartDaily={autoStartDaily}
          />
        )}

        {view === 'mapa' && (
          <KnowledgeMapView
            progress={progress}
            onStartTopic={handleStartTopic}
            onOpenLab={handleOpenLab}
          />
        )}

        {view === 'practica' && (
          <PracticeView
            topicId={activeTopicId}
            progress={progress}
            selectedInterest={progress.selectedInterest}
            onSelectInterest={handleSelectInterest}
            onToggleSound={handleToggleSound}
            onFirstAttempt={observeKu}
            onAnswerSubmitted={handleAnswerSubmitted}
            onSessionComplete={handleSessionComplete}
            onOpenLab={handleOpenLab}
            onBackToCurriculum={() => setView('ruta')}
          />
        )}

        {view === 'laboratorios' && (
          <LabsView
            activeLabId={activeLabId}
            completedLabInquiries={progress.completedLabInquiries}
            onSelectLab={setActiveLabId}
            onLabExplored={handleLabExplored}
            onLabInquiryCompleted={handleLabInquiryCompleted}
            onPracticeTopic={handleStartTopic}
          />
        )}

        {view === 'desafio' && (
          <AdventureHubView
            progress={progress}
            launchRequest={adventureLaunch}
            onSelectTrack={handleSelectTrack}
            onToggleSound={handleToggleSound}
            onActiveGameChange={setIsPlayingAdventureGame}
            onCompleteAdventure={handleCompleteAdventure}
            onCompleteArcade={handleCompleteArcade}
          />
        )}

        {view === 'progreso' && (
          <ProgressView
            progress={progress}
            onUpdateName={handleUpdateName}
            onPracticeTopic={handleStartTopic}
            onResetProgress={handleResetProgress}
            onReopenOnboarding={handleReopenOnboarding}
          />
        )}
        </Suspense>
      </main>

      <KiboMilestoneToast
        event={milestoneToast}
        companionId={progress.selectedCompanion}
        accessoryId={progress.kiboAccessoryId}
        onDismiss={() => setMilestoneToast(null)}
      />

      {!inActiveGameView && (
        <MobileBottomNav activeView={view} onNavigate={handleNavigate} />
      )}

      {!inActiveGameView && (
        <footer className="border-t border-slate-200 bg-white mt-12 mb-[58px] lg:mb-0">
          <div className="max-w-subject mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span className="text-center sm:text-left">
              Ábaco Vivo · Aprendizaje matemático visual para edades de 8 a 16 años
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => handleNavigate('ruta')}
                className="hover:text-slate-900 transition-colors"
              >
                Ruta de temas
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('mapa')}
                className="hover:text-slate-900 transition-colors"
              >
                Mapa M01–M18
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('laboratorios')}
                className="hover:text-slate-900 transition-colors"
              >
                Laboratorios
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('desafio')}
                className="hover:text-slate-900 transition-colors"
              >
                Aventuras
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('progreso')}
                className="hover:text-slate-900 transition-colors"
              >
                Progreso
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
