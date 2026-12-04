import React, { useEffect, useState } from 'react';
import { CurriculumPathView } from './components/CurriculumPathView';
import {
  EuskaraGamesHub,
  type EuskaraSessionResultPayload,
} from './components/EuskaraGamesHub';
import { EuskaraHomeView } from './components/EuskaraHomeView';
import { EuskaraMobileNav } from './components/EuskaraMobileNav';
import { EuskaraProgressView } from './components/EuskaraProgressView';
import { EuskaraTopBar } from './components/EuskaraTopBar';
import { GrammarWorkshopView } from './components/GrammarWorkshopView';
import { ReadingCornerView } from './components/ReadingCornerView';
import {
  createInitialEuskaraProgress,
  loadEuskaraProgress,
  markUnitCompleted,
  markWorkshopExplored,
  recordGameSession,
  recordReadingComplete,
  saveEuskaraProgress,
} from './logic/progressStore';
import { euskaraSfx, stopBasqueSpeech } from './logic/soundFx';
import type {
  CurriculumUnit,
  EuskaraGameMode,
  EuskaraLevelId,
  EuskaraProgress,
  EuskaraViewId,
  SupportLanguage,
  VocabCategoryId,
} from './types';

function readInitialAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash || '';
  return hash.includes('autostart=1') || window.location.search.includes('autostart=1');
}

export default function EuskaraApp() {
  const [progress, setProgress] = useState<EuskaraProgress>(() => loadEuskaraProgress());
  const [activeView, setActiveView] = useState<EuskaraViewId>(() =>
    readInitialAutostart() ? 'jolasak' : 'hasiera'
  );
  const [pendingGameMode, setPendingGameMode] = useState<EuskaraGameMode | null>(() =>
    readInitialAutostart() ? 'eguneko-erronka' : null
  );
  const [pendingCategory, setPendingCategory] = useState<VocabCategoryId | 'all'>('all');

  useEffect(() => {
    saveEuskaraProgress(progress);
  }, [progress]);

  // Keep student name & support language gently synced if changed in Campus header/panel
  useEffect(() => {
    const onExternalChange = () => {
      const latest = loadEuskaraProgress();
      setProgress((prev) =>
        prev.studentName === latest.studentName && prev.xp === latest.xp ? prev : latest
      );
    };
    window.addEventListener('storage', onExternalChange);
    return () => {
      window.removeEventListener('storage', onExternalChange);
      stopBasqueSpeech();
    };
  }, []);

  const handleNavigate = (view: EuskaraViewId) => {
    stopBasqueSpeech();
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchGame = (
    mode: EuskaraGameMode,
    category: VocabCategoryId | 'all' = 'all'
  ) => {
    stopBasqueSpeech();
    setPendingCategory(category);
    setPendingGameMode(mode);
    setActiveView('jolasak');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteSession = (payload: EuskaraSessionResultPayload) => {
    const outcome = recordGameSession(progress, payload);
    setProgress(outcome.next);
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
    setProgress(outcome.next);
    return {
      xpEarned: outcome.xpEarned,
      stars: outcome.stars,
    };
  };

  const handleCompleteUnit = (unit: CurriculumUnit) => {
    euskaraSfx.correct(progress.soundEnabled);
    setProgress((prev) => markUnitCompleted(prev, unit.id, `${unit.code} · ${unit.titleEu}`));
  };

  const handleExploreWorkshop = (workshopId: string) => {
    setProgress((prev) => markWorkshopExplored(prev, workshopId));
  };

  const handleSelectLevel = (level: EuskaraLevelId) => {
    euskaraSfx.tap(progress.soundEnabled);
    setProgress((prev) => ({ ...prev, selectedLevel: level }));
  };

  const handleSelectSupportLang = (supportLanguage: SupportLanguage) => {
    euskaraSfx.tap(progress.soundEnabled);
    setProgress((prev) => ({ ...prev, supportLanguage }));
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleUpdateName = (studentName: string) => {
    setProgress((prev) => ({ ...prev, studentName }));
  };

  const handleResetProgress = () => {
    stopBasqueSpeech();
    setProgress(createInitialEuskaraProgress());
    setActiveView('hasiera');
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#FAF9F6] text-zinc-900">
      <EuskaraTopBar
        activeView={activeView}
        progress={progress}
        onNavigate={handleNavigate}
        onStartDaily={() => handleLaunchGame('eguneko-erronka')}
        onToggleSound={handleToggleSound}
      />

      <main>
        {activeView === 'hasiera' && (
          <EuskaraHomeView
            progress={progress}
            onNavigate={handleNavigate}
            onLaunchGame={(mode) => handleLaunchGame(mode)}
            onSelectLevel={handleSelectLevel}
            onSelectSupportLang={handleSelectSupportLang}
          />
        )}

        {activeView === 'ibilbidea' && (
          <CurriculumPathView
            progress={progress}
            onCompleteUnit={handleCompleteUnit}
            onLaunchGame={(mode, cat) => handleLaunchGame(mode, cat ?? 'all')}
          />
        )}

        {activeView === 'jolasak' && (
          <EuskaraGamesHub
            progress={progress}
            initialMode={pendingGameMode}
            initialCategory={pendingCategory}
            onClearInitialMode={() => setPendingGameMode(null)}
            onCompleteSession={handleCompleteSession}
          />
        )}

        {activeView === 'tailerra' && (
          <GrammarWorkshopView
            progress={progress}
            onExploreWorkshop={handleExploreWorkshop}
          />
        )}

        {activeView === 'irakurmena' && (
          <ReadingCornerView
            progress={progress}
            onCompleteReading={handleCompleteReading}
          />
        )}

        {activeView === 'aurrerapena' && (
          <EuskaraProgressView
            progress={progress}
            onUpdateName={handleUpdateName}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <EuskaraMobileNav activeView={activeView} onNavigate={handleNavigate} />
    </div>
  );
}
