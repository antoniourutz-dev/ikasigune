import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderOpen, Play, Save, Square, Trash2 } from 'lucide-react';
import type { MusicalNote, SavedComposition } from '../../types/music';
import { formatNoteName } from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const STEPS = 16;

const SCALES: Record<'pentatonic' | 'major', MusicalNote[]> = {
  // Ordered high-to-low for intuitive vertical piano-roll layout
  pentatonic: [
    { pitchClass: 'C', accidental: '', octave: 5 },
    { pitchClass: 'A', accidental: '', octave: 4 },
    { pitchClass: 'G', accidental: '', octave: 4 },
    { pitchClass: 'E', accidental: '', octave: 4 },
    { pitchClass: 'D', accidental: '', octave: 4 },
    { pitchClass: 'C', accidental: '', octave: 4 },
  ],
  major: [
    { pitchClass: 'C', accidental: '', octave: 5 },
    { pitchClass: 'B', accidental: '', octave: 4 },
    { pitchClass: 'A', accidental: '', octave: 4 },
    { pitchClass: 'G', accidental: '', octave: 4 },
    { pitchClass: 'F', accidental: '', octave: 4 },
    { pitchClass: 'E', accidental: '', octave: 4 },
    { pitchClass: 'D', accidental: '', octave: 4 },
    { pitchClass: 'C', accidental: '', octave: 4 },
  ],
};

const ROW_COLORS = [
  'bg-sky-500 border-sky-600',
  'bg-indigo-500 border-indigo-600',
  'bg-emerald-500 border-emerald-600',
  'bg-teal-500 border-teal-600',
  'bg-amber-500 border-amber-600',
  'bg-orange-500 border-orange-600',
  'bg-rose-500 border-rose-600',
  'bg-cyan-500 border-cyan-600',
];

const DRUM_TRACKS: { id: 'kick' | 'snare' | 'hihat' | 'clave'; labelKey: string }[] = [
  { id: 'kick', labelKey: 'lab.drumKick' },
  { id: 'snare', labelKey: 'lab.drumSnare' },
  { id: 'hihat', labelKey: 'lab.drumHihat' },
  { id: 'clave', labelKey: 'lab.drumClave' },
];

function createEmptyGrid(rows: number, cols = STEPS): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

function createStarterMelody(rows: number): boolean[][] {
  const g = createEmptyGrid(rows);
  const bottom = rows - 1;
  if (rows >= 6) {
    // Arpeggio anchored to the bottom tonic row for both 6-row pentatonic and 8-row major scales
    g[bottom][0] = true;
    g[Math.max(0, bottom - 2)][2] = true;
    g[Math.max(0, bottom - 3)][4] = true;
    g[Math.max(0, bottom - 4)][6] = true;
    g[0][8] = true;
    g[Math.max(0, bottom - 3)][10] = true;
    g[Math.max(0, bottom - 2)][12] = true;
    g[Math.max(0, bottom - 1)][14] = true;
  }
  return g;
}

function createStarterDrums(): boolean[][] {
  const g = createEmptyGrid(4);
  // Kick on 1, 5, 9, 13
  [0, 4, 8, 12].forEach((s) => (g[0][s] = true));
  // Snare on 5, 13
  [4, 12].forEach((s) => (g[1][s] = true));
  // Hihat on even 8ths
  [0, 2, 4, 6, 8, 10, 12, 14].forEach((s) => (g[2][s] = true));
  return g;
}

