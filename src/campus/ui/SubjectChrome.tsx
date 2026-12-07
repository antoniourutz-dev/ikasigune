import type { ComponentType, ReactNode } from 'react';
import { CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES, type SubjectThemeKey } from '../designTokens';

/**
 * Shared chrome for every subject: one bar under the campus header (brand,
 * section tabs, a few actions) and one bottom tab bar on small screens.
 * Subjects only pass their items and accent; spacing, sizes and states are
 * the same everywhere.
 */

export interface SubjectNavItem<T extends string> {
  id: T;
  label: string;
  /** Shorter label for the bottom bar, when the full one is long. */
  shortLabel?: string;
  /** Shorter label for the top bar below 2xl, when a subject has many tabs. */
  compactLabel?: string;
  title?: string;
  icon: ComponentType<{ className?: string }>;
}

/** Where tabs move from the bottom bar into the top bar. */
export type SubjectTabsBreakpoint = 'md' | 'lg' | 'xl';

const TABS_VISIBLE: Record<SubjectTabsBreakpoint, string> = {
  md: 'hidden md:flex',
  lg: 'hidden lg:flex',
  xl: 'hidden xl:flex',
};
const BOTTOM_VISIBLE: Record<SubjectTabsBreakpoint, string> = {
  md: 'md:hidden',
  lg: 'lg:hidden',
  xl: 'xl:hidden',
};
/** Bottom padding a subject's content needs so the bottom bar never covers it. */
export const SUBJECT_BOTTOM_NAV_PADDING: Record<SubjectTabsBreakpoint, string> = {
  md: 'pb-24 md:pb-0',
  lg: 'pb-24 lg:pb-0',
  xl: 'pb-24 xl:pb-0',
};

/** Action button without a display value, for buttons shown only from some width up. */
export const SUBJECT_ACTION_BUTTON_BASE =
  'h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';
export const SUBJECT_ACTION_BUTTON = `inline-flex ${SUBJECT_ACTION_BUTTON_BASE}`;

export function subjectPrimaryButton(themeKey: SubjectThemeKey): string {
  const theme = SUBJECT_CHROMATIC_THEMES[themeKey];
  return `inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:text-sm ${theme.accentBgClass} ${theme.accentHoverBgClass}`;
}

export function SubjectBar<T extends string>({
  themeKey,
  label,
  brand,
  onBrandClick,
  items,
  activeId,
  onNavigate,
  actions,
  tabsFrom = 'md',
}: {
  themeKey: SubjectThemeKey;
  /** Accessible name of the bar and of its navigation. */
  label: string;
  brand: ReactNode;
  onBrandClick: () => void;
  items: SubjectNavItem<T>[];
  activeId: T | null;
  onNavigate: (id: T) => void;
  actions?: ReactNode;
  tabsFrom?: SubjectTabsBreakpoint;
}) {
  const theme = SUBJECT_CHROMATIC_THEMES[themeKey];
  return (
    <section
      aria-label={label}
      className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95"
    >
      <div className={`${CAMPUS_UI_CLASSES.container} flex h-16 items-center justify-between gap-3`}>
        <button
          type="button"
          onClick={onBrandClick}
          className="flex min-h-[44px] min-w-0 shrink items-center gap-2.5 rounded-lg text-left text-slate-950 transition-colors hover:opacity-85 cursor-pointer dark:text-white"
        >
          {brand}
        </button>

        <nav aria-label={label} className={`${TABS_VISIBLE[tabsFrom]} h-full items-center gap-5 xl:gap-6`}>
          {items.map((item) => {
            const isCurrent = activeId === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={item.title}
                onClick={() => onNavigate(item.id)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative inline-flex h-full items-center gap-1.5 text-sm whitespace-nowrap transition-colors cursor-pointer ${
                  isCurrent
                    ? `font-semibold ${theme.activeNavClass}`
                    : 'font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.compactLabel ? (
                  <>
                    <span className="2xl:hidden">{item.compactLabel}</span>
                    <span className="hidden 2xl:inline">{item.label}</span>
                  </>
                ) : (
                  item.label
                )}
                {isCurrent && (
                  <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 ${theme.accentBgClass}`} />
                )}
              </button>
            );
          })}
        </nav>

        {actions && <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">{actions}</div>}
      </div>
    </section>
  );
}

export function SubjectBottomNav<T extends string>({
  themeKey,
  label,
  items,
  activeId,
  onNavigate,
  tabsFrom = 'md',
}: {
  themeKey: SubjectThemeKey;
  label: string;
  items: SubjectNavItem<T>[];
  activeId: T | null;
  onNavigate: (id: T) => void;
  tabsFrom?: SubjectTabsBreakpoint;
}) {
  const theme = SUBJECT_CHROMATIC_THEMES[themeKey];
  return (
    <nav
      aria-label={label}
      className={`no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 ${BOTTOM_VISIBLE[tabsFrom]}`}
    >
      <div className="mx-auto flex h-[58px] max-w-xl overflow-x-auto">
        {items.map((item) => {
          const isCurrent = activeId === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              title={item.title}
              onClick={() => onNavigate(item.id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`relative flex min-h-[44px] min-w-[60px] flex-1 flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                isCurrent
                  ? `font-bold ${theme.activeNavClass}`
                  : 'font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {isCurrent && (
                <span aria-hidden="true" className={`absolute inset-x-3 top-0 h-0.5 rounded-full ${theme.accentBgClass}`} />
              )}
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] leading-none tracking-tight whitespace-nowrap">
                {item.shortLabel ?? item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
