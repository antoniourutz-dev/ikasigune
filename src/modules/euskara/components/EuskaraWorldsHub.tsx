import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Compass,
  Play,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import {
  WorldScenarioStage,
  type AmbientSparkPoint,
} from '../../../guardians/WorldScenarioStage';
import type { ScenarioStationKind } from '../../../guardians/worldScenarioLogic';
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
import { buildTutorPlan, readTutor } from '../logic/biraTutor';
import { getTodayDateKey as getTutorDateKey } from '../../abaco/math/dailyBasics';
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
import { srcSetFor } from '../../../assets/images';

interface EuskaraWorldsHubProps {
  progress: EuskaraProgress;
  initialWorld: EuskaraWorldId | null;
  initialChapter: EuskaraChapterId | 'eguneko-erronka' | null;
  initialCategory?: VocabCategoryId | 'all';
  onClearInitial: () => void;
  onOpenReinforcement?:()=>void;
  onStartAdventure?:()=>void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

// Pilot sessions are deliberately isolated from XP, stars, records and mastery.
function finishPilotSession(payload:EuskaraSessionResultPayload): ReturnType<EuskaraWorldsHubProps['onCompleteSession']> {
  const ratio=payload.total>0?payload.correct/payload.total:0;
  const stars=payload.overrideStars??(ratio===1?3:ratio>=0.65?2:ratio>=0.3?1:0);
  return {xpEarned:0,stars,alreadyCompletedDaily:false};
}

const CHAPTER_ICON_KIND: Record<EuskaraChapterId, ScenarioStationKind> = {
  'portu-hitzak': 'harbor',
  'kaia-zubia': 'bridge',
  'azoka-bikoteak': 'market',
  'baso-zopa': 'forest',
  'erreka-aditzak': 'river',
  'baserri-esaldiak': 'house',
  'bertso-errima': 'stage',
  'plaza-konektoreak': 'maze',
  'erloju-tximista': 'clock',
  'ega-berridazketa': 'book',
  'esapide-dorrea': 'tower',
  'aditz-gailurra': 'summit',
};

const CHAPTER_DURATION: Record<EuskaraChapterId, string> = {
  'portu-hitzak': '~3 min',
  'kaia-zubia': '~4 min',
  'azoka-bikoteak': '~3 min',
  'baso-zopa': '~4 min',
  'erreka-aditzak': '~4 min',
  'baserri-esaldiak': '~4 min',
  'bertso-errima': '~4 min',
  'plaza-konektoreak': '~4 min',
  'erloju-tximista': '60 s',
  'ega-berridazketa': '~5 min',
  'esapide-dorrea': '~5 min',
  'aditz-gailurra': '~5 min',
};

const WORLD_AMBIENT_POINTS: Record<EuskaraWorldId, AmbientSparkPoint[]> = {
  kostaldea: [
    { x: 18.6, y: 17.5, kind: 'beacon' },
    { x: 48, y: 69, kind: 'shimmer' },
    { x: 26, y: 84, kind: 'shimmer' },
  ],
  basoa: [
    { x: 45, y: 36, kind: 'shimmer' },
    { x: 38, y: 82, kind: 'shimmer' },
    { x: 16, y: 24, kind: 'mote' },
  ],
  plaza: [
    { x: 64, y: 78, kind: 'shimmer' },
    { x: 80, y: 58, kind: 'shimmer' },
  ],
  gailurra: [
    { x: 47, y: 76, kind: 'shimmer' },
    { x: 22, y: 26, kind: 'mote' },
  ],
};

const WORLD_TRAIL_ORDER: Record<EuskaraWorldId, EuskaraChapterId[]> = {
  kostaldea: ['kaia-zubia', 'portu-hitzak', 'azoka-bikoteak'],
  basoa: ['baso-zopa', 'erreka-aditzak', 'baserri-esaldiak'],
  plaza: ['erloju-tximista', 'bertso-errima', 'plaza-konektoreak'],
  gailurra: ['ega-berridazketa', 'aditz-gailurra', 'esapide-dorrea'],
};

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
  onOpenReinforcement,
  onStartAdventure,
  onCompleteSession,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [catalogPilot,setCatalogPilot] = useState(false);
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
  const tutorToday=getTutorDateKey();
  const pendingReviewCount=buildTutorPlan(readTutor(tutorToday),tutorToday).dueCount;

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
        key={activeChapter}
        variant={activeChapter}
        catalogPilot={catalogPilot}
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={catalogPilot?finishPilotSession:onCompleteSession}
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
        catalogPilot={catalogPilot}
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={catalogPilot?finishPilotSession:onCompleteSession}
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
        key={activeChapter}
        variant={activeChapter}
        catalogPilot={catalogPilot && activeChapter==='aditz-gailurra'}
        progress={progress}
        onExit={handleExitGame}
        onCompleteSession={catalogPilot && activeChapter==='aditz-gailurra'?finishPilotSession:onCompleteSession}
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
  // INTERACTIVE 4-WORLD 3D DIORAMA HUB (BIRA)
  // ───────────────────────────────────────────────────────────────────────────
  const worldStarsEarned = (worldId: EuskaraWorldId) => {
    const w = EUSKARA_WORLDS.find((item) => item.id === worldId);
    if (!w) return 0;
    return w.chapters.reduce((sum, ch) => sum + (progress.chapterStars[ch.id] ?? 0), 0);
  };

