import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Drum,
  Play,
  Puzzle,
  RotateCcw,
  Square,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';
import type { Language } from '../../types/music';
import {
  DRUM_VOICES,
  RHYTHM_LAB_PRESETS,
  RHYTHM_LAB_STEPS,
  RHYTHM_MEASURE_CHALLENGES,
  cloneDrumGrid,
  countActiveHits,
  createEmptyDrumGrid,
  evaluateMeasureCompletion,
  getStepIntervalMs,
  toggleDrumPad,
  type DrumVoiceId,
} from '../../logic/rhythmLabLogic';

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    tabDrumMachine: string;
    tabCompleteBars: string;
    play: string;
    stop: string;
    clear: string;
    presetLabel: string;
    patternsLabel: string;
    tempoLabel: string;
    swingLabel: string;
    activeHits: string;
    drumMachineHeader: string;
    challengeTitle: string;
    challengeBeats: string;
    challengeAddFigure: string;
    challengeUndo: string;
    challengeListen: string;
    challengeNext: string;
    challengeIncomplete: string;
    challengeComplete: string;
    challengeOverflow: string;
    challengeSolvedCount: string;
  }
> = {
  es: {
    title: 'Laboratorio de ritmos',
    subtitle:
      'Crea secuencias de percusión de 16 pasos, explora estilos rítmicos y resuelve retos de completar compases.',
    tabDrumMachine: 'Caja de ritmos',
    tabCompleteBars: 'Completar compases',
    play: 'Reproducir',
    stop: 'Detener',
    clear: 'Limpiar',
    presetLabel: 'Patrón base',
    patternsLabel: 'Bancos',
    tempoLabel: 'Tempo',
    swingLabel: 'Swing',
    activeHits: 'golpes activos',
    drumMachineHeader: 'CAJA DE RITMOS · 16 PASOS',
    challengeTitle: 'Completa el compás rítmico',
    challengeBeats: 'Pulsos completados',
    challengeAddFigure: 'Añade figuras o silencios al compás:',
    challengeUndo: 'Deshacer',
    challengeListen: 'Escuchar compás',
    challengeNext: 'Siguiente compás',
    challengeIncomplete: 'Todavía faltan {n} pulsos para cerrar el compás.',
    challengeComplete: '¡Compás perfecto! Suma exacta de {n} pulsos.',
    challengeOverflow: 'Te pasaste por {n} pulsos. Deshaz la última figura.',
    challengeSolvedCount: 'Compases resueltos',
  },
  eu: {
    title: 'Erritmo laborategia',
    subtitle:
      'Sortu 16 urratseko perkusio-sekuentziak, esploratu estiloak eta osatu konpas erritmikoak.',
    tabDrumMachine: 'Erritmo-kutxa',
    tabCompleteBars: 'Konpasak osatu',
    play: 'Jo',
    stop: 'Gelditu',
    clear: 'Garbitu',
    presetLabel: 'Oinarrizko patroia',
    patternsLabel: 'Bankuak',
    tempoLabel: 'Tenpoa',
    swingLabel: 'Swing',
    activeHits: 'kolpe aktibo',
    drumMachineHeader: 'ERRITMO-KUTXA · 16 URRATS',
    challengeTitle: 'Osatu konpas erritmikoa',
    challengeBeats: 'Osatutako pultsuak',
    challengeAddFigure: 'Gehitu irudiak edo isiluneak konpasera:',
    challengeUndo: 'Desegin',
    challengeListen: 'Konpasa entzun',
    challengeNext: 'Hurrengo konpasa',
    challengeIncomplete: 'Oraindik {n} pultsu falta dira konpasa ixteko.',
    challengeComplete: 'Konpas bikaina! {n} pultsuko batura zehatza.',
    challengeOverflow: '{n} pultsu gehiegi daude. Desegin azken irudia.',
    challengeSolvedCount: 'Osatutako konpasak',
  },
  en: {
    title: 'Rhythm Lab',
    subtitle:
      'Build 16-step percussion grooves, explore rhythmic presets, and solve interactive complete-the-measure challenges.',
    tabDrumMachine: 'Drum Machine',
    tabCompleteBars: 'Complete Measures',
    play: 'Play',
    stop: 'Stop',
    clear: 'Clear',
    presetLabel: 'Style Preset',
    patternsLabel: 'Patterns',
    tempoLabel: 'Tempo',
    swingLabel: 'Swing',
    activeHits: 'active hits',
    drumMachineHeader: 'DRUM MACHINE · 16 STEPS',
    challengeTitle: 'Complete the Rhythmic Bar',
    challengeBeats: 'Filled beats',
    challengeAddFigure: 'Add notes or rests to complete the bar:',
    challengeUndo: 'Undo',
    challengeListen: 'Listen to Bar',
    challengeNext: 'Next Bar',
    challengeIncomplete: '{n} beats still missing to close this bar.',
    challengeComplete: 'Exact measure! Complete sum of {n} beats.',
    challengeOverflow: 'Over by {n} beats. Undo the last figure.',
    challengeSolvedCount: 'Measures solved',
  },
};