export const GridSequencer: React.FC = () => {
  const { t, notation } = useI18n();
  const { progress, saveComposition, deleteComposition } = useProgress();

  const [scale, setScale] = useState<'pentatonic' | 'major'>('pentatonic');
  const [bpm, setBpm] = useState(112);
  const [melodyGrid, setMelodyGrid] = useState<boolean[][]>(() =>
    createStarterMelody(SCALES.pentatonic.length)
  );
  const [drumGrid, setDrumGrid] = useState<boolean[][]>(() => createStarterDrums());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [compName, setCompName] = useState('');
  const [saveNotice, setSaveNotice] = useState(false);

  const scaleNotes = useMemo(() => SCALES[scale], [scale]);

  const melodyRef = useRef(melodyGrid);
  const drumRef = useRef(drumGrid);
  const scaleRef = useRef(scaleNotes);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    melodyRef.current = melodyGrid;
  }, [melodyGrid]);

  useEffect(() => {
    drumRef.current = drumGrid;
  }, [drumGrid]);

  useEffect(() => {
    scaleRef.current = scaleNotes;
  }, [scaleNotes]);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    audioEngine.stopAll();
    setIsPlaying(false);
    setCurrentStep(-1);
  }, []);

  useEffect(() => {
    return () => {
      stop();
      audioEngine.stopAll();
    };
  }, [stop]);

  useEffect(() => audioEngine.onPlaybackCancelled(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setIsPlaying(false);
    setCurrentStep(-1);
  }), []);

  const playStep = useCallback(() => {
    const s = stepRef.current;
    setCurrentStep(s);

    const notesToPlay: MusicalNote[] = [];
    melodyRef.current.forEach((row, rIdx) => {
      if (row[s] && scaleRef.current[rIdx]) {
        notesToPlay.push(scaleRef.current[rIdx]);
      }
    });
    if (notesToPlay.length === 1) {
      audioEngine.playNote(notesToPlay[0], '16n', 'xylophone');
    } else if (notesToPlay.length > 1) {
      audioEngine.playChord(notesToPlay, '16n', 'xylophone');
    }

    DRUM_TRACKS.forEach((tr, dIdx) => {
      if (drumRef.current[dIdx]?.[s]) {
        audioEngine.playDrum(tr.id);
      }
    });

    stepRef.current = (s + 1) % STEPS;
  }, []);

  const start = async () => {
    audioEngine.stopAll();
    const epoch = audioEngine.getPlaybackEpoch();
    await audioEngine.ensureStarted();
    if (!audioEngine.isPlaybackCurrent(epoch)) return;
    stepRef.current = 0;
    setIsPlaying(true);
  };

  // Single unified playback interval — cleanly updates when BPM changes without double-triggering
  useEffect(() => {
    if (!isPlaying) return;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    if (stepRef.current === 0) {
      playStep();
    }
    const stepMs = 60000 / bpm / 4; // 16th-note resolution
    timerRef.current = window.setInterval(playStep, stepMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [bpm, isPlaying, playStep]);

  const handleScaleChange = (nextScale: 'pentatonic' | 'major') => {
    setScale(nextScale);
    setMelodyGrid(createStarterMelody(SCALES[nextScale].length));
  };

  const toggleMelodyCell = (row: number, step: number) => {
    setMelodyGrid((prev) => {
      const next = prev.map((r) => [...r]);
      next[row][step] = !next[row][step];
      if (next[row][step]) {
        audioEngine.playNote(scaleNotes[row], '8n', 'xylophone');
      }
      return next;
    });
  };

  const toggleDrumCell = (track: number, step: number) => {
    setDrumGrid((prev) => {
      const next = prev.map((r) => [...r]);
      next[track][step] = !next[track][step];
      if (next[track][step]) {
        audioEngine.playDrum(DRUM_TRACKS[track].id);
      }
      return next;
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = compName.trim();
    if (!trimmed) return;
    saveComposition({
      name: trimmed,
      bpm,
      scale,
      melodyGrid,
      drumGrid,
    });
    setCompName('');
    setSaveNotice(true);
    window.setTimeout(() => setSaveNotice(false), 2000);
  };

  const handleLoad = (comp: SavedComposition) => {
    stop();
    setScale(comp.scale);
    setBpm(comp.bpm);
    setMelodyGrid(comp.melodyGrid.map((r) => [...r]));
    setDrumGrid(comp.drumGrid.map((r) => [...r]));
  };

  return (
    <div className="space-y-6">
      {/* Transport & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E]">
        <div className="flex flex-wrap items-center gap-3">
          {isPlaying ? (
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              <Square className="w-4 h-4" aria-hidden="true" />
              <span>{t('lab.stop')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white shadow-[0_3px_0_#7A420E] cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{t('lab.play')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMelodyGrid(createEmptyGrid(scaleNotes.length));
              setDrumGrid(createEmptyGrid(DRUM_TRACKS.length));
            }}
            className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] dark:hover:bg-[#241C13] cursor-pointer"
          >
            {t('lab.clear')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMelodyGrid(createStarterMelody(scaleNotes.length));
              setDrumGrid(createStarterDrums());
            }}
            className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] dark:hover:bg-[#241C13] cursor-pointer"
          >
            {t('lab.presetGroove')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.scaleLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-0.5">
              {(['pentatonic', 'major'] as const).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => handleScaleChange(sc)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    scale === sc
                      ? 'bg-[#B4691E] text-white shadow-xs'
                      : 'text-[#5B3C1C] dark:text-[#D9BE9A]'
                  }`}
                >
                  {sc === 'pentatonic' ? t('lab.scalePentatonic') : t('lab.scaleMajor')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="seq-bpm" className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.tempoLabel')}: <strong className="font-mono text-[#3B2616] dark:text-[#FBF3E4]">{bpm}</strong>
            </label>
            <input
              id="seq-bpm"
              type="range"
              min={70}
              max={160}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-28 accent-[#B4691E]"
            />
          </div>
        </div>
      </div>

      {/* Melodic + Percussion Grid */}
      <div className="p-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] overflow-x-auto">
        <div className="min-w-[660px] space-y-4">
          {/* Beat ruler */}
          <div className="grid grid-cols-[76px_repeat(16,minmax(0,1fr))] gap-1.5 text-center">
            <div />
            {Array.from({ length: STEPS }, (_, s) => (
              <div
                key={s}
                className={`text-[11px] font-mono tabular-nums ${
                  currentStep === s
                    ? 'text-[#B4691E] dark:text-[#F3C46B] font-bold'
                    : s % 4 === 0
                      ? 'text-[#5B3C1C] dark:text-[#E6D3B3] font-semibold'
                      : 'text-[#A68E74] dark:text-[#78614B]'
                }`}
              >
                {s % 4 === 0 ? s / 4 + 1 : '·'}
              </div>
            ))}
          </div>

          {/* Melody rows */}
          <div className="space-y-1.5">
            {scaleNotes.map((note, rIdx) => (
              <div
                key={`${note.pitchClass}${note.octave}`}
                className="grid grid-cols-[76px_repeat(16,minmax(0,1fr))] gap-1.5 items-center"
              >
                <span className="text-xs font-semibold text-[#5B3C1C] dark:text-[#E6D3B3] pr-2 text-right font-mono">
                  {formatNoteName(note, notation, true)}
                </span>
                {Array.from({ length: STEPS }, (_, s) => {
                  const active = melodyGrid[rIdx]?.[s] ?? false;
                  const isNow = currentStep === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${formatNoteName(note, notation, true)} step ${s + 1}`}
                      onClick={() => toggleMelodyCell(rIdx, s)}
                      className={`h-8 rounded-md border transition-transform cursor-pointer ${
                        active
                          ? `${ROW_COLORS[rIdx % ROW_COLORS.length]} ${isNow ? 'scale-105 ring-2 ring-[#3B2616] dark:ring-[#F3C46B]' : ''}`
                          : `${
                              s % 4 === 0
                                ? 'bg-[#F5E9D3] dark:bg-[#2A1F16] border-[#E6D3B3] dark:border-[#4A3625]'
                                : 'bg-[#FAF3E6]/70 dark:bg-[#1E1610] border-[#EFE2C8] dark:border-[#36281B]'
                            } ${isNow ? 'border-[#B4691E] dark:border-[#F3C46B]' : 'hover:border-[#B4691E]'}`
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Percussion section */}
          <div className="pt-3 border-t border-[#EBDCB8] dark:border-[#3B2E1E] space-y-1.5">
            <p className="text-xs font-semibold text-[#6B543F] dark:text-[#C8AD8B] mb-2">
              {t('lab.drumsLabel')}
            </p>
            {DRUM_TRACKS.map((tr, dIdx) => (
              <div
                key={tr.id}
                className="grid grid-cols-[76px_repeat(16,minmax(0,1fr))] gap-1.5 items-center"
              >
                <span className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B] pr-2 text-right truncate">
                  {t(tr.labelKey)}
                </span>
                {Array.from({ length: STEPS }, (_, s) => {
                  const active = drumGrid[dIdx]?.[s] ?? false;
                  const isNow = currentStep === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${t(tr.labelKey)} step ${s + 1}`}
                      onClick={() => toggleDrumCell(dIdx, s)}
                      className={`h-7 rounded-md border transition-colors cursor-pointer ${
                        active
                          ? `bg-[#5B3C1C] dark:bg-[#D9822B] border-[#3B2616] dark:border-[#F3C46B] ${isNow ? 'ring-2 ring-[#B4691E]' : ''}`
                          : `${
                              s % 4 === 0
                                ? 'bg-[#F5E9D3] dark:bg-[#2A1F16] border-[#E6D3B3] dark:border-[#4A3625]'
                                : 'bg-[#FAF3E6]/70 dark:bg-[#1E1610] border-[#EFE2C8] dark:border-[#36281B]'
                            } ${isNow ? 'border-[#B4691E]' : 'hover:border-[#B4691E]'}`
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save & Saved Compositions */}
      <div className="grid md:grid-cols-2 gap-6">
        <form
          onSubmit={handleSave}
          className="p-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-3"
        >
          <h3 className="text-sm font-bold text-[#3B2616] dark:text-[#FBF3E4]">
            {t('lab.saveTitle')}
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={compName}
              onChange={(e) => setCompName(e.target.value)}
              placeholder={t('lab.compositionPlaceholder')}
              aria-label={t('lab.saveTitle')}
              maxLength={40}
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-[#E6D3B3] dark:border-[#3B2E1E] bg-white dark:bg-[#14100C] text-[#3B2616] dark:text-[#FBF3E4]"
            />
            <button
              type="submit"
              disabled={!compName.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#B4691E] hover:bg-[#965414] text-white disabled:opacity-40 cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{t('lab.saveBtn')}</span>
            </button>
          </div>
          {saveNotice && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {t('games.correctFeedback')} (+20 XP)
            </p>
          )}
        </form>

        <div className="p-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-3">
          <h3 className="text-sm font-bold text-[#3B2616] dark:text-[#FBF3E4]">
            {t('lab.savedCompositions')} ({progress.savedCompositions.length})
          </h3>
          {progress.savedCompositions.length === 0 ? (
            <p className="text-xs text-[#6B543F] dark:text-[#C8AD8B]">
              {t('lab.noCompositions')}
            </p>
          ) : (
            <ul className="space-y-2 max-h-44 overflow-y-auto">
              {progress.savedCompositions.map((comp) => (
                <li
                  key={comp.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FAF1DF]/70 dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#3B2616] dark:text-[#FBF3E4] truncate">
                      {comp.name}
                    </p>
                    <p className="text-xs text-[#6B543F] dark:text-[#C8AD8B] font-mono">
                      {comp.bpm} BPM · {comp.scale === 'pentatonic' ? t('lab.scalePentatonic') : t('lab.scaleMajor')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoad(comp)}
                      aria-label={`${t('lab.loadBtn')} ${comp.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E6D3B3] dark:border-[#3B2E1E] bg-white dark:bg-[#181410] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('lab.loadBtn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteComposition(comp.id)}
                      aria-label={`${t('lab.deleteBtn')} ${comp.name}`}
                      className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
