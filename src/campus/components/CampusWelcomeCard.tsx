import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CAMPUS_UI_CLASSES } from '../designTokens';
import type { CampusAgeBand, CampusCopy } from '../i18n';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';

const AGE_BANDS: CampusAgeBand[] = ['8-10', '11-13', '14+'];

interface CampusWelcomeCardProps {
  copy: CampusCopy;
  initialName?: string;
  initialAgeBand?: CampusAgeBand;
  onSave: (profile: { displayName: string; ageBand?: CampusAgeBand }) => void;
  onSkip: () => void;
}

/**
 * The only place where IkasiGune asks for the learner's name and age.
 * Subjects read the saved profile instead of asking again.
 */
export function CampusWelcomeCard({
  copy,
  initialName,
  initialAgeBand,
  onSave,
  onSkip,
}: CampusWelcomeCardProps) {
  const [name, setName] = useState(initialName ?? '');
  const [ageBand, setAgeBand] = useState<CampusAgeBand | undefined>(initialAgeBand);
  const trimmed = name.trim();
  const t = copy.welcome;

  const submit = () => {
    if (!trimmed) return;
    onSave({ displayName: trimmed, ageBand });
  };

  return (
    <section
      aria-labelledby="campus-welcome-title"
      className={`${CAMPUS_UI_CLASSES.surfaceCard} space-y-5 border-indigo-200 p-5 sm:p-6 dark:border-indigo-900`}
    >
      <div className="flex items-start gap-4">
        <GuardianAvatar guardian="kimu" size={72} mood="wave" eager />
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t.kicker}
          </p>
          <h2
            id="campus-welcome-title"
            className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-white"
          >
            {t.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.body}</p>
        </div>
      </div>

      <form
        className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="campus-welcome-name"
              className="text-sm font-semibold text-slate-800 dark:text-slate-100"
            >
              {t.nameLabel}
            </label>
            <input
              id="campus-welcome-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t.namePlaceholder}
              maxLength={24}
              autoComplete="nickname"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t.ageLabel}
            </legend>
            <div className="flex flex-wrap gap-2">
              {AGE_BANDS.map((band) => {
                const active = ageBand === band;
                return (
                  <button
                    key={band}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAgeBand(band)}
                    className={`${CAMPUS_UI_CLASSES.buttonBase} ${
                      active ? CAMPUS_UI_CLASSES.buttonPrimary : CAMPUS_UI_CLASSES.buttonSecondary
                    }`}
                  >
                    {t.ageOptions[band]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="flex items-end gap-2 md:flex-col md:items-stretch md:justify-end">
          <button
            type="submit"
            disabled={!trimmed}
            className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {t.save}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onSkip}
            className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonGhost}`}
          >
            {t.skip}
          </button>
        </div>
      </form>
    </section>
  );
}