function triggerVoiceSound(voiceId: DrumVoiceId): void {
  if (voiceId === 'kick' || voiceId === 'snare' || voiceId === 'hihat' || voiceId === 'clave') {
    void audioEngine.playDrum(voiceId);
  } else if (voiceId === 'woodblock') {
    void audioEngine.playNote('G4', { duration: 0.14, instrument: 'woodblock', velocity: 96 });
  } else if (voiceId === 'taiko') {
    void audioEngine.playNote('C3', { duration: 0.25, instrument: 'taiko_drum', velocity: 102 });
  }
}

export const RhythmLabStudio: React.FC = () => {
  const { language } = useI18n();
  const { recordActivity } = useProgress();
  const c = COPY[language];

  const [mode, setMode] = useState<'machine' | 'challenge'>('machine');

  // 3 Independent Pattern Banks (like the reference image: Pattern 1 / 2 / 3)
  const [patternSlot, setPatternSlot] = useState<0 | 1 | 2>(0);
  const [patternBank, setPatternBank] = useState<boolean[][][]>(() => [
    cloneDrumGrid(RHYTHM_LAB_PRESETS[0].grid),
    cloneDrumGrid(RHYTHM_LAB_PRESETS[1].grid),
    cloneDrumGrid(RHYTHM_LAB_PRESETS[2].grid),
  ]);
  const [mutedRows, setMutedRows] = useState<Record<number, boolean>>({});
  const [bpm, setBpm] = useState<number>(RHYTHM_LAB_PRESETS[0].bpm);
  const [swing, setSwing] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);

  // Measure Completion Challenge state
  const [challengeIdx, setChallengeIdx] = useState<number>(0);
  const [addedOptionIds, setAddedOptionIds] = useState<string[]>([]);
  const [solvedChallengeIds, setSolvedChallengeIds] = useState<string[]>([]);
  const [lastXpEarned, setLastXpEarned] = useState<number | null>(null);
  const [activeRhythmHighlight, setActiveRhythmHighlight] = useState<number>(-1);

  const activeGrid = patternBank[patternSlot];

  const activeGridRef = useRef(activeGrid);
  const mutedRowsRef = useRef(mutedRows);
  const bpmRef = useRef(bpm);
  const swingRef = useRef(swing);
  const isPlayingRef = useRef(isPlaying);
  const stepRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    activeGridRef.current = activeGrid;
  }, [activeGrid]);

  useEffect(() => {
    mutedRowsRef.current = mutedRows;
  }, [mutedRows]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    swingRef.current = swing;
  }, [swing]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const stopMachine = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    audioEngine.stopAll();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurrentStep(-1);
    stepRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      audioEngine.stopAll();
    };
  }, []);

  useEffect(() => audioEngine.onPlaybackCancelled(() => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    isPlayingRef.current = false;
    setIsPlaying(false);
    setCurrentStep(-1);
  }), []);

  const scheduleNextStep = useCallback(() => {
    if (!isPlayingRef.current) return;
    const s = stepRef.current;
    setCurrentStep(s);

    const grid = activeGridRef.current;
    DRUM_VOICES.forEach((voice, rowIdx) => {
      if (!mutedRowsRef.current[rowIdx] && grid[rowIdx]?.[s]) {
        triggerVoiceSound(voice.id);
      }
    });

    const delayMs = getStepIntervalMs(bpmRef.current, s, swingRef.current);
    stepRef.current = (s + 1) % RHYTHM_LAB_STEPS;
    timeoutRef.current = window.setTimeout(scheduleNextStep, delayMs);
  }, []);

  const startMachineLive = useCallback(async () => {
    audioEngine.stopAll();
    const epoch = audioEngine.getPlaybackEpoch();
    await audioEngine.ensureStarted();
    if (!audioEngine.isPlaybackCurrent(epoch)) return;
    await Promise.all([
      audioEngine.preloadInstrument('drums'),
      audioEngine.preloadInstrument('woodblock'),
      audioEngine.preloadInstrument('taiko_drum'),
    ]);
    if (!audioEngine.isPlaybackCurrent(epoch)) return;
    stepRef.current = 0;
    isPlayingRef.current = true;
    setIsPlaying(true);
    scheduleNextStep();
  }, [scheduleNextStep]);

  const focus = usePlayFocusCountdown({
    onBeginLive: startMachineLive,
    onExitFocus: stopMachine,
  });

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopMachine();
      return;
    }
    void audioEngine.ensureStarted();
    focus.startFocusWithCountdown();
  };

  const updateCurrentSlotGrid = (nextGrid: boolean[][]) => {
    setPatternBank((prev) =>
      prev.map((g, idx) => (idx === patternSlot ? nextGrid : g))
    );
  };

  const handlePadClick = (rowIdx: number, stepIdx: number) => {
    const next = toggleDrumPad(activeGrid, rowIdx, stepIdx);
    updateCurrentSlotGrid(next);
    if (next[rowIdx][stepIdx]) {
      void audioEngine.ensureStarted();
      triggerVoiceSound(DRUM_VOICES[rowIdx].id);
    }
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = RHYTHM_LAB_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    updateCurrentSlotGrid(cloneDrumGrid(preset.grid));
    setBpm(preset.bpm);
  };

  // Challenge evaluation
  const challenge = RHYTHM_MEASURE_CHALLENGES[challengeIdx];
  const evalState = useMemo(
    () => evaluateMeasureCompletion(challenge, addedOptionIds),
    [challenge, addedOptionIds]
  );

  const handleAddFigure = (optionId: string) => {
    if (evalState.status === 'complete') return;
    const nextIds = [...addedOptionIds, optionId];
    setAddedOptionIds(nextIds);
    void audioEngine.ensureStarted();
    void audioEngine.playDrum('clave');

    const nextEval = evaluateMeasureCompletion(challenge, nextIds);
    if (nextEval.status === 'complete') {
      void audioEngine.playFeedback(true);
      if (!solvedChallengeIds.includes(challenge.id)) {
        setSolvedChallengeIds((prev) => [...prev, challenge.id]);
        const res = recordActivity({
          gameId: 'measure-surgeon',
          category: 'rhythm',
          score: 1,
          total: 1,
          practicedConcepts: [
            {
              conceptKey: `rhythm-lab:${challenge.timeSignature}`,
              labelKey: `${c.title} (${challenge.timeSignature})`,
            },
          ],
        });
        setLastXpEarned(res.xpEarned);
      }
    } else if (nextEval.status === 'overflow') {
      void audioEngine.playFeedback(false);
    }
  };

  const handlePlayChallengeBar = async () => {
    await audioEngine.playRhythmPattern(evalState.combinedEvents, 96, {
      countInBeats: 0,
      onEventIndex: (idx) => setActiveRhythmHighlight(idx),
      onDone: () => setActiveRhythmHighlight(-1),
    });
  };

  const handleNextChallenge = () => {
    audioEngine.stopAll();
    setAddedOptionIds([]);
    setLastXpEarned(null);
    setActiveRhythmHighlight(-1);
    setChallengeIdx((i) => (i + 1) % RHYTHM_MEASURE_CHALLENGES.length);
  };

  return (
    <section
      data-testid="rhythm-lab-studio"
      className="space-y-3"
      aria-label={c.title}
    >
      {/* Compact Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
          {c.title}
        </h2>

        <div className="inline-flex rounded-xl bg-[#FAF3E6] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-0.5">
          <button
            type="button"
            data-testid="rhythm-mode-machine"
            onClick={() => setMode('machine')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'machine'
                ? 'bg-[#B4691E] text-white'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <Drum className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.tabDrumMachine}</span>
          </button>
          <button
            type="button"
            data-testid="rhythm-mode-challenge"
            onClick={() => {
              stopMachine();
              setMode('challenge');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'challenge'
                ? 'bg-[#B4691E] text-white'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.tabCompleteBars}</span>
          </button>
        </div>
      </div>

      {mode === 'machine' ? (
        <PlayFocusFrame
          isFocused={focus.isFocused}
          isCountingDown={focus.isCountingDown}
          countdownRemaining={focus.countdownRemaining}
          title={c.title}
          language={language}
          onExitFocus={focus.exitFocus}
          onSkipCountdown={focus.skipCountdown}
        >
        <div className="space-y-3 w-full">
          {/* Transport & Preset Bar */}
          <div className="px-3 py-2 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="rhythm-play-btn"
                onClick={() => void handleTogglePlay()}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl text-white cursor-pointer ${
                  isPlaying
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-[#B4691E] hover:bg-[#945414]'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{c.stop}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{c.play}</span>
                  </>
                )}
              </button>

              <select
                data-testid="rhythm-preset-select"
                defaultValue={RHYTHM_LAB_PRESETS[0].id}
                onChange={(e) => handleLoadPreset(e.target.value)}
                aria-label={c.presetLabel}
                className="px-2.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF3E6]/60 dark:bg-[#14100C] text-slate-900 dark:text-slate-100"
              >
                {RHYTHM_LAB_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name[language]} ({p.bpm} BPM)
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => updateCurrentSlotGrid(createEmptyDrumGrid())}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-700 dark:text-slate-200 hover:bg-[#FAF3E6] dark:hover:bg-[#241C13] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.clear}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>{c.tempoLabel}:</span>
                <input
                  type="range"
                  min={60}
                  max={160}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="w-24 accent-[#B4691E]"
                />
                <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100 w-14">
                  {bpm} BPM
                </span>
              </label>

              <button
                type="button"
                onClick={() => setSwing((v) => !v)}
                aria-pressed={swing}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  swing
                    ? 'bg-[#FAF3E6] dark:bg-[#261D14] border-[#B4691E] text-[#965414] dark:text-[#F0B469]'
                    : 'border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-600 dark:text-slate-400'
                }`}
              >
                {c.swingLabel}: {swing ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Doinu Carved Walnut & Brass Drum Machine Console */}
          <div
            data-testid="rhythm-machine-console"
            className="rounded-2xl bg-gradient-to-b from-[#2A1D13] to-[#1D130C] border border-[#5A3E28] p-3.5 sm:p-4 text-[#FBF3E4] shadow-sm overflow-x-auto"
          >
            <div className="min-w-[680px] space-y-2">
              {/* Console Top Readout */}
              <div className="flex items-center justify-between pb-2 border-b border-amber-200/15">
                <span className="text-xs font-mono font-bold tracking-widest text-[#F3C46B]">
                  {c.drumMachineHeader}
                </span>
                <span className="text-xs font-mono tabular-nums text-[#D9BE9A]">
                  {countActiveHits(activeGrid)} {c.activeHits}
                </span>
              </div>

              {/* 16-Step Ruler */}
              <div className="grid grid-cols-[128px_repeat(16,minmax(0,1fr))] gap-1.5 text-center items-center">
                <div />
                {Array.from({ length: RHYTHM_LAB_STEPS }, (_, s) => {
                  const isNow = currentStep === s;
                  const isBeat = s % 4 === 0;
                  return (
                    <div
                      key={s}
                      className={`text-[11px] font-mono tabular-nums py-0.5 rounded ${
                        isNow
                          ? 'bg-[#F3C46B] text-[#24180F] font-bold'
                          : isBeat
                            ? 'text-[#FBF3E4] font-bold'
                            : 'text-[#B89B78]'
                      }`}
                    >
                      {s + 1}
                    </div>
                  );
                })}
              </div>

              {/* 6 Percussion Voice Pad Rows */}
              <div className="space-y-1.5">
                {DRUM_VOICES.map((voice, rowIdx) => {
                  const isMuted = Boolean(mutedRows[rowIdx]);
                  return (
                    <div
                      key={voice.id}
                      className="grid grid-cols-[128px_repeat(16,minmax(0,1fr))] gap-1.5 items-center"
                    >
                      <div className="flex items-center justify-between gap-1 pr-2">
                        <button
                          type="button"
                          onClick={() => {
                            void audioEngine.ensureStarted();
                            triggerVoiceSound(voice.id);
                          }}
                          className={`text-xs font-semibold truncate text-left hover:text-[#F3C46B] cursor-pointer ${
                            isMuted ? 'text-[#8D745B] line-through' : 'text-[#F5E6CE]'
                          }`}
                        >
                          {voice.shortLabel[language]}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMutedRows((prev) => ({ ...prev, [rowIdx]: !prev[rowIdx] }))
                          }
                          aria-label={`Mute ${voice.name[language]}`}
                          className="p-1 rounded text-[#C8AD8B] hover:text-white cursor-pointer"
                        >
                          {isMuted ? (
                            <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {Array.from({ length: RHYTHM_LAB_STEPS }, (_, stepIdx) => {
                        const active = activeGrid[rowIdx]?.[stepIdx] ?? false;
                        const isNow = currentStep === stepIdx;
                        const isDownbeat = stepIdx % 4 === 0;
                        return (
                          <button
                            key={stepIdx}
                            type="button"
                            data-testid={`drum-pad-${voice.id}-${stepIdx}`}
                            aria-pressed={active}
                            aria-label={`${voice.name[language]} step ${stepIdx + 1}`}
                            onClick={() => handlePadClick(rowIdx, stepIdx)}
                            className={`${focus.isFocused ? 'h-10 sm:h-11' : 'h-8'} rounded-md border transition-all cursor-pointer ${
                              active
                                ? `${voice.colorClass} ${voice.activeBorderClass} ${
                                    isNow ? 'ring-2 ring-white scale-105' : ''
                                  } ${isMuted ? 'opacity-35' : 'opacity-100'}`
                                : `${
                                    isDownbeat
                                      ? 'bg-[#3C2B1E] border-[#5E422C]'
                                      : 'bg-[#2C1F15] border-[#473222]'
                                  } ${
                                    isNow ? 'border-[#F3C46B] bg-[#4A3524]' : 'hover:border-[#B4691E]'
                                  }`
                            }`}
                          />
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Pattern Slot Switcher (Pattern 1 / 2 / 3) */}
              <div className="pt-2.5 mt-1 border-t border-amber-200/15 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#D9BE9A]">
                    {c.patternsLabel}:
                  </span>
                  {([0, 1, 2] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      data-testid={`rhythm-slot-${slot + 1}`}
                      onClick={() => setPatternSlot(slot)}
                      className={`w-8 h-8 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer ${
                        patternSlot === slot
                          ? 'bg-[#B4691E] text-white ring-1 ring-[#F3C46B]'
                          : 'bg-[#35251A] text-[#E6D3B3] hover:bg-[#493323]'
                      }`}
                    >
                      {slot + 1}
                    </button>
                  ))}
                </div>

                {/* Live Playhead Progress Strip */}
                <div className="flex-1 max-w-xs h-2 rounded-full bg-amber-100/12 overflow-hidden">
                  <div
                    className="h-full bg-[#F3C46B] transition-all duration-75"
                    style={{
                      width: `${
                        currentStep >= 0
                          ? ((currentStep + 1) / RHYTHM_LAB_STEPS) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        </PlayFocusFrame>
      ) : (
        /* COMPLETE-THE-MEASURE CHALLENGE MODE */
        <div
          data-testid="rhythm-challenge-panel"
          className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#965414] dark:text-[#F0B469]">
                {c.challengeSolvedCount}: {solvedChallengeIds.length} / {RHYTHM_MEASURE_CHALLENGES.length}
              </p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {c.challengeTitle} · <span className="font-mono">{challenge.timeSignature}</span>
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handlePlayChallengeBar()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.challengeListen}</span>
              </button>
              <button
                type="button"
                disabled={addedOptionIds.length === 0}
                onClick={() => setAddedOptionIds((prev) => prev.slice(0, -1))}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.challengeUndo}</span>
              </button>
              <button
                type="button"
                disabled={addedOptionIds.length === 0}
                onClick={() => setAddedOptionIds([])}
                className="p-2 rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                aria-label={c.clear}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {challenge.prompt[language]}
          </p>

          {/* VexFlow Rhythmic Staff + Beat Progress Bar */}
          <div className="p-3 rounded-xl bg-[#FFFDF9] dark:bg-[#14100C] border border-[#EBDCB8]/80 dark:border-[#2E251B] space-y-2">
            <div className="max-w-lg mx-auto">
              <StaffScore
                timeSignature={challenge.timeSignature}
                rhythmEvents={evalState.combinedEvents}
                highlightIndex={activeRhythmHighlight}
                width={520}
                height={102}
                compact
                ariaLabel={`${c.challengeTitle} ${challenge.timeSignature}`}
              />
            </div>

            <div className="max-w-xl mx-auto space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                <span className="text-slate-600 dark:text-slate-400">
                  {c.challengeBeats}
                </span>
                <span
                  className={
                    evalState.status === 'complete'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : evalState.status === 'overflow'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-[#965414] dark:text-[#F0B469]'
                  }
                >
                  {evalState.totalBeats} / {evalState.expectedBeats}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    evalState.status === 'complete'
                      ? 'bg-emerald-500'
                      : evalState.status === 'overflow'
                        ? 'bg-rose-500'
                        : 'bg-[#B4691E]'
                  }`}
                  style={{
                    width: `${Math.min(100, (evalState.totalBeats / evalState.expectedBeats) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Addable Rhythmic Figure Palette */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {c.challengeAddFigure}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {challenge.availableOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`rhythm-figure-${opt.id}`}
                  disabled={evalState.status === 'complete'}
                  onClick={() => handleAddFigure(opt.id)}
                  className="p-3 rounded-xl border-2 border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF3E6]/50 dark:bg-[#1E1812] hover:border-[#B4691E] disabled:opacity-45 text-center space-y-1 transition-colors cursor-pointer disabled:cursor-default"
                >
                  <span className="block text-2xl leading-none text-slate-900 dark:text-slate-100">
                    {opt.symbol}
                  </span>
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {opt.label[language]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Feedback Status Bar */}
          <div
            className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
              evalState.status === 'complete'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                : evalState.status === 'overflow'
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-900 dark:text-rose-200'
                  : 'bg-[#FAF3E6]/60 dark:bg-[#241C13] border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              {evalState.status === 'complete' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span>
                {evalState.status === 'complete'
                  ? `${c.challengeComplete.replace('{n}', String(evalState.expectedBeats))}${
                      lastXpEarned !== null ? ` (+${lastXpEarned} XP)` : ''
                    }`
                  : evalState.status === 'overflow'
                    ? c.challengeOverflow.replace('{n}', String(Math.abs(evalState.remainingBeats)))
                    : c.challengeIncomplete.replace('{n}', String(evalState.remainingBeats))}
              </span>
            </div>

            {evalState.status === 'complete' && (
              <button
                type="button"
                data-testid="rhythm-challenge-next"
                onClick={handleNextChallenge}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white shadow-[0_2px_0_#7A420E] cursor-pointer"
              >
                {c.challengeNext}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
