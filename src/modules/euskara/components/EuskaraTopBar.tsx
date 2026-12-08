import { CAMPUS_UI_CLASSES } from '../../../campus/designTokens';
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
  labelEs: string;
  labelEn: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'hasiera', labelEu: 'Hasiera', labelEs: 'Inicio', labelEn: 'Home', icon: Home },
  { id: 'munduak', labelEu: 'Munduak', labelEs: 'Mundos', labelEn: 'Worlds', icon: MapIcon },
  { id: 'ibilbidea', labelEu: 'Ibilbidea', labelEs: 'Ruta', labelEn: 'Path', icon: Compass },
  { id: 'gramatika', labelEu: 'Gramatika', labelEs: 'Gramática', labelEn: 'Grammar', icon: Sliders },
  { id: 'bira-liburutegia', labelEu: 'Liburutegia', labelEs: 'Biblioteca', labelEn: 'Library', icon: BookOpen },
  { id: 'aurrerapena', labelEu: 'Aurrerapena', labelEs: 'Progreso', labelEn: 'Progress', icon: Trophy },
];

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
    <section aria-label="Euskara Gunea" className="sticky top-0 z-30 border-b border-[#CCE6E7] bg-[#F4F9F9]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-subject flex-wrap items-center justify-between gap-2 px-3 py-1 sm:px-6">
        {/* Zone 1: Brand Identity */}
        <button
          type="button"
          onClick={() => onNavigate('hasiera')}
          className={`${CAMPUS_UI_CLASSES.navigationControl} flex min-w-0 items-center gap-2 text-left transition-opacity hover:opacity-85`}
        >
          <span className="max-[374px]:hidden"><EuskaraCompanionAvatar
            companionId={progress.selectedCompanion}
            accessory={progress.equippedAccessory}
            size="xs"
          /></span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-zinc-900 whitespace-nowrap">
              Euskara Gunea{' '}
              <span className="hidden font-sans text-xs font-medium text-[#0B636A] 2xl:inline">
                · {worldName}
              </span>
            </div>
            <div className="hidden text-[11px] font-medium text-[#0B636A] sm:block whitespace-nowrap tabular-nums">
              Lv. {levelInfo.level} · {progress.xp} XP · ★ {worldStars}/{TOTAL_EUSKARA_CHAPTER_STARS}
            </div>
          </div>
        </button>

        {/* Zone 2: Primary Navigation (Desktop/Tablet) */}
        <nav
          aria-label="Euskara Gunea"
          className="hidden items-center gap-1 xl:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const label =
              lang === 'eu' ? item.labelEu : lang === 'en' ? item.labelEn : item.labelEs;
            const titleTooltip =
              lang === 'es'
                ? `${item.labelEs} · ${item.labelEu}`
                : lang === 'en'
                  ? `${item.labelEn} · ${item.labelEu}`
                  : item.labelEu;

            return (
              <button
                key={item.id}
                type="button"
                title={titleTooltip}
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`${CAMPUS_UI_CLASSES.navigationControl} inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#0F7E86] text-white shadow-xs'
                    : 'text-zinc-600 hover:bg-[#EBF6F6] hover:text-[#0B636A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Sound toggle + Daily Challenge CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('aurrerapena')}
            aria-label={lang === 'eu' ? 'Aurrerapena' : lang === 'en' ? 'Progress' : 'Progreso'}
            className={`${CAMPUS_UI_CLASSES.navigationControl} inline-flex items-center gap-1 border px-2 text-xs font-semibold tabular-nums xl:hidden ${
              activeView === 'aurrerapena'
                ? 'border-[#0F7E86] bg-[#0F7E86] text-white'
                : 'border-zinc-200 bg-white text-zinc-700'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 shrink-0" />
            <span>{progress.xp}</span>
          </button>

          {/* The Bira home has its own EU / EU+ES / EU+EN selector, so the bar shows this one elsewhere. */}
          {activeView !== 'hasiera' && (
          <div
            role="group"
            aria-label={lang === 'eu' ? 'Laguntza hizkuntza' : lang === 'en' ? 'Help language' : 'Idioma de ayuda'}
            className="inline-flex shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs font-semibold"
          >
            {(['eu', 'es', 'en'] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={lang === id}
                onClick={() => onSelectSupportLang(id)}
                className={`rounded-md px-2 py-1 uppercase transition-colors ${
                  lang === id ? 'bg-emerald-700 text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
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
            className={`${CAMPUS_UI_CLASSES.navigationControl} inline-flex w-11 shrink-0 items-center justify-center border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-[#94CDD1] hover:text-[#0F7E86]`}
          >
            {progress.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onStartDaily}
            className={`${CAMPUS_UI_CLASSES.navigationControl} inline-flex shrink-0 items-center gap-1.5 px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              dailyDoneToday
                ? 'border border-[#CCE6E7] bg-[#EBF6F6] text-[#0B636A] hover:bg-[#DCF0F1]'
                : 'bg-[#0F7E86] text-white shadow-xs hover:bg-[#0B636A]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{dailyCtaLabel}</span>
            <span className="sm:hidden">{lang === 'eu' ? 'Ikasi' : lang === 'en' ? 'Study' : 'Estudiar'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
