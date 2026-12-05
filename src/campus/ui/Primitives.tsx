import { useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { srcSetFor } from '../../assets/images';

export function CampusProgressBar({
  percent,
  barClass,
  label,
}: {
  percent: number;
  barClass: string;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ease-out ${barClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function LanguageSwitcher({
  language,
  onChange,
  ariaLabel,
}: {
  language: CampusLanguage;
  onChange: (lang: CampusLanguage) => void;
  ariaLabel: string;
}) {
  const options: { id: CampusLanguage; label: string }[] = [
    { id: 'es', label: 'ES' },
    { id: 'eu', label: 'EU' },
    { id: 'en', label: 'EN' },
  ];

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
    >
      {options.map((opt) => {
        const active = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={`min-h-[32px] min-w-[36px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function ResilientMedia({
  src,
  alt,
  fallbackIcon: FallbackIcon,
  fallbackTitle,
  fallbackBgClass,
  className = '',
  imgClassName = '',
  children,
}: {
  src?: string;
  alt: string;
  fallbackIcon: LucideIcon;
  fallbackTitle: string;
  fallbackBgClass: string;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          srcSet={srcSetFor(src)}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center ${fallbackBgClass}`}
        >
          <FallbackIcon className="h-10 w-10 opacity-75" aria-hidden="true" />
          <span className="font-display text-sm font-semibold">{fallbackTitle}</span>
        </div>
      )}
      {children}
    </div>
  );
}

export function CampusSectionHeader({
  kicker,
  title,
  subtitle,
  rightSlot,
  titleId,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  titleId?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <p className="text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-400">
          {kicker}
        </p>
        <h2
          id={titleId}
          className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
        >
          {title}
        </h2>
        {subtitle && (
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
