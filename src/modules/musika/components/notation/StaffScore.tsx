import React, { lazy, Suspense } from 'react';
import type { StaffScoreProps } from './StaffScoreRenderer';

export type { StaffScoreProps };

const LazyStaffScoreRenderer = lazy(() =>
  import('./StaffScoreRenderer').then((m) => ({ default: m.StaffScore }))
);

export const StaffScore: React.FC<StaffScoreProps> = (props) => {
  const height = props.height ?? 145;
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-label={props.ariaLabel ?? 'Cargando partitura'}
          style={{ minHeight: `${height}px` }}
          className="flex w-full items-center justify-center rounded-xl bg-slate-50/60 dark:bg-slate-900/40"
        >
          <div
            aria-hidden="true"
            className="h-6 w-6 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600"
          />
        </div>
      }
    >
      <LazyStaffScoreRenderer {...props} />
    </Suspense>
  );
};
