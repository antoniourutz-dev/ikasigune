import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Gamepad2,
  Languages,
  Sliders,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { getTodayDateKey } from '../../abaco/math/dailyChallenge';
import { BASQUE_PROVERBS, READING_PASSAGES } from '../data/grammarAndReadings';
import {
  CURRICULUM_UNITS,
  EUSKARA_ASSETS,
  LEVEL_METADATA,
  VOCABULARY_BANK,
} from '../data/vocabulary';
import { generateEuskaraDailyChallenge } from '../logic/euskaraEngine';
import { getEuskaraLevelInfo } from '../logic/progressStore';
import { speakBasqueText } from '../logic/soundFx';
import type {
  EuskaraGameMode,
  EuskaraLevelId,
  EuskaraProgress,
  EuskaraViewId,
  SupportLanguage,
} from '../types';

interface EuskaraHomeViewProps {
  progress: EuskaraProgress;
  onNavigate: (view: EuskaraViewId) => void;
  onLaunchGame: (mode: EuskaraGameMode) => void;
  onSelectLevel: (level: EuskaraLevelId) => void;
  onSelectSupportLang: (lang: SupportLanguage) => void;
}

const LEVELS: EuskaraLevelId[] = ['hasiberriak', 'esploratzaileak', 'bidelariak'];

