import type { ReactNode } from 'react';
import type { CampusLanguage } from '../campus/i18n';
import { GUARDIANS } from './guardianCatalog';
import { GuardianAvatar } from './GuardianAvatar';
import {
  getMoodForPedagogicalState,
  getPedagogicalMessage,
  getPedagogicalStateLabel,
  getWorldTheme,
  type PedagogicalState,
  type WorldId,
} from './worldThemes';

interface GuardianCoachBannerProps {
  world: WorldId;
  state: PedagogicalState;
  language?: CampusLanguage;
  title?: string;
  message?: string;
  secondaryNote?: string;
  size?: 'compact' | 'default';
  action?: ReactNode;
  className?: string;
}

/**
 * Reusable pedagogical companion banner.
 * Uses clean hairline borders and organic surface tinting (no thick left borders,
 * no static pill badges) to deliver contextual guidance across all 9 learning states.
 */
export function GuardianCoachBanner({
  world,
  state,
  language = 'es',
  title,
  message,
  secondaryNote,
  size = 'default',
  action,
  className = '',
}: GuardianCoachBannerProps) {
  const theme = getWorldTheme(world);
  const guardian = GUARDIANS[theme.guardianId];
  const mood = getMoodForPedagogicalState(state);
  const stateLabel = getPedagogicalStateLabel(state, language);
  const resolvedMessage = message ?? getPedagogicalMessage(world, state, language);
  const avatarSize = size === 'compact' ? 52 : 68;

  return (
    <div
      className={`rounded-2xl border ${theme.palette.surfaceBorderClass} ${theme.palette.surfaceTintClass} ${
        size === 'compact' ? 'px-3.5 py-2.5' : 'px-4 py-3.5 sm:px-5 sm:py-4'
      } ${className}`}
      data-guardian-state={state}
      data-world={world}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center sm:gap-4 min-w-0">
          <GuardianAvatar
            guardian={theme.guardianId}
            mood={mood}
            size={avatarSize}
            className="shrink-0"
          />
          <div className="min-w-0">
            <p className={`text-xs font-semibold tracking-wide ${theme.palette.accentTextClass}`}>
              {guardian.name} · {stateLabel}
            </p>
            {title && (
              <p className="mt-0.5 font-display text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base">
                {title}
              </p>
            )}
            <p className="mt-0.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {resolvedMessage}
            </p>
            {secondaryNote && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {secondaryNote}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
