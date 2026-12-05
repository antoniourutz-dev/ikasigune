import { useState } from 'react';
import { Hand, Lightbulb, Sparkles } from 'lucide-react';
import type { CampusLanguage } from '../campus/i18n';
import { GUARDIANS, type GuardianId, type GuardianMood } from './guardianCatalog';

const COPY = {
  es: { label: 'Gestos', wave: 'Saludar', thinking: 'Pensar juntos', celebrate: 'Celebrar',
    messages: { wave: '¡Kaixo! Vamos a descubrir algo juntos.', thinking: 'Mira con calma: divide el reto en pequeños pasos.', celebrate: '¡Celebremos tu esfuerzo y tus descubrimientos!' } },
  eu: { label: 'Keinuak', wave: 'Agurtu', thinking: 'Elkarrekin pentsatu', celebrate: 'Ospatu',
    messages: { wave: 'Kaixo! Zerbait berria aurkituko dugu elkarrekin.', thinking: 'Begiratu lasai: banatu erronka pauso txikitan.', celebrate: 'Ospa ditzagun zure ahalegina eta aurkikuntzak!' } },
  en: { label: 'Gestures', wave: 'Say hello', thinking: 'Think together', celebrate: 'Celebrate',
    messages: { wave: 'Kaixo! Let’s discover something together.', thinking: 'Take your time: break the challenge into small steps.', celebrate: 'Let’s celebrate your effort and discoveries!' } },
};

export function useGuardianGesture() {
  const [gesture, setGesture] = useState<{ mood: GuardianMood; revision: number }>({ mood: 'idle', revision: 0 });
  return { ...gesture, onGesture: (mood: GuardianMood) => setGesture(g => ({ mood, revision: g.revision + 1 })) };
}

/** Local, optional gestures: no automatic speech, XP or persistent progress changes. */
export function GuardianGestures({ guardian, language, mood, onGesture }: {
  guardian: GuardianId; language: CampusLanguage; mood: GuardianMood; onGesture: (mood: GuardianMood) => void;
}) {
  const copy = COPY[language];
  const options = [ { mood: 'wave', Icon: Hand }, { mood: 'thinking', Icon: Lightbulb }, { mood: 'celebrate', Icon: Sparkles } ] as const;
  const message = mood === 'wave' || mood === 'thinking' || mood === 'celebrate' ? copy.messages[mood] : '';
  return (
    <div className="min-w-0 space-y-2">
      <div role="group" aria-label={`${copy.label} · ${GUARDIANS[guardian].name}`} className="flex flex-wrap gap-2">
        {options.map(({ mood: option, Icon }) => (
          <button key={option} type="button" aria-pressed={mood === option} onClick={() => onGesture(option)}
            className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-xl border border-current/20 bg-white/70 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800 aria-pressed:ring-2 aria-pressed:ring-current">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />{copy[option]}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-[2.5rem] text-xs leading-relaxed text-slate-600 dark:text-slate-300">{message}</p>
    </div>
  );
}
