import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Music,
  Play,
  Sliders,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MusicalNote, PitchClass } from '../../types/music';
import { formatNoteName, noteKeyId, noteToMidi } from '../../music/theory';
import {
  computeTuningDetuneCents,
  getCatalogEntry,
  midiToTunedFrequency,
  musikaAudioEngine,
  SOUND_CATALOG,
  type AudioEngineSnapshot,
  type AudioInstrumentId,
  type ScoreNoteEvent,
} from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { useI18n } from '../../i18n';

const TEST_SCALE_NOTES: MusicalNote[] = [
  { pitchClass: 'C', accidental: '', octave: 4 },
  { pitchClass: 'D', accidental: '', octave: 4 },
  { pitchClass: 'E', accidental: '', octave: 4 },
  { pitchClass: 'F', accidental: '', octave: 4 },
  { pitchClass: 'G', accidental: '', octave: 4 },
  { pitchClass: 'A', accidental: '', octave: 4 },
  { pitchClass: 'B', accidental: '', octave: 4 },
  { pitchClass: 'C', accidental: '', octave: 5 },
];

const ORIGINAL_SCORE_NOTES: MusicalNote[] = [
  { pitchClass: 'C', accidental: '', octave: 4 },
  { pitchClass: 'E', accidental: '', octave: 4 },
  { pitchClass: 'G', accidental: '', octave: 4 },
  { pitchClass: 'A', accidental: '', octave: 4 },
  { pitchClass: 'G', accidental: '', octave: 4 },
  { pitchClass: 'F', accidental: '', octave: 4 },
  { pitchClass: 'D', accidental: '', octave: 4 },
  { pitchClass: 'C', accidental: '', octave: 4 },
];

const ORIGINAL_SCORE_EVENTS: ScoreNoteEvent[] = [
  { note: ORIGINAL_SCORE_NOTES[0], beats: 1, velocity: 92 },
  { note: ORIGINAL_SCORE_NOTES[1], beats: 0.5, velocity: 86 },
  { note: ORIGINAL_SCORE_NOTES[2], beats: 0.5, velocity: 94 },
  { note: ORIGINAL_SCORE_NOTES[3], beats: 1, velocity: 98 },
  { note: ORIGINAL_SCORE_NOTES[4], beats: 1, velocity: 90 },
  { note: ORIGINAL_SCORE_NOTES[5], beats: 0.5, velocity: 84 },
  { note: ORIGINAL_SCORE_NOTES[6], beats: 0.5, velocity: 82 },
  { note: ORIGINAL_SCORE_NOTES[7], beats: 2, velocity: 96 },
];

const ACCOMPANIMENT_BARS: {
  label: string;
  bass: MusicalNote;
  chord: MusicalNote[];
  beats: number;
}[] = [
  {
    label: 'C',
    bass: { pitchClass: 'C', accidental: '', octave: 3 },
    chord: [
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
      { pitchClass: 'G', accidental: '', octave: 4 },
    ],
    beats: 4,
  },
  {
    label: 'Am',
    bass: { pitchClass: 'A', accidental: '', octave: 2 },
    chord: [
      { pitchClass: 'A', accidental: '', octave: 3 },
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
    ],
    beats: 4,
  },
  {
    label: 'F',
    bass: { pitchClass: 'F', accidental: '', octave: 2 },
    chord: [
      { pitchClass: 'F', accidental: '', octave: 3 },
      { pitchClass: 'A', accidental: '', octave: 3 },
      { pitchClass: 'C', accidental: '', octave: 4 },
    ],
    beats: 4,
  },
  {
    label: 'G',
    bass: { pitchClass: 'G', accidental: '', octave: 2 },
    chord: [
      { pitchClass: 'G', accidental: '', octave: 3 },
      { pitchClass: 'B', accidental: '', octave: 3 },
      { pitchClass: 'D', accidental: '', octave: 4 },
    ],
    beats: 4,
  },
];

