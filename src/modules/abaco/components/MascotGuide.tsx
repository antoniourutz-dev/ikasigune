import { useEffect, useState } from 'react';
import {
  Check,
  Crown,
  Hand,
  Heart,
  Lock,
  RefreshCw,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { gameSfx } from '../game/soundFx';
import { AgeTrackId } from '../math/curriculum';
import {
  COMPANION_LIST,
  CompanionId,
  KIBO_ACCESSORIES,
  KIBO_QUICK_RIDDLES,
  KiboAccessoryId,
  MascotMood,
  getCompanionById,
  getKiboFriendshipInfo,
  getKiboHighFiveReaction,
} from '../math/stageTheme';
import { KiboAvatar } from './KiboAvatar';

interface MascotGuideProps {
  companionId: CompanionId;
  mood: MascotMood;
  trackId: AgeTrackId;
  headline: string;
  message: string;
  compact?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  showFriendSwitcher?: boolean;
  onSelectCompanion?: (id: CompanionId) => void;
  // Interactive bonding system (enabled on home strip)
  enableBonding?: boolean;
  soundEnabled?: boolean;
  studentName?: string;
  friendshipPoints?: number;
  highFives?: number;
  riddlesSolved?: number;
  equippedAccessoryId?: KiboAccessoryId;
  unlockedAccessoryIds?: KiboAccessoryId[];
  onHighFive?: () => void;
  onRiddleSolved?: () => void;
  onSelectAccessory?: (accessoryId: KiboAccessoryId) => void;
  onUpdateStudentName?: (name: string) => void;
}

const MOOD_SURFACE: Record<MascotMood, { card: string; avatarBg: string; headline: string }> = {
  happy: {
    card: 'bg-white border-[#DCD9EA]',
    avatarBg: 'bg-[#F0EFF6]',
    headline: 'text-slate-900',
  },
  celebrate: {
    card: 'bg-[#F2F5EA] border-[#DCE4CE]',
    avatarBg: 'bg-[#F2F5EA]',
    headline: 'text-[#2D4417]',
  },
  thinking: {
    card: 'bg-[#FAF3E6] border-[#EBDCB8]',
    avatarBg: 'bg-[#FAF3E6]',
    headline: 'text-[#6B3B0E]',
  },
};

export function MascotGuide({
  companionId,
  mood,
  trackId,
  headline,
  message,
  compact = false,
  actionLabel,
  onAction,
  showFriendSwitcher = false,
  onSelectCompanion,
  enableBonding = false,
  soundEnabled = true,
  studentName = 'Estudiante',
  friendshipPoints = 0,
  highFives = 0,
  riddlesSolved = 0,
  equippedAccessoryId = 'ninguno',
  unlockedAccessoryIds = ['ninguno'],
  onHighFive,
  onRiddleSolved,
  onSelectAccessory,
  onUpdateStudentName,
}: MascotGuideProps) {
  const [highFiveBurst, setHighFiveBurst] = useState(false);
  const [overrideMessage, setOverrideMessage] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<'none' | 'riddle' | 'wardrobe' | 'name'>('none');
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [riddleFeedback, setRiddleFeedback] = useState<{
    status: 'correct' | 'retry';
    text: string;
  } | null>(null);
  const [nameDraft, setNameDraft] = useState(
    studentName && studentName !== 'Estudiante' ? studentName : ''
  );

  // Reset transient override message when companion changes
  useEffect(() => {
    setOverrideMessage(null);
    setRiddleFeedback(null);
    setRiddleIdx(0);
  }, [companionId]);

  const companion = getCompanionById(companionId);
  const effectiveMood: MascotMood =
    highFiveBurst || riddleFeedback?.status === 'correct' ? 'celebrate' : activePanel === 'riddle' ? 'thinking' : mood;

  const friendship = getKiboFriendshipInfo(friendshipPoints);
  const riddles = KIBO_QUICK_RIDDLES[companionId] ?? KIBO_QUICK_RIDDLES['kibo-mini'];
  const currentRiddle = riddles[riddleIdx % riddles.length];
  const equippedAccessory = KIBO_ACCESSORIES.find((a) => a.id === equippedAccessoryId);

  const surface =
    effectiveMood === 'happy'
      ? trackId === 'estrategas'
        ? {
            card: 'bg-white border-slate-200',
            avatarBg: 'bg-[#F8FAFC]',
            headline: 'text-slate-900',
          }
        : trackId === 'constructores'
        ? {
            card: 'bg-white border-slate-200/90',
            avatarBg: 'bg-[#F4F8FC]',
            headline: 'text-slate-900',
          }
        : MOOD_SURFACE.happy
      : MOOD_SURFACE[effectiveMood];

  const handleHighFiveClick = () => {
    if (!onHighFive) return;
    gameSfx.success(soundEnabled);
    const nextCount = highFives + 1;
    onHighFive();
    setHighFiveBurst(true);
    setOverrideMessage(getKiboHighFiveReaction(companionId, nextCount, studentName));
    window.setTimeout(() => setHighFiveBurst(false), 1100);
  };

  const [solvedRiddleIndices, setSolvedRiddleIndices] = useState<number[]>([]);

  const handleAnswerRiddle = (choiceIdx: number) => {
    if (riddleFeedback?.status === 'correct') return;
    const currentIndex = riddleIdx % riddles.length;
    if (choiceIdx === currentRiddle.correctIndex) {
      gameSfx.victory(soundEnabled);
      const alreadySolved = solvedRiddleIndices.includes(currentIndex);
      setRiddleFeedback({
        status: 'correct',
        text: alreadySolved
          ? `${currentRiddle.celebration} (ya resuelto en esta sesión)`
          : `${currentRiddle.celebration} (+10 XP)`,
      });
      if (!alreadySolved) {
        setSolvedRiddleIndices((prev) => [...prev, currentIndex]);
        if (onRiddleSolved) onRiddleSolved();
      }
    } else {
      gameSfx.gentleRetry(soundEnabled);
      setRiddleFeedback({
        status: 'retry',
        text: currentRiddle.nudge,
      });
    }
  };

  const handleNextRiddle = () => {
    setRiddleIdx((i) => i + 1);
    setRiddleFeedback(null);
  };

  const handleSaveName = () => {
    const clean = nameDraft.trim();
    if (!clean || !onUpdateStudentName) return;
    onUpdateStudentName(clean);
    setOverrideMessage(
      `¡Genial conocerte, ${clean}! A partir de ahora te llamaré por tu nombre en nuestras misiones.`
    );
    setActivePanel('none');
  };

  const displayedMessage = overrideMessage ?? message;

  return (
    <aside
      aria-label="Ku, tu guardián de las matemáticas"
      className={`relative rounded-2xl border transition-colors ${surface.card} ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-col items-start gap-3.5 sm:flex-row sm:items-center sm:gap-4">
        {/* Ku keeps one identity; earned accessories appear as collection badges. */}
        <KiboAvatar
          companionId={companion.id}
          mood={effectiveMood}
          accessoryId={equippedAccessoryId}
          size={compact ? 'sm' : 'lg'}
          surfaceBgClass={surface.avatarBg}
          celebrateRing={effectiveMood === 'celebrate'}
          interactive={Boolean(enableBonding && onHighFive)}
          title={enableBonding ? 'Pulsa para chocar los cinco con Ku' : undefined}
          onClick={enableBonding && onHighFive ? handleHighFiveClick : undefined}
        />

        {/* Speech content + Friendship bar + Controls */}
        <div className="min-w-0 w-full flex-1 space-y-2.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span
                  className={`font-display font-bold leading-snug ${surface.headline} ${
                    compact ? 'text-sm' : 'text-base'
                  }`}
                >
                  {headline}
                </span>
                {!compact && (
                  <span className="text-xs text-slate-500">
                    {companion.speciesLabel} · {companion.ageRange}
                    {equippedAccessory && equippedAccessory.id !== 'ninguno'
                      ? ` · ${equippedAccessory.name}`
                      : ''}
                  </span>
                )}
              </div>

              <div className="flex max-w-full flex-wrap items-center gap-1.5">
                {enableBonding && onHighFive && (
                  <button
                    type="button"
                    onClick={handleHighFiveClick}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all max-w-full whitespace-normal shrink-0 cursor-pointer ${
                      highFiveBurst
                        ? 'bg-[#4B6E2A] text-white scale-105'
                        : 'bg-[#FAF3E6] text-[#965414] border border-[#EBDCB8] hover:bg-[#F5E6CC]'
                    }`}
                  >
                    <Hand className="w-3.5 h-3.5" aria-hidden="true" />
                    Choca los 5{highFives > 0 ? ` (${highFives})` : ''}
                  </button>
                )}

                {enableBonding && (
                  <button
                    type="button"
                    onClick={() => {
                      setActivePanel((p) => (p === 'riddle' ? 'none' : 'riddle'));
                      setRiddleFeedback(null);
                    }}
                    aria-expanded={activePanel === 'riddle'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors max-w-full whitespace-normal shrink-0 cursor-pointer ${
                      activePanel === 'riddle'
                        ? 'bg-[#58527A] text-white'
                        : 'bg-[#F0EFF6] text-[#4B456B] hover:bg-[#E4E1F0]'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Reto express (+10 XP)
                  </button>
                )}

                {enableBonding && onSelectAccessory && (
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel((p) => (p === 'wardrobe' ? 'none' : 'wardrobe'))
                    }
                    aria-expanded={activePanel === 'wardrobe'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors max-w-full whitespace-normal shrink-0 ${
                      activePanel === 'wardrobe'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                    Colección ({unlockedAccessoryIds.length - 1}/{KIBO_ACCESSORIES.length - 1})
                  </button>
                )}

                {actionLabel && onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      setOverrideMessage(null);
                      onAction();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors max-w-full whitespace-normal shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    <RefreshCw className="w-3 h-3" aria-hidden="true" />
                    {actionLabel}
                  </button>
                )}
              </div>
            </div>

            <p
              className={`text-slate-700 leading-relaxed ${
                compact ? 'text-xs' : 'text-xs sm:text-sm'
              }`}
            >
              {displayedMessage}
            </p>
          </div>

          {/* Friendship Meter + Stage Switcher Row */}
          {!compact && (enableBonding || (showFriendSwitcher && onSelectCompanion)) && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pt-1 border-t border-slate-100">
              {enableBonding && (
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800 max-w-full whitespace-normal">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-400" aria-hidden="true" />
                    Amistad Nv. {friendship.level} · {friendship.title}
                  </span>
                  <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${friendship.progressPercent}%` }}
                      className="h-full bg-rose-500 rounded-full transition-all"
                    />
                  </div>
                  {riddlesSolved > 0 && (
                    <span className="text-slate-500 tabular-nums">
                      {riddlesSolved} {riddlesSolved === 1 ? 'reto' : 'retos'} juntos
                    </span>
                  )}
                  {studentName === 'Estudiante' && onUpdateStudentName && (
                    <button
                      type="button"
                      onClick={() =>
                        setActivePanel((p) => (p === 'name' ? 'none' : 'name'))
                      }
                      className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline max-w-full whitespace-normal"
                    >
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      Dile tu nombre a Ku
                    </button>
                  )}
                </div>
              )}

              {showFriendSwitcher && onSelectCompanion && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500">Acompañamiento de Ku:</span>
                  <div
                    role="group"
                    aria-label="Elegir estilo de acompañamiento de Ku"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 rounded-xl border border-slate-200/80"
                  >
                    {COMPANION_LIST.map((stage) => {
                      const selected = stage.id === companion.id;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => onSelectCompanion(stage.id)}
                          aria-pressed={selected}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg transition-colors max-w-full whitespace-normal shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                            selected
                              ? 'bg-white text-slate-900 shadow-xs font-semibold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span>{stage.shortLabel}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">({stage.ageRange})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Expandable Panel 1: Ku Quick Mental Riddle (+10 XP) */}
      {enableBonding && activePanel === 'riddle' && (
        <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#58527A]">
              Reto express de {companion.stageName} · Gana +10 XP y sube vuestra amistad
            </span>
            <button
              type="button"
              onClick={handleNextRiddle}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cambiar acertijo →
            </button>
          </div>
          <p className="text-sm font-semibold text-slate-900">{currentRiddle.question}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {currentRiddle.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                disabled={riddleFeedback?.status === 'correct'}
                onClick={() => handleAnswerRiddle(idx)}
                className="px-3.5 py-2.5 text-sm font-bold text-slate-800 bg-slate-50 hover:bg-[#F0EFF6] hover:border-[#58527A] border border-slate-200 rounded-xl transition-colors disabled:opacity-60 cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
          {riddleFeedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
                riddleFeedback.status === 'correct'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border border-amber-200 text-amber-950'
              }`}
            >
              <span>{riddleFeedback.text}</span>
              {riddleFeedback.status === 'correct' && (
                <button
                  type="button"
                  onClick={handleNextRiddle}
                  className="px-3 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg max-w-full whitespace-normal"
                >
                  Otro reto
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Expandable Panel 2: Unlockable Ku Accessories Wardrobe */}
      {enableBonding && activePanel === 'wardrobe' && onSelectAccessory && (
        <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-2.5">
          <div className="text-xs font-bold text-slate-800">
            Colección de Ku · Elige el distintivo que acompaña a tu guardián
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {KIBO_ACCESSORIES.map((acc) => {
              const unlocked = unlockedAccessoryIds.includes(acc.id);
              const equipped = equippedAccessoryId === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    gameSfx.step(soundEnabled);
                    onSelectAccessory(acc.id);
                    setOverrideMessage(
                      acc.id === 'ninguno'
                        ? 'Seguimos con el estilo original. Tu colección está guardada.'
                        : `Distintivo «${acc.name}» seleccionado. ¡Seguimos aprendiendo!`
                    );
                  }}
                  title={unlocked ? `Equipar ${acc.name}` : `Desbloqueo: ${acc.unlockHint}`}
                  className={`text-left rounded-xl p-2.5 border transition-all space-y-1 ${
                    equipped
                      ? 'border-[#2563EB] bg-blue-50/70'
                      : unlocked
                      ? 'border-slate-200 bg-white hover:border-slate-400'
                      : 'border-slate-200/70 bg-slate-50 opacity-70 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {acc.shortTag}
                    </span>
                    {equipped ? (
                      <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    ) : !unlocked ? (
                      <Lock className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                    ) : null}
                  </div>
                  <div className="text-[11px] text-slate-500 leading-tight line-clamp-2">
                    {unlocked ? acc.name : acc.unlockHint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Expandable Panel 3: Quick inline name input so Ku greets student personally */}
      {enableBonding && activePanel === 'name' && onUpdateStudentName && (
        <div className="mt-4 pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-2">
          <label htmlFor="kibo-student-name" className="text-xs font-semibold text-slate-700">
            ¿Cómo quieres que te llame Ku?
          </label>
          <input
            id="kibo-student-name"
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveName();
            }}
            placeholder="Tu nombre o apodo..."
            maxLength={24}
            className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="button"
            onClick={handleSaveName}
            className="px-3 py-1.5 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
          >
            Guardar
          </button>
        </div>
      )}
    </aside>
  );
}
