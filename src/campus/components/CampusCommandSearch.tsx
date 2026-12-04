import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Gamepad2,
  Music,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  type CampusCatalogItem,
  type CatalogKind,
  searchCampusCatalog,
} from '../campusCatalog';
import { SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import type { CampusCopy, CampusLanguage } from '../i18n';
import type { ActiveSubjectId } from '../studentAggregator';

interface CampusCommandSearchProps {
  open: boolean;
  onClose: () => void;
  language: CampusLanguage;
  copy: CampusCopy;
}

type SubjectFilter = 'all' | ActiveSubjectId;

function KindIcon({ kind, className }: { kind: CatalogKind; className?: string }) {
  switch (kind) {
    case 'daily':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'lab':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'game':
      return <Gamepad2 className={className} aria-hidden="true" />;
    case 'world':
      return <Compass className={className} aria-hidden="true" />;
    case 'course':
      return <BookOpen className={className} aria-hidden="true" />;
  }
}

function SubjectIcon({ subjectId, className }: { subjectId: ActiveSubjectId; className?: string }) {
  if (subjectId === 'matematicas') return <Calculator className={className} aria-hidden="true" />;
  if (subjectId === 'musica') return <Music className={className} aria-hidden="true" />;
  return <BookOpen className={className} aria-hidden="true" />;
}

export function CampusCommandSearch({
  open,
  onClose,
  language,
  copy,
}: CampusCommandSearchProps) {
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => searchCampusCatalog(query, subjectFilter, language),
    [query, subjectFilter, language]
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setSubjectFilter('all');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, subjectFilter]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (event.key === 'Enter' && results[activeIndex]) {
        event.preventDefault();
        const target = results[activeIndex];
        onClose();
        window.location.hash = target.href;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, results, activeIndex]);

  if (!open) return null;

  const kindLabel = (kind: CatalogKind): string => {
    switch (kind) {
      case 'daily':
        return copy.search.kindDaily;
      case 'lab':
        return copy.search.kindLab;
      case 'game':
        return copy.search.kindGame;
      case 'world':
        return copy.search.kindWorld;
      case 'course':
        return copy.search.kindCourse;
    }
  };

  const subjectLabel = (subjectId: ActiveSubjectId): string => {
    if (subjectId === 'matematicas') return copy.nav.math;
    if (subjectId === 'musica') return copy.nav.music;
    return copy.nav.euskara;
  };

  const handleSelectItem = (item: CampusCatalogItem) => {
    onClose();
    window.location.hash = item.href;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="campus-search-title"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 px-4 pb-6 pt-14 backdrop-blur-xs sm:pt-20"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <label htmlFor="campus-command-input" id="campus-search-title" className="sr-only">
            {copy.search.title}
          </label>
          <input
            ref={inputRef}
            id="campus-command-input"
            type="text"
            role="searchbox"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.search.placeholder}
            className="w-full bg-transparent text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:outline-none dark:text-white sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.search.closeLabel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Subject Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/75 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/40">
          <div role="group" aria-label={copy.search.title} className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: copy.search.allSubjects },
                { id: 'matematicas', label: copy.nav.math },
                { id: 'musica', label: copy.nav.music },
                { id: 'euskara', label: copy.nav.euskara },
              ] as { id: SubjectFilter; label: string }[]
            ).map((tab) => {
              const active = subjectFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubjectFilter(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-700 text-white dark:bg-indigo-600'
                      : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            {results.length}{' '}
            {results.length === 1
              ? language === 'es'
                ? 'actividad'
                : language === 'en'
                ? 'activity'
                : copy.search.resultsCount
              : copy.search.resultsCount}
          </span>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2.5">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {copy.search.empty}
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const theme = SUBJECT_CHROMATIC_THEMES[item.subjectId];
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectItem(item)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-slate-100/95 dark:bg-slate-800/90'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${theme.softSurfaceClass} ${theme.accentTextClass}`}
                        >
                          <KindIcon kind={item.kind} className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-slate-950 dark:text-white">
                            {item.title[language]}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-600 dark:text-slate-400">
                            {item.subtitle[language]}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <span className={`inline-flex items-center gap-1 font-semibold ${theme.accentTextClass}`}>
                              <SubjectIcon subjectId={item.subjectId} className="h-3 w-3" />
                              <span>{subjectLabel(item.subjectId)}</span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{kindLabel(item.kind)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.levelTag}</span>
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isSelected
                            ? 'translate-x-0.5 text-indigo-700 dark:text-indigo-400'
                            : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
