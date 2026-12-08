import { clearTransferForSubject } from '../../../campus/transferChecks';
import { useMusicArena } from '../games/musicSocial';
import { profileStorage } from '../../../campus/localProfiles';
import { normalizeDoinu } from '../logic/doinuTutor';
import type { DoinuCapture } from '../logic/doinuCompetencies';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { adoptCampusName, shareNameWithCampus } from '../../../campus/sharedProfile';
import type {
  GameId,
  LearningCategory,
  SavedComposition,
  UserProgress,
} from '../types/music';
import {
  applyActivityResult,
  createInitialProgress,
  evaluateUnlockedAchievements,
} from './progressLogic';

const STORAGE_KEY = 'musikalab_progress_v1';

const MUSIKA_PLACEHOLDER_NAMES = ['Músico'];

function loadProgress(): UserProgress {
  try {
    const raw = profileStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProgress>;
      return { ...createInitialProgress(), ...parsed, doinuTutor: normalizeDoinu(parsed.doinuTutor) };
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return createInitialProgress();
}

interface ProgressContextValue {
  progress: UserProgress;
  recordActivity: (params: {
    gameId: GameId;
    category: LearningCategory;
    score: number;
    total: number;
    mistakes?: { conceptKey: string; labelKey: string }[];
    practicedConcepts?: { conceptKey: string; labelKey: string }[];
    isDailyChallenge?: boolean;
    sourceLessonId?: string;
    doinuCapture?: DoinuCapture;
  }) => { xpEarned: number; stars: 0 | 1 | 2 | 3; newlyUnlocked: string[] };
  toggleFavorite: (gameId: GameId) => void;
  markLessonCompleted: (lessonId: string) => void;
  setLatencyOffsetMs: (ms: number) => void;
  updateProfile: (updates: { displayName?: string; avatarId?: string }) => void;
  saveComposition: (comp: Omit<SavedComposition, 'id' | 'updatedAt'>) => SavedComposition;
  deleteComposition: (id: string) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const loaded = loadProgress();
    // The learner's name comes from the campus profile unless MusikaLab already has one.
    const displayName = adoptCampusName(loaded.displayName, MUSIKA_PLACEHOLDER_NAMES);
    return displayName === loaded.displayName ? loaded : { ...loaded, displayName };
  });
  const progressRef = useRef<UserProgress>(progress);

  useEffect(() => {
    progressRef.current = progress;
    try {
      profileStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  const recordActivity = useCallback(
    (params: {
      gameId: GameId;
      category: LearningCategory;
      score: number;
      total: number;
      mistakes?: { conceptKey: string; labelKey: string }[];
      practicedConcepts?: { conceptKey: string; labelKey: string }[];
      isDailyChallenge?: boolean;
      sourceLessonId?: string;
    doinuCapture?: DoinuCapture;
    }) => {
      const res = applyActivityResult(progressRef.current, params);
      progressRef.current = res.next;
      setProgress(res.next);
      return {
        xpEarned: res.attempt.xpEarned,
        stars: res.attempt.stars,
        newlyUnlocked: res.newlyUnlocked,
      };
    },
    []
  );

  const toggleFavorite = useCallback((gameId: GameId) => {
    setProgress((prev) => {
      const exists = prev.favoriteGames.includes(gameId);
      const next = {
        ...prev,
        favoriteGames: exists
          ? prev.favoriteGames.filter((id) => id !== gameId)
          : [...prev.favoriteGames, gameId],
      };
      progressRef.current = next;
      return next;
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      const next = {
        ...prev,
        xp: prev.xp + 25,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
      };
      progressRef.current = next;
      return next;
    });
  }, []);

  const setLatencyOffsetMs = useCallback((ms: number) => {
    const clamped = Math.max(-250, Math.min(250, Math.round(ms)));
    setProgress((prev) => {
      const next = { ...prev, latencyOffsetMs: clamped };
      progressRef.current = next;
      return next;
    });
  }, []);

  const updateProfile = useCallback(
    (updates: { displayName?: string; avatarId?: string }) => {
      if (updates.displayName !== undefined) {
        shareNameWithCampus(updates.displayName, MUSIKA_PLACEHOLDER_NAMES);
      }
      setProgress((prev) => {
        const next = {
          ...prev,
          displayName:
            updates.displayName !== undefined
              ? updates.displayName.trim() || prev.displayName
              : prev.displayName,
          avatarId: updates.avatarId ?? prev.avatarId,
        };
        progressRef.current = next;
        return next;
      });
    },
    []
  );

  const saveComposition = useCallback(
    (comp: Omit<SavedComposition, 'id' | 'updatedAt'>): SavedComposition => {
      const created: SavedComposition = {
        ...comp,
        id: `comp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        updatedAt: Date.now(),
      };
      setProgress((prev) => {
        const nextDraft: UserProgress = {
          ...prev,
          xp: prev.xp + 20,
          savedCompositions: [created, ...prev.savedCompositions].slice(0, 20),
        };
        const next = {
          ...nextDraft,
          unlockedAchievements: evaluateUnlockedAchievements(nextDraft),
        };
        progressRef.current = next;
        return next;
      });
      return created;
    },
    []
  );

  const deleteComposition = useCallback((id: string) => {
    setProgress((prev) => {
      const next = {
        ...prev,
        savedCompositions: prev.savedCompositions.filter((c) => c.id !== id),
      };
      progressRef.current = next;
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    clearTransferForSubject(profileStorage,'musica');
    const fresh = createInitialProgress();
    progressRef.current = fresh;
    setProgress(fresh);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        recordActivity,
        toggleFavorite,
        markLessonCompleted,
        setLatencyOffsetMs,
        updateProfile,
        saveComposition,
        deleteComposition,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}

/** Social games use only this activity boundary, never the persistent progress provider. */
type GameActivityParams=Parameters<ProgressContextValue['recordActivity']>[0]&{arenaPoints?:number;arenaVictory?:boolean;arenaAudioQuestions?:number};
export function useGameRecordActivity(): (params:GameActivityParams)=>ReturnType<ProgressContextValue['recordActivity']>{
 const ctx=useContext(ProgressContext),arena=useMusicArena();
 return useCallback((params:GameActivityParams):ReturnType<ProgressContextValue['recordActivity']>=>{
  if(arena){
   const {gameId,score,total,arenaPoints,arenaVictory,arenaAudioQuestions}=params;
   arena.report({gameId,score,total,arenaPoints,arenaVictory,arenaAudioQuestions});
   return {xpEarned:0,stars:0,newlyUnlocked:[]};
  }
  if(!ctx)throw new Error('Individual game requires ProgressProvider');
  const {arenaPoints:_points,arenaVictory:_victory,arenaAudioQuestions:_audio,...individual}=params;
  return ctx.recordActivity(individual);
 },[arena,ctx?.recordActivity]);
}