const WHITE_ORDER: PitchClass[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_AFTER: Partial<Record<PitchClass, boolean>> = {
  C: true,
  D: true,
  F: true,
  G: true,
  A: true,
};

function velocityToDynamicMark(vel: number): string {
  if (vel < 42) return 'pp';
  if (vel < 62) return 'p';
  if (vel < 80) return 'mp';
  if (vel < 98) return 'mf';
  if (vel < 114) return 'f';
  return 'ff';
}

export const AudioTestLab: React.FC = () => {
  const { t, language, notation } = useI18n();
  const [snap, setSnap] = useState<AudioEngineSnapshot>(() =>
    musikaAudioEngine.getSnapshot()
  );
  const [selectedId, setSelectedId] = useState<AudioInstrumentId>('piano');
  const [velocity, setVelocity] = useState(94);
  const [articulation, setArticulation] = useState<'sustain' | 'staccato'>('sustain');
  const [lastNote, setLastNote] = useState<MusicalNote>({
    pitchClass: 'A',
    accidental: '',
    octave: 4,
  });
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const [scoreNotes, setScoreNotes] = useState<MusicalNote[]>(ORIGINAL_SCORE_NOTES);
  const [highlightIndex, setHighlightIndex] = useState<number>(-1);
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const [activeChordIdx, setActiveChordIdx] = useState<number>(-1);
  const keyTimersRef = useRef<Map<string, number>>(new Map());
  const chordSeqTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const unsub = musikaAudioEngine.subscribe(setSnap);
    const keyTimers = keyTimersRef.current;
    return () => {
      unsub();
      keyTimers.forEach((tid) => window.clearTimeout(tid));
      keyTimers.clear();
      chordSeqTimersRef.current.forEach((tid) => window.clearTimeout(tid));
      chordSeqTimersRef.current = [];
      musikaAudioEngine.stopAll();
    };
  }, []);

  useEffect(() => musikaAudioEngine.subscribe((snapshot) => {
    if (!snapshot.muted) return;
    chordSeqTimersRef.current.forEach((tid) => window.clearTimeout(tid));
    chordSeqTimersRef.current = [];
    setActiveTest(null);
    setHighlightIndex(-1);
    setActiveChordIdx(-1);
  }), []);

  const entry = getCatalogEntry(selectedId);
  const runtime = snap.instruments[selectedId];
  const isUnavailable = entry.availability === 'unavailable';
  const isDrums = entry.driver === 'DrumMachine';

  // Build compact 1.5-octave test keyboard (C4 -> G5, or C3 -> G4 for Cello)
  const keyboardOctave = selectedId === 'cello' ? 3 : 4;
  const { whiteKeys, blackKeys } = useMemo(() => {
    const whites: { note: MusicalNote; whiteIndex: number }[] = [];
    const blacks: { note: MusicalNote; whiteIndex: number }[] = [];
    let wIdx = 0;
    for (const octOffset of [0, 1]) {
      const oct = keyboardOctave + octOffset;
      const order = octOffset === 1 ? WHITE_ORDER.slice(0, 5) : WHITE_ORDER;
      for (const pc of order) {
        whites.push({ note: { pitchClass: pc, accidental: '', octave: oct }, whiteIndex: wIdx });
        if (BLACK_AFTER[pc] && !(octOffset === 1 && pc === 'G')) {
          blacks.push({
            note: { pitchClass: pc, accidental: '#', octave: oct },
            whiteIndex: wIdx,
          });
        }
        wIdx++;
      }
    }
    return { whiteKeys: whites, blackKeys: blacks };
  }, [keyboardOctave]);

  const stopAllTests = () => {
    chordSeqTimersRef.current.forEach((tid) => window.clearTimeout(tid));
    chordSeqTimersRef.current = [];
    musikaAudioEngine.stopAll();
    setActiveTest(null);
    setHighlightIndex(-1);
    setActiveChordIdx(-1);
  };

  const handleSelectInstrument = (id: AudioInstrumentId) => {
    stopAllTests();
    setSelectedId(id);
    musikaAudioEngine.setInstrument(id);
  };

  const handlePreload = async () => {
    await musikaAudioEngine.preloadInstrument(selectedId);
  };

  const triggerTestNote = async (note: MusicalNote) => {
    const id = noteKeyId(note);
    setLastNote(note);
    setActiveKeys((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    await musikaAudioEngine.playNote(note, {
      instrument: selectedId,
      velocity,
      articulation,
      duration: articulation === 'staccato' ? '8n' : '4n',
    });

    const existing = keyTimersRef.current.get(id);
    if (existing !== undefined) window.clearTimeout(existing);
    const tid = window.setTimeout(() => {
      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      keyTimersRef.current.delete(id);
    }, 210);
    keyTimersRef.current.set(id, tid);
  };

  const runScaleTest = async () => {
    stopAllTests();
    if (isUnavailable || isDrums) return;
    const notes =
      selectedId === 'cello'
        ? TEST_SCALE_NOTES.map((n) => ({ ...n, octave: n.octave - 1 }))
        : TEST_SCALE_NOTES;
    setScoreNotes(notes);
    setActiveTest('scale');
    await musikaAudioEngine.playScale(notes, snap.tempoBpm, {
      instrument: selectedId,
      ascendingAndDescending: true,
      velocity,
      onStep: (idx) => {
        if (idx < 0) {
          setHighlightIndex(-1);
        } else {
          const mapped = idx < notes.length ? idx : notes.length * 2 - 2 - idx;
          setHighlightIndex(mapped);
          if (notes[mapped]) setLastNote(notes[mapped]);
        }
      },
      onDone: () => {
        setActiveTest(null);
        setHighlightIndex(-1);
      },
    });
  };

  const runChordProgressionTest = async () => {
    stopAllTests();
    if (isUnavailable || isDrums) return;
    setActiveTest('chords');
    const epoch = musikaAudioEngine.getPlaybackEpoch();
    const inst = await musikaAudioEngine.preloadInstrument(selectedId);
    if (!musikaAudioEngine.isPlaybackCurrent(epoch)) return;
    if (!inst) {
      setActiveTest(null);
      return;
    }

    const stepMs = Math.round((60000 / Math.max(40, snap.tempoBpm)) * 2.2);
    ACCOMPANIMENT_BARS.forEach((bar, idx) => {
      const tid = window.setTimeout(() => {
        setActiveChordIdx(idx);
        setScoreNotes(bar.chord);
        void musikaAudioEngine.playArpeggio(bar.chord, snap.tempoBpm * 1.4, {
          instrument: selectedId,
          velocity,
          resolveChordAtEnd: true,
        });
      }, idx * stepMs);
      chordSeqTimersRef.current.push(tid);
    });

    const endTid = window.setTimeout(() => {
      setActiveTest(null);
      setActiveChordIdx(-1);
    }, ACCOMPANIMENT_BARS.length * stepMs + 1400);
    chordSeqTimersRef.current.push(endTid);
  };

  const runScoreTest = async () => {
    stopAllTests();
    if (isUnavailable || isDrums) return;
    const shift = selectedId === 'cello' ? -1 : 0;
    const shiftedNotes = ORIGINAL_SCORE_NOTES.map((n) => ({
      ...n,
      octave: n.octave + shift,
    }));
    const shiftedEvents: ScoreNoteEvent[] = ORIGINAL_SCORE_EVENTS.map((ev, i) => ({
      ...ev,
      note: shiftedNotes[i],
    }));
    setScoreNotes(shiftedNotes);
    setActiveTest('score');
    await musikaAudioEngine.playScore(shiftedEvents, snap.tempoBpm, {
      instrument: selectedId,
      velocity,
      onEvent: (idx) => {
        setHighlightIndex(idx);
        if (idx >= 0 && shiftedNotes[idx]) setLastNote(shiftedNotes[idx]);
      },
      onDone: () => {
        setActiveTest(null);
        setHighlightIndex(-1);
      },
    });
  };

  const runAccompanimentTest = async () => {
    stopAllTests();
    setActiveTest('accompaniment');
    const melodicInst: AudioInstrumentId =
      isUnavailable || isDrums ? 'piano' : selectedId;
    await musikaAudioEngine.playAccompaniment(ACCOMPANIMENT_BARS, snap.tempoBpm, {
      instrument: melodicInst,
      withDrums: true,
      onChordIndex: (idx) => {
        setActiveChordIdx(idx);
        if (idx >= 0 && ACCOMPANIMENT_BARS[idx]) {
          setScoreNotes(ACCOMPANIMENT_BARS[idx].chord);
        }
      },
      onDone: () => {
        setActiveTest(null);
        setActiveChordIdx(-1);
      },
    });
  };

  const statusText = (id: AudioInstrumentId): string => {
    const st = snap.instruments[id];
    if (!st) return t('lab.audioLab.statusIdle');
    switch (st.status) {
      case 'ready':
        return t('lab.audioLab.statusReady');
      case 'loading':
        return t('lab.audioLab.statusLoading', { pct: st.progress });
      case 'error':
        return t('lab.audioLab.statusError');
      case 'unavailable':
        return t('lab.audioLab.statusUnavailable');
      default:
        return t('lab.audioLab.statusIdle');
    }
  };

  const lastMidi = noteToMidi(lastNote);
  const lastHz = midiToTunedFrequency(lastMidi, snap.a4Hz);
  const detuneCents = computeTuningDetuneCents(snap.a4Hz);
  const whiteWidthPct = 100 / whiteKeys.length;

  return (
    <div className="space-y-6" data-testid="audio-test-lab">
      {/* Header card */}
      <section className="p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#3B2616] dark:text-[#FBF3E4]">
              {t('lab.audioLab.title')}
            </h2>
            <p className="text-sm text-[#6B543F] dark:text-[#C8AD8B] max-w-3xl">
              {t('lab.audioLab.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => musikaAudioEngine.setMuted(!snap.muted)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                snap.muted
                  ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  : 'border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#1E1610] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] dark:hover:bg-[#241C13]'
              }`}
            >
              {snap.muted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#B4691E] dark:text-[#F3C46B]" aria-hidden="true" />
              )}
              <span>{snap.muted ? t('app.soundOff') : t('app.soundOn')}</span>
            </button>

            <button
              type="button"
              onClick={stopAllTests}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#1E1610] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] dark:hover:bg-[#241C13] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('lab.audioLab.stopAudio')}</span>
            </button>
          </div>
        </div>

        {/* Instrument Selector Grid */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.catalogHeading')}
            </h3>
            {!isUnavailable && (
              <button
                type="button"
                data-testid="audio-lab-preload-btn"
                onClick={handlePreload}
                disabled={runtime?.status === 'loading' || runtime?.status === 'ready'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B4691E] hover:bg-[#965414] disabled:opacity-60 text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {runtime?.status === 'loading' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : runtime?.status === 'ready' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {runtime?.status === 'ready'
                    ? t('lab.audioLab.statusReady')
                    : t('lab.audioLab.preloadBtn')}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
            {SOUND_CATALOG.map((item) => {
              const st = snap.instruments[item.id];
              const isSelected = selectedId === item.id;
              const unavail = item.availability === 'unavailable';
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`audio-inst-${item.id}`}
                  onClick={() => handleSelectInstrument(item.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A1F16] ring-1 ring-[#B4691E]/40'
                      : unavail
                        ? 'border-[#EFE2C8] dark:border-[#2E251B] bg-[#FAF3E6]/60 dark:bg-[#14100C] hover:border-amber-400'
                        : 'border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#1E1610] hover:border-[#B4691E]/60'
                  }`}
                >
                  <p className="text-xs font-bold text-[#3B2616] dark:text-[#FBF3E4] truncate">
                    {item.name[language]}
                  </p>
                  <div className="flex items-center justify-between gap-1 mt-1.5 text-[11px] tabular-nums">
                    <span className="text-[#6B543F] dark:text-[#C8AD8B] truncate">
                      {item.driver === 'unavailable' ? '—' : item.driver}
                    </span>
                    <span
                      className={`font-semibold shrink-0 ${
                        st?.status === 'ready'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : st?.status === 'loading'
                            ? 'text-[#B4691E] dark:text-[#F3C46B]'
                            : st?.status === 'unavailable'
                              ? 'text-amber-700 dark:text-amber-400'
                              : st?.status === 'error'
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-[#9C846C] dark:text-[#78614B]'
                      }`}
                    >
                      {statusText(item.id)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Honest Unavailability or Load Error Banner */}
        {isUnavailable && (
          <div
            role="alert"
            data-testid="audio-unavailable-banner"
            className="flex items-start gap-3 p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-bold">{t('lab.audioLab.unavailableBannerTitle')}</p>
              <p>{entry.unavailableReason?.[language]}</p>
            </div>
          </div>
        )}

        {!isUnavailable && (runtime?.status === 'error' || snap.lastError?.instrumentId === selectedId) && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-bold">{t('lab.audioLab.errorBannerTitle')}</p>
                <p>{runtime?.error ?? snap.lastError?.message}</p>
                <p className="text-xs opacity-85">{t('lab.audioLab.errorNoFallback')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => musikaAudioEngine.clearError()}
              className="text-xs font-semibold underline shrink-0 cursor-pointer"
            >
              {t('lab.audioLab.dismiss')}
            </button>
          </div>
        )}
      </section>

      {/* Studio Mixer, Tuning & Sequence Verification */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Mixer & Tuning */}
        <section className="p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#B4691E] dark:text-[#F3C46B]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#3B2616] dark:text-[#FBF3E4]">
              {t('lab.audioLab.mixerTitle')}
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs">
              <div className="flex justify-between font-medium text-[#5B3C1C] dark:text-[#E6D3B3] tabular-nums">
                <span>{t('lab.audioLab.volumeLabel')}</span>
                <span>{Math.round(snap.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(snap.masterVolume * 100)}
                onChange={(e) =>
                  musikaAudioEngine.setMasterVolume(Number(e.target.value) / 100)
                }
                className="w-full accent-[#B4691E] cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <div className="flex justify-between font-medium text-[#5B3C1C] dark:text-[#E6D3B3] tabular-nums">
                <span>{t('lab.audioLab.reverbLabel')}</span>
                <span>{Math.round(snap.reverbMix * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(snap.reverbMix * 100)}
                onChange={(e) =>
                  musikaAudioEngine.setReverbMix(Number(e.target.value) / 100)
                }
                className="w-full accent-[#B4691E] cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <div className="flex justify-between font-medium text-[#5B3C1C] dark:text-[#E6D3B3] tabular-nums">
                <span>{t('lab.audioLab.velocityLabel')}</span>
                <span>
                  {velocity} ({velocityToDynamicMark(velocity)})
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={127}
                value={velocity}
                onChange={(e) => setVelocity(Number(e.target.value))}
                className="w-full accent-[#B4691E] cursor-pointer"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <div className="flex justify-between font-medium text-[#5B3C1C] dark:text-[#E6D3B3] tabular-nums">
                <span>{t('lab.audioLab.tempoLabel')}</span>
                <span>{snap.tempoBpm} BPM</span>
              </div>
              <input
                type="range"
                min={56}
                max={168}
                value={snap.tempoBpm}
                onChange={(e) => musikaAudioEngine.setTempo(Number(e.target.value))}
                className="w-full accent-[#B4691E] cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EBDCB8] dark:border-[#3B2E1E]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B]">
                {t('lab.audioLab.articulationLabel')}:
              </span>
              <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-0.5">
                {(['sustain', 'staccato'] as const).map((art) => (
                  <button
                    key={art}
                    type="button"
                    onClick={() => setArticulation(art)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      articulation === art
                        ? 'bg-[#B4691E] text-white shadow-xs'
                        : 'text-[#5B3C1C] dark:text-[#D9BE9A]'
                    }`}
                  >
                    {art === 'sustain'
                      ? t('lab.audioLab.artSustain')
                      : t('lab.audioLab.artStaccato')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B]">
                {t('lab.audioLab.tuningLabel')}:
              </span>
              {[432, 440, 442].map((hz) => (
                <button
                  key={hz}
                  type="button"
                  data-testid={`tuning-${hz}`}
                  onClick={() => musikaAudioEngine.setTuningA4(hz)}
                  className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md border cursor-pointer tabular-nums ${
                    snap.a4Hz === hz
                      ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                      : 'border-[#EBDCB8] dark:border-[#3B2E1E] text-[#6B543F] dark:text-[#C8AD8B]'
                  }`}
                >
                  {hz} Hz
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs text-[#6B543F] dark:text-[#C8AD8B] tabular-nums">
            <input
              type="range"
              aria-label={t('lab.audioLab.tuningLabel')}
              min={428}
              max={448}
              step={1}
              value={snap.a4Hz}
              onChange={(e) => musikaAudioEngine.setTuningA4(Number(e.target.value))}
              className="flex-1 accent-[#B4691E] cursor-pointer"
            />
            <span className="font-mono shrink-0" data-testid="tuning-readout">
              A4 = {snap.a4Hz} Hz ({t('lab.audioLab.tuningDetune', { cents: detuneCents > 0 ? `+${detuneCents}` : detuneCents })})
            </span>
          </div>
        </section>

        {/* Verification Sequences & Live VexFlow Score */}
        <section className="p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-4">
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-[#B4691E] dark:text-[#F3C46B]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#3B2616] dark:text-[#FBF3E4]">
              {t('lab.audioLab.testsHeading')}
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={runScaleTest}
              disabled={isUnavailable || isDrums}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                activeTest === 'scale'
                  ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                  : 'border-[#EBDCB8] dark:border-[#3B2E1E] hover:bg-[#FAF1DF]/70 dark:hover:bg-[#241C13] text-[#3B2616] dark:text-[#FBF3E4]'
              }`}
            >
              <Play className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F3C46B] shrink-0" aria-hidden="true" />
              <span>{t('lab.audioLab.testScale')}</span>
            </button>

            <button
              type="button"
              onClick={runChordProgressionTest}
              disabled={isUnavailable || isDrums}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                activeTest === 'chords'
                  ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                  : 'border-[#EBDCB8] dark:border-[#3B2E1E] hover:bg-[#FAF1DF]/70 dark:hover:bg-[#241C13] text-[#3B2616] dark:text-[#FBF3E4]'
              }`}
            >
              <Play className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F3C46B] shrink-0" aria-hidden="true" />
              <span>{t('lab.audioLab.testChords')}</span>
            </button>

            <button
              type="button"
              onClick={runScoreTest}
              disabled={isUnavailable || isDrums}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                activeTest === 'score'
                  ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                  : 'border-[#EBDCB8] dark:border-[#3B2E1E] hover:bg-[#FAF1DF]/70 dark:hover:bg-[#241C13] text-[#3B2616] dark:text-[#FBF3E4]'
              }`}
            >
              <Play className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F3C46B] shrink-0" aria-hidden="true" />
              <span>{t('lab.audioLab.testScore')}</span>
            </button>

            <button
              type="button"
              onClick={runAccompanimentTest}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl border text-left transition-colors cursor-pointer ${
                activeTest === 'accompaniment'
                  ? 'border-[#B4691E] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                  : 'border-[#EBDCB8] dark:border-[#3B2E1E] hover:bg-[#FAF1DF]/70 dark:hover:bg-[#241C13] text-[#3B2616] dark:text-[#FBF3E4]'
              }`}
            >
              <Play className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F3C46B] shrink-0" aria-hidden="true" />
              <span>{t('lab.audioLab.testAccomp')}</span>
            </button>
          </div>

          {/* Synchronized VexFlow Score Preview */}
          <div className="p-3 rounded-xl bg-[#FAF3E6]/70 dark:bg-[#14100C] border border-[#EBDCB8] dark:border-[#3B2E1E]">
            <StaffScore
              clef={selectedId === 'cello' ? 'bass' : 'treble'}
              notes={scoreNotes}
              asChord={activeTest === 'chords' || activeTest === 'accompaniment'}
              highlightIndex={highlightIndex}
              width={460}
              height={130}
              compact
            />
            {activeChordIdx >= 0 && (
              <div className="flex items-center justify-center gap-2 mt-1">
                {ACCOMPANIMENT_BARS.map((bar, i) => (
                  <span
                    key={bar.label}
                    className={`px-2 py-0.5 text-xs font-mono font-bold rounded ${
                      i === activeChordIdx
                        ? 'bg-[#B4691E] text-white'
                        : 'text-[#6B543F] dark:text-[#C8AD8B]'
                    }`}
                  >
                    {bar.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Playable Keyboard OR Drum Pads + Exact Pitch/Hz Monitor */}
      <section className="p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#3B2616] dark:text-[#FBF3E4]">
            {isDrums ? t('lab.audioLab.drumPadsHeading') : t('lab.audioLab.keyboardHeading')}
          </h3>

          {!isDrums && (
            <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#5B3C1C] dark:text-[#E6D3B3] bg-[#FAF1DF] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] px-3 py-1.5 rounded-lg">
              <strong data-testid="audio-lab-note-name">
                {formatNoteName(lastNote, notation, true)}
              </strong>
              <span aria-hidden="true">·</span>
              <span>MIDI {lastMidi}</span>
              <span aria-hidden="true">·</span>
              <span data-testid="audio-lab-hz">{lastHz.toFixed(2)} Hz</span>
            </div>
          )}
        </div>

        {isDrums ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {([
              { id: 'kick' as const, label: t('lab.drumKick') },
              { id: 'snare' as const, label: t('lab.drumSnare') },
              { id: 'hihat' as const, label: t('lab.drumHihat') },
              { id: 'clave' as const, label: t('lab.drumClave') },
            ]).map((pad) => (
              <button
                key={pad.id}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  void musikaAudioEngine.playDrum(pad.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    void musikaAudioEngine.playDrum(pad.id);
                  }
                }}
                className="h-24 rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF1DF]/70 dark:bg-[#241C13] hover:bg-[#FAF1DF] dark:hover:bg-[#322418] hover:border-[#B4691E] active:scale-98 text-sm font-bold text-[#3B2616] dark:text-[#FBF3E4] transition-all cursor-pointer"
              >
                {pad.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <div
              className={`relative h-40 min-w-[560px] select-none rounded-xl border border-[#5A3E28] bg-[#241A12] p-1.5 ${
                isUnavailable ? 'opacity-50 pointer-events-none' : ''
              }`}
              role="group"
              aria-label={t('lab.audioLab.keyboardHeading')}
            >
              <div className="relative flex h-full w-full">
                {whiteKeys.map((wk) => {
                  const id = noteKeyId(wk.note);
                  const isDown = activeKeys.has(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={isUnavailable}
                      aria-label={formatNoteName(wk.note, notation, true)}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        void triggerTestNote(wk.note);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          void triggerTestNote(wk.note);
                        }
                      }}
                      style={{ width: `${whiteWidthPct}%` }}
                      className={`relative h-full border-r last:border-r-0 border-[#D8C7AE] rounded-b-lg flex flex-col justify-end items-center pb-2 transition-colors cursor-pointer ${
                        isDown
                          ? 'bg-amber-200 text-[#3B2616]'
                          : 'bg-[#FFFDF7] hover:bg-[#FAF1DF] text-[#5B4533]'
                      }`}
                    >
                      <span className="text-xs font-bold leading-none">
                        {formatNoteName(wk.note, notation, false)}
                      </span>
                    </button>
                  );
                })}

                {blackKeys.map((bk) => {
                  const id = noteKeyId(bk.note);
                  const isDown = activeKeys.has(id);
                  const leftPct =
                    (bk.whiteIndex + 1) * whiteWidthPct - whiteWidthPct * 0.34;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={isUnavailable}
                      aria-label={formatNoteName(bk.note, notation, true)}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void triggerTestNote(bk.note);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          void triggerTestNote(bk.note);
                        }
                      }}
                      style={{
                        left: `${leftPct}%`,
                        width: `${whiteWidthPct * 0.68}%`,
                      }}
                      className={`absolute top-0 h-[58%] z-10 rounded-b-md transition-colors shadow-md cursor-pointer ${
                        isDown
                          ? 'bg-[#B4691E] text-white'
                          : 'bg-[#2B1F16] hover:bg-[#3C2B1E] text-[#E6D3B3]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Sound Catalog Metadata Inspector */}
      <section className="p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#3B2616] dark:text-[#FBF3E4]">
            {t('lab.audioLab.metadataHeading')} — {entry.name[language]}
          </h3>
          <a
            href={entry.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#965414] dark:text-[#F3C46B] hover:underline"
          >
            <span>{entry.sourceName}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-xs">
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaDriver')}
            </dt>
            <dd className="mt-0.5 font-mono text-[#3B2616] dark:text-[#FBF3E4]">
              {entry.driver} ({entry.smplrInstrument})
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaRange')}
            </dt>
            <dd className="mt-0.5 font-mono tabular-nums text-[#3B2616] dark:text-[#FBF3E4]">
              MIDI {entry.minMidi} – {entry.maxMidi}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaReference')}
            </dt>
            <dd className="mt-0.5 font-mono tabular-nums text-[#3B2616] dark:text-[#FBF3E4]">
              MIDI {entry.referenceMidi} · {entry.referenceFrequencyHz.toFixed(2)} Hz (A4=440 Hz)
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaVelocity')}
            </dt>
            <dd className="mt-0.5 font-mono tabular-nums text-[#3B2616] dark:text-[#FBF3E4]">
              {entry.velocityRange.min}–{entry.velocityRange.max} (def. {entry.velocityRange.default})
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaArticulations')}
            </dt>
            <dd className="mt-0.5 text-[#3B2616] dark:text-[#FBF3E4]">
              {entry.articulations.join(', ')}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaLicense')}
            </dt>
            <dd className="mt-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
              {entry.license}
            </dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-2">
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaSample')}
            </dt>
            <dd className="mt-0.5 text-[#3B2616] dark:text-[#FBF3E4]">
              {entry.sampleDescriptor}
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.audioLab.metaAuthor')}
            </dt>
            <dd className="mt-0.5 text-[#3B2616] dark:text-[#FBF3E4]">
              {entry.author}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
};
