import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Ear,
  Headphones,
  Layers,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { audioEngine } from '../../audio/audioEngine';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';
import type { Language } from '../../types/music';
import {
  ORCHESTRA_FAMILIES,
  ORCHESTRA_PIECES,
  ORCHESTRA_SEATS,
  generateOrchestraQuizQuestion,
  getScheduledEventsInWindow,
  getSeatCoordinates,
  soloSeatSelection,
  toggleFamilySelection,
  toggleSeatSelection,
  type OrchestraFamilyId,
  type OrchestraQuizQuestion,
  type OrchestraSeat,
} from '../../logic/orkestraLogic';

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    tabStage: string;
    tabQuiz: string;
    pieceLabel: string;
    playEnsemble: string;
    stopEnsemble: string;
    tutti: string;
    clearAll: string;
    tempoLabel: string;
    activeInstruments: string;
    conductorLabel: string;
    familiesTitle: string;
    selectedSection: string;
    auditionSolo: string;
    soloThis: string;
    unsoloAll: string;
    includeInMix: string;
    mutedInMix: string;
    registerLabel: string;
    quizTitle: string;
    quizFamilyMode: string;
    quizInstrumentMode: string;
    quizListen: string;
    quizQuestion: string;
    quizPromptFamily: string;
    quizPromptInstrument: string;
    quizCorrect: string;
    quizWrong: string;
    quizNext: string;
    quizRoundDone: string;
    quizPlayAgain: string;
    loadingSamples: string;
    seatHint: string;
  }