export const EuskaraHomeView: React.FC<EuskaraHomeViewProps> = ({
  progress,
  onNavigate,
  onLaunchGame,
  onSelectLevel,
  onSelectSupportLang,
}) => {
  const todayKey = getTodayDateKey();
  const dailyChallenge = useMemo(() => generateEuskaraDailyChallenge(todayKey), [todayKey]);
  const dailyCompleted = progress.completedDailyDates.includes(todayKey);
  const levelInfo = getEuskaraLevelInfo(progress.xp);
  const lang = progress.supportLanguage;

  const proverb = useMemo(() => {
    const dayIndex = todayKey
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return BASQUE_PROVERBS[dayIndex % BASQUE_PROVERBS.length];
  }, [todayKey]);

  const activeLevelMeta = LEVEL_METADATA[progress.selectedLevel];

  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const studioCards = [
    {
      id: 'hitz-ehiza',
      eyebrow: t('Hiztegia · 60 hitz', 'Vocabulario · 60 palabras', 'Vocabulary · 60 words'),
      title: 'Hitz-Ehiza',
      desc: t(
        'Eguneroko hitzak, natura, merkatua eta kultura entzumenarekin praktikatzeko.',
        'Practica vocabulario cotidiano, naturaleza, mercado y cultura con pronunciación.',
        'Practice everyday vocabulary, nature, food, and culture with spoken audio.'
      ),
      meta: `${progress.masteredVocabIds.length} / ${VOCABULARY_BANK.length}`,
      icon: Gamepad2,
      action: () => onLaunchGame('hitz-ehiza'),
    },
    {
      id: 'esaldi-eraikitzailea',
      eyebrow: t('Sintaxia · SOV ordena', 'Sintaxis · Orden SOV', 'Syntax · SOV order'),
      title: 'Esaldi-Eraikitzailea',
      desc: t(
        'Ordenatu hitzak euskarazko esaldi naturalak sortzeko, aditza amaieran jarriz.',
        'Ordena piezas para construir frases naturales en euskera colocando el verbo al final.',
        'Arrange word tiles into authentic Basque sentences with the verb at the end.'
      ),
      meta: `${progress.sentencesBuilt} ${t('esaldi', 'frases', 'built')}`,
      icon: Languages,
      action: () => onLaunchGame('esaldi-eraikitzailea'),
    },
    {
      id: 'tailerra',
      eyebrow: t('Gramatika bizia', 'Gramática interactiva', 'Interactive grammar'),
      title: 'Deklinabide-Tailerra',
      desc: t(
        'Konbinatu oinak eta atzizkiak (-a, -k, -an, -ra, -tik, -rekin) eta arakatu aditz-taula.',
        'Combina raíces y sufijos (-a, -k, -an, -ra, -tik, -rekin) y explora los verbos clave.',
        'Combine stems and suffixes (-a, -k, -an, -ra, -tik, -rekin) and explore core verbs.'
      ),
      meta: t('6 kasu · 6 aditz-lerro', '6 casos · Tabla verbal', '6 cases · Verb matrix'),
      icon: Sliders,
      action: () => onNavigate('tailerra'),
    },
    {
      id: 'irakurmena',
      eyebrow: t('Irakurketa eta ulermena', 'Lectura comprensiva', 'Reading comprehension'),
      title: 'Irakurmen-Txokoa',
      desc: t(
        'Ipuin laburrak glosario elkarreragilearekin: sakatu edozein hitz esanahia ikusteko.',
        'Relatos breves con glosario interactivo: pulsa cualquier palabra destacada al leer.',
        'Short stories with inline interactive glossary cards and comprehension checks.'
      ),
      meta: `${progress.completedReadingIds.length} / ${READING_PASSAGES.length}`,
      icon: BookOpen,
      action: () => onNavigate('irakurmena'),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {/* Editorial Hero */}
      <section className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-xs">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
                  Euskara Batua · {activeLevelMeta.code} · {activeLevelMeta.labelEu}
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
                          ? 'bg-emerald-600 text-white shadow-xs'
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
                    'Ongi etorri Euskara Gunera',
                    'Euskara Gunea: aprende euskera jugando y creando',
                    'Euskara Gunea: learn Basque by building and reading'
                  )}
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                  {t(
                    'Ikasi hiztegia, eraiki esaldiak, ulertu deklinabidea modu bisualean eta gozatu irakurmen laburrekin zure erritmoan.',
                    'Domina vocabulario vivo, construye frases en orden SOV, experimenta con declinaciones en vivo y practica con lecturas breves.',
                    'Build practical vocabulary, craft SOV sentences, explore Basque declensions interactively, and read short cultural stories.'
                  )}
                </p>
              </div>

              {/* Level Selector */}
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-zinc-500">
                  {t('Zure ibilbide-maila', 'Tu itinerario activo', 'Active learning track')}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {LEVELS.map((lvl) => {
                    const meta = LEVEL_METADATA[lvl];
                    const selected = progress.selectedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onSelectLevel(lvl)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                          selected
                            ? 'border-emerald-600 bg-emerald-50/80 text-emerald-950 shadow-xs'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold">{meta.labelEu}</span>
                          <span className="font-mono text-[11px] font-semibold text-emerald-700">
                            {meta.code}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                          {lang === 'en' ? meta.labelEn : meta.labelEs}
                        </p>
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
                  onClick={() => onLaunchGame('eguneko-erronka')}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {dailyCompleted
                      ? t('Errepikatu eguneko erronka', 'Repetir reto diario', 'Replay daily challenge')
                      : t('Hasi eguneko erronka', 'Empezar reto diario', 'Start daily challenge')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('ibilbidea')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:border-emerald-300 hover:text-emerald-800"
                >
                  <Compass className="h-4 w-4 text-emerald-600" />
                  <span>
                    {t('Ikusi ibilbidea', 'Ver ruta (9 unidades)', 'Explore 9 units')}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-zinc-600 tabular-nums">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <Flame className="h-4 w-4" />
                  {progress.dailyStreak}{' '}
                  {t(
                    'egun',
                    progress.dailyStreak === 1 ? 'día' : 'días',
                    progress.dailyStreak === 1 ? 'day' : 'days'
                  )}
                </span>
                <span>
                  {progress.completedUnitIds.length}/{CURRICULUM_UNITS.length}{' '}
                  {t('ikasgai', 'unidades', 'units')}
                </span>
              </div>
            </div>
          </div>

          {/* Right Hero Illustration */}
          <div className="relative min-h-[220px] bg-emerald-950 lg:col-span-5">
            <img
              src={EUSKARA_ASSETS.hero}
              alt="Euskara Gunea — Txoko eta paisaia euskalduna"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-zinc-950/15 to-transparent" />
            <div className="absolute right-4 bottom-4 left-4 rounded-xl bg-white/95 p-3.5 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-800">
                <span>
                  {t(levelInfo.titleEu, levelInfo.titleEs, levelInfo.titleEn)}
                </span>
                <span className="font-mono text-emerald-700 tabular-nums">
                  Lv. {levelInfo.level} · {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Challenge Banner */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              {dailyCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <Sparkles className="h-4 w-4 text-emerald-600" />
              )}
              <span>
                {dailyCompleted
                  ? t('Gaurko erronka osatuta', 'Reto de hoy completado', 'Today’s challenge completed')
                  : t('Eguneko Erronka · 4 urrats', 'Reto Diario · 4 pasos', 'Daily Challenge · 4 steps')}
              </span>
              <span className="text-emerald-600">·</span>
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
            onClick={() => onLaunchGame('eguneko-erronka')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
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

      {/* 4 Core Studio Areas */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
              {t('Ikaskuntza-guneak', 'Áreas interactivas', 'Learning studios')}
            </p>
            <h2 className="font-display text-xl font-bold text-zinc-900">
              {t(
                'Aukeratu nola praktikatu gaur',
                'Elige cómo practicar euskera hoy',
                'Choose how to practice today'
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jolasak')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            {t('Jolas guztiak →', 'Todos los juegos →', 'All games →')}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {studioCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.action}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-all hover:border-emerald-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-700">
                      {card.eyebrow}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-zinc-900 group-hover:text-emerald-800">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-semibold">
                  <span className="text-zinc-500 tabular-nums">{card.meta}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 group-hover:translate-x-0.5 transition-transform">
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
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 sm:self-center"
          >
            <Volume2 className="h-4 w-4 text-emerald-600" />
            <span>{t('Entzun', 'Escuchar', 'Listen')}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
