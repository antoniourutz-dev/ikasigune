import { clearTransferForSubject } from '../../campus/transferChecks';
import { profileStorage } from '../../campus/localProfiles';
import { BiraLibraryView } from './components/BiraLibraryView';
import { BiraStoryView, BiraStoryEntry } from './components/BiraStoryView';
import { BiraLabView } from './components/BiraLabView';
import { getLabExercise } from './data/biraLab';
import { markLabHelp } from './logic/biraLab';
import { BiraTutorView, BiraReadingView, BiraReadingEntry, BiraPracticeView } from './components/BiraEnrichmentViews';
import React, { useCallback, useEffect, useState } from 'react';
import { BiraStudyHome, BiraPathView, BiraAdventureView, BiraGrammarNotebook, BiraReviewView } from './components/BiraLearningViews';
import { markBiraHelp, markBiraReviewHelp, recommendedBiraAction, type BiraLearningState } from './logic/biraLearning';
import { BIRA_MISSIONS } from './data/biraCurriculum';
import type { EuskaraSessionResultPayload } from './components/EuskaraGamesHub';
import {
  EuskaraMilestoneToast,
  type EuskaraMilestoneNotice,
} from './components/EuskaraMilestoneToast';
import { EuskaraMobileNav } from './components/EuskaraMobileNav';
import { EuskaraProgressView } from './components/EuskaraProgressView';
import { EuskaraTopBar } from './components/EuskaraTopBar';
import { EuskaraWorldsHub } from './components/EuskaraWorldsHub';
import { GrammarWorkshopView } from './components/GrammarWorkshopView';
import { clearReview } from './logic/biraReviewStore';
import { ReadingCornerView } from './components/ReadingCornerView';
import {
  EUSKARA_ACCESSORIES,
  getUnlockedEuskaraAccessories,
} from './data/companions';
import {
  applyBiraLearningDelta,
  computeEuskaraAchievements,
  createInitialEuskaraProgress,
  getEuskaraLevelInfo,
  loadEuskaraProgress,
  markWorkshopExplored,
  recordCompanionInteraction,
  recordGameSession,
  recordReadingComplete,
  saveEuskaraProgress,
} from './logic/progressStore';
import { euskaraSfx, stopBasqueSpeech } from './logic/soundFx';
import type {
  EuskaraAccessoryId,
  EuskaraChapterId,
  EuskaraCompanionId,
  EuskaraProgress,
  EuskaraViewId,
  EuskaraWorldId,
  SupportLanguage,
  VocabCategoryId,
} from './types';
import { scrollBehavior } from '../../campus/motion';
import { adoptCampusName, shareNameWithCampus } from '../../campus/sharedProfile';

const EUSKARA_PLACEHOLDER_NAMES = ['Ikaslea'];

/** Loads Euskara Gunea progress, taking the learner's name from the campus profile. */
function loadProgressWithCampusName(): EuskaraProgress {
  const progress = loadEuskaraProgress();
  const studentName = adoptCampusName(progress.studentName, EUSKARA_PLACEHOLDER_NAMES);
  return studentName === progress.studentName ? progress : { ...progress, studentName };
}

const VALID_EUSKARA_VIEWS: EuskaraViewId[] = [
  'hasiera',
  'munduak',
  'ibilbidea',
  'abentura',
  'gogoratu',
  'bira-tutorea',
  'bira-irakurri',
  'bira-istorioa',
  'bira-praktika',
  'bira-lab',
  'bira-liburutegia',
  'gramatika',
  'tailerra',
  'irakurmena',
  'aurrerapena',
];

function readEuskaraHashParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  const hash = window.location.hash || '';
  const qIdx = hash.indexOf('?');
  if (qIdx !== -1) {
    return new URLSearchParams(hash.slice(qIdx + 1));
  }
  return new URLSearchParams(window.location.search);
}

function readInitialAutostart(): boolean {
  const params = readEuskaraHashParams();
  return params.get('autostart') === '1' || params.get('daily') === '1';
}

