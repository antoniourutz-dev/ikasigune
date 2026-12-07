import { CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import type { ActiveSubjectId } from '../studentAggregator';

const PRIMARY: Record<ActiveSubjectId,string> = {
  matematicas: 'bg-[#58527A] hover:bg-[#454063]',
  musica: 'bg-[#965414] hover:bg-[#7D450F]',
  euskara: 'bg-[#0B636A] hover:bg-[#084E54]',
};
const base = CAMPUS_UI_CLASSES.navigationControl +
  ' inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export function activityStyles(subject: ActiveSubjectId) {
  const theme = SUBJECT_CHROMATIC_THEMES[subject];
  return {
    primary: base + ' text-white ' + PRIMARY[subject],
    secondary: base + ' border bg-white text-slate-800 hover:bg-stone-50 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 ' + theme.softBorderClass,
    surface: 'min-w-0 rounded-2xl border bg-white p-3 sm:p-5 dark:bg-slate-900 ' + theme.softBorderClass,
    input: 'min-h-[48px] min-w-0 w-full rounded-xl border bg-white px-3 py-2.5 text-base text-slate-900 dark:bg-slate-900 dark:text-slate-100 disabled:opacity-60 ' + theme.softBorderClass + ' ' + CAMPUS_UI_CLASSES.focusRing,
    choice: CAMPUS_UI_CLASSES.navigationControl + ' min-w-0 break-words transition-colors disabled:cursor-default',
    prompt: 'font-display text-xl font-bold leading-snug text-slate-900 dark:text-slate-100 sm:text-2xl',
    progress: theme.progressBarClass,
    metric: theme.softSurfaceClass + ' ' + theme.accentTextClass,
  };
}
export type ActivityOutcome = 'correct' | 'assisted' | 'retry' | 'incorrect' | 'revealed';
export const ACTIVITY_OUTCOME_CLASSES: Record<ActivityOutcome,string> = {
  correct: 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100',
  assisted: 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100',
  retry: 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100',
  incorrect: 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100',
  revealed: 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
};
/** Native focused controls and editing always win over global shortcuts. */
export function canUseActivityShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.repeat || event.isComposing) return false;
  const target = event.target as (EventTarget & { closest?: (selector:string)=>unknown }) | null;
  return !target?.closest?.('a[href], button, input, textarea, select, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="radio"]');
}
