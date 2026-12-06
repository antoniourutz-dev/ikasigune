import { ReactNode } from 'react';
import {
  GameHUD,
  GameResults,
  GameShell,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import type { AdventureChapterId } from '../../game/adventureEngine';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';

interface GameHudHeaderProps {
  chapterId?: AdventureChapterId;
  backLabel?: string;
  compactBackLabel?: string;
  eyebrow?: string;
  eyebrowColorClass?: string;
  title: string;
  borderClass?: string;
  muted: boolean;
  onToggleMute: () => void;
  onBackToMap: () => void;
  onRestart?: () => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  statsSlot?: ReactNode;
}

/**
 * Unified Math Game HUD wrapper delegating directly to IkasiGune's shared GameHUD
 * and WorldTransition so all 18 Ku adventures inherit the exact same canonical naming
 * and 2.5D limestone/violet-slate aesthetic.
 */
export function GameHudHeader({
  chapterId,
  backLabel,
  compactBackLabel = 'Mapa',
  eyebrow,
  title,
  muted,
  onToggleMute,
  onBackToMap,
  onRestart,
  isFocusMode,
  onToggleFocusMode,
  statsSlot,
}: GameHudHeaderProps) {
  const meta = chapterId ? getCanonicalAdventureMeta(chapterId) : null;
  const resolvedEyebrow = meta ? meta.eyebrow : (eyebrow ?? 'Las montañas de Ku');
  const resolvedBackLabel = meta ? meta.backLabel : (backLabel || 'Mapa de Ku');

  return (
    <div className="space-y-3">
      {meta && (
        <WorldTransition
          guardian="ku"
          regionName={meta.regionName}
          landmarkName={meta.chapter.title}
          sceneSrc={meta.sceneSrc}
        />
      )}
      <GameHUD
        guardian="ku"
        title={title}
        regionLabel={resolvedEyebrow}
        backLabel={resolvedBackLabel}
        compactBackLabel={compactBackLabel}
        onBack={onBackToMap}
        onRestart={onRestart}
        muted={muted}
        onToggleMute={onToggleMute}
        isFocusMode={isFocusMode}
        onToggleFocusMode={onToggleFocusMode}
        statsSlot={statsSlot}
      />
    </div>
  );
}

interface GameStageFrameProps {
  children: (ctx: { isFocusMode: boolean; toggleFocusMode: () => void }) => ReactNode;
}

/**
 * Delegates directly to IkasiGune's unified GameShell for Ku.
 */
export function GameStageFrame({ children }: GameStageFrameProps) {
  return <GameShell guardian="ku">{children}</GameShell>;
}

interface GameVictoryModalProps {
  chapterId?: AdventureChapterId;
  open: boolean;
  eyebrow: string;
  title: string;
  stars: 1 | 2 | 3;
  xpEarned: number;
  rewardTitle: string;
  challengesCompleted?: number;
  totalChallenges?: number;
  mistakes?: number;
  hintsUsed?: number;
  accentHex?: string;
  borderClass?: string;
  replayLabel?: string;
  onRestart: () => void;
  onBackToMap: () => void;
}

/**
 * Delegates directly to IkasiGune's unified GameResults dialog for Ku,
 * separating completed challenges from attempt-based accuracy and displaying
 * Ku's skill-specific pedagogical feedback.
 */
export function GameVictoryModal({
  chapterId,
  open,
  eyebrow,
  title,
  stars,
  xpEarned,
  rewardTitle,
  challengesCompleted,
  totalChallenges,
  mistakes,
  hintsUsed,
  replayLabel = 'Jugar otra vez',
  onRestart,
  onBackToMap,
}: GameVictoryModalProps) {
  const summary =
    chapterId && challengesCompleted !== undefined && totalChallenges !== undefined
      ? buildAdventureMetricsSummary({
          chapterId,
          challengesCompleted,
          totalChallenges,
          mistakes: mistakes ?? 0,
          hintsUsed: hintsUsed ?? 0,
          stars,
        })
      : null;

  return (
    <GameResults
      guardian="ku"
      open={open}
      mode="modal"
      eyebrow={eyebrow}
      title={title}
      stars={stars}
      xpEarned={xpEarned}
      rewardTitle={rewardTitle}
      challengesSummary={summary?.challengesSummary}
      accuracySummary={summary?.accuracySummary}
      guardianMessage={summary?.guardianMessage}
      replayLabel={replayLabel}
      backLabel="Mapa de Ku"
      onRestart={onRestart}
      onBack={onBackToMap}
    />
  );
}
