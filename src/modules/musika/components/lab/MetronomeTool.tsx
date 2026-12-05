import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Play, Plus, Square } from 'lucide-react';
import { audioEngine } from '../../audio/audioEngine';
import { useI18n } from '../../i18n';

function getItalianTempo(bpm: number): string {
  if (bpm < 60) return 'Largo';
  if (bpm < 72) return 'Adagio';
  if (bpm < 92) return 'Andante';
  if (bpm < 112) return 'Moderato';
  if (bpm < 144) return 'Allegro';
  if (bpm < 176) return 'Vivace';
  return 'Presto';
}

export const MetronomeTool: React.FC = () => {
  const { t } = useI18n();
  const [bpm, setBpm] = useState(96);
  const [beatsPerBar, setBeatsPerBar] = useState<2 | 3 | 4 | 6>(4);
  const [subdivision, setSubdivision] = useState<1 | 2 | 3>(1);
  const [accentFirst, setAccentFirst] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [pendulumSide, setPendulumSide] = useState<'left' | 'right'>('left');

  const timerRef = useRef<number | null>(null);
  const tickCountRef = useRef(0);
  const tapHistoryRef = useRef<number[]>([]);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
    setActiveBeat(-1);
  }, []);

  useEffect(() => {
    return () => {
      stop();
      audioEngine.stopAll();
    };
  }, [stop]);

  const startLoop = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    const intervalMs = 60000 / bpm / subdivision;

    const fireTick = () => {
      const totalSubTicks = beatsPerBar * subdivision;
      const idx = tickCountRef.current % totalSubTicks;
      const isMainBeat = idx % subdivision === 0;
      const beatNum = Math.floor(idx / subdivision);

      if (isMainBeat) {
        setActiveBeat(beatNum);
        setPendulumSide((s) => (s === 'left' ? 'right' : 'left'));
        audioEngine.playClick(accentFirst && beatNum === 0, false);
      } else {
        audioEngine.playClick(false, true);
      }
      tickCountRef.current += 1;
    };

    fireTick();
    timerRef.current = window.setInterval(fireTick, intervalMs);
  }, [bpm, beatsPerBar, subdivision, accentFirst]);

  useEffect(() => {
    if (isRunning) {
      startLoop();
    }
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [isRunning, startLoop]);

  const toggleMetronome = async () => {
    if (isRunning) {
      stop();
    } else {
      await audioEngine.ensureStarted();
      tickCountRef.current = 0;
      setIsRunning(true);
    }
  };

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapHistoryRef.current.filter((ts) => now - ts < 2500);
    recent.push(now);
    tapHistoryRef.current = recent.slice(-6);
    if (recent.length >= 2) {
      const diffs: number[] = [];
      for (let i = 1; i < recent.length; i++) {
        diffs.push(recent[i] - recent[i - 1]);
      }
      const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const computed = Math.max(40, Math.min(208, Math.round(60000 / avg)));
      setBpm(computed);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-8">
      {/* Visual Pendulum + BPM Display */}
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-44 h-36 flex items-end justify-center overflow-hidden">
          <div className="w-36 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div
            className="absolute bottom-2 w-1.5 h-32 rounded-full bg-slate-800 dark:bg-slate-200 origin-bottom transition-transform ease-in-out"
            style={{
              transitionDuration: `${Math.max(120, Math.round(60000 / bpm))}ms`,
              transform: isRunning
                ? pendulumSide === 'left'
                  ? 'rotate(-26deg)'
                  : 'rotate(26deg)'
                : 'rotate(0deg)',
            }}
          >
            <div className="w-5 h-5 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 -ml-[7px] mt-5" />
          </div>
        </div>

        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="-5 BPM"
              onClick={() => setBpm((b) => Math.max(40, b - 5))}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <div>
              <span
                data-testid="metronome-bpm"
                className="text-5xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums"
              >
                {bpm}
              </span>
              <span className="ml-2 text-sm font-mono text-slate-500 dark:text-slate-400">
                BPM
              </span>
            </div>
            <button
              type="button"
              aria-label="+5 BPM"
              onClick={() => setBpm((b) => Math.min(208, b + 5))}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs font-medium text-violet-700 dark:text-violet-400">
            {t('lab.metronome.italianTempo')}: {getItalianTempo(bpm)}
          </p>
        </div>

        <input
          type="range"
          min={40}
          max={208}
          value={bpm}
          aria-label={t('lab.tempoLabel')}
          onChange={(e) => setBpm(Number(e.target.value))}
          className="w-full max-w-md accent-violet-600"
        />

        {/* Beat Visualizers */}
        <div className="flex items-center justify-center gap-3">
          {Array.from({ length: beatsPerBar }, (_, i) => {
            const isNow = activeBeat === i;
            return (
              <div
                key={i}
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-sm font-bold transition-transform ${
                  isNow
                    ? i === 0 && accentFirst
                      ? 'bg-amber-500 text-white scale-110'
                      : 'bg-violet-700 text-white scale-105'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={toggleMetronome}
          className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl text-white transition-colors cursor-pointer ${
            isRunning ? 'bg-rose-600 hover:bg-rose-700' : 'bg-violet-700 hover:bg-violet-800'
          }`}
        >
          {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isRunning ? t('lab.stop') : t('lab.play')}</span>
        </button>

        <button
          type="button"
          onClick={handleTapTempo}
          className="px-5 py-3 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
        >
          {t('lab.metronome.tapTempo')}
        </button>
      </div>

      {/* Meter & Subdivisions */}
      <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('rhythm.timeSig')}
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {([
              { beats: 2 as const, label: '2/4' },
              { beats: 3 as const, label: '3/4' },
              { beats: 4 as const, label: '4/4' },
              { beats: 6 as const, label: '6/8' },
            ]).map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  tickCountRef.current = 0;
                  setBeatsPerBar(m.beats);
                }}
                className={`py-2 text-xs font-mono font-semibold rounded-lg border cursor-pointer ${
                  beatsPerBar === m.beats
                    ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('lab.metronome.subdivision')}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { sub: 1 as const, label: t('lab.metronome.subQuarter') },
              { sub: 2 as const, label: t('lab.metronome.subEighth') },
              { sub: 3 as const, label: t('lab.metronome.subTriplet') },
            ]).map((s) => (
              <button
                key={s.sub}
                type="button"
                onClick={() => {
                  tickCountRef.current = 0;
                  setSubdivision(s.sub);
                }}
                className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  subdivision === s.sub
                    ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={accentFirst}
          onChange={(e) => setAccentFirst(e.target.checked)}
          className="rounded accent-violet-600"
        />
        <span>{t('lab.metronome.accentFirst')}</span>
      </label>
    </div>
  );
};
