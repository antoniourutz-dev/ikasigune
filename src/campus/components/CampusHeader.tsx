import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Gamepad2, GraduationCap, Menu, Moon, Search, Sun, User, X } from 'lucide-react';
import {
  CAMPUS_UI_CLASSES,
  SUBJECT_CHROMATIC_THEMES,
  type SubjectThemeKey,
} from '../designTokens';
import type { CampusCopy, CampusLanguage, CampusTheme } from '../i18n';
import {
  type CampusRoute,
  getActiveSubjects,
  isActiveSubjectRoute,
  routeToHref,
} from '../subjectRegistry';
import type { ActiveSubjectId } from '../studentAggregator';
import { LanguageSwitcher } from '../ui/Primitives';

interface CampusHeaderProps {
  route: CampusRoute;
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  theme?: CampusTheme;
  onToggleTheme?: () => void;
  copy: CampusCopy;
  totalXp: number;
  lastVisitedSubject: ActiveSubjectId | null;
  onOpenSearch: () => void;
}

export function CampusHeader({
  route,
  language,
  onChangeLanguage,
  theme = 'light',
  onToggleTheme,
  copy,
  totalXp,
  lastVisitedSubject,
  onOpenSearch,
}: CampusHeaderProps) {
  const searchShortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl+K';
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = () => setMobileOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileOpen) { setMobileOpen(false); menuButton.current?.focus(); }
    };
    window.addEventListener('hashchange', close);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('hashchange', close); window.removeEventListener('keydown', onKey); };
  }, [mobileOpen]);

  const activeSubjects = getActiveSubjects();
  const isInsideSubject = isActiveSubjectRoute(route);

  const activeThemeKey: SubjectThemeKey =
    route === 'matematicas'
      ? 'matematicas'
      : route === 'musica'
      ? 'musica'
      : route === 'euskara'
      ? 'euskara'
      : 'campus';
  const activeTheme = SUBJECT_CHROMATIC_THEMES[activeThemeKey];

  const navLinks: {
    id: CampusRoute;
    label: string;
    href: string;
    themeKey: SubjectThemeKey;
  }[] = [
    { id: 'inicio', label: copy.nav.home, href: routeToHref('inicio'), themeKey: 'campus' },
    ...activeSubjects.map((subj) => ({
      id: subj.slug as CampusRoute,
      label: subj.subjectLabel[language],
      href: routeToHref(subj.slug as CampusRoute),
      themeKey: subj.theme.id,
    })),
    { id: 'arena', label: copy.nav.arena, href: routeToHref('arena'), themeKey: 'campus' },
    { id: 'panel', label: copy.nav.studentPanel, href: routeToHref('panel'), themeKey: 'campus' },
  ];

  const lastSubjectDef = activeSubjects.find((s) => s.slug === lastVisitedSubject);
  const primaryAction =
    route === 'panel'
      ? {
          href: routeToHref(lastVisitedSubject ?? 'matematicas'),
          label: lastSubjectDef
            ? `${copy.nav.resumePrefix} ${lastSubjectDef.subjectLabel[language]}`
            : copy.nav.math,
        }
      : {
          href: routeToHref('panel'),
          label: `${copy.nav.openPanelCta} · ${totalXp} XP`,
        };

  return (
    <header
      className={`no-print border-b border-slate-200/90 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 ${
        isInsideSubject ? 'relative z-30' : 'sticky top-0 z-40'
      }`}
    >
      <div
        aria-hidden="true"
        className={`h-[3px] w-full transition-colors duration-200 ${activeTheme.topStripClass}`}
      />

      <div
        className={`${CAMPUS_UI_CLASSES.container} flex h-14 items-center justify-between gap-2 sm:gap-3 md:h-16 xl:gap-5`}
      >
        <a
          href={routeToHref('inicio')}
          onClick={() => setMobileOpen(false)}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-lg text-slate-950 transition-colors hover:text-[#3F5F22] dark:text-white dark:hover:text-[#A9CE7A] whitespace-nowrap"
        >
          <span
            className={`grid h-8 w-8 place-items-center rounded-lg border transition-colors max-[479px]:hidden ${activeTheme.softBorderClass} ${activeTheme.softSurfaceClass}`}
          >
            <GraduationCap className={`h-4 w-4 ${activeTheme.accentTextClass}`} aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold tracking-tight sm:text-xl">
            IkasiGune
          </span>
        </a>

        <nav
          aria-label={copy.nav.campusNavLabel}
          className="hidden h-full xl:flex items-center gap-4 2xl:gap-6"
        >
          {navLinks.map((item) => {
            const isCurrent = route === item.id;
            const itemTheme = SUBJECT_CHROMATIC_THEMES[item.themeKey];
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative inline-flex h-full items-center text-sm transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? `font-semibold ${itemTheme.activeNavClass}`
                    : 'font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.id==='arena'&&<Gamepad2 className="mr-1.5 h-4 w-4" aria-hidden="true"/>}
                {item.label}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full ${itemTheme.topStripClass}`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Euskara Gunea has its own language selector, so the campus one steps aside there. */}
          <div className={route === 'euskara' ? 'hidden' : 'hidden lg:block'}>
            <LanguageSwitcher
              language={language}
              onChange={onChangeLanguage}
              ariaLabel={copy.footer.languageLabel}
            />
          </div>
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? language === 'eu'
                    ? 'Aldatu modu argira'
                    : language === 'en'
                    ? 'Switch to light mode'
                    : 'Cambiar a modo claro'
                  : language === 'eu'
                  ? 'Aldatu modu ilunera'
                  : language === 'en'
                  ? 'Switch to dark mode'
                  : 'Cambiar a modo oscuro'
              }
              title={
                theme === 'dark'
                  ? language === 'eu'
                    ? 'Modu argia'
                    : language === 'en'
                    ? 'Light mode'
                    : 'Modo claro'
                  : language === 'eu'
                  ? 'Modu iluna'
                  : language === 'en'
                  ? 'Dark mode'
                  : 'Modo oscuro'
              }
              className="inline-flex min-h-[44px] min-w-[44px] max-[374px]:hidden items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          )}

          <a href={routeToHref('arena')} onClick={()=>setMobileOpen(false)} aria-label={copy.nav.arena} aria-current={route==='arena'?'page':undefined} title={copy.nav.arena} className={'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border px-2 text-sm font-semibold xl:hidden '+(route==='arena'?'border-[#4B6E2A] bg-[#F0F6E9] text-[#3F5F22] dark:bg-[#243023] dark:text-[#A9CE7A]':'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300')}><Gamepad2 className="h-4 w-4" aria-hidden="true"/><span className="hidden sm:inline">{copy.nav.arena}</span></a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSearch();
            }}
            aria-label={copy.search.openLabel}
            title={`${copy.search.openLabel} (${searchShortcut})`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 xl:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              {searchShortcut}
            </kbd>
          </button>

          <a
            href={primaryAction.href}
            aria-label={primaryAction.label}
            title={primaryAction.label}
            onClick={() => setMobileOpen(false)}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-white sm:px-3.5 transition-colors whitespace-nowrap shrink-0 tabular-nums sm:text-sm ${activeTheme.accentBgClass} ${activeTheme.accentHoverBgClass}`}
          >
            {route === 'panel' ? (
              <>
                <span className="hidden sm:inline">{primaryAction.label}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{primaryAction.label}</span>
              </>
            )}
          </a>

          <button
            type="button"
            ref={menuButton}
            aria-controls="campus-mobile-navigation"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={
              mobileOpen
                ? language === 'eu'
                  ? 'Itxi menua'
                  : language === 'en'
                  ? 'Close menu'
                  : 'Cerrar menú'
                : language === 'eu'
                ? 'Ireki menua'
                : language === 'en'
                ? 'Open menu'
                : 'Abrir menú'
            }
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 xl:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="campus-mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-4 xl:hidden dark:border-slate-800 dark:bg-slate-900">
          <nav aria-label={copy.nav.campusNavLabel} className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const isCurrent = route === item.id;
              const itemTheme = SUBJECT_CHROMATIC_THEMES[item.themeKey];
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                    isCurrent
                      ? `${itemTheme.softSurfaceClass} ${itemTheme.activeNavClass}`
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2">{item.id==='arena'&&<Gamepad2 className="h-4 w-4" aria-hidden="true"/>}{item.label}</span>
                  <ArrowRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                </a>
              );
            })}
            <a
              href="#/panel?tab=docente"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-semibold text-[#3F5F22] hover:bg-[#F0F6E9] dark:text-[#A9CE7A] dark:hover:bg-[#1D2B1B]"
            >
              <span>{language === 'eu' ? 'Tokiko ikasgela' : language === 'en' ? 'Local classroom' : 'Aula local'}</span>
              <ArrowRight className="h-4 w-4 opacity-60" aria-hidden="true" />
            </a>
          </nav>

          {onToggleTheme && <button type="button" onClick={onToggleTheme} className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} mt-3 min-[375px]:hidden w-full`}>{theme==='dark'?<Sun className="size-4" aria-hidden="true"/>:<Moon className="size-4" aria-hidden="true"/>}{theme==='dark'?(language==='eu'?'Modu argia':language==='en'?'Light mode':'Modo claro'):(language==='eu'?'Modu iluna':language==='en'?'Dark mode':'Modo oscuro')}</button>}
          {route !== 'euskara' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.footer.languageLabel}
            </span>
            <LanguageSwitcher
              language={language}
              onChange={onChangeLanguage}
              ariaLabel={copy.footer.languageLabel}
            />
          </div>
          )}
        </div>
      )}
    </header>
  );
}
