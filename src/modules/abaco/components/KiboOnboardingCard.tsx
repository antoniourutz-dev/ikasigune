import { useState } from 'react';
import { getCampusAgeBand, getCampusName } from '../../../campus/sharedProfile';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Gamepad2,
  Music,
  PawPrint,
  Rocket,
  Sparkles,
  Trophy,
  Utensils,
  X,
} from 'lucide-react';
import { gameSfx } from '../game/soundFx';
import { AgeTrackId } from '../math/curriculum';
import { InterestId } from '../math/interests';
import { CompanionId, getDefaultCompanionForTrack } from '../math/stageTheme';
import { KiboAvatar } from './KiboAvatar';

interface KiboOnboardingCardProps {
  initialName: string;
  initialTrack: AgeTrackId;
  initialInterest: InterestId;
  onComplete: (payload: {
    studentName: string;
    trackId: AgeTrackId;
    interestId: InterestId;
  }) => void;
  onSkip: () => void;
}

const STAGE_CHOICES: {
  trackId: AgeTrackId;
  companionId: CompanionId;
  ageLabel: string;
  title: string;
  subtitle: string;
  accentHex: string;
  selectedClasses: string;
}[] = [
  {
    trackId: 'exploradores',
    companionId: 'kibo-mini',
    ageLabel: '8–10 años',
    title: 'Exploradores',
    subtitle: 'Tablas, fracciones, Isla de los Números y 6 videojuegos 2D',
    accentHex: '#EA580C',
    selectedClasses: 'border-[#C2410C] bg-[#FFF7ED] ring-2 ring-orange-100',
  },
  {
    trackId: 'constructores',
    companionId: 'kibo-taller',
    ageLabel: '11–13 años',
    title: 'Constructores',
    subtitle: 'Enteros, ecuaciones, Ciudadela del Taller y 6 videojuegos 2D',
    accentHex: '#0F766E',
    selectedClasses: 'border-[#0F766E] bg-teal-50/70 ring-2 ring-teal-100',
  },
  {
    trackId: 'estrategas',
    companionId: 'kibo-pro',
    ageLabel: '14–16 años',
    title: 'Estrategas',
    subtitle: 'Funciones, trigonometría, modelización y laboratorios avanzados',
    accentHex: '#2563EB',
    selectedClasses: 'border-[#2563EB] bg-blue-50/70 ring-2 ring-blue-100',
  },
];

const KID_INTERESTS: {
  id: InterestId;
  label: string;
  icon: 'games' | 'sports' | 'animals' | 'space' | 'music' | 'cooking' | 'varied';
}[] = [
  { id: 'videojuegos', label: 'Videojuegos', icon: 'games' },
  { id: 'futbol', label: 'Fútbol y deportes', icon: 'sports' },
  { id: 'animales', label: 'Animales', icon: 'animals' },
  { id: 'astronomia', label: 'Espacio y planetas', icon: 'space' },
  { id: 'musica', label: 'Música y ritmo', icon: 'music' },
  { id: 'cocina', label: 'Cocina y recetas', icon: 'cooking' },
  { id: 'variado', label: 'Sorpréndeme (variado)', icon: 'varied' },
];

function InterestChoiceIcon({
  icon,
  className,
}: {
  icon: (typeof KID_INTERESTS)[number]['icon'];
  className?: string;
}) {
  switch (icon) {
    case 'games':
      return <Gamepad2 className={className} aria-hidden="true" />;
    case 'sports':
      return <Trophy className={className} aria-hidden="true" />;
    case 'animals':
      return <PawPrint className={className} aria-hidden="true" />;
    case 'space':
      return <Rocket className={className} aria-hidden="true" />;
    case 'music':
      return <Music className={className} aria-hidden="true" />;
    case 'cooking':
      return <Utensils className={className} aria-hidden="true" />;
    default:
      return <Compass className={className} aria-hidden="true" />;
  }
}

