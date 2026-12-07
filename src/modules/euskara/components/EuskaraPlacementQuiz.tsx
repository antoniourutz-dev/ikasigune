import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Sparkles, X } from 'lucide-react';
import { LEVEL_METADATA } from '../data/vocabulary';
import {
  EUSKARA_PLACEMENT_QUESTIONS,
  evaluatePlacementDiagnostic,
  type PlacementDiagnosticResult,
} from '../logic/placementEngine';
import { euskaraSfx } from '../logic/soundFx';
import type { EuskaraLevelId, SupportLanguage } from '../types';

interface EuskaraPlacementQuizProps {
  open: boolean;
  supportLanguage: SupportLanguage;
  soundEnabled: boolean;
  onApplyLevel: (level: EuskaraLevelId) => void;
  onClose: () => void;
}

export const EuskaraPlacementQuiz: React.FC<EuskaraPlacementQuizProps> = ({
  open,
  supportLanguage,
  soundEnabled,
  onApplyLevel,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<PlacementDiagnosticResult | null>(null);

  const t = (eu: string, es: string, en: string) =>
    supportLanguage === 'eu' ? eu : supportLanguage === 'en' ? en : es;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const total = EUSKARA_PLACEMENT_QUESTIONS.length;
  const currentQ = EUSKARA_PLACEMENT_QUESTIONS[stepIndex];

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQ) return;
    euskaraSfx.tap(soundEnabled);
    const nextAnswers = { ...answers, [currentQ.id]: optionIndex };
    setAnswers(nextAnswers);

    if (stepIndex + 1 < total) {
      setStepIndex(stepIndex + 1);
    } else {
      const evaluated = evaluatePlacementDiagnostic(nextAnswers);
      setResult(evaluated);
      euskaraSfx.correct(soundEnabled);
    }
  };

  const handleReset = () => {
    setStepIndex(0);
    setAnswers({});
    setResult(null);
  };

  const recommendedMeta = result ? LEVEL_METADATA[result.recommendedLevel] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="euskara-placement-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50/70 px-5 py-4 dark:border-slate-800 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
              <Compass className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                CEFR A1 → C1 (EGA)
              </p>
              <h2
                id="euskara-placement-title"
                className="font-display text-lg font-bold text-zinc-900 dark:text-white"
              >
                {t('Maila-proba azkarra', 'Test rápido de nivel', 'Quick CEFR Placement Test')}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('Itxi', 'Cerrar', 'Close')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-white hover:text-zinc-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {!result && currentQ ? (
            <div className="space-y-5">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-zinc-600 dark:text-slate-300">
                    {t(
                      `${stepIndex + 1}. galdera / ${total}`,
                      `Pregunta ${stepIndex + 1} de ${total}`,
                      `Question ${stepIndex + 1} of ${total}`
                    )}
                  </span>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {currentQ.cefrCode}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${Math.round(((stepIndex + 1) / total) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Prompt */}
              <div className="space-y-2 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="font-display text-lg font-bold leading-snug text-zinc-950 dark:text-white">
                  {currentQ.promptEu}
                </p>
                {supportLanguage !== 'eu' && (
                  <p className="text-xs font-medium text-zinc-600 dark:text-slate-400">
                    {supportLanguage === 'en' ? currentQ.hintEn : currentQ.hintEs}
                  </p>
                )}
              </div>

              {/* Options */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm font-semibold text-zinc-900 transition-all hover:border-emerald-500 hover:bg-emerald-50/70 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:hover:border-emerald-400 dark:hover:bg-emerald-950/40 cursor-pointer"
                  >
                    <span>{opt}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600 opacity-60" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            result &&
            recommendedMeta && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center dark:border-emerald-800/80 dark:bg-emerald-950/40">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 font-mono text-xs font-bold text-white">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{result.cefrCode}</span>
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-zinc-950 dark:text-white">
                    {t(
                      `Gomendatutako maila: ${recommendedMeta.labelEu}`,
                      `Nivel recomendado: ${recommendedMeta.labelEs}`,
                      `Recommended level: ${recommendedMeta.labelEn}`
                    )}
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-700 dark:text-slate-300">
                    {t(recommendedMeta.descEu, recommendedMeta.descEs, recommendedMeta.descEn)}
                  </p>
                  <p className="mt-2 font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    {result.correctCount}/{result.totalCount}{' '}
                    {t('zuzen', 'aciertos', 'correct')} · {result.weightedScore}/{result.maxWeightedScore} pts
                  </p>
                </div>

                {/* Per-CEFR Band Summary */}
                <div className="grid grid-cols-5 gap-2">
                  {result.bandBreakdown.map((band) => {
                    const full = band.correct === band.total;
                    return (
                      <div
                        key={band.level}
                        className={`rounded-xl border p-2.5 text-center ${
                          full
                            ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300'
                        }`}
                      >
                        <p className="font-mono text-xs font-bold">{band.cefrCode}</p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums">
                          {band.correct}/{band.total}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <p className="rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                  {t(
                    'Maila hau aplikatzean, 4 Munduetako erronkak, jokoak eta hiztegia egokituko dira; BIRA-20 A1 oinarri gidatua beti egongo da eskura errepasatzeko.',
                    'Al aplicar este nivel se calibran los 4 Mundos, los juegos y los ejercicios adaptativos; las misiones guiadas BIRA-20 (A1) siguen disponibles para repasar bases.',
                    'Applying this level calibrates the 4 Worlds, games, and adaptive drills; the guided BIRA-20 (A1) foundations remain available anytime for review.'
                  )}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-zinc-200/80 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Errepikatu proba', 'Repetir test', 'Retake test')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyLevel(result.recommendedLevel);
                      onClose();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t(
                        `Aplikatu ${result.cefrCode} maila`,
                        `Aplicar nivel ${result.cefrCode}`,
                        `Apply ${result.cefrCode} level`
                      )}
                    </span>
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
