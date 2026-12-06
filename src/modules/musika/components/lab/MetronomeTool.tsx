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
    <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-[#FFFDF9] dark:bg-[#181410] border border-[#EBDCB8] dark:border-[#3B2E1E] space-y-8">
      {/* Visual Pendulum + BPM Display */}
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-44 h-36 flex items-end justify-center overflow-hidden">
          <div className="w-36 h-2 rounded-full bg-[#E6D3B3] dark:bg-[#3B2E1E]" />
          <div
            className="absolute bottom-2 w-1.5 h-32 rounded-full bg-[#3B2616] dark:bg-[#E6D3B3] origin-bottom transition-transform ease-in-out"
            style={{
              transitionDuration: `${Math.max(120, Math.round(60000 / bpm))}ms`,
              transform: isRunning
                ? pendulumSide === 'left'
                  ? 'rotate(-26deg)'
                  : 'rotate(26deg)'
                : 'rotate(0deg)',
            }}
          >
            <div className="w-5 h-5 rounded-full bg-[#A25E18] border-2 border-[#FFFDF9] dark:border-[#181410] -ml-[7px] mt-5 shadow-sm" />
          </div>
        </div>

        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="-5 BPM"
              onClick={() => setBpm((b) => Math.max(40, b - 5))}
              className="p-2.5 rounded-lg border border-[#EBDCB8] dark:border-[#3B2E1E] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] dark:hover:bg-[#241C13] cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <div>
              <span
                data-testid="metronome-bpm"
                className="text-5xl font-display font-bold text-[#3B2616] dark:text-[#FBF3E4] tabular-nums"
              >
                {bpm}
              </span>
              <span className="ml-2 text-sm font-mono text-[#6B543F] dark:text-[#C8AD8B]">
                BPM
              </span>
            </div>
            <button
              type="button"
              aria-label="+5 BPM"
              onClick={() => setBpm((b) => Math.min(208, b + 5))}
              className="p-2.5 rounded-lg border border-[#EBDCB8] dark:border-[#3B2E1E] text-[#5B3C1C] dark:text-[#E6D3B3] hover:bg-[#FAF1DF] dark:hover:bg-[#241C13] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs font-semibold text-[#965414] dark:text-[#F3C46B]">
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
          className="w-full max-w-md accent-[#A25E18]"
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
                      ? 'bg-[#D9822B] text-white scale-110 shadow-sm'
                      : 'bg-[#A25E18] text-white scale-105'
                    : 'bg-[#FAF1DF] dark:bg-[#241C13] text-[#6B543F] dark:text-[#C8AD8B] border border-[#EBDCB8] dark:border-[#3B2E1E]'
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
            isRunning
              ? 'bg-rose-600 hover:bg-rose-700'
              : 'bg-[#A25E18] hover:bg-[#965414] shadow-[0_3px_0_#7A420E]'
          }`}
        >
          {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isRunning ? t('lab.stop') : t('lab.play')}</span>
        </button>

        <button
          type="button"
          onClick={handleTapTempo}
          className="px-5 py-3 text-sm font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-[#FAF1DF] dark:bg-[#241C13] text-[#5B3C1C] dark:text-[#FBF3E4] hover:border-[#A25E18] cursor-pointer"
        >
          {t('lab.metronome.tapTempo')}
        </button>
      </div>

      {/* Meter & Subdivisions */}
      <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#EBDCB8] dark:border-[#3B2E1E]">
        <div className="space-y-2">
          <span className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B]">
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
                    ? 'border-[#A25E18] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                    : 'border-[#EBDCB8] dark:border-[#3B2E1E] text-[#6B543F] dark:text-[#C8AD8B]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-[#6B543F] dark:text-[#C8AD8B]">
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
                    ? 'border-[#A25E18] bg-[#FAF1DF] dark:bg-[#2A1F16] text-[#965414] dark:text-[#F3C46B]'
                    : 'border-[#EBDCB8] dark:border-[#3B2E1E] text-[#6B543F] dark:text-[#C8AD8B]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#5B3C1C] dark:text-[#E6D3B3] cursor-pointer">
        <input
          type="checkbox"
          checked={accentFirst}
          onChange={(e) => setAccentFirst(e.target.checked)}
          className="rounded accent-[#A25E18]"
        />
        <span>{t('lab.metronome.accentFirst')}</span>
      </label>
    </div>
  );
};
