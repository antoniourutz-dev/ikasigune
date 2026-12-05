import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import type { MusicalNote, PitchClass } from '../../types/music';
import { formatNoteName, noteKeyId, noteToMidi } from '../../music/theory';
import {
  audioEngine,
  getCatalogEntry,
  midiToTunedFrequency,
  musikaAudioEngine,
  type AudioEngineSnapshot,
  type AudioInstrumentId,
} from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { useI18n } from '../../i18n';

interface PianoKeyDef {
  note: MusicalNote;
  isBlack: boolean;
  pcKey?: string;
  /** Index of the white key immediately to the left (for positioning black keys) */
  whiteIndex: number;
}

const WHITE_ORDER: PitchClass[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_AFTER: Partial<Record<PitchClass, PitchClass>> = {
  C: 'C',
  D: 'D',
  F: 'F',
  G: 'G',
  A: 'A',
};

const PC_WHITE_KEYS = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'];
const PC_BLACK_MAP: Record<number, string> = {
  0: 'W',
  1: 'E',
  3: 'T',
  4: 'Y',
  5: 'U',
  7: 'O',
  8: 'P',
};

const PIANO_VIEW_INSTRUMENTS: AudioInstrumentId[] = [
  'piano',
  'xylophone',
  'metallophone',
  'carillon',
  'marimba',
  'guitar',
  'violin',
  'recorder',
];

export const VirtualPiano: React.FC = () => {
  const { t, language, notation } = useI18n();
  const [baseOctave, setBaseOctave] = useState<3 | 4>(4);
  const [timbre, setTimbre] = useState<AudioInstrumentId>('piano');
  const [showKeyHints, setShowKeyHints] = useState(true);
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const [audioSnap, setAudioSnap] = useState<AudioEngineSnapshot>(() =>
    musikaAudioEngine.getSnapshot()
  );
  const [lastPlayed, setLastPlayed] = useState<MusicalNote | null>({
    pitchClass: 'C',
    accidental: '',
    octave: 4,
  });

  useEffect(() => {
    return musikaAudioEngine.subscribe(setAudioSnap);
  }, []);

  const { whiteKeys, blackKeys, keyBindingMap } = useMemo(() => {
    const whites: PianoKeyDef[] = [];
    const blacks: PianoKeyDef[] = [];
    const binding = new Map<string, MusicalNote>();

    let wIdx = 0;
    for (const octOffset of [0, 1]) {
      const oct = baseOctave + octOffset;
      for (const pc of WHITE_ORDER) {
        const note: MusicalNote = { pitchClass: pc, accidental: '', octave: oct };
        const pcKey = PC_WHITE_KEYS[wIdx];
        if (pcKey) binding.set(pcKey.toLowerCase(), note);
        whites.push({ note, isBlack: false, pcKey, whiteIndex: wIdx });

        if (BLACK_AFTER[pc]) {
          const sharpNote: MusicalNote = { pitchClass: pc, accidental: '#', octave: oct };
          const bKey = PC_BLACK_MAP[wIdx];
          if (bKey) binding.set(bKey.toLowerCase(), sharpNote);
          blacks.push({ note: sharpNote, isBlack: true, pcKey: bKey, whiteIndex: wIdx });
        }
        wIdx++;
      }
    }
    return { whiteKeys: whites, blackKeys: blacks, keyBindingMap: binding };
  }, [baseOctave]);

  const keyTimersRef = React.useRef<Map<string, number>>(new Map());

  const triggerNote = useCallback(
    (note: MusicalNote) => {
      const id = noteKeyId(note);
      setLastPlayed(note);
      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      void audioEngine.playNote(note, '4n', timbre);

      const existingTimer = keyTimersRef.current.get(id);
      if (existingTimer !== undefined) {
        window.clearTimeout(existingTimer);
      }
      const tid = window.setTimeout(() => {
        setActiveKeys((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        keyTimersRef.current.delete(id);
      }, 220);
      keyTimersRef.current.set(id, tid);
    },
    [timbre]
  );

  useEffect(() => {
    const timers = keyTimersRef.current;
    return () => {
      timers.forEach((tid) => window.clearTimeout(tid));
      timers.clear();
      audioEngine.stopAll();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const mapped = keyBindingMap.get(e.key.toLowerCase());
      if (mapped) {
        e.preventDefault();
        triggerNote(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [keyBindingMap, triggerNote]);

  const whiteWidthPct = 100 / whiteKeys.length;
  const instState = audioSnap.instruments[timbre];
  const lastHz = lastPlayed
    ? midiToTunedFrequency(noteToMidi(lastPlayed), audioSnap.a4Hz)
    : null;

  return (
    <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('instruments.timbreLabel')}:
          </span>
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
            {PIANO_VIEW_INSTRUMENTS.map((id) => {
              const catalogItem = getCatalogEntry(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTimbre(id);
                    musikaAudioEngine.setInstrument(id);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    timbre === id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {catalogItem.name[language]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {instState?.status === 'loading' && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-violet-400 tabular-nums">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{t('lab.audioLab.statusLoading', { pct: instState.progress })}</span>
            </span>
          )}
          {instState?.status === 'ready' && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('lab.audioLab.statusReady')}</span>
            </span>
          )}

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
            {([3, 4] as const).map((oct) => (
              <button
                key={oct}
                type="button"
                onClick={() => setBaseOctave(oct)}
                className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md cursor-pointer ${
                  baseOctave === oct
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                C{oct}–B{oct + 1}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showKeyHints}
              onChange={(e) => setShowKeyHints(e.target.checked)}
              className="rounded accent-violet-600"
            />
            <span>{t('instruments.showKeyHints')}</span>
          </label>
        </div>
      </div>

      {/* Honest Error Notice if Sample Fetch Fails */}
      {instState?.status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-900 dark:text-rose-200"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <div>
            <p className="font-bold">{t('lab.audioLab.errorBannerTitle')}</p>
            <p className="mt-0.5">{instState.error} {t('lab.audioLab.errorNoFallback')}</p>
          </div>
        </div>
      )}

      {/* Live Notation Readout */}
      <div className="grid md:grid-cols-[1fr_240px] gap-4 items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
        <div className="max-w-xs mx-auto w-full">
          <StaffScore
            clef={lastPlayed && lastPlayed.octave < 4 ? 'bass' : 'treble'}
            notes={lastPlayed ? [lastPlayed] : undefined}
            width={280}
            height={128}
            compact
          />
        </div>
        <div className="text-center md:text-left space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('instruments.lastPlayed')}
          </p>
          <p
            data-testid="piano-last-note"
            className="text-3xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums"
          >
            {lastPlayed ? formatNoteName(lastPlayed, notation, true) : '—'}
          </p>
          {lastHz !== null && (
            <p className="text-xs font-mono text-violet-700 dark:text-violet-400 tabular-nums">
              {lastHz.toFixed(2)} Hz · A4 = {audioSnap.a4Hz} Hz
            </p>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('instruments.playSomething')}
          </p>
        </div>
      </div>

      {/* Playable 2-Octave Keyboard */}
      <div className="overflow-x-auto pb-2">
        <div
          className="relative h-48 min-w-[640px] select-none rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 p-1.5"
          role="group"
          aria-label={t('instruments.timbrePiano')}
        >
          {/* White Keys */}
          <div className="relative flex h-full w-full">
            {whiteKeys.map((wk) => {
              const id = noteKeyId(wk.note);
              const isDown = activeKeys.has(id);
              const label = formatNoteName(wk.note, notation, false);
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={`${formatNoteName(wk.note, notation, true)}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    triggerNote(wk.note);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerNote(wk.note);
                    }
                  }}
                  style={{ width: `${whiteWidthPct}%` }}
                  className={`relative h-full border-r last:border-r-0 border-slate-300 dark:border-slate-700 rounded-b-lg flex flex-col justify-end items-center pb-2.5 transition-colors cursor-pointer ${
                    isDown
                      ? 'bg-violet-100 dark:bg-violet-900 text-violet-900 dark:text-violet-100'
                      : 'bg-white dark:bg-slate-100 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span className="text-xs font-bold leading-none">{label}</span>
                  {showKeyHints && wk.pcKey && (
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                      {wk.pcKey}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Black Keys */}
            {blackKeys.map((bk) => {
              const id = noteKeyId(bk.note);
              const isDown = activeKeys.has(id);
              const leftPct = (bk.whiteIndex + 1) * whiteWidthPct - whiteWidthPct * 0.34;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={`${formatNoteName(bk.note, notation, true)}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerNote(bk.note);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      triggerNote(bk.note);
                    }
                  }}
                  style={{
                    left: `${leftPct}%`,
                    width: `${whiteWidthPct * 0.68}%`,
                  }}
                  className={`absolute top-0 h-[60%] z-10 rounded-b-md flex flex-col justify-end items-center pb-2 transition-colors shadow-md cursor-pointer ${
                    isDown
                      ? 'bg-violet-700 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-200'
                  }`}
                >
                  {showKeyHints && bk.pcKey && (
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {bk.pcKey}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Honest Audio Synthesis Disclaimer */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t('instruments.timbreDisclaimer')}
      </p>
    </section>
  );
};
