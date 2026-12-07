import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Hand,
  Lock,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  EUSKARA_ACCESSORIES,
  EUSKARA_COMPANIONS,
  getEuskaraCompanionById,
  getExpressMicroChallenge,
  getNextEuskaraAccessoryMilestone,
  getUnlockedEuskaraAccessories,
} from '../data/companions';
import { euskaraSfx, speakBasqueText } from '../logic/soundFx';
import type {
  EuskaraAccessoryId,
  EuskaraCompanionId,
  EuskaraProgress,
} from '../types';
import { EuskaraAccessoryBadge, EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';
import { useGuardianGesture } from '../../../guardians/GuardianGestures';

interface EuskaraCompanionPanelProps {
  progress: EuskaraProgress;
  onSelectCompanion: (id: EuskaraCompanionId) => void;
  onEquipAccessory: (id: EuskaraAccessoryId) => void;
  onCompanionHighFive: () => void;
  onSolveExpressChallenge: () => void;
  compact?: boolean;
}

export const EuskaraCompanionPanel: React.FC<EuskaraCompanionPanelProps> = ({
  progress,
  onSelectCompanion,
  onEquipAccessory,
  onCompanionHighFive,
  onSolveExpressChallenge,
  compact = false,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [tab, setTab] = useState<'wardrobe' | 'express'>('express');
  const [celebrating, setCelebrating] = useState(false);
  const gesture = useGuardianGesture();
  const [cheerNotice, setCheerNotice] = useState<string | null>(null);
  const [challengeSeed, setChallengeSeed] = useState(() =>
    (progress.companionInteractions + progress.totalCorrect) % 12
  );
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const activeCompanion = getEuskaraCompanionById(progress.selectedCompanion);
  const unlockedAccessories = useMemo(
    () => getUnlockedEuskaraAccessories(progress),
    [progress]
  );
  const nextAccessory = useMemo(
    () => getNextEuskaraAccessoryMilestone(progress),
    [progress]
  );
  const expressChallenge = useMemo(
    () => getExpressMicroChallenge(challengeSeed, progress.selectedLevel),
    [challengeSeed, progress.selectedLevel]
  );

  const todayKey = new Date().toISOString().slice(0, 10);
  const highFiveBonusClaimedToday = progress.lastHighFiveXpDate === todayKey;

  const triggerCelebration = (message: string) => {
    setCelebrating(true);
    setCheerNotice(message);
    window.setTimeout(() => setCelebrating(false), 1800);
  };

  const handleHighFive = () => {
    euskaraSfx.correct(soundOn);
    speakBasqueText(activeCompanion.cheerEu, soundOn);
    onCompanionHighFive();
    const xpSuffix = highFiveBonusClaimedToday ? '' : ' (+10 XP)';
    triggerCelebration(
      `${t(activeCompanion.cheerEu, activeCompanion.cheerEs, activeCompanion.cheerEn)}${xpSuffix}`
    );
  };

  const handleAnswerExpress = (option: string) => {
    if (selectedOption !== null) return;
    setSelectedOption(option);
    if (option === expressChallenge.correct) {
      euskaraSfx.correct(soundOn);
      speakBasqueText(expressChallenge.speakEu, soundOn);
      onSolveExpressChallenge();
      triggerCelebration(
        t('Primeran! +15 XP irabazi dituzu!', '¡Genial! ¡+15 XP ganados!', 'Spot on! +15 XP earned!')
      );
    } else {
      gesture.onGesture('encourage');
      euskaraSfx.retry(soundOn);
    }
  };

  const handleNextExpress = () => {
    gesture.onGesture('thinking');
    euskaraSfx.tap(soundOn);
    setSelectedOption(null);
    setChallengeSeed((s) => s + 1);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#CCE6E7] bg-white shadow-xs">
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
        {/* One Bira identity, with the learner's preferred coaching style. */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <button
              type="button"
              onClick={handleHighFive}
              title={t('Sakatu txaloa egiteko', 'Pulsa para chocar los cinco', 'Tap to high-five')}
              aria-label={t('Eman bostekoa Birari', 'Chocar los cinco con Bira', 'High-five Bira')}
              className="group relative shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F7E86]"
            >
              <EuskaraCompanionAvatar
                companionId={activeCompanion.id}
                key={gesture.revision}
                mood={celebrating ? 'celebrate' : gesture.mood === 'idle' ? 'happy' : gesture.mood}
                accessory={progress.equippedAccessory}
                size="xl"
                animated={celebrating}
                className="transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </button>

            <div className="min-w-0 w-full flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold tracking-wider text-[#0B636A] uppercase">
                  {t(
                    'Hitzen ibaiaren zaindaria',
                    'Guardiana de El río de las palabras',
                    'Guardian of The River of Words'
                  )}
                </p>
              </div>
              <h2 className="font-display text-2xl font-bold text-zinc-900">
                {activeCompanion.name}{' '}
              </h2>
              <p className="text-xs leading-relaxed text-zinc-600">
                {cheerNotice
                  ? cheerNotice
                  : t(activeCompanion.bioEu, activeCompanion.bioEs, activeCompanion.bioEn)}
              </p>

              <div className="pt-1.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleHighFive}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F7E86] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0B636A] max-w-full whitespace-normal"
                >
                  <Hand className="h-3.5 w-3.5" />
                  <span>
                    {highFiveBonusClaimedToday
                      ? t('Txaloa Birari!', '¡Choca los 5!', 'High-five Bira!')
                      : t('Txaloa! (+10 XP)', '¡Choca los 5! (+10 XP)', 'High-five! (+10 XP)')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => { gesture.onGesture('wave'); speakBasqueText(activeCompanion.greetingEu, soundOn); }}
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-[#94CDD1] hover:bg-[#EBF6F6] hover:text-[#0B636A] max-w-full whitespace-normal"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#0F7E86]" />
                  <span>{t('Agurra', 'Saludo', 'Greet')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Saved companion IDs now select three coaching styles. */}
          <div className="space-y-2 border-t border-zinc-100 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-500">
                {t('Nola ikasi nahi duzu?', '¿Cómo quieres aprender?', 'How would you like to learn?')}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#0B636A] tabular-nums">
                {unlockedAccessories.length}/{EUSKARA_ACCESSORIES.length}{' '}
                {t('osagarri', 'accesorios', 'items')}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {EUSKARA_COMPANIONS.map((comp) => {
                const isSelected = comp.id === activeCompanion.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => {
                      euskaraSfx.tap(soundOn);
                      onSelectCompanion(comp.id);
                      setCheerNotice(null);
                    }}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86] ${
                      isSelected
                        ? 'border-[#0F7E86] bg-[#EBF6F6] shadow-xs'
                        : 'border-zinc-200 bg-white hover:border-[#94CDD1]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-snug text-zinc-900">
                        {t(comp.styleEu, comp.styleEs, comp.styleEn)}
                      </div>
                      <div className="truncate text-[10px] font-semibold text-[#0B636A]">
                        {comp.affinityLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Interactive Express Challenge & Basque Accessory Wardrobe */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#DCEEEF] bg-[#F4F9F9] p-4 sm:p-5 lg:col-span-7">
          <div>
            {/* Clean 2-tab switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCEEEF] pb-3">
              <div className="inline-flex max-w-full flex-wrap rounded-xl border border-zinc-200 bg-white p-0.5 text-xs font-bold">
                {!compact && (
                  <button
                    type="button"
                    onClick={() => {
                      euskaraSfx.tap(soundOn);
                      setTab('express');
                      gesture.onGesture('thinking');
                    }}
                    className={`rounded-lg px-3 py-1.5 transition-colors max-w-full whitespace-normal ${
                      tab === 'express'
                        ? 'bg-[#0F7E86] text-white shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {t('Erronka Express (+15 XP)', 'Reto Exprés (+15 XP)', 'Express Drill (+15 XP)')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    euskaraSfx.tap(soundOn);
                    setTab('wardrobe');
                  }}
                  className={`rounded-lg px-3 py-1.5 transition-colors max-w-full whitespace-normal ${
                    compact || tab === 'wardrobe'
                      ? 'bg-[#0F7E86] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {t('Bilduma · Bereizgarriak', 'Colección · Distintivos', 'Collection · Badges')}
                </button>
              </div>

              <span className="text-[11px] font-bold tracking-wide text-[#0B636A] uppercase">
                {compact || tab === 'wardrobe'
                  ? `${unlockedAccessories.length}/${EUSKARA_ACCESSORIES.length}`
                  : expressChallenge.levelBadge}
              </span>
            </div>

            {/* TAB 1: EXPRESS MICRO-CHALLENGE */}
            {!compact && tab === 'express' ? (
              <div className="mt-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-display text-base font-bold text-zinc-900 sm:text-lg">
                    {t(
                      expressChallenge.promptEu,
                      expressChallenge.promptEs,
                      expressChallenge.promptEn
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakBasqueText(expressChallenge.speakEu, soundOn)}
                    aria-label={t('Entzun', 'Escuchar', 'Listen')}
                    className="shrink-0 rounded-lg border border-[#CCE6E7] bg-white p-1.5 text-[#0B636A] hover:bg-[#EBF6F6]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {expressChallenge.options.map((opt) => {
                    const answered = selectedOption !== null;
                    const isRight = opt === expressChallenge.correct;
                    const isPicked = opt === selectedOption;
                    let cls =
                      'border-zinc-200 bg-white text-zinc-900 hover:border-[#0F7E86] hover:bg-[#EBF6F6]/60';
                    if (answered) {
                      if (isRight) {
                        cls = 'border-[#0F7E86] bg-[#EBF6F6] text-[#084D52]';
                      } else if (isPicked) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        cls = 'border-zinc-100 bg-white/60 text-zinc-400';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswerExpress(opt)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-all ${cls}`}
                      >
                        <span className="leading-snug">{opt}</span>
                        {answered && isRight && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F7E86]" />
                        )}
                        {answered && isPicked && !isRight && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#CCE6E7] bg-white px-3.5 py-2.5 sm:flex-row sm:items-center">
                    <p className="text-xs leading-relaxed text-zinc-700">
                      <strong className="text-[#0B636A]">{activeCompanion.name}:</strong>{' '}
                      {t(expressChallenge.tipEu, expressChallenge.tipEs, expressChallenge.tipEn)}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextExpress}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0F7E86] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0B636A] max-w-full whitespace-normal"
                    >
                      <span>{t('Hurrengoa', 'Otra pregunta', 'Next one')}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* TAB 2: UNLOCKABLE BASQUE ACCESSORY WARDROBE */
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {EUSKARA_ACCESSORIES.map((acc) => {
                    const unlocked = unlockedAccessories.includes(acc.id);
                    const equipped = progress.equippedAccessory === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          euskaraSfx.tap(soundOn);
                          onEquipAccessory(acc.id);
                          triggerCelebration(
                            t(
                              `${acc.nameEu} hautatuta!`,
                              `¡Distintivo ${acc.nameEs} seleccionado!`,
                              `${acc.nameEn} badge selected!`
                            )
                          );
                        }}
                        className={`flex flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition-all ${
                          equipped
                            ? 'border-[#0F7E86] bg-[#EBF6F6] shadow-xs'
                            : unlocked
                              ? 'border-zinc-200 bg-white hover:border-[#94CDD1]'
                              : 'border-zinc-200/70 bg-zinc-100/70 opacity-70 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <EuskaraAccessoryBadge accessory={acc.id} className="h-9 w-9" />
                          {!unlocked ? (
                            <Lock className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                          ) : equipped ? (
                            <CheckCircle2 className="h-4 w-4 text-[#0F7E86]" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                          )}
                        </div>
                        <div className="min-w-0 w-full">
                          <div className="truncate text-xs font-bold text-zinc-900">
                            {t(acc.nameEu, acc.nameEs, acc.nameEn)}
                          </div>
                          <div className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-zinc-500">
                            {unlocked
                              ? equipped
                                ? t('Hautatuta', 'Seleccionado', 'Selected')
                                : t('Sakatu hautatzeko', 'Pulsa para seleccionar', 'Tap to select')
                              : t(acc.unlockHintEu, acc.unlockHintEs, acc.unlockHintEn)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {nextAccessory && (
                  <p className="text-xs font-medium text-zinc-600">
                    <strong className="text-[#0B636A]">
                      {t('Hurrengo saria:', 'Próximo desbloqueo:', 'Next unlock:')}
                    </strong>{' '}
                    {t(nextAccessory.nameEu, nextAccessory.nameEs, nextAccessory.nameEn)} —{' '}
                    {t(
                      nextAccessory.unlockHintEu,
                      nextAccessory.unlockHintEs,
                      nextAccessory.unlockHintEn
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
