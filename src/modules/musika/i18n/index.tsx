import { profileStorage } from '../../../campus/localProfiles';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Language, NotationSystem, ThemeMode } from '../types/music';
import { es, type TranslationTree } from './es';
import { eu } from './eu';
import { en } from './en';

const DICTIONARIES: Record<Language, TranslationTree> = { es, eu, en };

const PREFS_KEY = 'musikalab_prefs_v1';

interface PrefsState {
  language: Language;
  notation: NotationSystem;
  theme: ThemeMode;
}

function loadPrefs(): PrefsState {
  try {
    const raw = profileStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PrefsState>;
      return {
        language: parsed.language === 'eu' || parsed.language === 'en' ? parsed.language : 'es',
        notation: parsed.notation === 'anglo' ? 'anglo' : 'latin',
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      };
    }
  } catch {
    // Ignore storage access failures
  }
  return { language: 'es', notation: 'latin', theme: 'light' };
}

interface I18nContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  notation: NotationSystem;
  setNotation: (n: NotationSystem) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: (path: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function resolvePath(obj: Record<string, unknown>, path: string): string {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === 'string' ? current : path;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<PrefsState>(() => loadPrefs());

  // Follow the single campus language selector while MusikaLab is open.
  useEffect(() => {
    const onCampusLanguage = (event: Event) => {
      const lang = (event as CustomEvent<Language>).detail;
      if (lang === 'es' || lang === 'eu' || lang === 'en') {
        setPrefs((p) => (p.language === lang ? p : { ...p, language: lang }));
      }
    };
    window.addEventListener('ikasigune:language', onCampusLanguage);
    return () => window.removeEventListener('ikasigune:language', onCampusLanguage);
  }, []);

  useEffect(() => {
    try {
      profileStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      profileStorage.setItem('ikasigune_lang_v1', prefs.language);
      window.dispatchEvent(new Event('ikasigune:prefs-changed'));
    } catch {
      // Ignore storage quota errors
    }
    const root = document.documentElement;
    root.lang = prefs.language;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [prefs]);

  useEffect(() => {
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const dict = DICTIONARIES[prefs.language] as unknown as Record<string, unknown>;
    return {
      language: prefs.language,
      setLanguage: (language) => setPrefs((p) => ({ ...p, language })),
      notation: prefs.notation,
      setNotation: (notation) => setPrefs((p) => ({ ...p, notation })),
      theme: prefs.theme,
      setTheme: (theme) => setPrefs((p) => ({ ...p, theme })),
      toggleTheme: () =>
        setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' })),
      t: (path, vars) => {
        let text = resolvePath(dict, path);
        if (vars) {
          for (const [k, v] of Object.entries(vars)) {
            text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
          }
        }
        return text;
      },
    };
  }, [prefs]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}

/** Local game preferences, without writing the learner profile or changing document theme. */
export function MusicArenaI18nProvider({children,language}:{children:React.ReactNode;language:Language}){
 const value=useMemo<I18nContextValue>(()=>{
  const dict=DICTIONARIES[language] as unknown as Record<string,unknown>;
  return {language,notation:'latin',theme:typeof document!=='undefined'&&document.documentElement.classList.contains('dark')?'dark':'light',
   setLanguage:()=>{},setNotation:()=>{},setTheme:()=>{},toggleTheme:()=>{},
   t:(path,vars)=>{
    let value=resolvePath(dict,path);
    if(vars)for(const [k,v] of Object.entries(vars))value=value.split('{{'+k+'}}').join(String(v));
    return value;
   }};
 },[language]);
 return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
