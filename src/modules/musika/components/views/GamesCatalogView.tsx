import React, { useEffect, useState } from 'react';
import { Play, Star } from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import { DOINU_REGIONS } from '../../../../guardians/game-ui/gameThemeRegistry';
import type { GameLaunchConfig, LearningCategory } from '../../types/music';
import { GAME_CATALOG } from '../../data/curriculum';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

interface GamesCatalogViewProps {
  initialFilter?: LearningCategory;
  onLaunchGame: (config: GameLaunchConfig) => void;
}

const REGION_FOR_CATEGORY: Record<LearningCategory, 'rhythm' | 'ear' | 'theory' | 'instruments'> = {
  rhythm: 'rhythm',
  ear: 'ear',
  theory: 'theory',
  culture: 'instruments',
};

export const GamesCatalogView: React.FC<GamesCatalogViewProps> = ({
  initialFilter,
  onLaunchGame,
}) => {
  const { t, language } = useI18n();
  const { progress, toggleFavorite } = useProgress();
  const [filter, setFilter] = useState<'all' | 'arcade' | LearningCategory>(
    initialFilter ?? 'all'
  );

  useEffect(() => {
    if (initialFilter) {
      setFilter(initialFilter);
    }
  }, [initialFilter]);

  const games =
    filter === 'all'
      ? GAME_CATALOG
      : filter === 'arcade'
        ? GAME_CATALOG.filter((g) => g.isArcade)
        : GAME_CATALOG.filter((g) => g.category === filter);

  const categoryName = (cat: LearningCategory) => {
    switch (cat) {
      case 'theory':
        return t('games.filterTheory');
      case 'rhythm':
        return t('games.filterRhythm');
      case 'ear':
        return t('games.filterEar');
      case 'culture':
        return t('games.filterCulture');
    }
  };

  const regionName = (region: (typeof DOINU_REGIONS)[number]) =>
    language === 'eu' ? region.nameEu : language === 'en' ? region.nameEn : region.nameEs;

  const regionSummary = (region: (typeof DOINU_REGIONS)[number]) =>
    language === 'eu' ? region.summaryEu : language === 'en' ? region.summaryEn : region.summaryEs;

  const activeRegion =
    filter === 'rhythm'
      ? DOINU_REGIONS[0]
      : filter === 'ear'
        ? DOINU_REGIONS[1]
        : filter === 'theory'
          ? DOINU_REGIONS[2]
          : filter === 'culture'
            ? DOINU_REGIONS[3]
            : null;

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GuardianAvatar guardian="doinu" size={50} className="hidden sm:inline-flex shrink-0" />
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {t('games.title')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {t('games.subtitle')}
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[#FAF1DF] dark:bg-[#231B13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-1">
          {([
            { id: 'all' as const, label: t('games.filterAll') },
            { id: 'arcade' as const, label: t('games.filterArcade') },
            { id: 'rhythm' as const, label: t('games.filterRhythm') },
            { id: 'ear' as const, label: t('games.filterEar') },
            { id: 'theory' as const, label: t('games.filterTheory') },
            { id: 'culture' as const, label: t('games.filterCulture') },
          ]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-testid={`games-filter-${tab.id}`}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#B4691E] text-white shadow-xs'
                  : 'text-[#7A420E] dark:text-[#E5C69D] hover:bg-[#F2E2C4] dark:hover:bg-[#312519]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Doinu's 4 Recognizable Acoustic Areas Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {DOINU_REGIONS.map((region) => {
          const targetFilter: LearningCategory =
            region.id === 'instruments' ? 'culture' : region.id;
          const isSelected = filter === targetFilter;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => setFilter(isSelected ? 'all' : targetFilter)}
              className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition cursor-pointer ${
                isSelected
                  ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A2016] ring-1 ring-[#B4691E]/30'
                  : 'border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FFFDF9] dark:bg-[#181410] hover:border-[#C98944]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-[#EBDCB8]/80 dark:border-[#3B2E1E]">
                  <img
                    src={region.backdropSrc}
                    alt={regionName(region)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-[#965414] dark:text-[#F0B469]">
                    {regionName(region)}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    {regionSummary(region)}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Acoustic Area Banner */}
      {activeRegion && (
        <div className="relative overflow-hidden rounded-2xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF1DF] dark:bg-[#1F1811] px-5 py-4 flex items-center justify-between gap-4">
          <div className="relative z-10 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#965414] dark:text-[#F0B469]">
              {regionName(activeRegion)}
            </p>
            <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
              {regionSummary(activeRegion)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="relative z-10 shrink-0 rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#2A2016] px-3 py-1.5 text-xs font-bold text-[#7A420E] dark:text-[#F0B469] hover:bg-[#F5E7CE] cursor-pointer"
          >
            {t('games.filterAll')}
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 min-[100rem]:grid-cols-4 min-[132rem]:grid-cols-5 gap-5">
        {games.map((item) => {
          const isFav = progress.favoriteGames.includes(item.id);
          const best = progress.bestScores[item.id];
          const matchedRegion =
            DOINU_REGIONS.find((r) => r.id === REGION_FOR_CATEGORY[item.category]) ?? DOINU_REGIONS[0];

          return (
            <article
              key={item.id}
              data-testid={`game-card-${item.id}`}
              className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] flex flex-col justify-between gap-5 shadow-2xs hover:border-[#C98944] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.isArcade && (
                      <>
                        <span className="font-bold text-[#B4691E] dark:text-[#F0B469]">
                          {t('games.arcadeTag')}
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="font-semibold text-[#965414] dark:text-[#E5B070]">
                      {categoryName(item.category)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {best !== undefined ? `${t('games.bestScore')}: ${best}%` : t('games.notPlayed')}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={isFav ? t('games.favoriteRemove') : t('games.favoriteAdd')}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 transition-colors cursor-pointer shrink-0"
                  >
                    <Star
                      className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`}
                    />
                  </button>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                    {regionName(matchedRegion)}
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    {t(`games.catalog.${item.id}.title`)}
                  </h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t(`games.catalog.${item.id}.desc`)}
                </p>
              </div>

              <button
                type="button"
                data-testid={`play-game-${item.id}`}
                onClick={() => onLaunchGame(item.defaultConfig)}
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 text-sm font-bold rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{t('games.play')}</span>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