  return (
    <div className="space-y-5">
      {/* Compact Header Bar + Quick Shortcuts (Daily + Tximista 60s) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF6F6] text-[#0B636A] border border-[#CCE6E7]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {t('Hitzen ibaia · Euskal Munduak', 'El río de las palabras', 'The River of Words')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {t(
                '4 eskualde · Jolas eta abenturak',
                '4 regiones vivas · Juegos y aventuras',
                '4 living regions · Games and adventures'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
            {totalStars}/{TOTAL_EUSKARA_CHAPTER_STARS}
          </span>
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(soundOn);
              setActiveChapter('erloju-tximista');
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CCE6E7] bg-white px-3 py-1.5 text-xs font-bold text-[#0B636A] transition hover:bg-[#EBF6F6] whitespace-nowrap cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
            {t('Tximista 60s', 'Arcade 60s', '60s Sprint')}
          </button>
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(soundOn);
              setActiveChapter('eguneko-erronka');
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              dailyDoneToday
                ? 'border border-[#94CDD1] bg-white text-[#0B636A] hover:bg-[#EBF6F6]'
                : 'bg-[#0F7E86] text-white shadow-xs hover:bg-[#0B636A]'
            }`}
          >
            <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {dailyDoneToday
              ? t('Egunekoa eginda ✓', 'Reto diario ✓', 'Daily done ✓')
              : t('Eguneko Erronka', 'Reto Diario', 'Daily Mission')}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-slate-800">
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={catalogPilot} onChange={e=>setCatalogPilot(e.target.checked)} className="h-4 w-4 accent-[#0F7E86]"/>{t('HitzBira bankua probatu','Probar banco HitzBira (piloto)','Try HitzBira catalog (pilot)')}</label>
        <p className="mt-1 text-xs text-slate-600">{t('Zubia, erreka, Tximista eta Aditz-Gailurra. Proba-saioek ez dute aurrerapen ofiziala aldatzen.','Puente, río, Tximista y cumbre verbal. Las sesiones piloto no modifican el progreso oficial.','Bridge, river, Lightning and Verb Summit. Pilot sessions do not affect official progress.')}</p>
      </div>

      {onOpenReinforcement&&<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-4 py-3"><div><p className="text-sm font-bold text-[#0B666D]">{t('Bira · Nire hurrengo pausoa','Bira · Mi siguiente paso','Bira · My next step')}</p><p className="mt-1 text-xs text-slate-600">{pendingReviewCount?pendingReviewCount+' '+t('gaur berrikusteko','formas para repasar hoy','forms due today'):t('Jolastu eta ikasitakoa landu.','Juega y refuerza lo aprendido.','Play and reinforce what you learn.')}</p></div><button type="button" className="rounded-xl bg-[#0F7E86] px-4 py-2 text-sm font-bold text-white" onClick={onOpenReinforcement}>{t('Tutorea','Ir al tutor','Go to tutor')}</button></div>}
      {/* Compact 4-Region Switcher Strip */}
      <div
        role="tablist"
        aria-label={t('Eskualdea aukeratu', 'Elegir región de Euskara', 'Choose Basque region')}
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {EUSKARA_WORLDS.map((world) => {
          const isSelected = world.id === activeWorld.id;
          const earned = worldStarsEarned(world.id);
          return (
            <button
              key={world.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`euskara-world-tab-${world.id}`}
              onClick={() => {
                euskaraSfx.tap(soundOn);
                setSelectedWorldId(world.id);
              }}
              className={`group flex items-center gap-3 rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                isSelected
                  ? 'border-[#0F7E86] bg-[#EBF6F6] shadow-xs ring-1 ring-[#0F7E86]/25'
                  : 'border-stone-200 bg-white hover:border-[#94CDD1]'
              }`}
            >
              <img
                src={world.mapImage}
                srcSet={srcSetFor(world.mapImage)}
                sizes="64px"
                alt=""
                referrerPolicy="no-referrer"
                className="hidden sm:block h-11 w-16 shrink-0 rounded-xl object-cover border border-stone-200/80"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B636A]">
                    {t('Mundua','Mundo','World')}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold tabular-nums text-amber-700">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {earned}/9
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs sm:text-sm font-bold text-slate-900">
                  {lang === 'eu' ? world.nameEu : lang === 'en' ? world.nameEn : world.nameEs}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {activeWorld.id==='kostaldea'&&onStartAdventure&&(
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CCE6E7] bg-white p-4">
          <div><p className="text-xs font-bold uppercase text-[#0B636A]">{t('Birarekin ikasi','Aprende con Bira','Learn with Bira')}</p><h2 className="font-display text-lg font-bold text-slate-900">Kaixo, Bira!</h2><p className="text-sm text-slate-600">{t('Agurtu eta aurkeztu zeure burua.','Saluda y aprende a presentarte.','Greet someone and introduce yourself.')}</p></div>
          <button type="button" onClick={onStartAdventure} className="min-h-11 rounded-xl bg-[#0F7E86] px-4 py-2 text-sm font-bold text-white hover:bg-[#0B636A]">{t('Ireki abentura','Abrir aventura','Open adventure')}</button>
        </section>
      )}
      {/* Centerpiece 16:9 Sculpted 3D Diorama Stage */}
      <WorldScenarioStage
        worldTheme="euskara"
        imageSrc={activeWorld.mapImage}
        imageAlt={lang === 'eu' ? activeWorld.nameEu : activeWorld.nameEs}
        regionTitle={
          lang === 'eu'
            ? activeWorld.nameEu
            : lang === 'en'
              ? activeWorld.nameEn
              : activeWorld.nameEs
        }
        regionTag={t('Esploratu','Explorar','Explore')}
        regionTagline={
          lang === 'eu'
            ? activeWorld.taglineEu
            : lang === 'en'
              ? activeWorld.taglineEn
              : activeWorld.taglineEs
        }
        guardianId="bira"
        guardianName={activeCompanion.name}
        guardianRole={t(activeCompanion.speciesEu, activeCompanion.speciesEs, activeCompanion.speciesEn)}
        guardianGreeting={getCompanionWorldGreeting(activeCompanion.id, activeWorld, lang)}
        guardianCelebration={t(
          'Zorionak! Eskualde honetako izar guztiak lortu dituzu. Goazen hurrengo helmugara!',
          '¡Enhorabuena! Has reunido todas las estrellas de esta región. ¡Explora la siguiente cuando quieras!',
          'Well done! You collected every star in this region. Ready for the next destination!'
        )}
        trailStationIds={WORLD_TRAIL_ORDER[activeWorld.id]}
        ambientPoints={WORLD_AMBIENT_POINTS[activeWorld.id]}
        accentHex={activeWorld.accentHex}
        actionLabel={t('Hasi abentura', 'Comenzar misión', 'Start mission')}
        hintLabel={t('Aukeratu puntu bat mapan', 'Pulsa un lugar del mapa', 'Select a map station')}
        panelLabels={{
          whatYouLearn: t('Zer landuko duzu', 'Qué aprenderás', 'What you’ll learn'),
          recommended: t('Hurrengo urratsa', 'Siguiente paso', 'Next step'),
          completed: t('Osatuta', 'Completado', 'Completed'),
          close: t('Itxi xehetasuna', 'Cerrar detalle', 'Close details'),
        }}
        stations={activeWorld.chapters.map((chapter, idx) => ({
          id: chapter.id,
          order: idx + 1,
          title: chapter.titleEu,
          subtitle: lang !== 'eu' ? (lang === 'en' ? chapter.titleEn : chapter.titleEs) : undefined,
          kind: CHAPTER_ICON_KIND[chapter.id],
          cefrOrTag: `${
            lang === 'eu'
              ? chapter.mechanicLabelEu
              : lang === 'en'
                ? chapter.mechanicLabelEn
                : chapter.mechanicLabelEs
          }`,
          durationLabel: CHAPTER_DURATION[chapter.id],
          learningGoal:
            lang === 'eu'
              ? chapter.descEu
              : lang === 'en'
                ? chapter.descEn
                : chapter.descEs,
          description:
            lang === 'eu'
              ? chapter.descEu
              : lang === 'en'
                ? chapter.descEn
                : chapter.descEs,
          mapX: chapter.mapX,
          mapY: chapter.mapY,
          stars: progress.chapterStars[chapter.id] ?? 0,
          maxStars: 3,
          labelPlacement:
            chapter.id === 'kaia-zubia' || chapter.id === 'aditz-gailurra'
              ? 'top'
              : 'bottom',
        }))}
        onLaunchStation={(chapterId) => {
          euskaraSfx.tap(soundOn);
          setActiveCategory('all');
          setActiveChapter(chapterId as EuskaraChapterId);
        }}
      />

      {/* Lightweight Direct Access Strip (replaces heavy stacked presentation cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
              className="group flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white px-4 py-3 text-left transition hover:border-[#0F7E86]/60 hover:bg-[#F7FCFC] cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#0B636A]">
                  {idx + 1}. {CHAPTER_DURATION[chapter.id]}
                </p>
                <p className="truncate text-sm font-bold text-slate-900">
                  {chapter.titleEu}
                </p>
                {lang !== 'eu' && (
                  <p className="truncate text-xs text-slate-500">
                    {lang === 'en' ? chapter.titleEn : chapter.titleEs}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-0.5 text-xs font-bold tabular-nums text-amber-700">
                  <Star
                    className={`h-3.5 w-3.5 ${
                      stars > 0 ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  {stars}/3
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F7E86] text-white transition group-hover:bg-[#0B636A]">
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Discreet C1 / EGA Shortcut when exploring lower regions */}
      {activeWorld.id !== 'gailurra' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#CCE6E7] bg-[#EBF6F6]/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 shrink-0 text-[#0F7E86]" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-slate-800">
              {t(
                'Esamoldeak eta berridazketak landu nahi dituzu? Ireki Gailur Akademikoa!',
                '¿Quieres practicar reformulación, expresiones y verbos? Explora la Cumbre.',
                'Want to practise rewrites, expressions and verbs? Explore the Summit.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(soundOn);
              setSelectedWorldId('gailurra');
            }}
            className="shrink-0 rounded-xl bg-[#0B636A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#084D52] whitespace-nowrap cursor-pointer"
          >
            {t('Joan Gailurrera', 'Ir a la Cumbre', 'Go to Summit')}
          </button>
        </div>
      )}
    </div>
  );
};
