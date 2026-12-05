import { ReactNode } from 'react';
import {
  GameHUD,
  GameResults,
  GameShell,
} from '../../../../guardians/game-ui/IkasiGameKit';

interface GameHudHeaderProps {
  backLabel: string;
  compactBackLabel?: string;
  eyebrow: string;
  eyebrowColorClass?: string;
  title: string;
  borderClass?: string;
  muted: boolean;
  onToggleMute: () => void;
  onBackToMap: () => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  statsSlot?: ReactNode;
}

/**
 * Unified Math Game HUD wrapper delegating directly to IkasiGune's shared GameHUD
 * so all 18 Ku adventures inherit the exact same mineral slate-violet aesthetic.
 */
export function GameHudHeader({
  backLabel,
  compactBackLabel = 'Mapa',
  eyebrow,
  title,
  muted,
  onToggleMute,
  onBackToMap,
  isFocusMode,
  onToggleFocusMode,
  statsSlot,
}: GameHudHeaderProps) {
  return (
    <GameHUD
      guardian="ku"
      title={title}
      regionLabel={`${eyebrow} · Las montañas de Ku`}
      backLabel={backLabel}
      compactBackLabel={compactBackLabel}
      onBack={onBackToMap}
      muted={muted}
      onToggleMute={onToggleMute}
      isFocusMode={isFocusMode}
      onToggleFocusMode={onToggleFocusMode}
      statsSlot={statsSlot}
    />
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
  open: boolean;
  eyebrow: string;
  title: string;
  stars: 1 | 2 | 3;
  xpEarned: number;
  rewardTitle: string;
  accentHex?: string;
  borderClass?: string;
  replayLabel?: string;
  onRestart: () => void;
  onBackToMap: () => void;
}

/**
 * Delegates directly to IkasiGune's unified GameResults dialog for Ku.
 */
export function GameVictoryModal({
  open,
  eyebrow,
  title,
  stars,
  xpEarned,
  rewardTitle,
  replayLabel = 'Jugar otra vez',
  onRestart,
  onBackToMap,
}: GameVictoryModalProps) {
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
      replayLabel={replayLabel}
      backLabel="Volver al mapa"
      onRestart={onRestart}
      onBack={onBackToMap}
    />
  );
}