function detectMilestone(
  prev: EuskaraProgress,
  next: EuskaraProgress
): EuskaraMilestoneNotice | null {
  const lang = next.supportLanguage;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const prevLevel = getEuskaraLevelInfo(prev.xp);
  const nextLevel = getEuskaraLevelInfo(next.xp);
  if (nextLevel.level > prevLevel.level) {
    return {
      id: `lvl_${nextLevel.level}_${Date.now()}`,
      eyebrow: t('Maila berria!', '¡Subiste de nivel!', 'Level up!'),
      title: `${t('Maila', 'Nivel', 'Level')} ${nextLevel.level} · ${t(
        nextLevel.titleEu,
        nextLevel.titleEs,
        nextLevel.titleEn
      )}`,
      subtitle: t(
        'Zure euskara indartzen ari da urratsez urrats!',
        '¡Tu dominio del euskera crece paso a paso!',
        'Your Basque mastery is growing step by step!'
      ),
    };
  }

  const prevAccessories = new Set(getUnlockedEuskaraAccessories(prev));
  const newAccessoryId = getUnlockedEuskaraAccessories(next).find(
    (id) => !prevAccessories.has(id)
  );
  if (newAccessoryId) {
    const acc = EUSKARA_ACCESSORIES.find((a) => a.id === newAccessoryId);
    if (acc) {
      return {
        id: `acc_${acc.id}_${Date.now()}`,
        eyebrow: t('Osagarri berria!', '¡Nuevo accesorio!', 'New accessory!'),
        title: t(acc.nameEu, acc.nameEs, acc.nameEn),
        subtitle: t(
          'Hautatu bilduman, Biraren ondoan erakusteko.',
          'Elígelo en tu colección para mostrarlo junto a Bira.',
          'Select it in your collection to display it alongside Bira.'
        ),
      };
    }
  }

  const prevBadges = new Set(
    computeEuskaraAchievements(prev)
      .filter((b) => b.unlocked)
      .map((b) => b.id)
  );
  const newBadge = computeEuskaraAchievements(next).find(
    (b) => b.unlocked && !prevBadges.has(b.id)
  );
  if (newBadge) {
    return {
      id: `ach_${newBadge.id}_${Date.now()}`,
      eyebrow: t('Lorpen berria!', '¡Logro desbloqueado!', 'Achievement unlocked!'),
      title: t(newBadge.titleEu, newBadge.titleEs, newBadge.titleEn),
      subtitle: t(newBadge.descEu, newBadge.descEs, newBadge.descEn),
    };
  }

  return null;
}

