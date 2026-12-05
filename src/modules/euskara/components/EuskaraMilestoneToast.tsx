import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { EuskaraAccessoryId, EuskaraCompanionId } from '../types';
import { EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';

export interface EuskaraMilestoneNotice {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

interface EuskaraMilestoneToastProps {
  notice: EuskaraMilestoneNotice | null;
  companionId: EuskaraCompanionId;
  accessory: EuskaraAccessoryId;
  onDismiss: () => void;
}

export const EuskaraMilestoneToast: React.FC<EuskaraMilestoneToastProps> = ({
  notice,
  companionId,
  accessory,
  onDismiss,
}) => {
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onDismiss, 5200);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss]);

  if (!notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-20 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-emerald-300 bg-white/95 p-3.5 shadow-lg backdrop-blur-md md:bottom-5"
    >
      <div className="flex items-center gap-3">
        <EuskaraCompanionAvatar
          companionId={companionId}
          mood="celebrate"
          accessory={accessory}
          size="sm"
          animated
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[11px] font-extrabold tracking-wider text-emerald-700 uppercase">
            <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
            <span className="truncate">{notice.eyebrow}</span>
          </div>
          <p className="truncate font-display text-sm font-bold text-zinc-900">
            {notice.title}
          </p>
          <p className="text-xs text-zinc-600 line-clamp-2">{notice.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Itxi jakinarazpena"
          className="shrink-0 self-start rounded-lg p-1 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
