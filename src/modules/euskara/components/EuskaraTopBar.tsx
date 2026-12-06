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
import { getTodayDateKey } from '../../abaco/math/dailyBasics';
import { missionStatus, biraReviewStatus } from '../logic/biraLearning';
import { FIRST_BIRA_MISSION } from '../data/biraCurriculum';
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
  const dailyDoneToday = missionStatus(progress.biraLearning,FIRST_BIRA_MISSION.id).complete;
  const lang = progress.supportLanguage;

  const reviewDue=biraReviewStatus(progress.biraLearning,FIRST_BIRA_MISSION.id).available;
  const dailyCtaLabel = reviewDue?(lang==='eu'?'Gogoratu':lang==='en'?'Review today':'Repasar hoy'):dailyDoneToday ? (lang==='eu'?'Egindakoa':lang==='en'?'Review':'Ver lo aprendido') : (lang==='eu'?'Gaurko saioa':lang==='en'?'Study today':'Estudiar hoy');

  const worldName =
    lang === 'eu' ? 'Hitzen ibaia' : lang === 'en' ? 'The River of Words' : 'El río de las palabras';

  return (
    <section aria-label="Euskara Gunea" className="sticky top-0 z-30 border-b border-[#CCE6E7] bg-[#F4F9F9]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Zone 1: Brand Identity */}
        <button
          type="button"
          onClick={() => onNavigate('hasiera')}
          className="flex shrink-0 items-center gap-2.5 text-left transition-opacity hover:opacity-85"
        >
          <EuskaraCompanionAvatar
            companionId={progress.selectedCompanion}
            accessory={progress.equippedAccessory}
            size="xs"
          />
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-zinc-900 whitespace-nowrap">
              Euskara Gunea{' '}
              <span className="hidden font-sans text-xs font-medium text-[#0B636A] lg:inline">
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
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const label =
              lang === 'eu' ? item.labelEu : lang === 'en' ? item.labelEn : item.labelEu;
            const titleTooltip =
              lang === 'es'
                ? `${item.labelEu} (${item.labelEs})`
                : lang === 'en'
                  ? `${item.labelEu} (${item.labelEn})`
                  : item.labelEu;

            return (
              <button
                key={item.id}
                type="button"
                title={titleTooltip}
                onClick={() => onNavigate(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
            aria-label="Aurrerapena"
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-semibold tabular-nums md:hidden ${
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
            aria-label={progress.soundEnabled ? 'Desactivar sonido' : 'Activar sonido'}
            title={progress.soundEnabled ? 'Soinua aktibatuta' : 'Soinua isilduta'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-[#94CDD1] hover:text-[#0F7E86]"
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
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
              dailyDoneToday
                ? 'border border-[#CCE6E7] bg-[#EBF6F6] text-[#0B636A] hover:bg-[#DCF0F1]'
                : 'bg-[#0F7E86] text-white shadow-xs hover:bg-[#0B636A]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{dailyCtaLabel}</span>
            <span className="sm:hidden">Ikasi</span>
          </button>
        </div>
      </div>
    </section>
  );
};
