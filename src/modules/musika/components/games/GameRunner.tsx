import React from 'react';
import type { GameLaunchConfig } from '../../types/music';
import { NoteReadingGame } from './NoteReadingGame';
import { NotePlacementGame } from './NotePlacementGame';
import { FallingNotesGame } from './FallingNotesGame';
import { RhythmHighwayGame } from './RhythmHighwayGame';
import { IntervalInvadersGame } from './IntervalInvadersGame';
import { PitchRunnerGame } from './PitchRunnerGame';
import { ScaleChordArchitectGame } from './ScaleChordArchitectGame';
import { MusicalMemoryGame } from './MusicalMemoryGame';
import { EarTrainingGame } from './EarTrainingGame';
import { MelodyDetectiveGame } from './MelodyDetectiveGame';
import { RhythmDictationGame } from './RhythmDictationGame';
import { MeasureSurgeonGame } from './MeasureSurgeonGame';
import { RhythmPerformanceGame } from './RhythmPerformanceGame';
import { MusicTriviaGame } from './MusicTriviaGame';

export const GameRunner: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  switch (config.gameId) {
    case 'note-reading':
      return <NoteReadingGame config={config} onExit={onExit} />;
    case 'note-placement':
      return <NotePlacementGame config={config} onExit={onExit} />;
    case 'falling-notes':
      return <FallingNotesGame config={config} onExit={onExit} />;
    case 'rhythm-highway':
      return <RhythmHighwayGame config={config} onExit={onExit} />;
    case 'interval-invaders':
      return <IntervalInvadersGame config={config} onExit={onExit} />;
    case 'pitch-runner':
      return <PitchRunnerGame config={config} onExit={onExit} />;
    case 'chord-scale-lab':
      return <ScaleChordArchitectGame config={config} onExit={onExit} />;
    case 'musical-memory':
      return <MusicalMemoryGame config={config} onExit={onExit} />;
    case 'ear-training':
      return <EarTrainingGame config={config} onExit={onExit} />;
    case 'melody-detective':
      return <MelodyDetectiveGame config={config} onExit={onExit} />;
    case 'rhythm-dictation':
      return <RhythmDictationGame config={config} onExit={onExit} />;
    case 'measure-surgeon':
      return <MeasureSurgeonGame config={config} onExit={onExit} />;
    case 'rhythm-performance':
      return <RhythmPerformanceGame config={config} onExit={onExit} />;
    case 'music-trivia':
      return <MusicTriviaGame config={config} onExit={onExit} />;
  }
};
