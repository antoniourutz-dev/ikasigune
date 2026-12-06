import React, { useEffect, useState } from 'react';
import { getCampusName } from '../../../campus/sharedProfile';
import { ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { EUSKARA_COMPANIONS } from '../data/companions';
import { LEVEL_METADATA } from '../data/vocabulary';
import { euskaraSfx } from '../logic/soundFx';
import type {
  EuskaraCompanionId,
  EuskaraLevelId,
  EuskaraProgress,
  SupportLanguage,
} from '../types';
import { EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';

interface EuskaraOnboardingCardProps {
  progress: EuskaraProgress;
  onComplete: (setup: {
    studentName: string;
    selectedCompanion: EuskaraCompanionId;
    selectedLevel: EuskaraLevelId;
    supportLanguage: SupportLanguage;
  }) => void;
  onDismiss: () => void;
}

const LEVELS: EuskaraLevelId[] = [
  'hasiberriak',
  'esploratzaileak',
  'bidelariak',
  'adituak',
  'maisuak',
];

export const EuskaraOnboardingCard: React.FC<EuskaraOnboardingCardProps> = ({
  progress,
  onComplete,
  onDismiss,
}) => {
  // The name is asked once on the campus: skip that step when it is already known.
  const [nameKnown] = useState(() => Boolean(getCampusName()));
  const firstStep: 1 | 2 = nameKnown ? 2 : 1;
  const totalSteps = nameKnown ? 2 : 3;
  const [step, setStep] = useState<1 | 2 | 3>(firstStep);
  const stepNumber = step - firstStep + 1;
  const [name, setName] = useState(
    progress.studentName === 'Ikaslea' ? '' : progress.studentName
  );
  const [companionId, setCompanionId] = useState<EuskaraCompanionId>(
    progress.selectedCompanion
  );
  const [level, setLevel] = useState<EuskaraLevelId>(progress.selectedLevel);
  // Euskara Gunea has its own language choice and starts in Basque.
  const [lang, setLang] = useState<SupportLanguage>(progress.supportLanguage);
  // Follow the selector in the Euskara Gunea top bar.
  useEffect(() => setLang(progress.supportLanguage), [progress.supportLanguage]);

  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const finish = () => {
    euskaraSfx.correct(progress.soundEnabled);
    onComplete({
      studentName: name.trim() || 'Ikaslea',
      selectedCompanion: companionId,
      selectedLevel: level,
      supportLanguage: lang,
    });
  };

  return (
    <section className="rounded-2xl border border-[#CCE6E7] bg-gradient-to-br from-[#EBF6F6] via-white to-[#F4F9F9] p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <EuskaraCompanionAvatar companionId={companionId} size="md" />
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#0B636A] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#0F7E86]" />
              <span>
                {t(
                  `Hitzen ibaia · Bira · ${stepNumber}/${totalSteps} urratsa`,
                  `El río de las palabras · Bira · Paso ${stepNumber} de ${totalSteps}`,
                  `The River of Words · Bira · Step ${stepNumber} of ${totalSteps}`
                )}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-zinc-900">
              {step === 1 &&
                t('Nola duzu izena?', '¿Cómo quieres que te saludemos?', 'What should we call you?')}
              {step === 2 &&
                t(
                  'Nola ikasi nahi duzu Birarekin?',
                  '¿Cómo quieres aprender con Bira?',
                  'How would you like to learn with Bira?'
                )}
              {step === 3 &&
                t(
                  'Zein mailatan hasi nahi duzu?',
                  'Elige tu nivel CEFR (A1 → C1) y modo de idioma',
                  'Choose your CEFR level (A1 → C1) & language mode'
                )}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('Saltatu', 'Omitir', 'Skip')}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
        >
          <span>{t('Saltatu', 'Omitir', 'Skip')}</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Step 1: Name */}
      {step === 1 && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            aria-label={t('Zure izena', 'Tu nombre', 'Your name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={28}
            placeholder={t('Adib. Ane, Jon, Irati...', 'Ej. Ane, Jon, Irati...', 'e.g. Ane, Jon, Irati...')}
            className="w-full max-w-xs rounded-xl border border-[#CCE6E7] bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 focus:border-[#0F7E86] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              euskaraSfx.tap(progress.soundEnabled);
              setStep(2);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0B636A]"
          >
            <span>{t('Jarraitu', 'Siguiente', 'Next')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Step 2: Choose a coaching style, keeping the saved profile IDs. */}
      {step === 2 && (
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {EUSKARA_COMPANIONS.map((comp) => {
              const selected = comp.id === companionId;
              return (
                <button
                  key={comp.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    euskaraSfx.tap(progress.soundEnabled);
                    setCompanionId(comp.id);
                  }}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-all ${
                    selected
                      ? 'border-[#0F7E86] bg-white shadow-sm'
                      : 'border-zinc-200 bg-white/80 hover:border-[#94CDD1]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display text-sm font-bold text-zinc-900">
                        {t(comp.styleEu, comp.styleEs, comp.styleEn)}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[#0B636A]">
                        {comp.affinityLabel}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-zinc-600 line-clamp-2">
                      {t(comp.roleEu, comp.roleEs, comp.roleEn)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              hidden={nameKnown}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-800"
            >
              ← {t('Atzera', 'Atrás', 'Back')}
            </button>
            <button
              type="button"
              onClick={() => {
                euskaraSfx.tap(progress.soundEnabled);
                setStep(3);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0B636A]"
            >
              <span>{t('Jarraitu', 'Siguiente', 'Next')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Level & Language */}
      {step === 3 && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((lvl) => {
              const meta = LEVEL_METADATA[lvl];
              const active = lvl === level;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    euskaraSfx.tap(progress.soundEnabled);
                    setLevel(lvl);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                    active
                      ? 'border-[#0F7E86] bg-[#0F7E86] text-white shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-[#94CDD1]'
                  }`}
                >
                  <span className="font-mono">{meta.code}</span>
                  <span>{meta.labelEu.replace(/\s*·\s*C1$/, '')}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-0.5 text-xs font-bold">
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
                  onClick={() => setLang(opt.id)}
                  className={`rounded-lg px-2.5 py-1.5 transition-colors ${
                    lang === opt.id ? 'bg-[#0F7E86] text-white' : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-800"
              >
                ← {t('Atzera', 'Atrás', 'Back')}
              </button>
              <button
                type="button"
                onClick={finish}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0B636A]"
              >
                <Check className="h-4 w-4" />
                <span>{t('Hasi abentura!', '¡Empezar aventura!', 'Start adventure!')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
