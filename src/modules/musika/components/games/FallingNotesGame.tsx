import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Pause, Play } from 'lucide-react';
import type { ClefType, GameLaunchConfig, MusicalNote, PitchClass } from '../../types/music';
import {
  formatNoteName,
  formatPitchClass,
  getNotePoolForClef,
  getStaffPosition,
  PITCH_CLASSES,
} from '../../music/theory';
import { audioEngine, type AudioInstrumentId } from '../../audio/audioEngine';
import { GameShell } from './GameShell';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const FALLING_INSTRUMENTS: { id: AudioInstrumentId; label: string }[] = [
  { id: 'marimba', label: 'Marimba' },
  { id: 'piano', label: 'Piano' },
  { id: 'celesta', label: 'Celesta' },
  { id: 'violin', label: 'Violín' },
];

const TOTAL_NOTES = 12;

type SpeedPreset = 'slow' | 'medium' | 'fast';
const SPEED_PX_PER_SEC: Record<SpeedPreset, number> = {
  slow: 52,
  medium: 78,
  fast: 112,
};
const SPAWN_INTERVAL_MS: Record<SpeedPreset, number> = {
  slow: 2850,
  medium: 2100,
  fast: 1550,
};

interface FallingItem {
  id: number;
  note: MusicalNote;
  staffPos: number;
  laneX: number; // normalized [0.18..0.82]
  y: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const FallingNotesGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, language, notation, theme } = useI18n();
  const { recordActivity } = useProgress();

  const [clef, setClef] = useState<ClefType>(config.clef ?? 'treble');
  const [speed, setSpeed] = useState<SpeedPreset>(
    config.level === 3 ? 'fast' : config.level === 2 ? 'medium' : 'slow'
  );
  const [instrument, setInstrument] = useState<AudioInstrumentId>('marimba');
  const [phase, setPhase] = useState<'idle' | 'playing' | 'paused' | 'done'>('idle');
  const [caught, setCaught] = useState(0);
  const [missed, setMissed] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedbackFlash, setFeedbackFlash] = useState<'ok' | 'bad' | null>(null);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasHeightRef = useRef(300);
  const itemsRef = useRef<FallingItem[]>([]);
  const particlesRef = useRef<BurstParticle[]>([]);
  const spawnedRef = useRef(0);
  const resolvedRef = useRef(0);
  const caughtRef = useRef(0);
  const missedRef = useRef(0);
  const nextIdRef = useRef(1);
  const lastFrameRef = useRef(0);
  const spawnAccumRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  const speedRef = useRef(speed);
  const clefRef = useRef(clef);
  const themeRef = useRef(theme);
  const instrumentRef = useRef<AudioInstrumentId>(instrument);
  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    clefRef.current = clef;
  }, [clef]);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);
  useEffect(() => {
    instrumentRef.current = instrument;
  }, [instrument]);

  const pool = useMemo(
    () => getNotePoolForClef(clef, 2).filter((n) => n.accidental === ''),
    [clef]
  );
  const poolRef = useRef(pool);
  useEffect(() => {
    poolRef.current = pool;
  }, [pool]);

  const finishRound = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    phaseRef.current = 'done';
    setPhase('done');
    const finalCaught = caughtRef.current;
    const res = recordActivity({
      gameId: 'falling-notes',
      category: 'theory',
      score: finalCaught,
      total: TOTAL_NOTES,
      mistakes: mistakesRef.current,
      practicedConcepts: practicedRef.current,
      isDailyChallenge: config.isDailyChallenge,
      sourceLessonId: config.sourceLessonId,
    });
    setSummary({
      score: finalCaught,
      total: TOTAL_NOTES,
      xpEarned: res.xpEarned,
      stars: res.stars,
    });
  }, [recordActivity, config.isDailyChallenge, config.sourceLessonId]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const resetGame = useCallback(() => {
    stopLoop();
    audioEngine.stopAll();
    itemsRef.current = [];
    particlesRef.current = [];
    spawnedRef.current = 0;
    resolvedRef.current = 0;
    caughtRef.current = 0;
    missedRef.current = 0;
    spawnAccumRef.current = 0;
    mistakesRef.current = [];
    practicedRef.current = [];
    setCaught(0);
    setMissed(0);
    setCombo(0);
    setSummary(null);
    phaseRef.current = 'idle';
    setPhase('idle');
  }, [stopLoop]);

  useEffect(() => {
    return () => {
      stopLoop();
      audioEngine.stopAll();
    };
  }, [stopLoop]);

  const spawnNote = useCallback(() => {
    if (spawnedRef.current >= TOTAL_NOTES) return;
    const list = poolRef.current;
    const note = list[Math.floor(Math.random() * list.length)];
    const lanes = [0.22, 0.5, 0.78];
    const laneX = lanes[spawnedRef.current % lanes.length];
    itemsRef.current.push({
      id: nextIdRef.current++,
      note,
      staffPos: getStaffPosition(note, clefRef.current),
      laneX,
      y: -52,
    });
    spawnedRef.current += 1;
  }, []);

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height || 300));
    canvasHeightRef.current = h;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const isDark = themeRef.current === 'dark';
    // Background
    ctx.fillStyle = isDark ? '#0b1220' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    // Subtle vertical lane guides
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.09)' : 'rgba(15,23,42,0.06)';
    ctx.lineWidth = 1;
    [0.22, 0.5, 0.78].forEach((lx) => {
      ctx.beginPath();
      ctx.moveTo(lx * w, 0);
      ctx.lineTo(lx * w, h - 36);
      ctx.stroke();
    });

    // Catch / Danger floor line
    const floorY = h - 34;
    ctx.strokeStyle = isDark ? '#f59e0b' : '#d97706';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(16, floorY);
    ctx.lineTo(w - 16, floorY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Identify lowest (target) falling note
    let targetId = -1;
    let maxY = -Infinity;
    for (const item of itemsRef.current) {
      if (item.y > maxY) {
        maxY = item.y;
        targetId = item.id;
      }
    }

    // Draw each falling staff card
    const cardW = Math.min(168, w * 0.3);
    const cardH = 88;
    const lineGap = 7;

    for (const item of itemsRef.current) {
      const cx = item.laneX * w;
      const cy = item.y;
      const isTarget = item.id === targetId;
      const x0 = cx - cardW / 2;
      const y0 = cy - cardH / 2;

      // Card container
      ctx.fillStyle = isDark ? '#111c33' : '#ffffff';
      ctx.strokeStyle = isTarget
        ? '#0284c7'
        : isDark
          ? '#334155'
          : '#cbd5e1';
      ctx.lineWidth = isTarget ? 2.5 : 1.5;

      ctx.beginPath();
      ctx.roundRect(x0, y0, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      // 5 staff lines (bottom line = pos 0, top line = pos 8)
      const bottomLineY = cy + 16;
      ctx.strokeStyle = isDark ? '#94a3b8' : '#475569';
      ctx.lineWidth = 1;
      for (let l = 0; l < 5; l++) {
        const ly = bottomLineY - l * lineGap;
        ctx.beginPath();
        ctx.moveTo(x0 + 14, ly);
        ctx.lineTo(x0 + cardW - 14, ly);
        ctx.stroke();
      }

      // Clef label glyph
      ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
      ctx.font = 'bold 26px serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const clefChar =
        clefRef.current === 'bass'
          ? '𝄢'
          : clefRef.current === 'alto'
            ? '𝄡'
            : '𝄞';
      ctx.fillText(clefChar, x0 + 16, bottomLineY - 2 * lineGap);

      // Note position: each staff step = lineGap / 2
      const noteX = cx + 18;
      const noteY = bottomLineY - item.staffPos * (lineGap / 2);

      // Ledger lines if below 0 or above 8
      ctx.strokeStyle = isDark ? '#cbd5e1' : '#334155';
      ctx.lineWidth = 1.25;
      if (item.staffPos <= -2) {
        for (let p = -2; p >= item.staffPos; p -= 2) {
          const ly = bottomLineY - p * (lineGap / 2);
          ctx.beginPath();
          ctx.moveTo(noteX - 11, ly);
          ctx.lineTo(noteX + 11, ly);
          ctx.stroke();
        }
      }
      if (item.staffPos >= 10) {
        for (let p = 10; p <= item.staffPos; p += 2) {
          const ly = bottomLineY - p * (lineGap / 2);
          ctx.beginPath();
          ctx.moveTo(noteX - 11, ly);
          ctx.lineTo(noteX + 11, ly);
          ctx.stroke();
        }
      }

      // Notehead
      ctx.save();
      ctx.translate(noteX, noteY);
      ctx.rotate(-0.3);
      ctx.fillStyle = isTarget ? '#0284c7' : isDark ? '#f8fafc' : '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.8, 4.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Stem
      ctx.strokeStyle = isTarget ? '#0284c7' : isDark ? '#f8fafc' : '#0f172a';
      ctx.lineWidth = 1.6;
      const stemUp = item.staffPos < 4;
      ctx.beginPath();
      if (stemUp) {
        ctx.moveTo(noteX + 5, noteY);
        ctx.lineTo(noteX + 5, noteY - 22);
      } else {
        ctx.moveTo(noteX - 5, noteY);
        ctx.lineTo(noteX - 5, noteY + 22);
      }
      ctx.stroke();
    }

    // Draw catch particles
    for (const p of particlesRef.current) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }, []);

  // Draw initial idle canvas whenever theme/clef/phase changes
  useEffect(() => {
    drawScene();
  }, [drawScene, theme, clef, phase]);

  const startLoop = useCallback(() => {
    stopLoop();
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      // Spawn new notes
      spawnAccumRef.current += dt * 1000;
      const interval = SPAWN_INTERVAL_MS[speedRef.current];
      if (
        spawnedRef.current < TOTAL_NOTES &&
        (itemsRef.current.length === 0 || spawnAccumRef.current >= interval)
      ) {
        spawnAccumRef.current = 0;
        spawnNote();
      }

      // Advance falling items
      const vy = SPEED_PX_PER_SEC[speedRef.current];
      const floorLimit = canvasHeightRef.current - 34 - 36;
      const survivors: FallingItem[] = [];
      for (const item of itemsRef.current) {
        item.y += vy * dt;
        if (item.y >= floorLimit) {
          missedRef.current += 1;
          resolvedRef.current += 1;
          setMissed(missedRef.current);
          setCombo(0);
          audioEngine.playFeedback(false);
          const concept = {
            conceptKey: `falling:${clefRef.current}:${item.note.pitchClass}${item.note.octave}`,
            labelKey: formatNoteName(item.note, notation, true),
          };
          practicedRef.current.push(concept);
          mistakesRef.current.push(concept);
        } else {
          survivors.push(item);
        }
      }
      itemsRef.current = survivors;

      // Update particles
      particlesRef.current = particlesRef.current
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dt,
          y: p.y + p.vy * dt,
          life: p.life - dt * 2.1,
        }))
        .filter((p) => p.life > 0);

      drawScene();

      if (resolvedRef.current >= TOTAL_NOTES && itemsRef.current.length === 0) {
        finishRound();
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [stopLoop, spawnNote, drawScene, finishRound, notation]);

  const beginFallingLive = useCallback(async () => {
    await audioEngine.ensureStarted();
    if (phaseRef.current === 'idle') {
      spawnAccumRef.current = SPAWN_INTERVAL_MS[speedRef.current];
    }
    phaseRef.current = 'playing';
    setPhase('playing');
    startLoop();
  }, [startLoop]);

  const handlePause = useCallback(() => {
    stopLoop();
    phaseRef.current = 'paused';
    setPhase('paused');
  }, [stopLoop]);

  const focus = usePlayFocusCountdown({
    onBeginLive: beginFallingLive,
    onExitFocus: () => {
      if (phaseRef.current === 'playing') {
        handlePause();
      }
    },
  });

  const { setFocusedOnly } = focus;
  useEffect(() => {
    if (summary) setFocusedOnly(false);
  }, [summary, setFocusedOnly]);

  const handleStartOrResume = () => {
    void audioEngine.ensureStarted();
    focus.startFocusWithCountdown();
  };

  const handleGuess = useCallback(
    (pc: PitchClass) => {
      if (phaseRef.current !== 'playing' || itemsRef.current.length === 0) return;

      // Target the lowest note on screen
      let lowestIdx = 0;
      for (let i = 1; i < itemsRef.current.length; i++) {
        if (itemsRef.current[i].y > itemsRef.current[lowestIdx].y) {
          lowestIdx = i;
        }
      }

      const target = itemsRef.current[lowestIdx];
      const concept = {
        conceptKey: `falling:${clefRef.current}:${target.note.pitchClass}${target.note.octave}`,
        labelKey: formatNoteName(target.note, notation, true),
      };

      if (target.note.pitchClass === pc) {
        audioEngine.playNote(target.note, '8n', instrumentRef.current);
        const canvas = canvasRef.current;
        const w = canvas ? canvas.getBoundingClientRect().width : 600;
        const bx = target.laneX * w;
        const by = target.y;
        for (let k = 0; k < 10; k++) {
          const angle = (Math.PI * 2 * k) / 10;
          particlesRef.current.push({
            x: bx,
            y: by,
            vx: Math.cos(angle) * (60 + Math.random() * 60),
            vy: Math.sin(angle) * (60 + Math.random() * 60),
            life: 1,
            color: k % 2 === 0 ? '#0ea5e9' : '#10b981',
          });
        }
        itemsRef.current.splice(lowestIdx, 1);
        caughtRef.current += 1;
        resolvedRef.current += 1;
        practicedRef.current.push(concept);
        setCaught(caughtRef.current);
        setCombo((c) => c + 1);
        setFeedbackFlash('ok');
        window.setTimeout(() => setFeedbackFlash(null), 160);

        if (resolvedRef.current >= TOTAL_NOTES && itemsRef.current.length === 0) {
          drawScene();
          finishRound();
        }
      } else {
        setCombo(0);
        mistakesRef.current.push(concept);
        audioEngine.playFeedback(false);
        setFeedbackFlash('bad');
        window.setTimeout(() => setFeedbackFlash(null), 180);
      }
    },
    [notation, drawScene, finishRound]
  );

  // Keyboard shortcuts C D E F G A B
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing') return;
      const upper = e.key.toUpperCase() as PitchClass;
      if (PITCH_CLASSES.includes(upper)) {
        e.preventDefault();
        handleGuess(upper);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGuess]);

  return (
    <GameShell
      title={t('games.catalog.falling-notes.title')}
      subtitle={t('falling.subtitle')}
      currentStep={Math.min(TOTAL_NOTES - 1, caught + missed)}
      totalSteps={TOTAL_NOTES}
      score={caught}
      isDailyChallenge={config.isDailyChallenge}
      onExit={() => {
        resetGame();
        onExit();
      }}
      onRestart={resetGame}
      summary={summary}
      controls={
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('games.clefLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['treble', 'bass', 'alto'] as ClefType[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={phase === 'playing'}
                  onClick={() => {
                    setClef(c);
                    resetGame();
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                    clef === c
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t(
                    c === 'treble'
                      ? 'games.clefTreble'
                      : c === 'bass'
                        ? 'games.clefBass'
                        : 'games.clefAlto'
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('falling.speedLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {([
                { id: 'slow' as const, label: t('falling.speedSlow') },
                { id: 'medium' as const, label: t('falling.speedMedium') },
                { id: 'fast' as const, label: t('falling.speedFast') },
              ]).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpeed(sp.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    speed === sp.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('nav.instruments')}:
            </span>
            <select
              value={instrument}
              onChange={(e) => {
                const next = e.target.value as AudioInstrumentId;
                setInstrument(next);
                void audioEngine.preloadInstrument(next);
              }}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {FALLING_INSTRUMENTS.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.label}
                </option>
              ))}
            </select>
          </div>

          <div className="ml-auto flex items-center gap-4 text-xs font-mono tabular-nums">
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              {t('falling.caught')}: {caught}
            </span>
            <span className="text-rose-600 dark:text-rose-400 font-semibold">
              {t('falling.missed')}: {missed}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-bold">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              {t('falling.combo')} ×{combo}
            </span>
          </div>
        </>
      }
    >
      <PlayFocusFrame
        isFocused={focus.isFocused}
        isCountingDown={focus.isCountingDown}
        countdownRemaining={focus.countdownRemaining}
        title={t('games.catalog.falling-notes.title')}
        language={language}
        onExitFocus={focus.exitFocus}
        onSkipCountdown={focus.skipCountdown}
      >
      <div className="space-y-3 w-full">
        {/* Canvas Arcade Stage */}
        <div
          className={`relative rounded-xl overflow-hidden border-2 transition-colors ${
            feedbackFlash === 'ok'
              ? 'border-emerald-500'
              : feedbackFlash === 'bad'
                ? 'border-rose-500'
                : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <canvas
            ref={canvasRef}
            data-testid="falling-notes-canvas"
            className={`w-full block transition-all duration-300 ${
              focus.isFocused
                ? 'h-[clamp(280px,58dvh,500px)]'
                : 'h-[clamp(220px,43dvh,330px)]'
            }`}
            aria-label={t('games.catalog.falling-notes.title')}
          />

          {(phase === 'idle' || phase === 'paused') && !focus.isCountingDown && (
            <div className="absolute inset-0 bg-slate-950/60 flex flex-col items-center justify-center gap-3 p-4 text-center">
              <p className="text-sm font-semibold text-white">
                {t('falling.readyHint')}
              </p>
              <button
                type="button"
                data-start="true"
                onClick={handleStartOrResume}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-sky-700 hover:bg-sky-800 text-white shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>
                  {phase === 'paused' ? t('falling.resume') : t('falling.start')}
                </span>
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <button
              type="button"
              onClick={handlePause}
              className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('falling.pause')}</span>
            </button>
          )}
        </div>

        {/* Note Catch Buttons */}
        <div data-testid="falling-notes-buttons" className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {PITCH_CLASSES.map((pc) => (
            <button
              key={pc}
              type="button"
              disabled={phase !== 'playing'}
              onClick={() => handleGuess(pc)}
              className="py-2.5 px-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 disabled:opacity-45 transition-all active:scale-95 cursor-pointer"
            >
              {formatPitchClass(pc, notation)}
            </button>
          ))}
        </div>
      </div>
      </PlayFocusFrame>
    </GameShell>
  );
};
