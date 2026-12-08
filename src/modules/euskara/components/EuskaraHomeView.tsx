import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Map as MapIcon,
  Sliders,
  Sparkles,
  Star,
  Volume2,
  Zap,
} from 'lucide-react';
import { getTodayDateKey } from '../../abaco/math/dailyBasics';
import { EUSKARA_WORLDS } from '../data/c1AndWorldsContent';
import { getEuskaraCompanionById } from '../data/companions';
import { BASQUE_PROVERBS, READING_PASSAGES } from '../data/grammarAndReadings';
import {
  CURRICULUM_UNITS,
  EUSKARA_ASSETS,
  LEVEL_METADATA,
  VOCABULARY_BANK,
} from '../data/vocabulary';
import { generateEuskaraDailyChallenge } from '../logic/euskaraEngine';
import {
  TOTAL_EUSKARA_CHAPTER_STARS,
  getEuskaraLevelInfo,
  getTotalEuskaraChapterStars,
} from '../logic/progressStore';
import { speakBasqueText } from '../logic/soundFx';
import type {
  EuskaraAccessoryId,
  EuskaraChapterId,
  EuskaraCompanionId,
  EuskaraLevelId,
  EuskaraProgress,
  EuskaraViewId,
  EuskaraWorldId,
  SupportLanguage,
} from '../types';
import { EuskaraCompanionPanel } from './EuskaraCompanionPanel';
import { EuskaraOnboardingCard } from './EuskaraOnboardingCard';
import { srcSetFor } from '../../../assets/images';
import { WorldBackdrop } from '../../../guardians/WorldBackdrop';

interface EuskaraHomeViewProps {
  progress: EuskaraProgress;
  onNavigate: (view: EuskaraViewId) => void;
  onOpenWorld: (worldId: EuskaraWorldId) => void;
  onLaunchChapter: (chapter: EuskaraChapterId | 'eguneko-erronka') => void;
  onSelectLevel: (level: EuskaraLevelId) => void;
  onSelectSupportLang: (lang: SupportLanguage) => void;
  onSelectCompanion: (id: EuskaraCompanionId) => void;
  onEquipAccessory: (id: EuskaraAccessoryId) => void;
  onCompanionHighFive: () => void;
  onSolveExpressChallenge: () => void;
  onCompleteOnboarding: (setup: {
    studentName: string;
    selectedCompanion: EuskaraCompanionId;
    selectedLevel: EuskaraLevelId;
    supportLanguage: SupportLanguage;
  }) => void;
  onDismissOnboarding: () => void;
}

const LEVELS: EuskaraLevelId[] = [
  'hasiberriak',
  'esploratzaileak',
  'bidelariak',
  'adituak',
  'maisuak',
];

