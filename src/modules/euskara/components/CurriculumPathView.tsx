import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CURRICULUM_UNITS, LEVEL_METADATA } from '../data/vocabulary';
import { speakBasqueText } from '../logic/soundFx';
import type {
  CurriculumUnit,
  EuskaraChapterId,
  EuskaraLevelId,
  EuskaraProgress,
} from '../types';

interface CurriculumPathViewProps {
  progress: EuskaraProgress;
  onCompleteUnit: (unit: CurriculumUnit) => void;
  onLaunchChapter: (chapter: EuskaraChapterId, category?: CurriculumUnit['category']) => void;
}

const CHAPTER_LABELS: Record<EuskaraChapterId, string> = {
  'portu-hitzak': 'Portuko Hitz-Ehiza',
  'kaia-zubia': 'Kaiako Zubia (2D)',
  'azoka-bikoteak': 'Azokako Bikoteak (Memory)',
  'baso-zopa': 'Basoko Hitz-Zopa',
  'erreka-aditzak': 'Errekako Harriak (2D)',
  'baserri-esaldiak': 'Baserriko Esaldiak (SOV)',
  'bertso-errima': 'Bertso-Oholtza (B2)',
  'plaza-konektoreak': 'Konektore-Labirintoa (B2)',
  'erloju-tximista': 'Tximista 60s Arcade',
  'ega-berridazketa': 'EGA Berridazketa Forja (C1)',
  'esapide-dorrea': 'Esapideen Dorrea (C1)',
  'aditz-gailurra': 'Aditz-Gailurra (C1)',
};

export const CurriculumPathView: React.FC<CurriculumPathViewProps> = ({
  progress,
  onCompleteUnit,
  onLaunchChapter,
}) => {
  const [levelFilter, setLevelFilter] = useState<EuskaraLevelId | 'all'>('all');
  const [expandedUnitId, setExpandedUnitId] = useState<string>(CURRICULUM_UNITS[0].id);

  const lang = progress.supportLanguage;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const filteredUnits =
    levelFilter === 'all'
      ? CURRICULUM_UNITS
      : CURRICULUM_UNITS.filter((u) => u.level === levelFilter);

  const completedCount = progress.completedUnitIds.length;
  const percent = Math.round((completedCount / CURRICULUM_UNITS.length) * 100);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
            {t('Ikaskuntza-ibilbidea · A1 → C1 (EGA)', 'Ruta de aprendizaje · A1 → C1 (EGA)', 'Learning pathway · A1 → C1 (EGA)')}
          </p>
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {t('Euskara Ibilbidea (E01 – E15)', 'Ruta de Euskera (E01 – E15)', 'Basque Curriculum (E01 – E15)')}
          </h1>
          <p className="text-sm text-zinc-600">
            {t(
              'Hasiberrietatik C1/EGA mailaraino: gako gramatikalak, adibide entzungarriak eta munduetako jolas-kapitulu lotuak.',
              'Desde los primeros saludos hasta nivel C1/EGA: claves gramaticales, ejemplos con audio y su capítulo jugable.',
              'From beginner basics to C1/EGA mastery: clear grammar essentials, spoken examples, and linked adventure chapters.'
            )}
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-right">
          <div className="text-xs font-semibold text-emerald-800 tabular-nums">
            {completedCount} / {CURRICULUM_UNITS.length} {t('osatuta', 'completadas', 'completed')}
          </div>
          <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-emerald-200">
            <div
              className="h-full rounded-full bg-emerald-700 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: t(`Guztiak (${CURRICULUM_UNITS.length})`, `Todas (${CURRICULUM_UNITS.length})`, `All (${CURRICULUM_UNITS.length})`) },
            { id: 'hasiberriak', label: 'Hasiberriak · A1' },
            { id: 'esploratzaileak', label: 'Esploratzaileak · A2' },
            { id: 'bidelariak', label: 'Bidelariak · B1' },
            { id: 'adituak', label: 'Adituak · B2' },
            { id: 'maisuak', label: 'Maisuak · C1' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setLevelFilter(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              levelFilter === tab.id
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Units List */}
      <div className="space-y-3">
        {filteredUnits.map((unit) => {
          const isCompleted = progress.completedUnitIds.includes(unit.id);
          const isExpanded = expandedUnitId === unit.id;
          const levelMeta = LEVEL_METADATA[unit.level];

          return (
            <article
              key={unit.id}
              className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                isExpanded ? 'border-emerald-300 shadow-xs' : 'border-zinc-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedUnitId(isExpanded ? '' : unit.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-zinc-50/60"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                      isCompleted
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : unit.code}
                  </span>
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-zinc-500">
                      {unit.code} · {levelMeta.labelEu} ({levelMeta.code})
                      {isCompleted && (
                        <span className="ml-2 text-emerald-700">
                          · {t('Osatuta', 'Completada', 'Completed')}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-zinc-900">
                      {unit.titleEu}
                      {lang !== 'eu' && (
                        <span className="ml-2 font-sans text-sm font-medium text-zinc-500">
                          — {lang === 'en' ? unit.titleEn : unit.titleEs}
                        </span>
                      )}
                    </h2>
                    <p className="text-sm text-zinc-600">
                      {t(unit.summaryEu, unit.summaryEs, unit.summaryEn)}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-zinc-500 dark:text-zinc-400">
                  {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </span>
              </button>

              {isExpanded && (
                <div className="space-y-5 border-t border-zinc-100 bg-zinc-50/40 p-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    {/* Key grammar points */}
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                        {t('Gako nagusiak', 'Claves de la unidad', 'Key concepts')}
                      </h3>
                      <ul className="space-y-2">
                        {unit.keyPoints.map((kp, idx) => (
                          <li
                            key={idx}
                            className="rounded-xl border border-zinc-200/80 bg-white p-3 text-sm"
                          >
                            <div className="font-semibold text-zinc-900">{kp.eu}</div>
                            {lang !== 'eu' && (
                              <div className="mt-0.5 text-xs text-zinc-600">
                                {lang === 'en' ? kp.en : kp.es}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Interactive spoken examples */}
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                        {t('Adibide biziak (sakatu entzuteko)', 'Ejemplos vivos (pulsa para oír)', 'Spoken examples (tap to hear)')}
                      </h3>
                      <div className="space-y-2">
                        {unit.examples.map((ex, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => speakBasqueText(ex.eu, progress.soundEnabled)}
                            className="flex w-full items-start justify-between gap-3 rounded-xl border border-zinc-200/80 bg-white p-3 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
                          >
                            <div>
                              <div className="text-sm font-semibold text-zinc-900">{ex.eu}</div>
                              {lang !== 'eu' && (
                                <div className="mt-0.5 text-xs text-zinc-600">
                                  {lang === 'en' ? ex.en : ex.es}
                                </div>
                              )}
                            </div>
                            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Unit Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 pt-4">
                    <button
                      type="button"
                      onClick={() => onLaunchChapter(unit.recommendedChapter, unit.category)}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                    >
                      <Gamepad2 className="h-4 w-4" />
                      <span>
                        {t('Praktikatu:', 'Practicar en', 'Practice in')}{' '}
                        {CHAPTER_LABELS[unit.recommendedChapter]}
                      </span>
                    </button>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        {t('Ikasgaia osatuta (+25 XP)', 'Unidad completada (+25 XP)', 'Unit completed (+25 XP)')}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteUnit(unit)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {t('Markatu ikasita (+25 XP)', 'Marcar como completada (+25 XP)', 'Mark completed (+25 XP)')}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
