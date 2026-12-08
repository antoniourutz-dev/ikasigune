import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Drum, Play, SlidersHorizontal, Square } from 'lucide-react';
import type { GameLaunchConfig, RhythmEvaluationResult } from '../../types/music';
import {
  computeLatencyCalibration,
  evaluateRhythmPerformance,
  PERFORMANCE_PATTERNS,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const TOLERANCE_PRESETS = [
  { id: 1 as const, ms: 135, labelKey: 'games.level1' },
  { id: 2 as const, ms: 90, labelKey: 'games.level2' },
  { id: 3 as const, ms: 55, labelKey: 'games.level3' },
];

export const RhythmPerformanceGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t } = useI18n();
  const { progress, recordActivity, setLatencyOffsetMs } = useProgress();

  const [patternIdx, setPatternIdx] = useState(() => {
    const requested=PERFORMANCE_PATTERNS.findIndex(p=>p.id===config.performancePatternId);
    if(requested>=0)return requested;
    if (config.level === 3) return 3;
    if (config.level === 2) return 2;
    return 0;
  });
  const [bpm, setBpm] = useState(80);
  const [toleranceLevel, setToleranceLevel] = useState<1 | 2 | 3>(config.level ?? 1);
  const [phase, setPhase] = useState<'idle' | 'countin' | 'playing' | 'done'>('idle');
  const [countInBeat, setCountInBeat] = useState(0);
  const [cursorProgress, setCursorProgress] = useState<number | null>(null);
  const [tapFlash, setTapFlash] = useState(false);
  const [evaluation, setEvaluation] = useState<RhythmEvaluationResult | null>(null);

  // Calibration state
  const [showCalib, setShowCalib] = useState(false);
  const [calibRunning, setCalibRunning] = useState(false);
  const [calibTapsCount, setCalibTapsCount] = useState(0);
  const calibTapsRef = useRef<number[]>([]);
  const calibBeatTimesRef = useRef<number[]>([]);
  const calibTimersRef = useRef<number[]>([]);

  const pattern = PERFORMANCE_PATTERNS[patternIdx % PERFORMANCE_PATTERNS.length];
  const toleranceMs =
    TOLERANCE_PRESETS.find((p) => p.id === toleranceLevel)?.ms ?? 90;

  const patternStartTimeRef = useRef<number>(0);
  const tapTimesRef = useRef<number[]>([]);
  const phaseRef = useRef<'idle' | 'countin' | 'playing' | 'done'>('idle');
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const setPhaseSynced = useCallback((next: 'idle' | 'countin' | 'playing' | 'done') => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const stopSession = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    calibTimersRef.current.forEach((id) => window.clearTimeout(id));
    calibTimersRef.current = [];
    audioEngine.stopAll();
    setPhaseSynced('idle');
    setCursorProgress(null);
    setCountInBeat(0);
    setCalibRunning(false);
  }, [setPhaseSynced]);

  useEffect(() => {
    return () => stopSession();
  }, [stopSession]);

  const registerTap = useCallback(() => {
    audioEngine.playDrum('clave');
    setTapFlash(true);
    window.setTimeout(() => setTapFlash(false), 110);

    const now = performance.now();

    if (calibRunning) {
      calibTapsRef.current.push(now);
      setCalibTapsCount(calibTapsRef.current.length);
      return;
    }

    // Capture taps during playing phase AND early beat-1 taps up to 220ms before beat 0
    if (phaseRef.current === 'playing' || phaseRef.current === 'countin') {
      const relMs = now - patternStartTimeRef.current;
      if (relMs >= -220) {
        tapTimesRef.current.push(relMs);
      }
    }
  }, [calibRunning]);

  // Keyboard spacebar input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !e.repeat &&
        (phase === 'playing' || phase === 'countin' || calibRunning)
      ) {
        e.preventDefault();
        registerTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, calibRunning, registerTap]);

  const startPerformance = async () => {
    stopSession();
    await audioEngine.ensureStarted();
    setEvaluation(null);
    tapTimesRef.current = [];

    const msPerBeat = 60000 / bpm;
    const countInBeats = pattern.totalBeats;
    const patternDurationMs = pattern.totalBeats * msPerBeat;

    // Single drift-free anchor for count-in + performance bar
    const countInStart = performance.now() + 80;
    const barStart = countInStart + countInBeats * msPerBeat;
    patternStartTimeRef.current = barStart;

    setPhaseSynced('countin');

    for (let i = 0; i < countInBeats; i++) {
      const target = countInStart + i * msPerBeat;
      const tid = window.setTimeout(() => {
        audioEngine.playClick(i === 0);
        setCountInBeat(i + 1);
      }, Math.max(0, target - performance.now()));
      timersRef.current.push(tid);
    }

    for (let b = 0; b < pattern.totalBeats; b++) {
      const target = barStart + b * msPerBeat;
      const beatTid = window.setTimeout(() => {
        audioEngine.playClick(b === 0);
      }, Math.max(0, target - performance.now()));
      timersRef.current.push(beatTid);
    }

    const startPlayTid = window.setTimeout(() => {
      setPhaseSynced('playing');

      const tick = () => {
        const elapsed = performance.now() - patternStartTimeRef.current;
        const progressRatio = Math.max(0, Math.min(1, elapsed / patternDurationMs));
        setCursorProgress(progressRatio);

        if (elapsed < patternDurationMs + 220) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setPhaseSynced('done');
          setCursorProgress(null);
          const result = evaluateRhythmPerformance(
            pattern.events,
            tapTimesRef.current,
            bpm,
            toleranceMs,
            progress.latencyOffsetMs
          );
          setEvaluation(result);

          recordActivity({
            gameId: 'rhythm-performance',
            category: 'rhythm',
            score: Math.round(result.accuracyPercent / 10),
            total: 10,
            practicedConcepts: [
              {
                conceptKey: `rhythm-perf:${pattern.id}`,
                labelKey: `${t('games.catalog.rhythm-performance.title')} (${pattern.timeSignature})`,
              },
            ],
            mistakes:
              result.accuracyPercent < 70
                ? [
                    {
                      conceptKey: `rhythm-perf:${pattern.id}`,
                      labelKey: `${t('games.catalog.rhythm-performance.title')} (${pattern.timeSignature})`,
                    },
                  ]
                : [],
            doinuCapture:{timing:{patternId:pattern.id,bpm,toleranceMs,correct:result.correctCount,early:result.earlyCount,late:result.lateCount,missed:result.missedCount,extra:result.extraCount,offsetMs:result.averageOffsetMs,latencyOffsetMs:progress.latencyOffsetMs}},
            isDailyChallenge: config.isDailyChallenge,
            sourceLessonId: config.sourceLessonId,
          });
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    }, Math.max(0, barStart - performance.now()));
    timersRef.current.push(startPlayTid);
  };

  const startCalibration = async () => {
    stopSession();
    await audioEngine.ensureStarted();
    setCalibRunning(true);
    calibTapsRef.current = [];
    setCalibTapsCount(0);
    calibBeatTimesRef.current = [];
    const intervalMs = 600; // 100 BPM
    const startBase = performance.now() + 300;

    for (let i = 0; i < 8; i++) {
      const targetTime = startBase + i * intervalMs;
      calibBeatTimesRef.current.push(targetTime);
      const tid = window.setTimeout(() => {
        audioEngine.playClick(i % 4 === 0);
      }, Math.max(0, targetTime - performance.now()));
      calibTimersRef.current.push(tid);
    }

    const doneTid = window.setTimeout(() => {
      setCalibRunning(false);
      const offset = computeLatencyCalibration(
        calibTapsRef.current,
        calibBeatTimesRef.current
      );
      setLatencyOffsetMs(offset);
    }, 8 * intervalMs + 500);
    calibTimersRef.current.push(doneTid);
  };

  return (
    <GameShell
      title={t('games.catalog.rhythm-performance.title')}
      subtitle={t('games.catalog.rhythm-performance.desc')}
      skill="rhythm"
      isDailyChallenge={config.isDailyChallenge}
      onExit={() => {
        stopSession();
        onExit();
      }}
      onRestart={() => {
        stopSession();
        setEvaluation(null);
      }}
      controls={
        <>
          <div className="flex items-center gap-2">
            <label htmlFor="perf-bpm" className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
              {t('rhythm.perf.tempo')}: <span className="font-mono text-[#3B2616] dark:text-[#FDF6E9]">{bpm} BPM</span>
            </label>
            <input
              id="perf-bpm"
              type="range"
              min={60}
              max={120}
              step={4}
              value={bpm}
              disabled={phase === 'playing' || phase === 'countin'}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-28 accent-[#A25E18]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
              {t('rhythm.perf.tolerance')}:
            </span>
            <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
              {TOLERANCE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={phase==='playing'||phase==='countin'}
                  onClick={() => setToleranceLevel(preset.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    toleranceLevel === preset.id
                      ? 'bg-[#A25E18] text-white shadow-xs'
                      : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
                  }`}
                >
                  {t(preset.labelKey)} (±{preset.ms}ms)
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCalib((v) => !v)}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FFFDF9] dark:bg-[#241A12] text-[#5B3C1C] dark:text-[#F5E6CE] hover:bg-[#FAF1DF] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {t('rhythm.perf.calibrateBtn')} ({progress.latencyOffsetMs} ms)
            </span>
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Latency Calibration Drawer */}
        {showCalib && (
          <div className="p-4 rounded-xl bg-[#FAF1DF]/75 dark:bg-[#2A1F16] border border-[#E6D3B3] dark:border-[#4A3726] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#3B2616] dark:text-[#FDF6E9]">
                  {t('rhythm.perf.calibrationTitle')}
                </h3>
                <p className="text-xs text-[#6B543F] dark:text-[#C7AE8D]">
                  {t('rhythm.perf.calibrationDesc')}
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#A25E18] dark:text-[#F3C46B]">
                {t('rhythm.perf.currentLatency', { ms: progress.latencyOffsetMs })}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!calibRunning ? (
                <button
                  type="button"
                  onClick={startCalibration}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#A25E18] hover:bg-[#965414] text-white cursor-pointer"
                >
                  {t('rhythm.perf.startCalibration')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={registerTap}
                  className="px-5 py-2.5 text-sm font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-white cursor-pointer"
                >
                  {t('rhythm.perf.tapCalibration', { count: Math.min(8, calibTapsCount) })}
                </button>
              )}
              <button
                type="button"
                onClick={() => setLatencyOffsetMs(0)}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {t('rhythm.perf.resetLatency')}
              </button>
            </div>
          </div>
        )}

        {/* Transport + Big Touch/Keyboard Drum Pad */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {phase === 'playing' || phase === 'countin' ? (
            <button
              type="button"
              onClick={stopSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FFFDF9] dark:bg-[#241A12] text-[#3B2616] dark:text-[#FDF6E9] cursor-pointer"
            >
              <Square className="w-4 h-4" aria-hidden="true" />
              <span>{t('rhythm.perf.stop')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startPerformance}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#A25E18] hover:bg-[#965414] text-white shadow-[0_3px_0_#7A420E] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{t('rhythm.perf.start')}</span>
            </button>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              registerTap();
            }}
            className={`w-full sm:w-auto min-w-[240px] inline-flex items-center justify-center gap-2.5 px-7 py-3 text-base font-bold rounded-2xl border-2 transition-transform select-none cursor-pointer ${
              tapFlash
                ? 'scale-95 bg-amber-500 border-amber-600 text-white'
                : 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 dark:border-amber-700 text-amber-900 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-950/70'
            }`}
          >
            <Drum className="w-5 h-5" aria-hidden="true" />
            <span>{t('rhythm.perf.tapButton')}</span>
          </button>
        </div>

        {/* Pattern switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('rhythm.perf.pattern')}:
            </span>
            {PERFORMANCE_PATTERNS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                disabled={phase === 'playing' || phase === 'countin'}
                onClick={() => {
                  setPatternIdx(idx);
                  setEvaluation(null);
                }}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                  idx === patternIdx
                    ? 'border-[#A25E18] bg-[#FAF1DF] dark:bg-[#3A281A] text-[#965414] dark:text-[#F3C46B] font-semibold'
                    : 'border-[#E6D3B3] dark:border-[#4A3726] text-[#6B543F] dark:text-[#C7AE8D]'
                }`}
              >
                #{idx + 1} ({p.timeSignature})
              </button>
            ))}
          </div>

          {phase === 'countin' && (
            <span className="text-sm font-bold text-[#A25E18] dark:text-[#F3C46B] tabular-nums">
              {t('rhythm.perf.countIn', { beat: countInBeat })}
            </span>
          )}
          {phase === 'playing' && (
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {t('rhythm.perf.playing')}
            </span>
          )}
        </div>

        {/* Live VexFlow Score with synced Playhead Cursor */}
        <div className="p-3.5 rounded-xl bg-[#FFFDF9] dark:bg-[#1E1711] border border-[#E6D3B3] dark:border-[#4A3726]">
          <div className="max-w-lg mx-auto">
            <StaffScore
              rhythmEvents={pattern.events}
              timeSignature={pattern.timeSignature}
              cursorProgress={cursorProgress}
              width={540}
              height={104}
              compact
            />
          </div>
        </div>

        {/* High-Resolution Evaluation Report */}
        {evaluation && (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t('rhythm.perf.resultsTitle')}
              </h3>
              <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
                <span>
                  {t('rhythm.perf.accuracy')}:{' '}
                  <strong className="text-[#A25E18] dark:text-[#F3C46B]">
                    {evaluation.accuracyPercent}%
                  </strong>
                </span>
                <span>
                  {t('rhythm.perf.avgOffset')}:{' '}
                  <strong>
                    {evaluation.averageOffsetMs > 0
                      ? `+${evaluation.averageOffsetMs}`
                      : evaluation.averageOffsetMs}{' '}
                    ms
                  </strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center tabular-nums">
              {[
                { label: t('rhythm.perf.correct'), count: evaluation.correctCount, color: 'text-emerald-700 dark:text-emerald-400' },
                { label: t('rhythm.perf.early'), count: evaluation.earlyCount, color: 'text-amber-700 dark:text-amber-400' },
                { label: t('rhythm.perf.late'), count: evaluation.lateCount, color: 'text-orange-700 dark:text-orange-400' },
                { label: t('rhythm.perf.missed'), count: evaluation.missedCount, color: 'text-rose-700 dark:text-rose-400' },
                { label: t('rhythm.perf.extra'), count: evaluation.extraCount, color: 'text-slate-700 dark:text-slate-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <div className={`text-xl font-bold font-mono ${stat.color}`}>
                    {stat.count}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Per-beat timing timeline */}
            <div className="flex flex-wrap gap-2 pt-1">
              {evaluation.items.map((item, i) => {
                const badgeCls =
                  item.status === 'correct'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : item.status === 'early' || item.status === 'late'
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200'
                      : item.status === 'missed'
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300';
                return (
                  <span
                    key={i}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono tabular-nums ${badgeCls}`}
                  >
                    <span>
                      {item.expectedBeat !== null
                        ? `B${item.expectedBeat + 1}`
                        : '+'}
                    </span>
                    <span>
                      {item.deltaMs !== null
                        ? `${item.deltaMs > 0 ? '+' : ''}${item.deltaMs}ms`
                        : t(`rhythm.perf.${item.status}`)}
                    </span>
                  </span>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setPatternIdx((i) => (i + 1) % PERFORMANCE_PATTERNS.length);
                  setEvaluation(null);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#A25E18] hover:bg-[#965414] text-white cursor-pointer"
              >
                {t('rhythm.perf.nextPattern')}
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
};