export function KiboOnboardingCard({
  initialName,
  initialTrack,
  initialInterest,
  onComplete,
  onSkip,
}: KiboOnboardingCardProps) {
  // Name and age are asked once on the campus; skip the steps it already answered.
  const [steps] = useState<Array<1 | 2 | 3>>(() => {
    const known = { name: Boolean(getCampusName()), age: Boolean(getCampusAgeBand()) };
    return ([1, 2, 3] as const).filter(
      (s) => !(s === 1 && known.name) && !(s === 2 && known.age)
    );
  });
  const [step, setStep] = useState<1 | 2 | 3>(steps[0]);
  const stepIndex = steps.indexOf(step);
  const previousStep = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const goNext = () => {
    const next = steps[stepIndex + 1];
    if (next) setStep(next);
  };
  const [nameInput, setNameInput] = useState(
    initialName && initialName !== 'Estudiante' ? initialName : ''
  );
  const [selectedTrack, setSelectedTrack] = useState<AgeTrackId>(initialTrack);
  const [selectedInterest, setSelectedInterest] = useState<InterestId>(initialInterest);

  const previewCompanion = getDefaultCompanionForTrack(selectedTrack);
  const displayName = nameInput.trim();

  const handleFinish = () => {
    gameSfx.victory(true);
    onComplete({
      studentName: displayName || 'Estudiante',
      trackId: selectedTrack,
      interestId: selectedInterest,
    });
  };

  return (
    <section
      aria-label="Bienvenida guiada de 30 segundos con Ku"
      className="bg-white border-2 border-[#FDBA74] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5"
    >
      {/* Top Bar: Step Indicator + Skip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <KiboAvatar
            companionId={previewCompanion}
            mood={step === 3 ? 'celebrate' : 'happy'}
            size="md"
            surfaceBgClass="bg-[#FFFBF2]"
          />
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#C2410C]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bienvenida con Ku · Paso {stepIndex + 1} de {steps.length}</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              {step === 1 && 'Soy Ku, tu guardián de las matemáticas. ¿Cómo te llamas?'}
              {step === 2 &&
                `${displayName ? `¡Encantado, ${displayName}! ` : ''}Elige la etapa que mejor encaje contigo`}
              {step === 3 &&
                `${displayName ? `Último toque, ${displayName}: ` : ''}¿Qué tema te mola más?`}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((dot, dotIndex) => (
              <span
                key={dot}
                className={`h-2 rounded-full transition-all ${
                  dot === step
                    ? 'w-6 bg-[#C2410C]'
                    : dotIndex < stepIndex
                    ? 'w-2 bg-emerald-500'
                    : 'w-2 bg-slate-200'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            Saltar
          </button>
        </div>
      </div>

      {/* Step 1: Friendly Name */}
      {step === 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <label htmlFor="onboarding-kibo-name" className="sr-only">
            Tu nombre o apodo
          </label>
          <input
            id="onboarding-kibo-name"
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                gameSfx.step(true);
                goNext();
              }
            }}
            placeholder="Escribe tu nombre o apodo (ej. Leo, Sofía)..."
            maxLength={24}
            className="flex-1 px-4 py-3 text-sm sm:text-base font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#2563EB]"
          />
          <button
            type="button"
            onClick={() => {
              gameSfx.step(true);
              goNext();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap shrink-0"
          >
            {displayName ? `Seguir como ${displayName}` : 'Continuar'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Step 2: Age-adapted learning path; one guardian throughout. */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {STAGE_CHOICES.map((stage) => {
              const active = selectedTrack === stage.trackId;
              return (
                <button
                  key={stage.trackId}
                  type="button"
                  onClick={() => {
                    gameSfx.step(true);
                    setSelectedTrack(stage.trackId);
                  }}
                  aria-pressed={active}
                  className={`text-left rounded-xl p-3.5 border-2 transition-all flex items-center gap-3 ${
                    active
                      ? stage.selectedClasses
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50" style={{ color: stage.accentHex }}>
                    {active ? <Check className="h-5 w-5" aria-hidden="true" /> : <Compass className="h-5 w-5" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div
                      className="text-xs font-bold"
                      style={{ color: stage.accentHex }}
                    >
                      {stage.ageLabel}
                    </div>
                    <div className="font-display text-sm font-bold text-slate-900 truncate">
                      {stage.title}
                    </div>
                    <div className="text-[11px] text-slate-600 leading-snug line-clamp-2">
                      {stage.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => previousStep && setStep(previousStep)}
              hidden={!previousStep}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Atrás
            </button>
            <button
              type="button"
              onClick={() => {
                gameSfx.step(true);
                goNext();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap shrink-0"
            >
              Elegir mi tema favorito
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Favorite Interest Theme */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {KID_INTERESTS.map((item) => {
              const active = selectedInterest === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    gameSfx.step(true);
                    setSelectedInterest(item.id);
                  }}
                  aria-pressed={active}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all text-left ${
                    active
                      ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8] shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <InterestChoiceIcon icon={item.icon} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {active && <Check className="w-3.5 h-3.5 ml-auto shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => previousStep && setStep(previousStep)}
              hidden={!previousStep}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              {previousStep === 2 ? 'Cambiar edad' : 'Atrás'}
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#047857] hover:bg-[#047857] border-b-[3px] border-[#065F46] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              ¡Listo, a jugar con Ku!
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
