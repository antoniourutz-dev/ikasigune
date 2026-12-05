import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { CompanionId, KiboAccessoryId } from '../math/stageTheme';
import { KiboAvatar } from './KiboAvatar';

export interface KiboMilestoneEvent {
  id: string;
  eyebrow: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface KiboMilestoneToastProps {
  event: KiboMilestoneEvent | null;
  companionId: CompanionId;
  accessoryId: KiboAccessoryId;
  onDismiss: () => void;
}

export function KiboMilestoneToast({
  event,
  companionId,
  accessoryId,
  onDismiss,
}: KiboMilestoneToastProps) {
  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(onDismiss, 7500);
    return () => window.clearTimeout(timer);
  }, [event, onDismiss]);

  if (!event) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[72px] md:bottom-4 right-3 left-3 sm:left-auto sm:right-4 sm:w-[390px] z-40 bg-white border-2 border-emerald-300 rounded-2xl p-4 shadow-xl flex items-start gap-3.5"
    >
      <KiboAvatar
        companionId={companionId}
        mood="celebrate"
        accessoryId={accessoryId}
        size="sm"
        surfaceBgClass="bg-[#F2FCF7]"
        celebrateRing
      />

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {event.eyebrow}
          </span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar aviso"
            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 p-0.5 rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="font-display text-sm sm:text-base font-bold text-slate-900 leading-snug">
          {event.title}
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{event.message}</p>

        {event.actionLabel && event.onAction && (
          <div className="pt-1.5">
            <button
              type="button"
              onClick={() => {
                event.onAction?.();
                onDismiss();
              }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
            >
              {event.actionLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