export const EuskaraHomeView: React.FC<EuskaraHomeViewProps> = ({
  progress,
  onNavigate,
  onOpenWorld,
  onLaunchChapter,
  onSelectLevel,
  onSelectSupportLang,
  onSelectCompanion,
  onEquipAccessory,
  onCompanionHighFive,
  onSolveExpressChallenge,
  onCompleteOnboarding,
  onDismissOnboarding,
}) => {
  const todayKey = getTodayDateKey();
  const dailyChallenge = useMemo(() => generateEuskaraDailyChallenge(todayKey), [todayKey]);
  const dailyCompleted = progress.completedDailyDates.includes(todayKey);
  const levelInfo = getEuskaraLevelInfo(progress.xp);
  const totalStars = getTotalEuskaraChapterStars(progress);
  const lang = progress.supportLanguage;
  const activeCompanion = getEuskaraCompanionById(progress.selectedCompanion);

  const proverb = useMemo(() => {
    const dayIndex = todayKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return BASQUE_PROVERBS[dayIndex % BASQUE_PROVERBS.length];
  }, [todayKey]);

  const activeLevelMeta = LEVEL_METADATA[progress.selectedLevel];

  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const studioCards = [
    {
      id: 'tximista',
      eyebrow: t('60 segundoko Arcade-a', 'Arcade contrarreloj 60s', '60s Lightning Arcade'),
      title: 'Atzizki-Erlojua · Tximista',
      desc: t(
        'Deklinabideak, aditzak eta C1 esapideak erlojuaren aurka ×4 biderkatzailearekin.',
        'Sufijos, verbos y modismos C1 contrarreloj con multiplicador ×1→×4 y récord personal.',
        'Declensions, verbs, and C1 idioms against the clock with ×1→×4 streaks.'
      ),
      meta: `${t('Errekorra', 'Récord', 'Best')}: ${progress.tximistaBestScore} pts`,
      icon: Zap,
      action: () => onLaunchChapter('erloju-tximista'),
    },
    {
      id: 'c1-forge',
      eyebrow: t('C1 · EGA Entrenamendua', 'Nivel C1 · EGA Oficial', 'C1 · EGA Mastery'),
      title: 'EGA Berridazketa Forja',
      desc: t(
        'Berridazketak (bait-, arren, ezean, -z gero), esapide aberatsak eta subjuntiboa.',
        'Transformaciones estilo EGA, torre de 8 modismos cultos y cumbre verbal C1.',
        'Official-style C1 sentence rewrites, 8-floor idiom tower, and advanced verb summit.'
      ),
      meta: `${progress.c1ChallengesSolved} ${t('C1 ebatzita', 'retos C1', 'C1 solved')}`,
      icon: Sparkles,
      action: () => onLaunchChapter('ega-berridazketa'),
    },
    {
      id: 'tailerra',
      eyebrow: t('Gramatika eta 100 hitz', 'Taller A1–C1 · 100 palabras', 'Grammar & 100 words'),
      title: 'Deklinabide-Tailerra',
      desc: t(
        'Atzizki-makina, NOR-NORI-NORK, Baldintza/Ahalera/Subjuntiboa taulak eta 100 hitzeko hiztegia.',
        'Máquina de sufijos, tablas NOR-NORI-NORK + C1 (hipotético/subjuntivo) y diccionario de 100 palabras.',
        'Live suffix builder, NOR-NORI-NORK & C1 verb matrices, and 100-word spoken dictionary.'
      ),
      meta: `${VOCABULARY_BANK.length} ${t('hitz · B2–C1 taulak', 'palabras · Tablas C1', 'words · C1 tables')}`,
      icon: Sliders,
      action: () => onNavigate('tailerra'),
    },
    {
      id: 'irakurmena',
      eyebrow: t('7 irakurmen · A1 → C1', '7 lecturas · A1 → C1', '7 readings · A1 → C1'),
      title: 'Irakurmen-Txokoa',
      desc: t(
        'Ipuinak, bertsolaritza-kronika eta C1 mailako saiakera zientifikoak glosario biziarekin.',
        'Relatos cotidianos, crónica cultural B2 y ensayos C1 sobre IA y Urdaibai con glosario interactivo.',
        'Everyday tales, B2 cultural chronicle, and C1 essays on AI & Urdaibai with tap glossary.'
      ),
      meta: `${progress.completedReadingIds.length} / ${READING_PASSAGES.length}`,
      icon: BookOpen,
      action: () => onNavigate('irakurmena'),
    },
  ];

  return (
    <div className="mx-auto max-w-subject space-y-8 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {/* First-Time Inline Guided Onboarding */}
      {!progress.onboardingCompleted && (
        <EuskaraOnboardingCard
          progress={progress}
          onComplete={onCompleteOnboarding}
          onDismiss={onDismissOnboarding}
        />
      )}

      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#CCE6E7] bg-white shadow-xs">
        <WorldBackdrop
          world="euskara"
          className="absolute inset-0 h-full w-full text-[#0F7E86] opacity-65"
        />
        <div className="relative grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-wider text-[#0B636A] uppercase">
                  {t(
                    'Hitzen ibaia · Euskara Batua · A1 → C1 (EGA)',
                    'El río de las palabras · Euskara Batua · A1 → C1 (EGA)',
                    'The River of Words · Euskara Batua · A1 → C1 (EGA)'
                  )}
                </p>

                {/* Support Language Switcher */}
                <div
                  role="group"
                  aria-label="Laguntza hizkuntza"
                  className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs font-semibold"
                >
                  {(
                    [
                      { id: 'eu', label: 'EU murgiltzea' },
                      { id: 'es', label: 'EU + ES' },
                      { id: 'en', label: 'EU + EN' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectSupportLang(opt.id)}
                      className={`rounded-md px-2.5 py-1 whitespace-nowrap transition-colors ${
                        lang === opt.id
                          ? 'bg-[#0F7E86] text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
                  {t(
                    'Euskara Gunea: 4 mundu, 12 abentura eta C1 gailurra',
                    'Euskara Gunea: 4 mundos, 12 juegos y ruta completa hasta C1',
                    'Euskara Gunea: 4 worlds, 12 games, and full A1–C1 mastery'
                  )}
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                  {t(
                    `Esploratu kostaldea, harana, bertso-plaza eta Gailur Akademikoa ${activeCompanion.name}rekin: 2D jolasak, hitz-zopak, bertsoak eta EGA berridazketak.`,
                    `Explora junto a ${activeCompanion.name} la costa, el bosque, la plaza de bertsolaris y la Cumbre C1: aventuras 2D, sopa de letras, memoria, arcade 60s y Berridazketak EGA.`,
                    `Explore coast, forest, bertso plaza, and the C1 Academic Summit with ${activeCompanion.name}: 2D games, word searches, memory match, 60s sprint, and EGA rewrites.`
                  )}
                </p>
              </div>

              {/* 5-Level CEFR Selector (A1 -> C1) */}
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-zinc-500">
                  {t('Aukeratu zure CEFR maila (A1 – C1)', 'Tu nivel activo (A1 – C1 / EGA)', 'Active CEFR track (A1 – C1)')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((lvl) => {
                    const meta = LEVEL_METADATA[lvl];
                    const selected = progress.selectedLevel === lvl;
                    const shortLabel = meta.labelEu.replace(/\s*·\s*C1$/, '');
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onSelectLevel(lvl)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                          selected
                            ? 'border-[#0F7E86] bg-[#0F7E86] text-white shadow-xs'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-[#94CDD1]'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-black ${
                            selected ? 'text-[#D3F1F2]' : 'text-[#0B636A]'
                          }`}
                        >
                          {meta.code}
                        </span>
                        <span className="text-xs font-bold whitespace-nowrap">{shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-zinc-500">
                  {t(activeLevelMeta.descEu, activeLevelMeta.descEs, activeLevelMeta.descEn)}
                </p>
              </div>
            </div>

            {/* Hero Actions + Compact Stats */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('munduak')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0B636A] whitespace-nowrap"
                >
                  <MapIcon className="h-4 w-4" />
                  <span>
                    {t('Ireki 4 munduak', 'Explorar 4 mundos', 'Explore 4 worlds')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('ibilbidea')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-[#94CDD1] hover:text-[#0B636A] whitespace-nowrap"
                >
                  <Compass className="h-4 w-4 text-[#0F7E86]" />
                  <span>
                    {t('Ibilbidea (15 ikasgai)', 'Ruta A1–C1 (15 uds.)', 'A1–C1 Path (15)')}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-zinc-600 tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  {totalStars}/{TOTAL_EUSKARA_CHAPTER_STARS}
                </span>
                <span className="inline-flex items-center gap-1 text-[#0B636A]">
                  <Flame className="h-4 w-4" />
                  {progress.dailyStreak}{' '}
                  {t(
                    'egun',
                    progress.dailyStreak === 1 ? 'día' : 'días',
                    progress.dailyStreak === 1 ? 'day' : 'days'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Progress summary; Bira's main illustration stays in the guidance card. */}
          <div className="relative min-h-[250px] bg-[#0B3236] lg:col-span-5">
            <img
              src={EUSKARA_ASSETS.hero}
              srcSet={srcSetFor(EUSKARA_ASSETS.hero)}
              sizes="(min-width: 1024px) 50vw, 100vw"
              alt="Euskara Gunea — Txoko eta paisaia euskalduna"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/20 to-transparent" />
            <button
              type="button"
              onClick={() => speakBasqueText(activeCompanion.cheerEu, progress.soundEnabled)}
              title={t('Biraren agurra entzun', 'Escuchar a Bira', 'Listen to Bira')}
              className="absolute right-4 bottom-4 left-4 flex items-center gap-3 rounded-xl bg-white/95 p-3.5 text-left backdrop-blur-sm transition-transform hover:scale-[1.01]"
            >
              <Star className="h-8 w-8 shrink-0 text-amber-600" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-zinc-800">
                  <span className="truncate">
                    {progress.studentName} &amp; {activeCompanion.name} ·{' '}
                    {t(levelInfo.titleEu, levelInfo.titleEs, levelInfo.titleEn)}
                  </span>
                  <span className="shrink-0 font-mono text-[#0B636A] tabular-nums">
                    Lv. {levelInfo.level}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-200">
                  <div
                    className="h-full rounded-full bg-[#0F7E86] transition-all"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] font-medium text-zinc-500 tabular-nums">
                  {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP ·{' '}
                  {progress.completedUnitIds.length}/{CURRICULUM_UNITS.length}{' '}
                  {t('ikasgai', 'unidades', 'units')}
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Onboarding and the main guardian card never compete for attention. */}
      {progress.onboardingCompleted && (
        <EuskaraCompanionPanel
          progress={progress}
          onSelectCompanion={onSelectCompanion}
          onEquipAccessory={onEquipAccessory}
          onCompanionHighFive={onCompanionHighFive}
          onSolveExpressChallenge={onSolveExpressChallenge}
        />
      )}

      {/* 4 ILLUSTRATED ADVENTURE WORLDS STRIP */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0B636A] uppercase">
              {t('4 Mundu Ilustratu · 36 Izar', '4 Mundos Ilustrados · 36 Estrellas', '4 Illustrated Worlds · 36 Stars')}
            </p>
            <h2 className="font-display text-xl font-bold text-zinc-900">
              {t(
                'Aukeratu zure abentura-mapa',
                'Elige un mundo y comienza tu aventura',
                'Pick a Basque world and start exploring'
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('munduak')}
            className="text-xs font-semibold text-[#0B636A] hover:text-[#084D52] whitespace-nowrap"
          >
            {t('Ireki mapa interaktiboa →', 'Abrir mapa interactivo →', 'Open interactive map →')}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EUSKARA_WORLDS.map((world) => {
            const earned = world.chapters.reduce(
              (sum, ch) => sum + (progress.chapterStars[ch.id] ?? 0),
              0
            );
            return (
              <button
                key={world.id}
                type="button"
                onClick={() => onOpenWorld(world.id)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left shadow-xs transition-all hover:border-[#0F7E86] hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B3236]">
                  <img
                    src={world.mapImage}
                    srcSet={srcSetFor(world.mapImage)}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    alt={lang === 'eu' ? world.nameEu : world.nameEs}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/55" />
                  <span className="absolute left-3 top-2.5 text-[11px] font-extrabold tracking-wider text-white drop-shadow-sm uppercase">
                    {world.cefrRange}
                  </span>
                  <span className="absolute right-3 bottom-2.5 inline-flex items-center gap-1 text-xs font-extrabold text-amber-300 tabular-nums drop-shadow-xs">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {earned}/9
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-zinc-900 group-hover:text-[#0B636A]">
                      {lang === 'eu' ? world.nameEu : lang === 'en' ? world.nameEn : world.nameEs}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 line-clamp-2">
                      {lang === 'eu'
                        ? world.taglineEu
                        : lang === 'en'
                          ? world.taglineEn
                          : world.taglineEs}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs font-bold text-[#0B636A]">
                    <span>{t('3 misio', '3 juegos', '3 games')}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Challenge Banner */}
      <section className="rounded-2xl border border-[#CCE6E7] bg-[#EBF6F6]/80 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B636A]">
              {dailyCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-[#0F7E86]" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#0F7E86]" />
              )}
              <span>
                {dailyCompleted
                  ? t('Gaurko erronka osatuta', 'Reto de hoy completado', 'Today’s challenge completed')
                  : t('Eguneko Erronka · 4 urrats', 'Reto Diario · 4 pasos', 'Daily Challenge · 4 steps')}
              </span>
              <span className="text-[#0F7E86]">·</span>
              <span className="font-mono tabular-nums">+{dailyChallenge.rewardXp} XP</span>
            </div>
            <h2 className="font-display text-lg font-bold text-zinc-900">
              {t(dailyChallenge.titleEu, dailyChallenge.titleEs, dailyChallenge.titleEn)}
            </h2>
            <p className="text-sm text-zinc-600">
              {t(dailyChallenge.descEu, dailyChallenge.descEs, dailyChallenge.descEn)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onLaunchChapter('eguneko-erronka')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B636A] whitespace-nowrap"
          >
            <span>
              {dailyCompleted
                ? t('Berriz jokatu', 'Volver a practicar', 'Practice again')
                : t('Hasi orain', 'Jugar reto', 'Play now')}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 4 Featured Studios & C1 / Arcade Launchers */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#0B636A] uppercase">
            {t('Modu bereziak eta laborategiak', 'Arcade, nivel C1 y laboratorios', 'Arcade, C1 mastery & labs')}
          </p>
          <h2 className="font-display text-xl font-bold text-zinc-900">
            {t(
              'Sakontzeko eta abiadura lantzeko guneak',
              'Entrena reflejos, domina el C1 y consulta tus herramientas',
              'Train speed, master C1, and explore interactive reference tools'
            )}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {studioCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.action}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-all hover:border-[#94CDD1] hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B636A]">
                      {card.eyebrow}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF6F6] text-[#0B636A] transition-colors group-hover:bg-[#0F7E86] group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-zinc-900 group-hover:text-[#0B636A]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-semibold">
                  <span className="text-zinc-500 tabular-nums">{card.meta}</span>
                  <span className="inline-flex items-center gap-1 text-[#0B636A] transition-transform group-hover:translate-x-0.5">
                    {t('Sartu', 'Entrar', 'Open')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Proverb of the Day */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              {t('Gaurko esaera zaharra', 'Refrán vasco del día · Esaera zaharra', 'Basque proverb of the day')}
            </p>
            <blockquote className="font-display text-xl font-bold text-zinc-900">
              “{proverb.eu}”
            </blockquote>
            {lang !== 'eu' && (
              <p className="text-sm text-zinc-600">
                {lang === 'en' ? proverb.meaningEn : `${proverb.literalEs} — ${proverb.meaningEs}`}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => speakBasqueText(proverb.eu, progress.soundEnabled)}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-[#94CDD1] hover:bg-[#EBF6F6] hover:text-[#0B636A] sm:self-center"
          >
            <Volume2 className="h-4 w-4 text-[#0F7E86]" />
            <span>{t('Entzun', 'Escuchar', 'Listen')}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
