import { CAMPUS_UI_CLASSES } from '../designTokens';
import type { CampusCopy, CampusLanguage } from '../i18n';
import { LanguageSwitcher } from '../ui/Primitives';

export function CampusFooter({
  language,
  onChangeLanguage,
  copy,
}: {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
}) {
  return (
    <footer className="no-print border-t border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div
        className={`${CAMPUS_UI_CLASSES.container} flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center`}
      >
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {copy.footer.tagline}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {copy.footer.localStorageNote}
            {' · '}
            <a
              href={language === 'eu' ? '/privacidad.html#eu' : '/privacidad.html'}
              className="underline underline-offset-2 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {copy.footer.privacyLink}
            </a>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.footer.languageLabel}
          </span>
          <LanguageSwitcher
            language={language}
            onChange={onChangeLanguage}
            ariaLabel={copy.footer.languageLabel}
          />
        </div>
      </div>
    </footer>
  );
}