export default function EuskaraApp() {
  const [progress, setProgress] = useState<EuskaraProgress>(() => loadProgressWithCampusName());
  const [activeView, setActiveView] = useState<EuskaraViewId>(() => {
    if (readInitialAutostart()) return 'munduak';
    const params = readEuskaraHashParams();
    const viewParam = params.get('view') as EuskaraViewId | null;
    if (viewParam && VALID_EUSKARA_VIEWS.includes(viewParam)) return viewParam;
    if (params.get('world') || params.get('chapter')) return 'munduak';
    return 'hasiera';
  });
  const [biraFocus,setBiraFocus]=useState<string|undefined>(()=>{
    const params=readEuskaraHashParams(),mission=params.get('mission');
    return (params.get('view')==='abentura'||params.get('view')==='gogoratu')&&BIRA_MISSIONS.some(m=>m.id===mission)?mission!:undefined;
  });
  const [grammarReturn,setGrammarReturn]=useState<EuskaraViewId>('abentura');
  const [grammarReturnFocus,setGrammarReturnFocus]=useState<string|undefined>(undefined);
  const [pendingWorld, setPendingWorld] = useState<EuskaraWorldId | null>(
    () => (readEuskaraHashParams().get('world') as EuskaraWorldId | null) ?? null
  );
  const [pendingChapter, setPendingChapter] = useState<
    EuskaraChapterId | 'eguneko-erronka' | null
  >(() => {
    if (readInitialAutostart()) return 'eguneko-erronka';
    return (readEuskaraHashParams().get('chapter') as EuskaraChapterId | null) ?? null;
  });
  const [startWithReview,setStartWithReview]=useState(()=>readEuskaraHashParams().get('review')==='1');
  const [exploreForm,setExploreForm]=useState<string|undefined>(()=>readEuskaraHashParams().get('form')??undefined);
  const [pendingCategory, setPendingCategory] = useState<VocabCategoryId | 'all'>('all');
  const [milestone, setMilestone] = useState<EuskaraMilestoneNotice | null>(null);

  useEffect(() => {
    saveEuskaraProgress(progress);
  }, [progress]);

  useEffect(() => {
    const onExternalChange = () => {
      const latest = loadEuskaraProgress();
      setProgress((prev) =>
        prev.studentName === latest.studentName &&
        prev.xp === latest.xp &&
        prev.selectedCompanion === latest.selectedCompanion &&
        JSON.stringify(prev.biraLearning) === JSON.stringify(latest.biraLearning)
          ? prev
          : latest
      );
    };
    const onHashDeepLink = () => {
      const params = readEuskaraHashParams();
      setStartWithReview(params.get('view')==='tailerra'&&params.get('review')==='1');
      setExploreForm(params.get('view')==='tailerra'?params.get('form')??undefined:undefined);
      if (params.get('daily') === '1' || params.get('autostart') === '1') {
        stopBasqueSpeech();
        setPendingChapter('eguneko-erronka');
        setActiveView('munduak');
        return;
      }
      const worldParam = params.get('world') as EuskaraWorldId | null;
      const chapterParam = params.get('chapter') as EuskaraChapterId | null;
      const viewParam = params.get('view') as EuskaraViewId | null;
      if (worldParam || chapterParam) {
        stopBasqueSpeech();
        setPendingWorld(worldParam);
        setPendingChapter(chapterParam);
        setActiveView('munduak');
        return;
      }
      if (viewParam && VALID_EUSKARA_VIEWS.includes(viewParam)) {
        stopBasqueSpeech();
        if(viewParam==='abentura'||viewParam==='gogoratu'){
          const mission=params.get('mission');
          setBiraFocus(BIRA_MISSIONS.some(m=>m.id===mission)?mission!:undefined);
        }
        setActiveView(viewParam);
      }
    };
    window.addEventListener('storage', onExternalChange);
    window.addEventListener('ikasigune:backup-restored', onExternalChange);
    window.addEventListener('hashchange', onHashDeepLink);
    return () => {
      window.removeEventListener('storage', onExternalChange);
      window.removeEventListener('ikasigune:backup-restored', onExternalChange);
      window.removeEventListener('hashchange', onHashDeepLink);
      stopBasqueSpeech();
    };
  }, []);

  const applyProgressUpdate = useCallback(
    (prev: EuskaraProgress, next: EuskaraProgress) => {
      const notice = detectMilestone(prev, next);
      if (notice) {
        setMilestone(notice);
      }
      setProgress(next);
    },
    []
  );

  const handleBiraLearningChange = useCallback((biraLearning: BiraLearningState) => {
    setProgress((prev) => {
      const next = applyBiraLearningDelta(prev, biraLearning);
      const notice = detectMilestone(prev, next);
      if (notice) {
        setMilestone(notice);
      }
      return next;
    });
  }, []);

  const currentMissionId=BIRA_MISSIONS.some(m=>m.id===biraFocus)?biraFocus!:recommendedBiraAction(progress.biraLearning).mission.id;
  const handleNavigate = (view: EuskaraViewId,focusId?:string) => {
    if((view==='abentura'||view==='gogoratu')&&!focusId)focusId=recommendedBiraAction(progress.biraLearning).mission.id;
    if(view==='gramatika'&&activeView!=='gramatika') {setGrammarReturn(activeView);setGrammarReturnFocus(activeView==='abentura'||activeView==='gogoratu'?currentMissionId:biraFocus);}
    if(activeView==='bira-lab'&&(view==='gramatika'||view==='tailerra'||view==='bira-liburutegia')&&getLabExercise(biraFocus)){
      setProgress(prev=>({...prev,biraLearning:{...prev.biraLearning,version:1,missions:prev.biraLearning?.missions??{},lab:markLabHelp(prev.biraLearning?.lab,biraFocus!)}}));
    }
    setBiraFocus(focusId);
    if(activeView==='gogoratu'&&(view==='gramatika'||view==='tailerra'||view==='bira-praktika'||view==='bira-tutorea'||view==='bira-lab'||view==='bira-liburutegia')) {
      setProgress(prev=>({...prev,biraLearning:markBiraReviewHelp(prev.biraLearning,currentMissionId)}));
    }
    if(activeView==='abentura'&&(view==='gramatika'||view==='tailerra'||view==='bira-praktika'||view==='bira-tutorea'||view==='bira-lab'||view==='bira-liburutegia')) {
      setProgress(prev=>({...prev,biraLearning:markBiraHelp(prev.biraLearning,currentMissionId)}));
    }
    setStartWithReview(false);
    setExploreForm(undefined);
    stopBasqueSpeech();
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const handleOpenWorld = (worldId: EuskaraWorldId) => {
    stopBasqueSpeech();
    setPendingWorld(worldId);
    setPendingChapter(null);
    setActiveView('munduak');
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const handleLaunchChapter = (
    chapter: EuskaraChapterId | 'eguneko-erronka',
    category: VocabCategoryId | 'all' = 'all'
  ) => {
    stopBasqueSpeech();
    setPendingCategory(category);
    setPendingChapter(chapter);
    setActiveView('munduak');
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const handleCompleteSession = (payload: EuskaraSessionResultPayload) => {
    const outcome = recordGameSession(progress, payload);
    applyProgressUpdate(progress, outcome.next);
    return {
      xpEarned: outcome.xpEarned,
      stars: outcome.stars,
      alreadyCompletedDaily: outcome.alreadyCompletedDaily,
    };
  };

  const handleCompleteReading = (params: {
    passageId: string;
    title: string;
    correct: number;
    total: number;
  }) => {
    const outcome = recordReadingComplete(progress, params);
    applyProgressUpdate(progress, outcome.next);
    return {
      xpEarned: outcome.xpEarned,
      stars: outcome.stars,
    };
  };

  const handleExploreWorkshop = (workshopId: string) => {
    const next = markWorkshopExplored(progress, workshopId);
    applyProgressUpdate(progress, next);
  };

  const handleSelectSupportLang = (supportLanguage: SupportLanguage) => {
    euskaraSfx.tap(progress.soundEnabled);
    setProgress((prev) => ({ ...prev, supportLanguage }));
  };

  const handleSelectCompanion = (selectedCompanion: EuskaraCompanionId) => {
    setProgress((prev) => ({ ...prev, selectedCompanion }));
  };

  const handleEquipAccessory = (equippedAccessory: EuskaraAccessoryId) => {
    setProgress((prev) => ({ ...prev, equippedAccessory }));
  };

  const handleCompanionHighFive = () => {
    const { next } = recordCompanionInteraction(progress, { bonusXp: 10, kind: 'high-five' });
    applyProgressUpdate(progress, next);
  };

  const handleSolveExpressChallenge = () => {
    const { next } = recordCompanionInteraction(progress, { bonusXp: 15, kind: 'express' });
    applyProgressUpdate(progress, next);
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleUpdateName = (studentName: string) => {
    shareNameWithCampus(studentName, EUSKARA_PLACEHOLDER_NAMES);
    setProgress((prev) => ({ ...prev, studentName }));
  };

  const handleResetProgress = () => {
    clearTransferForSubject(profileStorage,'euskara');
    clearReview();
    setStartWithReview(false);
    stopBasqueSpeech();
    setMilestone(null);
    setProgress(createInitialEuskaraProgress());
    setActiveView('hasiera');
  };

  return (
    <div className="euskara-module-root min-h-[calc(100dvh-67px)] bg-[#F4F9F9] world-river-bg text-zinc-900">
      <EuskaraTopBar
        activeView={activeView}
        progress={progress}
        onNavigate={handleNavigate}
        onStartDaily={() => {const action=recommendedBiraAction(progress.biraLearning);handleNavigate(action.view,action.mission.id);}}
        onToggleSound={handleToggleSound}
        onSelectSupportLang={handleSelectSupportLang}
      />

      <main className="pb-[64px] xl:pb-0">
        {activeView === 'hasiera' && (
          <BiraStudyHome
            progress={progress}
            onNavigate={handleNavigate}
            onOpenWorld={handleOpenWorld}
            onSelectLanguage={handleSelectSupportLang}
            onSelectLevel={(selectedLevel) =>
              setProgress((prev) => ({ ...prev, selectedLevel }))
            }
          />
        )}

        {activeView === 'munduak' && (
          <div className="mx-auto max-w-subject px-4 py-6 pb-24 sm:px-6 md:pb-12">
            <EuskaraWorldsHub
              progress={progress}
              initialWorld={pendingWorld}
              initialChapter={pendingChapter}
              initialCategory={pendingCategory}
              onClearInitial={() => {
                setPendingWorld(null);
                setPendingChapter(null);
              }}
              onOpenReinforcement={()=>{stopBasqueSpeech();setExploreForm(undefined);setStartWithReview(true);setActiveView('tailerra');window.scrollTo({top:0,behavior: scrollBehavior()});}}
              onStartAdventure={() => handleNavigate('abentura')}
              onCompleteSession={handleCompleteSession}
            />
          </div>
        )}

        {activeView === 'ibilbidea' && (
          <BiraPathView progress={progress} onNavigate={handleNavigate} />
        )}

        {activeView === 'abentura' && (
          <BiraAdventureView key={currentMissionId} missionId={currentMissionId} progress={progress} onNavigate={handleNavigate} onChange={handleBiraLearningChange} />
        )}

        {activeView === 'gogoratu' && (
          <BiraReviewView key={currentMissionId} missionId={currentMissionId} progress={progress} onNavigate={handleNavigate} onChange={handleBiraLearningChange} />
        )}

        {activeView === 'bira-liburutegia' && <BiraLibraryView key={biraFocus??'library'} progress={progress} onNavigate={handleNavigate} focusId={biraFocus}/>}

        {activeView === 'gramatika' && (
          <BiraGrammarNotebook key={biraFocus??'all'} progress={progress} onNavigate={handleNavigate} focusId={biraFocus} returnView={grammarReturn} returnFocus={grammarReturnFocus} />
        )}

        {activeView === 'bira-tutorea' && <BiraTutorView progress={progress} onNavigate={handleNavigate}/>}
        {activeView === 'bira-istorioa' && <BiraStoryView key={biraFocus??'library'} progress={progress} focusId={biraFocus} onNavigate={handleNavigate} onChange={handleBiraLearningChange}/>}
        {activeView === 'bira-irakurri' && <BiraReadingView progress={progress} onNavigate={handleNavigate} onChange={handleBiraLearningChange}/>}
        {activeView === 'bira-lab' && <BiraLabView key={biraFocus??'all'} progress={progress} focusId={biraFocus} onNavigate={handleNavigate} onChange={handleBiraLearningChange}/>}
        {activeView === 'bira-praktika' && <BiraPracticeView key={biraFocus??'all'} progress={progress} focusId={biraFocus} onNavigate={handleNavigate} onChange={handleBiraLearningChange}/>}

        {activeView === 'tailerra' && (
          <GrammarWorkshopView
            key={startWithReview?'bira-review:'+(exploreForm??''):'bira-workshop'}
            exploreForm={startWithReview?exploreForm:undefined}
            startWithReview={startWithReview}
            progress={progress}
            onExploreWorkshop={handleExploreWorkshop}
          />
        )}

        {activeView === 'irakurmena' && (
          <><div className="mx-auto max-w-5xl space-y-4 px-4 pt-6 sm:px-6"><BiraStoryEntry progress={progress} onNavigate={handleNavigate}/><BiraReadingEntry progress={progress} onNavigate={handleNavigate}/></div><ReadingCornerView
            progress={progress}
            onCompleteReading={handleCompleteReading}
          /></>
        )}

        {activeView === 'aurrerapena' && (
          <EuskaraProgressView
            progress={progress}
            onUpdateName={handleUpdateName}
            onSelectCompanion={handleSelectCompanion}
            onEquipAccessory={handleEquipAccessory}
            onCompanionHighFive={handleCompanionHighFive}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <EuskaraMilestoneToast
        notice={milestone}
        companionId={progress.selectedCompanion}
        accessory={progress.equippedAccessory}
        onDismiss={() => setMilestone(null)}
      />

      <EuskaraMobileNav activeView={activeView} onNavigate={handleNavigate} language={progress.supportLanguage} />
    </div>
  );
}