> = {
  es: {
    title: 'Orkestra · Orquesta virtual',
    subtitle:
      'Escucha cada instrumento por separado, combina secciones en tiempo real y entrena el oído para reconocer familias musicales.',
    tabStage: 'Escenario sinfónico',
    tabQuiz: 'Reconocer familias y timbres',
    pieceLabel: 'Obra',
    playEnsemble: 'Reproducir orquesta',
    stopEnsemble: 'Detener',
    tutti: 'Tutti (Todos)',
    clearAll: 'Silenciar',
    tempoLabel: 'Tempo',
    activeInstruments: 'activos',
    conductorLabel: 'Dirección',
    familiesTitle: 'Familias instrumentales',
    selectedSection: 'Instrumento seleccionado',
    auditionSolo: 'Escuchar frase solo',
    soloThis: 'Solo este instrumento',
    unsoloAll: 'Volver a Tutti',
    includeInMix: 'Activo en la mezcla',
    mutedInMix: 'Silenciado en la mezcla',
    registerLabel: 'Registro',
    quizTitle: 'Reto auditivo de orquesta',
    quizFamilyMode: 'Por familias',
    quizInstrumentMode: 'Por instrumento',
    quizListen: 'Escuchar timbre',
    quizQuestion: 'Pregunta',
    quizPromptFamily: '¿A qué familia de la orquesta pertenece el instrumento que acabas de escuchar?',
    quizPromptInstrument: '¿Qué instrumento de la orquesta está sonando?',
    quizCorrect: '¡Oído fino! Has acertado.',
    quizWrong: 'Era',
    quizNext: 'Siguiente timbre',
    quizRoundDone: 'Ronda completada',
    quizPlayAgain: 'Nueva ronda',
    loadingSamples: 'Cargando muestras reales...',
    seatHint: 'Haz clic en cualquier instrumento del semicírculo para escucharlo o combinarlo.',
  },
  eu: {
    title: 'Orkestra · Orkestra birtuala',
    subtitle:
      'Entzun instrumentu bakoitza bereizita, konbinatu sekzioak denbora errealean eta ezagutu musika-familiak.',
    tabStage: 'Eszenatoki sinfonikoa',
    tabQuiz: 'Familiak eta tinbreak ezagutu',
    pieceLabel: 'Obra',
    playEnsemble: 'Orkestra jo',
    stopEnsemble: 'Gelditu',
    tutti: 'Tutti (Denak)',
    clearAll: 'Isildu',
    tempoLabel: 'Tenpoa',
    activeInstruments: 'aktibo',
    conductorLabel: 'Zuzendaritza',
    familiesTitle: 'Instrumentu-familiak',
    selectedSection: 'Hautatutako instrumentua',
    auditionSolo: 'Entzun esaldia bakarrik',
    soloThis: 'Instrumentu hau bakarrik',
    unsoloAll: 'Tutti-ra itzuli',
    includeInMix: 'Nahasketan aktibo',
    mutedInMix: 'Nahasketan isilduta',
    registerLabel: 'Erregistroa',
    quizTitle: 'Orkestrako entzumen-erronka',
    quizFamilyMode: 'Familien arabera',
    quizInstrumentMode: 'Instrumentuaren arabera',
    quizListen: 'Tinbrea entzun',
    quizQuestion: 'Galdera',
    quizPromptFamily: 'Zein orkestra-familiatakoa da entzun berri duzun instrumentua?',
    quizPromptInstrument: 'Zein orkestra-instrumentu ari da jotzen?',
    quizCorrect: 'Entzumen bikaina! Asmatu duzu.',
    quizWrong: 'Hau zen:',
    quizNext: 'Hurrengo tinbrea',
    quizRoundDone: 'Txanda osatuta',
    quizPlayAgain: 'Txanda berria',
    loadingSamples: 'Benetako laginak kargatzen...',
    seatHint: 'Egin klik zirkuluerdiko edozein instrumentutan entzuteko edo konbinatzeko.',
  },
  en: {
    title: 'Orkestra · Virtual Orchestra',
    subtitle:
      'Listen to each orchestral instrument individually, blend sections in real time, and identify instrument families by ear.',
    tabStage: 'Symphonic Stage',
    tabQuiz: 'Identify Families & Timbres',
    pieceLabel: 'Piece',
    playEnsemble: 'Play Orchestra',
    stopEnsemble: 'Stop',
    tutti: 'Tutti (All)',
    clearAll: 'Mute All',
    tempoLabel: 'Tempo',
    activeInstruments: 'active',
    conductorLabel: 'Conductor',
    familiesTitle: 'Orchestral Families',
    selectedSection: 'Selected Instrument',
    auditionSolo: 'Audition Solo Phrase',
    soloThis: 'Solo Instrument',
    unsoloAll: 'Restore Tutti',
    includeInMix: 'Active in Mix',
    mutedInMix: 'Muted in Mix',
    registerLabel: 'Register',
    quizTitle: 'Orchestra Ear Challenge',
    quizFamilyMode: 'By Family',
    quizInstrumentMode: 'By Instrument',
    quizListen: 'Listen to Timbre',
    quizQuestion: 'Question',
    quizPromptFamily: 'Which orchestral family does this instrument belong to?',
    quizPromptInstrument: 'Which orchestral instrument is playing?',
    quizCorrect: 'Sharp ear! Correct answer.',
    quizWrong: 'It was',
    quizNext: 'Next Timbre',
    quizRoundDone: 'Round Complete',
    quizPlayAgain: 'New Round',
    loadingSamples: 'Loading real instrument samples...',
    seatHint: 'Click any instrument on the semi-circular stage to audition or blend it.',
  },
};

function getFamilyColor(family: OrchestraFamilyId): string {
  return ORCHESTRA_FAMILIES.find((f) => f.id === family)?.colorHex ?? '#B4691E';
}

const QUIZ_LENGTH = 5;

