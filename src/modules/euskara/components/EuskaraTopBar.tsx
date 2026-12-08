import React from 'react';
import {
  BookOpen,
  Compass,
  Home,
  Map as MapIcon,
  Sliders,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { missionStatus, recommendedBiraAction } from '../logic/biraLearning';
import { BIRA_MISSIONS } from '../data/biraCurriculum';
import {
  TOTAL_EUSKARA_CHAPTER_STARS,
  getEuskaraLevelInfo,
  getTotalEuskaraChapterStars,
} from '../logic/progressStore';
import type { EuskaraProgress, EuskaraViewId, SupportLanguage } from '../types';
import { EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';
import {
  SUBJECT_ACTION_BUTTON,
  SubjectBar,
  subjectPrimaryButton,
  type SubjectNavItem,
} from '../../../campus/ui/SubjectChrome';

interface EuskaraTopBarProps {
  activeView: EuskaraViewId;
  progress: EuskaraProgress;
  onNavigate: (view: EuskaraViewId) => void;
  onStartDaily: () => void;
  onToggleSound: () => void;
  onSelectSupportLang: (lang: SupportLanguage) => void;
}

const NAV_ITEMS: {
  id: EuskaraViewId;
  labelEu: string;
  shortEu?: string;
  labelEs: string;
  labelEn: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'hasiera', labelEu: 'Hasiera', labelEs: 'Inicio', labelEn: 'Home', icon: Home },
  { id: 'munduak', labelEu: 'Munduak', labelEs: 'Mundos', labelEn: 'Worlds', icon: MapIcon },
  { id: 'ibilbidea', labelEu: 'Ibilbidea', labelEs: 'Ruta', labelEn: 'Path', icon: Compass },
  { id: 'gramatika', labelEu: 'Gramatika', labelEs: 'Gramática', labelEn: 'Grammar', icon: Sliders },
  { id: 'bira-liburutegia', labelEu: 'Liburutegia', labelEs: 'Biblioteca', labelEn: 'Library', icon: BookOpen },
  { id: 'aurrerapena', labelEu: 'Aurrerapena', shortEu: 'Aurrera', labelEs: 'Progreso', labelEn: 'Progress', icon: Trophy },
];

/**
 * Section names stay in Basque (immersion); in English mode they switch to
 * English, and the Spanish or English meaning is always in the tooltip.
 */
export function getEuskaraNavItems(lang: SupportLanguage): SubjectNavItem<EuskaraViewId>[] {
  return NAV_ITEMS.map((item) => ({
    id: item.id,
    icon: item.icon,
    label: lang === 'eu' ? item.labelEu : lang === 'en' ? item.labelEn : item.labelEs,
    shortLabel: lang === 'eu' ? item.shortEu : undefined,
    title:
      lang === 'es'
        ? `${item.labelEs} · ${item.labelEu}`
        : lang === 'en'
          ? `${item.labelEn} · ${item.labelEu}`
          : item.labelEu,
  }));
}

const LANGUAGE_LABEL: Record<SupportLanguage, string> = {
  eu: 'Laguntza hizkuntza',
  es: 'Idioma de ayuda',
  en: 'Help language',
};

export const EuskaraTopBar: React.FC<EuskaraTopBarProps> = ({
  activeView,
  progress,
  onNavigate,
  onStartDaily,
  onToggleSound,
  onSelectSupportLang,
}) => {
  const levelInfo = getEuskaraLevelInfo(progress.xp);
  const worldStars = getTotalEuskaraChapterStars(progress);
  const recommended = recommendedBiraAction(progress.biraLearning);
  const reviewDue = recommended.view === 'gogoratu';
  const dailyDoneToday =
    !reviewDue && BIRA_MISSIONS.every((m) => missionStatus(progress.biraLearning, m.id).complete);
  const lang = progress.supportLanguage;

  const dailyCtaLabel = reviewDue
    ? lang === 'eu'
      ? 'Gogoratu'
      : lang === 'en'
        ? 'Review today'
        : 'Repasar hoy'
    : dailyDoneToday
      ? lang === 'eu'
        ? 'Egindakoa'
        : lang === 'en'
          ? 'Review'
          : 'Ver lo aprendido'
      : lang === 'eu'
        ? 'Gaurko saioa'
        : lang === 'en'
          ? 'Study today'
          : 'Estudiar hoy';

  const worldName =
    lang === 'eu' ? 'Hitzen ibaia' : lang === 'en' ? 'The River of Words' : 'El río de las palabras';

  return (
    <SubjectBar
      themeKey="euskara"
      label="Euskara Gunea"
      tabsFrom="xl"
      onBrandClick={() => onNavigate('hasiera')}
      brand={
        <>
          <EuskaraCompanionAvatar
            companionId={progress.selectedCompanion}
            accessory={progress.equippedAccessory}
            size="xs"
          />
          <span className="leading-tight">
            <span className="block font-display text-sm font-bold tracking-tight whitespace-nowrap sm:text-base">
              Euskara Gunea
              <span className="hidden font-sans text-xs font-medium text-[#0B636A] lg:inline dark:text-[#6FD3D8]"> · {worldName}</span>
            </span>
            <span className="hidden text-[11px] font-medium text-[#0B6870] whitespace-nowrap tabular-nums sm:block dark:text-[#6FD3D8]">
              Lv. {levelInfo.level} · {progress.xp} XP · ★ {worldStars}/{TOTAL_EUSKARA_CHAPTER_STARS}
            </span>
          </span>
        </>
      }
      items={getEuskaraNavItems(lang)}
      activeId={activeView}
      onNavigate={onNavigate}
      actions={
        <>
          {/* The Bira home has its own EU / EU+ES / EU+EN selector, so the bar shows this one elsewhere. */}
          {activeView !== 'hasiera' && (
          <div
            role="group"
            aria-label={LANGUAGE_LABEL[lang]}
            className="inline-flex h-11 shrink-0 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
          >
            {(['eu', 'es', 'en'] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={lang === id}
                onClick={() => onSelectSupportLang(id)}
                className={`h-full rounded-md px-2 uppercase transition-colors cursor-pointer ${
                  lang === id
                    ? 'bg-[#0F7E86] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-300'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={
              progress.soundEnabled
                ? lang === 'eu'
                  ? 'Soinua isildu'
                  : lang === 'en'
                    ? 'Mute sound'
                    : 'Desactivar sonido'
                : lang === 'eu'
                  ? 'Soinua aktibatu'
                  : lang === 'en'
                    ? 'Enable sound'
                    : 'Activar sonido'
            }
            title={
              progress.soundEnabled
                ? lang === 'eu'
                  ? 'Soinua aktibatuta'
                  : lang === 'en'
                    ? 'Sound on'
                    : 'Sonido activado'
                : lang === 'eu'
                  ? 'Soinua isilduta'
                  : lang === 'en'
                    ? 'Sound muted'
                    : 'Sonido silenciado'
            }
            aria-pressed={!progress.soundEnabled}
            className={SUBJECT_ACTION_BUTTON}
          >
            {progress.soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onStartDaily}
            aria-label={dailyCtaLabel}
            className={
              dailyDoneToday
                ? 'inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#CCE6E7] bg-[#EBF6F6] px-2 text-xs font-semibold text-[#0B6870] transition-colors hover:bg-[#D9EEEE] cursor-pointer'
                : subjectPrimaryButton('euskara')
            }
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{dailyCtaLabel}</span>
          </button>
        </>
      }
    />
  );
};
