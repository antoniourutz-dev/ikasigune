import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Compass,
  MapPin,
  Play,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { getTodayDateKey } from '../../abaco/math/dailyBasics';
import { EUSKARA_WORLDS } from '../data/c1AndWorldsContent';
import {
  getCompanionWorldGreeting,
  getEuskaraCompanionById,
} from '../data/companions';
import {
  TOTAL_EUSKARA_CHAPTER_STARS,
  getTotalEuskaraChapterStars,
} from '../logic/progressStore';
import { euskaraSfx } from '../logic/soundFx';
import type {
  EuskaraChapterId,
  EuskaraProgress,
  EuskaraWorldId,
  VocabCategoryId,
} from '../types';
import {
  EuskaraGamesHub,
  type EuskaraSessionResultPayload,
} from './EuskaraGamesHub';
import { BridgeCrossingGame } from './games/BridgeCrossingGame';
import { C1MasteryGames } from './games/C1MasteryGames';
import { MemoryPairsGame } from './games/MemoryPairsGame';
import { TximistaArcadeGame } from './games/TximistaArcadeGame';
import { WordSearchGame } from './games/WordSearchGame';
import { EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';
import { srcSetFor } from '../../../assets/images';

interface EuskaraWorldsHubProps {
  progress: EuskaraProgress;
  initialWorld: EuskaraWorldId | null;
  initialChapter: EuskaraChapterId | 'eguneko-erronka' | null;
  initialCategory?: VocabCategoryId | 'all';
  onClearInitial: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

function defaultWorldForLevel(level: EuskaraProgress['selectedLevel']): EuskaraWorldId {
  if (level === 'maisuak') return 'gailurra';
  if (level === 'adituak') return 'plaza';
  if (level === 'bidelariak') return 'basoa';
  return 'kostaldea';
}

export const EuskaraWorldsHub: React.FC<EuskaraWorldsHubProps> = ({
  progress,
  initialWorld,
  initialChapter,
  initialCategory = 'all',
  onClearInitial,
  onCompleteSession,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [selectedWorldId, setSelectedWorldId] = useState<EuskaraWorldId>(
    initialWorld ?? defaultWorldForLevel(progress.selectedLevel)
  );
  const [activeChapter, setActiveChapter] = useState<
    EuskaraChapterId | 'eguneko-erronka' | null
  >(initialChapter);
  const [activeCategory, setActiveCategory] = useState<VocabCategoryId | 'all'>(
    initialCategory
  );

  useEffect(() => {
    if (initialWorld) {
      setSelectedWorldId(initialWorld);
    }
    if (initialChapter) {
      setActiveChapter(initialChapter);
      if (initialChapter !== 'eguneko-erronka') {
        const ownerWorld = EUSKARA_WORLDS.find((w) =>
          w.chapters.some((c) => c.id === initialChapter)
        );
        if (ownerWorld) setSelectedWorldId(ownerWorld.id);
      }
      setActiveCategory(initialCategory);
      onClearInitial();
    } else if (initialWorld) {
      onClearInitial();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialWorld, initialChapter, initialCategory]);

  const activeWorld = useMemo(
    () => EUSKARA_WORLDS.find((w) => w.id === selectedWorldId) ?? EUSKARA_WORLDS[0],
    [selectedWorldId]
  );
  const activeCompanion = getEuskaraCompanionById(progress.selectedCompanion);

  const totalStars = getTotalEuskaraChapterStars(progress);
  const todayKey = getTodayDateKey();
  const dailyDoneToday = progress.completedDailyDates.includes(todayKey);

  const handleExitGame = () => {
    euskaraSfx.tap(soundOn);
    setActiveChapter(null);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // ACTIVE CHAPTER ROUTER (12 ADVENTURE GAMES + DAILY CHALLENGE)
  // ───────────────────────────────────────────────────────────────────────────
  if (activeChapter === 'kaia-zubia' || activeChapter === 'erreka-aditzak') {
    return (
      <BridgeCrossingGame
        variant={activeChapter}
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  if (activeChapter === 'azoka-bikoteak') {
    return (
      <MemoryPairsGame
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  if (activeChapter === 'baso-zopa') {
    return (
      <WordSearchGame
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  if (activeChapter === 'erloju-tximista') {
    return (
      <TximistaArcadeGame
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  if (
    activeChapter === 'bertso-errima' ||
    activeChapter === 'plaza-konektoreak' ||
    activeChapter === 'ega-berridazketa' ||
    activeChapter === 'esapide-dorrea' ||
    activeChapter === 'aditz-gailurra'
  ) {
    return (
      <C1MasteryGames
        variant={activeChapter}
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  if (
    activeChapter === 'portu-hitzak' ||
    activeChapter === 'baserri-esaldiak' ||
    activeChapter === 'eguneko-erronka'
  ) {
    const mappedMode =
      activeChapter === 'portu-hitzak'
        ? 'hitz-ehiza'
        : activeChapter === 'baserri-esaldiak'
          ? 'esaldi-eraikitzailea'
          : 'eguneko-erronka';
    const mappedChapter: EuskaraChapterId | undefined =
      activeChapter === 'eguneko-erronka' ? undefined : activeChapter;

    return (
      <EuskaraGamesHub
        progress={progress}
        initialMode={mappedMode}
        initialCategory={activeCategory}
        chapterId={mappedChapter}
        onClearInitialMode={() => {}}
        onExitToMap={handleExitGame}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // INTERACTIVE 4-WORLD ADVENTURE MAP HUB
  // ───────────────────────────────────────────────────────────────────────────
  const worldStarsEarned = (worldId: EuskaraWorldId) => {
    const w = EUSKARA_WORLDS.find((item) => item.id === worldId);
    if (!w) return 0;
    return w.chapters.reduce((sum, ch) => sum + (progress.chapterStars[ch.id] ?? 0), 0);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner + Quick Shortcuts (Daily + Tximista 60s) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-emerald-200/80 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              {t('Euskal Munduak eta Abenturak', 'Mundos y Aventuras en Euskera', 'Basque Adventure Worlds')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {t(
                '4 mundu ilustratu · 12 jolas interaktibo (A1 → C1/EGA)',
                '4 mundos ilustrados · 12 juegos interactivos de A1 hasta C1 / EGA',
                '4 illustrated worlds · 12 interactive games from A1 to C1 / EGA'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-900 tabular-nums">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            {totalStars}/{TOTAL_EUSKARA_CHAPTER_STARS} ★
          </div>
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(soundOn);
              setActiveChapter('erloju-tximista');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-100 whitespace-nowrap"
          >
            <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
            {t('Tximista 60s', 'Arcade 60s', '60s Sprint')}
          </button>
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(soundOn);
              setActiveChapter('eguneko-erronka');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap ${
              dailyDoneToday
                ? 'border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
                : 'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            {dailyDoneToday
              ? t('Egunekoa eginda ✓', 'Reto diario ✓', 'Daily done ✓')
              : t('Eguneko Erronka', 'Reto Diario', 'Daily Mission')}
          </button>
        </div>
      </div>

      {/* 4-World Selector Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {EUSKARA_WORLDS.map((world) => {
          const isSelected = world.id === activeWorld.id;
          const earned = worldStarsEarned(world.id);
          return (
            <button
              key={world.id}
              type="button"
              onClick={() => {
                euskaraSfx.tap(soundOn);
                setSelectedWorldId(world.id);
              }}
              className={`group relative overflow-hidden rounded-2xl border-2 p-3 text-left transition ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                  {world.cefrRange}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold tabular-nums text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {earned}/9
                </span>
              </div>
              <p className="mt-1 text-sm font-extrabold text-slate-900 leading-tight">
                {lang === 'eu' ? world.nameEu : lang === 'en' ? world.nameEn : world.nameEs}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className="h-full rounded-full bg-emerald-700 transition-all duration-300"
                  style={{ width: `${Math.round((earned / 9) * 100)}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Illustrated World Map + Clickable Landmark Pins */}
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-sm">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-emerald-950">
          <img
            src={activeWorld.mapImage}
            srcSet={srcSetFor(activeWorld.mapImage)}
            sizes="(min-width: 1024px) 66vw, 100vw"
            alt={lang === 'eu' ? activeWorld.nameEu : activeWorld.nameEs}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/25" />

          {/* Top-left World Title overlay */}
          <div className="absolute left-4 top-4 max-w-md rounded-2xl bg-slate-950/65 px-4 py-2.5 text-white backdrop-blur-sm">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
              {activeWorld.cefrRange}
            </span>
            <h2 className="text-lg sm:text-xl font-black leading-tight">
              {lang === 'eu'
                ? activeWorld.nameEu
                : lang === 'en'
                  ? activeWorld.nameEn
                  : activeWorld.nameEs}
            </h2>
          </div>

          {/* Clickable Map Pins */}
          {activeWorld.chapters.map((chapter, idx) => {
            const stars = progress.chapterStars[chapter.id] ?? 0;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  euskaraSfx.tap(soundOn);
                  setActiveCategory('all');
                  setActiveChapter(chapter.id);
                }}
                style={{ left: `${chapter.mapX}%`, top: `${chapter.mapY}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
                aria-label={`${chapter.titleEu} (${chapter.cefrRange})`}
              >
                <div className="flex items-center gap-1 rounded-2xl border-2 border-white bg-emerald-700 px-3 py-1.5 text-xs font-extrabold text-white shadow-lg transition-transform duration-200 group-hover:scale-110 group-hover:bg-emerald-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">{chapter.titleEu}</span>
                  <span className="sm:hidden">{idx + 1}</span>
                </div>
                <div className="mt-1 flex items-center gap-0.5 rounded-lg bg-slate-950/75 px-1.5 py-0.5 backdrop-blur-xs">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-3 w-3 ${
                        n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-500'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Companion Guide Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 border-t border-emerald-100 bg-emerald-50/60 px-5 py-3.5">
          <EuskaraCompanionAvatar
            companionId={activeCompanion.id}
            mood={worldStarsEarned(activeWorld.id) >= 6 ? 'celebrate' : 'happy'}
            accessory={progress.equippedAccessory}
            size="sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              {activeCompanion.name} ·{' '}
              {t(activeCompanion.speciesEu, activeCompanion.speciesEs, activeCompanion.speciesEn)}
            </p>
            <p className="text-sm font-medium text-slate-800 leading-snug">
              {getCompanionWorldGreeting(activeCompanion.id, activeWorld, lang)}
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">
            {t('Sakatu mapa edo txartelak', 'Pulsa un pin o una misión', 'Tap a map pin or mission')}
          </span>
        </div>
      </div>

      {/* 3 Detailed Chapter Launch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {activeWorld.chapters.map((chapter, idx) => {
          const stars = progress.chapterStars[chapter.id] ?? 0;
          return (
            <div
              key={chapter.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                    {idx + 1}. {chapter.cefrRange} ·{' '}
                    {lang === 'eu'
                      ? chapter.mechanicLabelEu
                      : lang === 'en'
                        ? chapter.mechanicLabelEn
                        : chapter.mechanicLabelEs}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${
                          n <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                  {chapter.titleEu}
                </h3>
                {lang !== 'eu' && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {lang === 'en' ? chapter.titleEn : chapter.titleEs}
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {lang === 'eu'
                    ? chapter.descEu
                    : lang === 'en'
                      ? chapter.descEn
                      : chapter.descEs}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  euskaraSfx.tap(soundOn);
                  setActiveCategory('all');
                  setActiveChapter(chapter.id);
                }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-800"
              >
                <Play className="h-4 w-4 fill-current" />
                {stars > 0
                  ? t('Hobetu izarrak', 'Mejorar estrellas', 'Improve stars')
                  : t('Hasi abentura', 'Jugar misión', 'Play mission')}
              </button>
            </div>
          );
        })}
      </div>

      {/* Subtle C1 / EGA Highlight Footer Strip when not already on Gailurra */}
      {activeWorld.id !== 'gailurra' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 shrink-0 text-emerald-700" />
            <p className="text-sm font-semibold text-slate-800">
              {t(
                'B2 edo C1/EGA maila prestatzen ari zara? Ireki Gailur Akademikoa mundua!',
                '¿Preparas B2 o C1 / EGA? Salta directamente a La Cumbre C1 para entrenar Berridazketak, Modismos y Subjuntivo.',
                'Preparing for B2 or C1 / EGA? Jump straight to the Academic Summit for official-style rewrites and idioms.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(soundOn);
              setSelectedWorldId('gailurra');
            }}
            className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            {t('Joan C1 Gailurrera', 'Ir a la Cumbre C1', 'Go to C1 Summit')}
          </button>
        </div>
      )}
    </div>
  );
};
