import React, { useEffect, useState } from 'react';
import { Play, Star } from 'lucide-react';
import type { GameLaunchConfig, LearningCategory } from '../../types/music';
import { GAME_CATALOG } from '../../data/curriculum';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

interface GamesCatalogViewProps {
  initialFilter?: LearningCategory;
  onLaunchGame: (config: GameLaunchConfig) => void;
}

export const GamesCatalogView: React.FC<GamesCatalogViewProps> = ({
  initialFilter,
  onLaunchGame,
}) => {
  const { t } = useI18n();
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

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            {t('games.title')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {t('games.subtitle')}
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          {([
            { id: 'all' as const, label: t('games.filterAll') },
            { id: 'arcade' as const, label: t('games.filterArcade') },
            { id: 'theory' as const, label: t('games.filterTheory') },
            { id: 'rhythm' as const, label: t('games.filterRhythm') },
            { id: 'ear' as const, label: t('games.filterEar') },
            { id: 'culture' as const, label: t('games.filterCulture') },
          ]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-testid={`games-filter-${tab.id}`}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {games.map((item) => {
          const isFav = progress.favoriteGames.includes(item.id);
          const best = progress.bestScores[item.id];
          return (
            <article
              key={item.id}
              data-testid={`game-card-${item.id}`}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.isArcade && (
                      <>
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          {t('games.arcadeTag')}
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className={`font-semibold ${item.accentText}`}>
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
                    className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-amber-500 transition-colors cursor-pointer shrink-0"
                  >
                    <Star
                      className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`}
                    />
                  </button>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {t(`games.catalog.${item.id}.title`)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t(`games.catalog.${item.id}.desc`)}
                </p>
              </div>

              <button
                type="button"
                data-testid={`play-game-${item.id}`}
                onClick={() => onLaunchGame(item.defaultConfig)}
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 text-sm font-semibold rounded-xl bg-violet-700 hover:bg-violet-800 text-white transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{t('games.play')}</span>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
