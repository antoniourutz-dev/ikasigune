import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { CAMPUS_UI_CLASSES } from '../designTokens';

/** Native disclosure: keyboard and screen-reader semantics without changing
 * the URL fragment (reserved for campus routing). Deferred content mounts on
 * first expansion and keeps its state when collapsed. */
export function CampusDisclosure({ title, description, children, defer = false, testId }: {
  title: string; description?: string; children: ReactNode; defer?: boolean; testId?: string;
}) {
  const [mounted, setMounted] = useState(!defer);
  return (
    <details data-testid={testId} className={`group ${CAMPUS_UI_CLASSES.surfaceCard}`}
      onToggle={event => { if (event.currentTarget.open) setMounted(true); }}>
      <summary className={`flex min-h-[48px] cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3 [&::-webkit-details-marker]:hidden ${CAMPUS_UI_CLASSES.focusRing}`}>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">{title}</span>
          {description && <span className="mt-1 block text-xs leading-relaxed text-slate-600 dark:text-slate-300">{description}</span>}
        </span>
        <ChevronDown className="size-5 shrink-0 text-slate-500 motion-safe:transition-transform group-open:rotate-180 dark:text-slate-400" aria-hidden="true"/>
      </summary>
      {mounted && <div className="space-y-4 border-t border-stone-200 p-3 sm:p-4 dark:border-slate-800">{children}</div>}
    </details>
  );
}