export const OrkestraStudio: React.FC = () => {
  const { language } = useI18n();
  const { recordActivity } = useProgress();
  const c = COPY[language];

  const [studioMode, setStudioMode] = useState<'stage' | 'quiz'>('stage');
  const [pieceId, setPieceId] = useState<string>(ORCHESTRA_PIECES[0].id);
  const [bpm, setBpm] = useState<number>(ORCHESTRA_PIECES[0].bpm);
  const [activeSeatIds, setActiveSeatIds] = useState<string[]>(() =>
    ORCHESTRA_SEATS.map((s) => s.id)
  );
  const [selectedSeatId, setSelectedSeatId] = useState<string>('violin');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [soundingSeats, setSoundingSeats] = useState<Record<string, boolean>>({});

  // Quiz state
  const [quizSubMode, setQuizSubMode] = useState<'family' | 'instrument'>('family');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizXpAwarded, setQuizXpAwarded] = useState<number | null>(null);
  const [quizQuestion, setQuizQuestion] = useState<OrchestraQuizQuestion>(() =>
    generateOrchestraQuizQuestion('family')
  );

  const piece = useMemo(
    () => ORCHESTRA_PIECES.find((p) => p.id === pieceId) ?? ORCHESTRA_PIECES[0],
    [pieceId]
  );

  const selectedSeat: OrchestraSeat = useMemo(
    () => ORCHESTRA_SEATS.find((s) => s.id === selectedSeatId) ?? ORCHESTRA_SEATS[0],
    [selectedSeatId]
  );

  const activeSeatIdsRef = useRef(activeSeatIds);
  const pieceRef = useRef(piece);
  const bpmRef = useRef(bpm);
  const beatRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const flashTimersRef = useRef<number[]>([]);

  useEffect(() => {
    activeSeatIdsRef.current = activeSeatIds;
  }, [activeSeatIds]);

  useEffect(() => {
    pieceRef.current = piece;
  }, [piece]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  const clearFlashes = useCallback(() => {
    flashTimersRef.current.forEach((id) => window.clearTimeout(id));
    flashTimersRef.current = [];
    setSoundingSeats({});
  }, []);

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setIsLoadingAudio(false);
    beatRef.current = 0;
    setCurrentBeat(0);
    clearFlashes();
    audioEngine.stopAll();
  }, [clearFlashes]);

  useEffect(() => audioEngine.onPlaybackCancelled(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setIsPlaying(false);
    setIsLoadingAudio(false);
    clearFlashes();
  }), [clearFlashes]);

  const startEnsembleRef = useRef<() => Promise<void>>(async () => {});
  const focus = usePlayFocusCountdown({
    onBeginLive: () => startEnsembleRef.current(),
    onExitFocus: stopPlayback,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      flashTimersRef.current.forEach((id) => window.clearTimeout(id));
      audioEngine.stopAll();
    };
  }, []);

  const flashSeat = useCallback((seatId: string, durationMs: number) => {
    setSoundingSeats((prev) => ({ ...prev, [seatId]: true }));
    const tid = window.setTimeout(() => {
      setSoundingSeats((prev) => {
        if (!prev[seatId]) return prev;
        const copy = { ...prev };
        delete copy[seatId];
        return copy;
      });
    }, Math.max(160, Math.min(900, durationMs)));
    flashTimersRef.current.push(tid);
  }, []);

  const auditionSeat = useCallback(
    async (seat: OrchestraSeat) => {
      flashSeat(seat.id, 1300);
      await audioEngine.playSequence(seat.previewNotes, 280, seat.instrumentId, {
        velocity: 92,
      });
    },
    [flashSeat]
  );

  const startEnsemble = async () => {
    audioEngine.stopAll();
    const epoch = audioEngine.getPlaybackEpoch();
    if (activeSeatIds.length === 0) {
      setActiveSeatIds(ORCHESTRA_SEATS.map((s) => s.id));
    }
    setIsLoadingAudio(true);
    try {
      await audioEngine.ensureStarted();
      if (!audioEngine.isPlaybackCurrent(epoch)) return;
      const seatsToPreload = ORCHESTRA_SEATS.filter((s) =>
        (activeSeatIds.length > 0 ? activeSeatIds : ORCHESTRA_SEATS.map((x) => x.id)).includes(s.id)
      );
      await Promise.all(
        seatsToPreload.map((seat) => audioEngine.preloadInstrument(seat.instrumentId))
      );
    } finally {
      if (audioEngine.isPlaybackCurrent(epoch)) setIsLoadingAudio(false);
    }

    if (!audioEngine.isPlaybackCurrent(epoch)) return;
    beatRef.current = 0;
    setCurrentBeat(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;

    const STEP_BEATS = 0.5; // Eighth-note scheduler tick
    const triggerTick = () => {
      const currentPiece = pieceRef.current;
      const fromBeat = beatRef.current;
      const toBeat = fromBeat + STEP_BEATS;
      const beatSec = 60 / Math.max(50, bpmRef.current);

      const events = getScheduledEventsInWindow(
        currentPiece,
        activeSeatIdsRef.current,
        fromBeat,
        toBeat
      );

      for (const item of events) {
        const durSec = Math.max(0.14, item.event.durationBeats * beatSec * 0.92);
        void audioEngine.playNote(item.event.note, {
          duration: durSec,
          instrument: item.instrumentId,
          velocity: item.event.velocity ?? 84,
        });
        flashSeat(item.seatId, durSec * 1000);
      }

      setCurrentBeat(fromBeat);
      beatRef.current = toBeat >= currentPiece.totalBeats ? 0 : toBeat;
    };

    triggerTick();
    const tickMs = (60000 / Math.max(50, bpm)) * STEP_BEATS;
    timerRef.current = window.setInterval(triggerTick, tickMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, bpm, flashSeat]);

  const handlePieceChange = (nextId: string) => {
    const wasPlaying = isPlaying;
    stopPlayback();
    const next = ORCHESTRA_PIECES.find((p) => p.id === nextId) ?? ORCHESTRA_PIECES[0];
    setPieceId(next.id);
    setBpm(next.bpm);
    if (wasPlaying) {
      const epoch = audioEngine.getPlaybackEpoch();
      window.setTimeout(() => {
        if (audioEngine.isPlaybackCurrent(epoch)) void startEnsemble();
      }, 50);
    }
  };

  const handleSeatClick = (seat: OrchestraSeat) => {
    setSelectedSeatId(seat.id);
    if (studioMode === 'stage') {
      if (!isPlaying) {
        void auditionSeat(seat);
      } else {
        setActiveSeatIds((prev) => toggleSeatSelection(prev, seat.id));
      }
    }
  };

  // Quiz handlers
  const playQuizAudio = useCallback(async () => {
    await audioEngine.playSequence(
      quizQuestion.previewNotes,
      300,
      quizQuestion.instrumentId,
      { velocity: 94 }
    );
  }, [quizQuestion]);

  const handleQuizAnswer = (optionId: string) => {
    if (quizSelected !== null) return;
    setQuizSelected(optionId);
    const correctId =
      quizQuestion.mode === 'family' ? quizQuestion.correctFamily : quizQuestion.seatId;
    const ok = optionId === correctId;
    if (ok) {
      setQuizScore((s) => s + 1);
      void audioEngine.playFeedback(true);
    } else {
      void audioEngine.playFeedback(false);
    }
    setSelectedSeatId(quizQuestion.seatId);
    flashSeat(quizQuestion.seatId, 1600);
  };

  const handleNextQuizQuestion = () => {
    audioEngine.stopAll();
    if (quizIndex + 1 >= QUIZ_LENGTH) {
      const res = recordActivity({
        gameId: 'ear-training',
        category: 'ear',
        score: quizScore,
        total: QUIZ_LENGTH,
        practicedConcepts: [
          {
            conceptKey: `orkestra:${quizSubMode}`,
            labelKey: c.title,
          },
        ],
      });
      setQuizXpAwarded(res.xpEarned);
      setQuizIndex(QUIZ_LENGTH);
      return;
    }
    setQuizIndex((i) => i + 1);
    setQuizSelected(null);
    setQuizQuestion(generateOrchestraQuizQuestion(quizSubMode, quizQuestion.seatId));
  };

  const resetQuiz = (nextSubMode: 'family' | 'instrument' = quizSubMode) => {
    audioEngine.stopAll();
    setQuizSubMode(nextSubMode);
    setQuizIndex(0);
    setQuizScore(0);
    setQuizSelected(null);
    setQuizXpAwarded(null);
    setQuizQuestion(generateOrchestraQuizQuestion(nextSubMode));
  };

  const isSelectedSolo =
    activeSeatIds.length === 1 && activeSeatIds[0] === selectedSeat.id;
  const isSelectedIncluded = activeSeatIds.includes(selectedSeat.id);
  const selectedFamily = ORCHESTRA_FAMILIES.find((f) => f.id === selectedSeat.family)!;
  const quizCorrectId =
    quizQuestion.mode === 'family' ? quizQuestion.correctFamily : quizQuestion.seatId;
  const quizTargetSeat =
    ORCHESTRA_SEATS.find((s) => s.id === quizQuestion.seatId) ?? ORCHESTRA_SEATS[0];

  return (
    <section
      data-testid="orkestra-studio"
      className="space-y-3"
      aria-label={c.title}
    >
      {/* Compact Studio Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
          {c.title}
        </h2>

        <div className="inline-flex rounded-xl bg-[#FAF3E6] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-0.5">
          <button
            type="button"
            data-testid="orkestra-mode-stage"
            onClick={() => {
              stopPlayback();
              setStudioMode('stage');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              studioMode === 'stage'
                ? 'bg-[#B4691E] text-white'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.tabStage}</span>
          </button>
          <button
            type="button"
            data-testid="orkestra-mode-quiz"
            onClick={() => {
              stopPlayback();
              setStudioMode('quiz');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              studioMode === 'quiz'
                ? 'bg-[#B4691E] text-white'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Ear className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.tabQuiz}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Zone Simulation Layout (Stage Left/Main + Control/Concept Deck Right) */}
      <div className="grid xl:grid-cols-[1.45fr_1fr] gap-4 items-start">
        {/* ZONE 1: Symphonic Amphitheater Stage */}
        <PlayFocusFrame
          isFocused={focus.isFocused}
          isCountingDown={focus.isCountingDown}
          countdownRemaining={focus.countdownRemaining}
          title={`${c.title} · ${piece.title[language]}`}
          language={language}
          onExitFocus={focus.exitFocus}
          onSkipCountdown={focus.skipCountdown}
        >
        <div
          data-testid="orkestra-stage-card"
          className="rounded-2xl overflow-hidden border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#181410] w-full"
        >
          {/* Stage Transport Header */}
          {studioMode === 'stage' && (
            <div className="px-3 py-2 border-b border-[#EBDCB8]/80 dark:border-[#2E251B] bg-[#FAF3E6]/60 dark:bg-[#1E1812] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {isPlaying ? (
                  <button
                    type="button"
                    data-testid="orkestra-stop-btn"
                    onClick={stopPlayback}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{c.stopEnsemble}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="orkestra-play-btn"
                    disabled={isLoadingAudio}
                    onClick={() => {
                      startEnsembleRef.current = startEnsemble;
                      void audioEngine.ensureStarted();
                      focus.startFocusWithCountdown();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white disabled:opacity-60 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isLoadingAudio ? c.loadingSamples : c.playEnsemble}</span>
                  </button>
                )}

                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="hidden sm:inline">{c.pieceLabel}:</span>
                  <select
                    value={piece.id}
                    onChange={(e) => handlePieceChange(e.target.value)}
                    aria-label={c.pieceLabel}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#14100C] text-slate-900 dark:text-slate-100"
                  >
                    {ORCHESTRA_PIECES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title[language]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="range"
                    min={72}
                    max={140}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    aria-label={c.tempoLabel}
                    className="w-20 accent-[#B4691E]"
                  />
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100 w-14">
                    {bpm} BPM
                  </span>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveSeatIds(ORCHESTRA_SEATS.map((s) => s.id))}
                    className="px-2 py-1 text-xs font-semibold rounded-lg border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#14100C] text-slate-700 dark:text-slate-200 hover:border-[#B4691E] cursor-pointer"
                  >
                    {c.tutti}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSeatIds([])}
                    className="px-2 py-1 text-xs font-semibold rounded-lg border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#14100C] text-slate-700 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
                  >
                    {c.clearAll}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Concert Hall Semi-Circular SVG Stage */}
          <div className="relative bg-gradient-to-b from-[#2A1C12] via-[#3A2719] to-[#20140C] px-3.5 py-2.5 sm:px-4 sm:py-3">
            <div className="flex items-center justify-between text-xs text-amber-100/90 mb-1.5">
              <span className="font-semibold truncate">
                {piece.title[language]} · <span className="text-amber-200/70">{piece.composer}</span>
              </span>
              <span className="font-mono tabular-nums text-[#F3C46B] shrink-0">
                {studioMode === 'stage'
                  ? `${activeSeatIds.length}/${ORCHESTRA_SEATS.length} ${c.activeInstruments}`
                  : `${c.quizQuestion} ${Math.min(quizIndex + 1, QUIZ_LENGTH)}/${QUIZ_LENGTH}`}
              </span>
            </div>

            <svg
              viewBox="0 0 640 358"
              className={`w-full h-auto mx-auto select-none transition-all duration-300 ${
                focus.isFocused
                  ? 'max-h-[clamp(300px,56dvh,500px)]'
                  : 'max-h-[clamp(220px,42dvh,350px)]'
              }`}
              role="img"
              aria-label={c.title}
            >
              {/* Concentric Acoustic Seating Tiers */}
              <path
                d="M 32 322 A 288 288 0 0 1 608 322"
                fill="rgba(243,196,107,0.035)"
                stroke="rgba(243,196,107,0.22)"
                strokeWidth="1.5"
              />
              <path
                d="M 100 322 A 220 220 0 0 1 540 322"
                fill="rgba(243,196,107,0.045)"
                stroke="rgba(243,196,107,0.24)"
                strokeWidth="1.5"
              />
              <path
                d="M 176 322 A 144 144 0 0 1 464 322"
                fill="rgba(243,196,107,0.06)"
                stroke="rgba(243,196,107,0.28)"
                strokeWidth="1.5"
              />

              {/* Subtle Tier Labels */}
              <text
                x="320"
                y="34"
                textAnchor="middle"
                fill="rgba(246,216,166,0.58)"
                fontSize="10"
                fontWeight="600"
                letterSpacing="1.2"
              >
                {ORCHESTRA_FAMILIES[2].name[language].toUpperCase()} · {ORCHESTRA_FAMILIES[3].name[language].toUpperCase()}
              </text>

              {/* Conductor Podium */}
              <path
                d="M 272 322 A 48 48 0 0 1 368 322 Z"
                fill="rgba(240,180,105,0.18)"
                stroke="rgba(240,180,105,0.6)"
                strokeWidth="1.5"
              />
              <line
                x1="320"
                y1="292"
                x2="338"
                y2="274"
                stroke="#F3C46B"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="320" cy="301" r="6" fill="#F3C46B" />
              <text
                x="320"
                y="340"
                textAnchor="middle"
                fill="#FBF3E4"
                fontSize="11"
                fontWeight="600"
              >
                {c.conductorLabel}
              </text>

              {/* Interactive Instrument Seats */}
              {ORCHESTRA_SEATS.map((seat) => {
                const { x, y } = getSeatCoordinates(seat);
                const familyColor = getFamilyColor(seat.family);
                const isActive = activeSeatIds.includes(seat.id);
                const isSounding = Boolean(soundingSeats[seat.id]);
                const isSelected = selectedSeatId === seat.id;
                const isQuizHidden =
                  studioMode === 'quiz' && quizSelected === null;
                const isQuizReveal =
                  studioMode === 'quiz' &&
                  quizSelected !== null &&
                  quizQuestion.seatId === seat.id;

                const fillColor = isQuizHidden
                  ? '#5C422E'
                  : isQuizReveal
                    ? '#10B981'
                    : isActive
                      ? familyColor
                      : '#422F21';

                return (
                  <g
                    key={seat.id}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => handleSeatClick(seat)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${seat.name[language]} (${isActive ? c.includeInMix : c.mutedInMix})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSeatClick(seat);
                      }
                    }}
                  >
                    {(isSounding || isQuizReveal) && (
                      <circle
                        r="31"
                        fill="none"
                        stroke={isQuizReveal ? '#34D399' : '#FDE68A'}
                        strokeWidth="2.5"
                        opacity="0.85"
                      />
                    )}

                    <circle
                      r={isSelected && studioMode === 'stage' ? 26 : 23}
                      fill={fillColor}
                      stroke={
                        isSelected && studioMode === 'stage'
                          ? '#FFFFFF'
                          : isSounding
                            ? '#FDE68A'
                            : 'rgba(255,255,255,0.3)'
                      }
                      strokeWidth={isSelected && studioMode === 'stage' ? 2.5 : 1.5}
                      opacity={isActive || studioMode === 'quiz' ? 1 : 0.45}
                    />

                    {/* Minimal family emblem glyph */}
                    <text
                      y="-2"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {seat.family === 'strings'
                        ? '𝄞'
                        : seat.family === 'woodwind'
                          ? '𝄢'
                          : seat.family === 'brass'
                            ? '♪'
                            : '◉'}
                    </text>

                    <text
                      y="11"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="8.8"
                      fontWeight="700"
                    >
                      {seat.shortLabel[language]}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Playback Beat Progress Bar */}
            {studioMode === 'stage' && (
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#F0B469] transition-all duration-100"
                    style={{
                      width: `${isPlaying ? Math.min(100, ((currentBeat + 0.5) / piece.totalBeats) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="hidden sm:block text-[11px] text-slate-300/90 shrink-0">{c.seatHint}</p>
              </div>
            )}
          </div>

          {/* Family Toggle Bar */}
          {studioMode === 'stage' && (
            <div className="p-2.5 sm:p-3 bg-white dark:bg-[#181410] border-t border-[#EBDCB8]/80 dark:border-[#2E251B]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ORCHESTRA_FAMILIES.map((fam) => {
                  const famSeats = ORCHESTRA_SEATS.filter((s) => s.family === fam.id);
                  const activeCount = famSeats.filter((s) => activeSeatIds.includes(s.id)).length;
                  const allOn = activeCount === famSeats.length;
                  return (
                    <button
                      key={fam.id}
                      type="button"
                      data-testid={`orkestra-family-${fam.id}`}
                      onClick={() =>
                        setActiveSeatIds((prev) => toggleFamilySelection(prev, fam.id))
                      }
                      className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        allOn
                          ? 'bg-[#FAF3E6] dark:bg-[#261D14] border-[#B4691E] dark:border-[#E09B4B]'
                          : activeCount > 0
                            ? 'bg-slate-50 dark:bg-[#1E1812] border-slate-300 dark:border-[#3B2E1E]'
                            : 'bg-white dark:bg-[#14100C] border-slate-200 dark:border-[#2E251B] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: fam.colorHex }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {activeCount}/{famSeats.length}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {fam.name[language]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </PlayFocusFrame>

        {/* ZONE 2: Concept & Mixer Deck OR Listening Quiz Panel */}
        {studioMode === 'stage' ? (
          <div className="space-y-3">
            {/* Selected Instrument Detail Card */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#965414] dark:text-[#F0B469]">
                    {selectedFamily.name[language]} · {c.registerLabel}: {selectedSeat.register[language]}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
                    {selectedSeat.name[language]}
                  </h3>
                </div>
                <span
                  className="w-3 h-3 rounded-full mt-1 shrink-0"
                  style={{ backgroundColor: selectedFamily.colorHex }}
                  aria-hidden="true"
                />
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-snug">
                {selectedSeat.description[language]}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  data-testid="orkestra-audition-btn"
                  onClick={() => void auditionSeat(selectedSeat)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>{c.auditionSolo}</span>
                </button>

                <button
                  type="button"
                  data-testid="orkestra-solo-btn"
                  onClick={() =>
                    setActiveSeatIds((prev) => soloSeatSelection(prev, selectedSeat.id))
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    isSelectedSolo
                      ? 'bg-[#FAF3E6] dark:bg-[#261D14] border-[#B4691E] text-[#965414] dark:text-[#F0B469]'
                      : 'border-slate-200 dark:border-[#3B2E1E] text-slate-700 dark:text-slate-200 hover:border-[#B4691E]'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isSelectedSolo ? c.unsoloAll : c.soloThis}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveSeatIds((prev) => toggleSeatSelection(prev, selectedSeat.id))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-[#3B2E1E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#241C13] cursor-pointer"
                >
                  {isSelectedIncluded ? (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{isSelectedIncluded ? c.includeInMix : c.mutedInMix}</span>
                </button>
              </div>
            </div>

            {/* Compact Section Mixer List */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E]">
              <div className="grid grid-cols-2 gap-1.5">
                {ORCHESTRA_SEATS.map((seat) => {
                  const active = activeSeatIds.includes(seat.id);
                  const focused = selectedSeatId === seat.id;
                  return (
                    <div
                      key={seat.id}
                      className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
                        focused
                          ? 'bg-[#FAF3E6] dark:bg-[#261D14] border-[#B4691E] dark:border-[#E09B4B]'
                          : 'bg-slate-50/70 dark:bg-[#14100C] border-slate-200/80 dark:border-[#2E251B]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSeatId(seat.id);
                          void auditionSeat(seat);
                        }}
                        className="flex items-center gap-1.5 min-w-0 flex-1 text-left font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: getFamilyColor(seat.family) }}
                        />
                        <span className="truncate">{seat.name[language]}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSeatIds((prev) => toggleSeatSelection(prev, seat.id))
                        }
                        aria-label={`${seat.name[language]} ${active ? c.mutedInMix : c.includeInMix}`}
                        className={`p-1 rounded-md cursor-pointer ${
                          active
                            ? 'text-[#965414] dark:text-[#F0B469] hover:bg-white/60 dark:hover:bg-black/20'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        {active ? (
                          <Volume2 className="w-3.5 h-3.5" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* QUIZ PANEL */
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {c.quizTitle}
              </h3>
              <div className="inline-flex rounded-lg bg-[#FAF3E6] dark:bg-[#241C13] p-0.5">
                {(['family', 'instrument'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => resetQuiz(m)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      quizSubMode === m
                        ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {m === 'family' ? c.quizFamilyMode : c.quizInstrumentMode}
                  </button>
                ))}
              </div>
            </div>

            {quizIndex >= QUIZ_LENGTH ? (
              <div className="py-6 text-center space-y-4">
                <p className="text-sm font-semibold text-[#965414] dark:text-[#F0B469]">
                  {c.quizRoundDone}
                </p>
                <p className="text-4xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {quizScore} / {QUIZ_LENGTH}
                </p>
                {quizXpAwarded !== null && (
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    +{quizXpAwarded} XP
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => resetQuiz(quizSubMode)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{c.quizPlayAgain}</span>
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {quizQuestion.mode === 'family'
                    ? c.quizPromptFamily
                    : c.quizPromptInstrument}
                </p>

                <button
                  type="button"
                  data-testid="orkestra-quiz-listen"
                  onClick={() => void playQuizAudio()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>{c.quizListen}</span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {quizQuestion.optionIds.map((optId) => {
                    const label =
                      quizQuestion.mode === 'family'
                        ? ORCHESTRA_FAMILIES.find((f) => f.id === optId)?.name[language] ?? optId
                        : ORCHESTRA_SEATS.find((s) => s.id === optId)?.name[language] ?? optId;
                    const answered = quizSelected !== null;
                    const isRight = optId === quizCorrectId;
                    const isPicked = optId === quizSelected;

                    let cls =
                      'bg-white dark:bg-[#14100C] border-slate-200 dark:border-[#3B2E1E] text-slate-900 dark:text-slate-100 hover:border-[#B4691E]';
                    if (answered) {
                      if (isRight) {
                        cls =
                          'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                      } else if (isPicked) {
                        cls =
                          'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-800 dark:text-rose-200';
                      } else {
                        cls =
                          'bg-slate-50 dark:bg-[#14100C] border-slate-200/70 dark:border-[#2E251B] text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optId}
                        type="button"
                        disabled={answered}
                        onClick={() => handleQuizAnswer(optId)}
                        className={`px-4 py-3 rounded-xl border-2 text-sm font-bold text-left transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {quizSelected !== null && (
                  <div className="p-4 rounded-xl bg-[#FAF3E6]/70 dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-3">
                    <div className="flex items-start gap-2.5">
                      {quizSelected === quizCorrectId ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div className="text-sm">
                        <p className="font-bold text-slate-900 dark:text-slate-100">
                          {quizSelected === quizCorrectId
                            ? c.quizCorrect
                            : `${c.quizWrong} ${quizTargetSeat.name[language]}`}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {quizTargetSeat.name[language]} ·{' '}
                          {ORCHESTRA_FAMILIES.find((f) => f.id === quizTargetSeat.family)?.name[language]}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextQuizQuestion}
                      className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white shadow-[0_2px_0_#7A420E] cursor-pointer"
                    >
                      {c.quizNext}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
