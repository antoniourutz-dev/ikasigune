import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Hand,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { audioEngine } from '../../audio/audioEngine';
import { formatNoteName } from '../../music/theory';
import { StaffScore } from '../notation/StaffScore';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';
import type { Language } from '../../types/music';
import {
  buildInteractiveKeyboard,
  INTERACTIVE_PIANO_SONGS,
  computeFallingBlocks,
  filterNotesByHand,
  getEffectiveBpm,
  getMeasureStaffState,
  getRequiredNotesAtBeat,
  type HandMode,
  type InteractivePianoSong,
} from '../../logic/interactivePianoLogic';

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    songLabel: string;
    handsLabel: string;
    handBoth: string;
    handRight: string;
    handLeft: string;
    speedLabel: string;
    play: string;
    pause: string;
    restart: string;
    loop: string;
    waitMode: string;
    waitModeHint: string;
    measureLabel: string;
    waitingForKey: string;
    songCompleted: string;
    notesHit: string;
    difficulty: Record<1 | 2 | 3, string>;
    rightLegend: string;
    leftLegend: string;
    keyboardHint: string;
  }
> = {
  es: {
    title: 'Piano interactivo',
    subtitle:
      'Aprende canciones reales con partitura sincronizada, manos separadas, digitación guiada y velocidad configurable.',
    songLabel: 'Canción',
    handsLabel: 'Manos',
    handBoth: 'Ambas',
    handRight: 'Derecha',
    handLeft: 'Izquierda',
    speedLabel: 'Velocidad',
    play: 'Reproducir',
    pause: 'Pausar',
    restart: 'Reiniciar',
    loop: 'Bucle',
    waitMode: 'Modo espera',
    waitModeHint: 'Se detiene en cada nota hasta que tocas la tecla iluminada.',
    measureLabel: 'Compás',
    waitingForKey: 'Toca la tecla iluminada para avanzar:',
    songCompleted: '¡Pieza completada! Buen dominio del tempo y la digitación.',
    notesHit: 'Notas tocadas',
    difficulty: { 1: 'Nivel inicial', 2: 'Nivel intermedio', 3: 'Nivel avanzado' },
    rightLegend: 'Mano derecha (melodía)',
    leftLegend: 'Mano izquierda (acompañamiento)',
    keyboardHint: 'Haz clic en las teclas o usa tu teclado (A-L para Do4-Re5).',
  },
  eu: {
    title: 'Piano interaktiboa',
    subtitle:
      'Ikasi benetako abestiak partitura sinkronizatuarekin, esku bereiziekin, hatz-zenbakiekin eta abiadura doigarriarekin.',
    songLabel: 'Abestia',
    handsLabel: 'Eskuak',
    handBoth: 'Biak',
    handRight: 'Eskuina',
    handLeft: 'Ezkerra',
    speedLabel: 'Abiadura',
    play: 'Hasi',
    pause: 'Pausatu',
    restart: 'Berrabiarazi',
    loop: 'Begizta',
    waitMode: 'Itxarote modua',
    waitModeHint: 'Nota bakoitzean gelditzen da argitutako tekla jo arte.',
    measureLabel: 'Konpasa',
    waitingForKey: 'Jo argitutako tekla aurrera egiteko:',
    songCompleted: 'Abestia osatuta! Oso kontrol ona erritmoan.',
    notesHit: 'Jotako notak',
    difficulty: { 1: 'Hasierako maila', 2: 'Tarteko maila', 3: 'Maila aurreratua' },
    rightLegend: 'Eskuineko eskua (melodia)',
    leftLegend: 'Ezkerreko eskua (laguntza)',
    keyboardHint: 'Egin klik tekletan edo erabili teklatua (A-L Do4-Re5 notetarako).',
  },
  en: {
    title: 'Interactive Piano',
    subtitle:
      'Learn real pieces with synchronized sheet music, separate hands practice, fingerings, and adjustable speed.',
    songLabel: 'Song',
    handsLabel: 'Hands',
    handBoth: 'Both',
    handRight: 'Right',
    handLeft: 'Left',
    speedLabel: 'Speed',
    play: 'Play',
    pause: 'Pause',
    restart: 'Restart',
    loop: 'Loop',
    waitMode: 'Wait mode',
    waitModeHint: 'Pauses at each note until you play the highlighted key.',
    measureLabel: 'Bar',
    waitingForKey: 'Play the highlighted key to continue:',
    songCompleted: 'Piece completed! Great control of tempo and fingering.',
    notesHit: 'Notes played',
    difficulty: { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' },
    rightLegend: 'Right hand (melody)',
    leftLegend: 'Left hand (accompaniment)',
    keyboardHint: 'Click piano keys or use your keyboard (A-L for C4-D5).',
  },
};

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25] as const;

export const InteractivePianoStudio: React.FC<{ initialSong?: InteractivePianoSong }> = ({ initialSong }) => {
  const { language, notation } = useI18n();
  const { recordActivity } = useProgress();
  const c = COPY[language];

  const songs = useMemo(() => initialSong ? [initialSong, ...INTERACTIVE_PIANO_SONGS] : INTERACTIVE_PIANO_SONGS, [initialSong]);
  const [songId, setSongId] = useState<string>(initialSong?.id ?? INTERACTIVE_PIANO_SONGS[0].id);
  const [handMode, setHandMode] = useState<HandMode>('both');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [loopEnabled, setLoopEnabled] = useState<boolean>(false);
  const [waitMode, setWaitMode] = useState<boolean>(false);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number>(0);
  const [pressedMidis, setPressedMidis] = useState<Record<number, boolean>>({});
  const [waitingNoteIds, setWaitingNoteIds] = useState<string[]>([]);
  const [notesHitCount, setNotesHitCount] = useState<number>(0);
  const [completedXp, setCompletedXp] = useState<number | null>(null);

  const song: InteractivePianoSong = useMemo(
    () => songs.find((s) => s.id === songId) ?? songs[0],
    [songs, songId]
  );
  const keys = useMemo(() => buildInteractiveKeyboard(Math.min(48,...song.notes.map(n=>n.midi)), Math.max(76,...song.notes.map(n=>n.midi))), [song]);

  const activeNotes = useMemo(
    () => filterNotesByHand(song.notes, handMode),
    [song, handMode]
  );

  const effectiveBpm = useMemo(
    () => getEffectiveBpm(song.bpm, speedMultiplier),
    [song.bpm, speedMultiplier]
  );

  const currentBeatRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const triggeredIdsRef = useRef<Set<string>>(new Set());
  const satisfiedWaitIdsRef = useRef<Set<string>>(new Set());
  const waitingIdsRef = useRef<string[]>([]);
  const awardedSongRef = useRef<boolean>(false);

  useEffect(() => {
    waitingIdsRef.current = waitingNoteIds;
  }, [waitingNoteIds]);

  const resetPlayback = useCallback((keepPlaying = false) => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    audioEngine.stopAll();
    currentBeatRef.current = 0;
    lastFrameTimeRef.current = null;
    triggeredIdsRef.current.clear();
    satisfiedWaitIdsRef.current.clear();
    waitingIdsRef.current = [];
    awardedSongRef.current = false;
    setCurrentBeat(0);
    setWaitingNoteIds([]);
    setNotesHitCount(0);
    setCompletedXp(null);
    setIsPlaying(keepPlaying);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
    };
  }, []);

  const triggerPianoSound = useCallback(
    (midi: number, durationSec = 0.65, velocity = 92) => {
      const key = keys.find((k) => k.midi === midi);
      if (!key) return;
      void audioEngine.playNote(key.note, {
        duration: durationSec,
        instrument: 'piano',
        velocity,
      });
    },
    [keys]
  );

  // Main animation loop for smooth falling notes + synced audio playback
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameTimeRef.current = null;
      return;
    }

    const beatsPerSec = effectiveBpm / 60;

    const tick = (nowMs: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = nowMs;
      }
      const deltaSec = Math.min(0.08, (nowMs - lastFrameTimeRef.current) / 1000);
      lastFrameTimeRef.current = nowMs;

      // If in wait-mode and waiting on target note(s), pause beat advancement
      if (waitMode && waitingIdsRef.current.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const prevBeat = currentBeatRef.current;
      const nextBeat = prevBeat + deltaSec * beatsPerSec;

      if (waitMode) {
        // Check if any unsatisfied note arrives within this step
        const arriving = activeNotes.filter(
          (n) =>
            !satisfiedWaitIdsRef.current.has(n.id) &&
            n.startBeat <= nextBeat + 0.04 &&
            n.startBeat >= prevBeat - 0.12
        );
        if (arriving.length > 0) {
          const targetBeat = arriving[0].startBeat;
          currentBeatRef.current = targetBeat;
          setCurrentBeat(targetBeat);
          const required = getRequiredNotesAtBeat(activeNotes, targetBeat, 0.08).filter(
            (n) => !satisfiedWaitIdsRef.current.has(n.id)
          );
          const ids = required.map((n) => n.id);
          waitingIdsRef.current = ids;
          setWaitingNoteIds(ids);
          rafRef.current = window.requestAnimationFrame(tick);
          return;
        }
      } else {
        // Auto-play mode: fire any notes crossing startBeat
        for (const n of activeNotes) {
          if (
            !triggeredIdsRef.current.has(n.id) &&
            n.startBeat <= nextBeat + 0.03 &&
            n.startBeat >= prevBeat - 0.15
          ) {
            triggeredIdsRef.current.add(n.id);
            const durSec = Math.max(0.18, (n.durationBeats / beatsPerSec) * 0.92);
            triggerPianoSound(n.midi, durSec, n.velocity ?? (n.hand === 'right' ? 96 : 76));
          }
        }
      }

      if (nextBeat >= song.totalBeats) {
        if (loopEnabled) {
          currentBeatRef.current = 0;
          triggeredIdsRef.current.clear();
          satisfiedWaitIdsRef.current.clear();
          setCurrentBeat(0);
        } else {
          currentBeatRef.current = song.totalBeats;
          setCurrentBeat(song.totalBeats);
          setIsPlaying(false);
          if (!awardedSongRef.current) {
            awardedSongRef.current = true;
            if (song.practiceOnly) { setCompletedXp(0); return; }
            const totalTarget = Math.max(1, activeNotes.length);
            const scoreVal = waitMode ? Math.min(totalTarget, notesHitCount) : totalTarget;
            const res = recordActivity({
              gameId: 'falling-notes',
              category: 'theory',
              score: scoreVal,
              total: totalTarget,
              practicedConcepts: [
                { conceptKey: `piano:${song.id}`, labelKey: song.title[language] },
              ],
            });
            setCompletedXp(res.xpEarned);
          }
          return;
        }
      } else {
        currentBeatRef.current = nextBeat;
        setCurrentBeat(nextBeat);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [
    isPlaying,
    effectiveBpm,
    waitMode,
    activeNotes,
    song,
    loopEnabled,
    triggerPianoSound,
    recordActivity,
    notesHitCount,
    language,
  ]);

  const beginLivePlayback = useCallback(async () => {
    await audioEngine.ensureStarted();
    void audioEngine.preloadInstrument('piano');
    if (currentBeatRef.current >= song.totalBeats - 0.05) {
      resetPlayback(true);
      return;
    }
    setCompletedXp(null);
    setIsPlaying(true);
  }, [resetPlayback, song.totalBeats]);

  const focus = usePlayFocusCountdown({
    onBeginLive: beginLivePlayback,
    onExitFocus: () => {
      setIsPlaying(false);
      audioEngine.stopAll();
    },
  });

  const handleTogglePlay = async () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    void audioEngine.ensureStarted();
    void audioEngine.preloadInstrument('piano');
    focus.startFocusWithCountdown();
  };

  const handleKeyPress = useCallback(
    (midi: number) => {
      void audioEngine.ensureStarted();
      triggerPianoSound(midi, 0.7, 94);
      setPressedMidis((prev) => ({ ...prev, [midi]: true }));
      window.setTimeout(() => {
        setPressedMidis((prev) => {
          if (!prev[midi]) return prev;
          const copy = { ...prev };
          delete copy[midi];
          return copy;
        });
      }, 220);

      if (waitMode && waitingIdsRef.current.length > 0) {
        const matched = activeNotes.find(
          (n) => waitingIdsRef.current.includes(n.id) && n.midi === midi
        );
        if (matched) {
          satisfiedWaitIdsRef.current.add(matched.id);
          setNotesHitCount((cnt) => cnt + 1);
          const remaining = waitingIdsRef.current.filter((id) => id !== matched.id);
          waitingIdsRef.current = remaining;
          setWaitingNoteIds(remaining);
          if (remaining.length === 0) {
            // Advance slightly past the satisfied beat so the loop resumes smoothly
            currentBeatRef.current += 0.06;
            lastFrameTimeRef.current = null;
          }
        }
      }
    },
    [activeNotes, triggerPianoSound, waitMode]
  );

  // Computer keyboard shortcuts (A-L for C4..D5)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const upper = e.key.toUpperCase();
      const keyDesc = keys.find((k) => k.shortcut === upper);
      if (keyDesc) {
        handleKeyPress(keyDesc.midi);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyPress, keys]);

  const fallingBlocks = useMemo(
    () => computeFallingBlocks(activeNotes, currentBeat, 4, keys),
    [activeNotes, currentBeat, keys]
  );

  const staffState = useMemo(
    () => getMeasureStaffState(song, handMode, currentBeat),
    [song, handMode, currentBeat]
  );

  const activeMidiHandMap = useMemo(() => {
    const map = new Map<number, 'right' | 'left'>();
    for (const block of fallingBlocks) {
      if (block.isCurrentlyActive || waitingNoteIds.includes(block.note.id)) {
        map.set(block.note.midi, block.note.hand);
      }
    }
    return map;
  }, [fallingBlocks, waitingNoteIds]);

  const waitingNotes = useMemo(
    () => activeNotes.filter((n) => waitingNoteIds.includes(n.id)),
    [activeNotes, waitingNoteIds]
  );

  const whiteKeys = useMemo(
    () => keys.filter((k) => !k.isBlack),
    [keys]
  );
  const blackKeys = useMemo(
    () => keys.filter((k) => k.isBlack),
    [keys]
  );

  const stageRef = useRef<HTMLDivElement>(null);

  return (
    <PlayFocusFrame
      isFocused={focus.isFocused}
      isCountingDown={focus.isCountingDown}
      countdownRemaining={focus.countdownRemaining}
      title={`${c.title} · ${song.title[language]}`}
      language={language}
      onExitFocus={focus.exitFocus}
      onSkipCountdown={focus.skipCountdown}
    >
      <section
        data-testid="interactive-piano-studio"
        className="space-y-2.5 w-full"
        aria-label={c.title}
      >
      {/* Unified Compact Transport & Practice Bar */}
      <div className="px-3 py-2 rounded-2xl bg-white dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] flex flex-wrap items-center justify-between gap-2.5">
        {/* Transport + Song Picker */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="piano-play-btn"
            onClick={() => {
              void handleTogglePlay();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#945414] text-white cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>{c.pause}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{c.play}</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="piano-restart-btn"
            onClick={() => resetPlayback(false)}
            aria-label={c.restart}
            title={c.restart}
            className="p-2 rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-700 dark:text-slate-200 hover:bg-[#FAF3E6] dark:hover:bg-[#241C13] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <select
            data-testid="piano-song-select"
            value={song.id}
            onChange={(e) => {
              resetPlayback(false);
              setSongId(e.target.value);
            }}
            aria-label={c.songLabel}
            className="px-2.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF3E6]/60 dark:bg-[#14100C] text-slate-900 dark:text-slate-100 max-w-[260px]"
          >
            {songs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title[language]} — {s.composer}
              </option>
            ))}
          </select>

          <span className="hidden xl:inline text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {c.difficulty[song.difficulty]}
          </span>
        </div>

        {/* Hands + Speed + Practice toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Separate Hands */}
          <div className="flex items-center gap-1">
            <Hand className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <div className="inline-flex rounded-lg bg-[#FAF3E6] dark:bg-[#241C13] p-0.5 border border-[#EBDCB8]/70 dark:border-[#3B2E1E]">
              {([
                { id: 'both' as const, label: c.handBoth },
                { id: 'right' as const, label: c.handRight },
                { id: 'left' as const, label: c.handLeft },
              ]).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  data-testid={`piano-hand-${h.id}`}
                  onClick={() => {
                    resetPlayback(false);
                    setHandMode(h.id);
                  }}
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    handMode === h.id
                      ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Speed Control */}
          <div className="flex items-center gap-1">
            <div className="inline-flex rounded-lg bg-[#FAF3E6] dark:bg-[#241C13] p-0.5 border border-[#EBDCB8]/70 dark:border-[#3B2E1E]">
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  data-testid={`piano-speed-${Math.round(sp * 100)}`}
                  onClick={() => setSpeedMultiplier(sp)}
                  className={`px-1.5 py-1 text-xs font-mono font-semibold rounded-md cursor-pointer ${
                    speedMultiplier === sp
                      ? 'bg-white dark:bg-[#181410] text-[#965414] dark:text-[#F0B469] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {Math.round(sp * 100)}%
                </button>
              ))}
            </div>
            <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300">
              {effectiveBpm} BPM
            </span>
          </div>

          {/* Wait Mode & Loop */}
          <button
            type="button"
            data-testid="piano-wait-toggle"
            onClick={() => {
              resetPlayback(false);
              setWaitMode((v) => !v);
            }}
            title={c.waitModeHint}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              waitMode
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                : 'border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.waitMode}</span>
          </button>

          <button
            type="button"
            onClick={() => setLoopEnabled((v) => !v)}
            aria-pressed={loopEnabled}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              loopEnabled
                ? 'bg-[#FAF3E6] dark:bg-[#261D14] border-[#B4691E] text-[#965414] dark:text-[#F0B469]'
                : 'border-[#EBDCB8] dark:border-[#3B2E1E] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{c.loop}</span>
          </button>
        </div>
      </div>

      {/* Synchronized 3-Band Workspace: Sheet Music + Falling Roll + Interactive Piano */}
      <div
        ref={stageRef}
        data-testid="piano-stage"
        className="rounded-2xl overflow-hidden border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#181410]"
      >
        {/* Band 1: Synchronized VexFlow Sheet Music */}
        <div className="px-3.5 py-1.5 bg-[#FFFDF9] dark:bg-[#1B1611] border-b border-[#EBDCB8]/80 dark:border-[#2E251B]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {c.measureLabel} {staffState.measureIndex + 1} / {staffState.totalMeasures} ·{' '}
                <span className="font-mono text-[#965414] dark:text-[#F0B469]">
                  {song.timeSignature}
                </span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#2E8B57]" aria-hidden="true" />
                <span>{c.handRight}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#3B7CC4]" aria-hidden="true" />
                <span>{c.handLeft}</span>
              </span>
            </div>

            {waitMode && waitingNotes.length > 0 ? (
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {c.waitingForKey}{' '}
                {waitingNotes
                  .map((n) => `${formatNoteName(n.note, notation, true)}${n.finger ? ` (${n.finger})` : ""}`)
                  .join(' + ')}
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-md">
                {waitMode ? `${c.notesHit}: ${notesHitCount}/${activeNotes.length}` : c.keyboardHint}
              </span>
            )}
          </div>

          <div className="max-w-[460px] mx-auto">
            {song.practiceOnly && <p className="text-xs text-slate-500 text-center">{language === "eu" ? "Altueraren aurrebista; ez da partitura osoa. Digitazioa ez da esleitu." : language === "en" ? "Pitch preview, not full notation. Fingering not assigned." : "Vista de alturas, no partitura completa. Sin digitación asignada."}</p>}
            <StaffScore
              clef={staffState.clef}
              timeSignature={song.timeSignature}
              notes={staffState.notes}
              highlightIndex={staffState.highlightIndex}
              cursorProgress={isPlaying || currentBeat > 0 ? staffState.cursorProgress : null}
              width={560}
              height={94}
              compact
              ariaLabel={`${song.title[language]} - ${c.measureLabel} ${staffState.measureIndex + 1}`}
            />
          </div>
        </div>

        {/* Band 2: Synthesia-style Falling Notes Roll */}
        <div
          className={`relative bg-gradient-to-b from-[#231810] to-[#1A120C] overflow-hidden select-none transition-all duration-300 ${
            focus.isFocused
              ? 'h-[clamp(200px,40dvh,380px)]'
              : 'h-[clamp(140px,26dvh,224px)]'
          }`}
          aria-hidden="true"
        >
          {/* Subtle vertical key guide lanes */}
          {whiteKeys.map((wk, idx) => (
            <div
              key={wk.midi}
              className={`absolute top-0 bottom-0 border-r border-amber-100/8 ${
                wk.note.pitchClass === 'C' ? 'border-l border-l-amber-200/20' : ''
              } ${idx % 2 === 0 ? 'bg-amber-100/[0.02]' : ''}`}
              style={{
                left: `${wk.xPercent}%`,
                width: `${wk.widthPercent}%`,
              }}
            />
          ))}

          {/* Horizontal beat grid lines */}
          {[25, 50, 75].map((pct) => (
            <div
              key={pct}
              className="absolute inset-x-0 border-t border-amber-100/12"
              style={{ top: `${pct}%` }}
            />
          ))}

          {/* Falling note blocks with finger numbers */}
          {fallingBlocks.map((block) => {
            const isRight = block.note.hand === 'right';
            const isWaiting = waitingNoteIds.includes(block.note.id);
            const bgClass = isRight
              ? block.isCurrentlyActive || isWaiting
                ? 'bg-emerald-400 border-emerald-200 text-slate-950 shadow-md shadow-emerald-500/40'
                : 'bg-[#2E8B57] border-emerald-300/60 text-white'
              : block.isCurrentlyActive || isWaiting
                ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-md shadow-amber-500/40'
                : 'bg-[#3B7CC4] border-sky-300/60 text-white';

            return (
              <div
                key={block.note.id}
                className={`absolute rounded-lg border flex flex-col items-center justify-end pb-1 overflow-hidden ${bgClass}`}
                style={{
                  left: `calc(${block.leftPercent}% + 2px)`,
                  width: `calc(${block.widthPercent}% - 4px)`,
                  top: `${block.topPercent}%`,
                  height: `${block.heightPercent}%`,
                  minHeight: '22px',
                }}
              >
                <span className="text-[11px] font-bold leading-none tabular-nums">
                  {block.note.finger ?? '·'}
                </span>
              </div>
            );
          })}

          {/* Hit line at the base of the roll */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#F0B469]/90 shadow-[0_0_8px_rgba(240,180,105,0.5)]" />
        </div>

        {/* Band 3: Interactive 29-Key Playable Piano Keyboard (C3..E5) */}
        <div
          data-testid="piano-keyboard"
          className="bg-[#1B130C] border-t border-[#5A3E28] px-2 pb-2 pt-1.5 overflow-x-auto"
        >
          <div
            className={`relative min-w-[640px] w-full select-none transition-all duration-300 ${
              focus.isFocused
                ? 'h-[clamp(128px,21dvh,182px)]'
                : 'h-[clamp(108px,18dvh,148px)]'
            }`}
          >
            {/* White Keys */}
            {whiteKeys.map((wk) => {
              const pressed = Boolean(pressedMidis[wk.midi]);
              const guidedHand = activeMidiHandMap.get(wk.midi);
              const isC = wk.note.pitchClass === 'C';

              let keyStyle =
                'bg-[#FFFDF7] hover:bg-[#FAF1DF] text-[#5B4533] border-[#D8C7AE]';
              if (pressed) {
                keyStyle = 'bg-amber-300 text-slate-950 border-amber-500';
              } else if (guidedHand === 'right') {
                keyStyle = 'bg-emerald-400 text-slate-950 border-emerald-600';
              } else if (guidedHand === 'left') {
                keyStyle = 'bg-sky-400 text-slate-950 border-sky-600';
              }

              return (
                <button
                  key={wk.midi}
                  type="button"
                  data-testid={`piano-key-${wk.midi}`}
                  onPointerDown={() => handleKeyPress(wk.midi)}
                  aria-label={formatNoteName(wk.note, notation, true)}
                  className={`absolute top-0 bottom-0 rounded-b-lg border transition-colors flex flex-col items-center justify-end pb-1.5 cursor-pointer ${keyStyle}`}
                  style={{
                    left: `${wk.xPercent}%`,
                    width: `${wk.widthPercent}%`,
                  }}
                >
                  {wk.shortcut && (
                    <span className="text-[9px] font-mono opacity-60 mb-0.5">
                      {wk.shortcut}
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-bold leading-none ${
                      isC ? 'text-[#965414]' : ''
                    }`}
                  >
                    {formatNoteName(wk.note, notation, isC)}
                  </span>
                </button>
              );
            })}

            {/* Black Keys */}
            {blackKeys.map((bk) => {
              const pressed = Boolean(pressedMidis[bk.midi]);
              const guidedHand = activeMidiHandMap.get(bk.midi);

              let keyStyle = 'bg-[#2B1F16] hover:bg-[#3C2B1E] text-[#E6D3B3] border-[#160F0A]';
              if (pressed) {
                keyStyle = 'bg-amber-400 text-slate-950 border-amber-600';
              } else if (guidedHand === 'right') {
                keyStyle = 'bg-emerald-500 text-white border-emerald-300';
              } else if (guidedHand === 'left') {
                keyStyle = 'bg-sky-500 text-white border-sky-300';
              }

              return (
                <button
                  key={bk.midi}
                  type="button"
                  data-testid={`piano-key-${bk.midi}`}
                  onPointerDown={() => handleKeyPress(bk.midi)}
                  aria-label={formatNoteName(bk.note, notation, true)}
                  className={`absolute top-0 h-[62%] z-10 rounded-b-md border shadow-md flex flex-col items-center justify-end pb-1 cursor-pointer ${keyStyle}`}
                  style={{
                    left: `${bk.xPercent}%`,
                    width: `${bk.widthPercent}%`,
                  }}
                >
                  <span className="text-[8px] font-semibold">
                    {formatNoteName(bk.note, notation, false)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Completion Banner */}
      {completedXp !== null && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {song.practiceOnly ? (language === "eu" ? "Tokiko praktika amaitu da (ebaluaziorik gabe)" : language === "en" ? "Local practice completed (not assessed)" : "Práctica local completada (sin evaluación)") : `${c.songCompleted} (+${completedXp} XP)`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => resetPlayback(true)}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
          >
            {c.restart}
          </button>
        </div>
      )}
      </section>
    </PlayFocusFrame>
  );
};
