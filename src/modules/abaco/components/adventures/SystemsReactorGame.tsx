import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flame,
  HelpCircle,
  Minus,
  Plus,
  Zap,
} from 'lucide-react';
import {
  REACTOR_GRID_RANGE,
  SYSTEM_REACTOR_MISSIONS,
  checkReactorLock,
  formatLinearEquation,
} from '../../game/strategistAdventureEngine';
import { gameSfx } from '../../game/soundFx';
import { mapPointerToCanvasCoords } from '../../utils/responsiveLayout';
import {
  FloatingPopup,
  ShockwaveRing,
  SparkParticle,
  drawKiboPro,
  spawnBurst,
  spawnFloatingText,
  spawnShockwave,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
  updateAndDrawShockwaves,
} from './kiboCanvasSprite';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import { buildAdventureMetricsSummary } from './adventureMeta';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';

interface SystemsReactorGameProps {
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  onBackToMap: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const CANVAS_W = 520;
const CANVAS_H = 420;
const PAD = 38;
const PLOT_W = CANVAS_W - PAD * 2;
const PLOT_H = CANVAS_H - PAD * 2;
const R = REACTOR_GRID_RANGE; // 6

function toCx(gx: number): number {
  return PAD + ((gx + R) / (2 * R)) * PLOT_W;
}

function toCy(gy: number): number {
  return CANVAS_H - PAD - ((gy + R) / (2 * R)) * PLOT_H;
}

function clampGrid(v: number): number {
  return Math.max(-R, Math.min(R, Math.round(v)));
}

export function SystemsReactorGame({
  onComplete,
  onBackToMap,
  soundEnabled,
  onToggleSound,
}: SystemsReactorGameProps) {
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = SYSTEM_REACTOR_MISSIONS[missionIdx];

  const [userM2, setUserM2] = useState(mission.initialM2);
  const [userB2, setUserB2] = useState(mission.initialB2);
  const [cursorX, setCursorX] = useState(0);
  const [cursorY, setCursorY] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'info' | 'success' | 'retry';
    text: string;
  }>({
    kind: 'info',
    text: 'Sitúa la mira en el punto exacto (x, y) donde se cruzan los dos haces y estabiliza el núcleo.',
  });
  const [finished, setFinished] = useState(false);
  const [earnedStars, setEarnedStars] = useState<1 | 2 | 3>(3);
  const [xpAwarded, setXpAwarded] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const shakeRef = useRef(0);
  const kiboMoodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');

  const stateRef = useRef({
    missionIdx,
    userM2,
    userB2,
    cursorX,
    cursorY,
  });

  useEffect(() => {
    stateRef.current = { missionIdx, userM2, userB2, cursorX, cursorY };
  }, [missionIdx, userM2, userB2, cursorX, cursorY]);

  const loadMission = useCallback((idx: number) => {
    const next = SYSTEM_REACTOR_MISSIONS[idx];
    setMissionIdx(idx);
    setUserM2(next.initialM2);
    setUserB2(next.initialB2);
    setCursorX(0);
    setCursorY(0);
    setShowHint(false);
    setTransitioning(false);
    kiboMoodRef.current = 'idle';
    setFeedback({
      kind: 'info',
      text:
        next.mode === 'align-and-locate'
          ? `Paso 1: ajusta pendiente m y corte b del Haz Ámbar a ${next.eq2Label}. Paso 2: apunta al cruce (x, y).`
          : 'Mueve la mira al punto de intersección (x, y) donde ambos haces coinciden.',
    });
  }, []);

  const attemptLock = useCallback(
    (tx: number, ty: number) => {
      if (transitioning || finished) return;
      const result = checkReactorLock(mission, userM2, userB2, tx, ty);

      if (result.hit) {
        setTransitioning(true);
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pts = 140 * Math.min(nextStreak, 4);
        setScore((prev) => prev + pts);
        kiboMoodRef.current = 'cheer';
        shakeRef.current = 10;

        const px = toCx(tx);
        const py = toCy(ty);
        spawnShockwave(shockwavesRef.current, px, py, '#38BDF8', 78);
        spawnShockwave(shockwavesRef.current, px, py, '#FBBF24', 52);
        spawnBurst(
          particlesRef.current,
          px,
          py,
          ['#38BDF8', '#FBBF24', '#34D399', '#FFFFFF'],
          34
        );
        spawnFloatingText(
          popupsRef.current,
          px,
          py - 22,
          `(${tx}, ${ty}) +${pts}`,
          '#34D399'
        );
        gameSfx.impact(!soundEnabled);
        gameSfx.combo(nextStreak, !soundEnabled);
        setFeedback({ kind: 'success', text: result.feedback });

        window.setTimeout(() => {
          if (missionIdx + 1 >= SYSTEM_REACTOR_MISSIONS.length) {
            const stars: 1 | 2 | 3 = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
            const xp = 120 + stars * 20;
            const summary = buildAdventureMetricsSummary({
              chapterId: 'reactor-sistemas',
              challengesCompleted: SYSTEM_REACTOR_MISSIONS.length,
              totalChallenges: SYSTEM_REACTOR_MISSIONS.length,
              mistakes,
              hintsUsed,
              stars,
            });
            setEarnedStars(stars);
            setXpAwarded(xp);
            setFinished(true);
            gameSfx.victory(!soundEnabled);
            onComplete(stars, xp, summary.metrics);
          } else {
            loadMission(missionIdx + 1);
          }
        }, 1200);
      } else {
        setStreak(0);
        setMistakes((prev) => prev + 1);
        kiboMoodRef.current = 'oops';
        shakeRef.current = 5;
        spawnShockwave(shockwavesRef.current, toCx(tx), toCy(ty), '#F43F5E', 38);
        gameSfx.gentleRetry(!soundEnabled);
        setFeedback({ kind: 'retry', text: result.feedback });
      }
    },
    [
      finished,
      hintsUsed,
      loadMission,
      mission,
      missionIdx,
      mistakes,
      onComplete,
      soundEnabled,
      streak,
      transitioning,
      userB2,
      userM2,
    ]
  );

  // Keyboard navigation + Enter to lock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (transitioning || finished) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursorX((x) => clampGrid(x - 1));
        gameSfx.step(!soundEnabled);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursorX((x) => clampGrid(x + 1));
        gameSfx.step(!soundEnabled);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursorY((y) => clampGrid(y + 1));
        gameSfx.step(!soundEnabled);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursorY((y) => clampGrid(y - 1));
        gameSfx.step(!soundEnabled);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        attemptLock(cursorX, cursorY);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [attemptLock, cursorX, cursorY, finished, soundEnabled, transitioning]);

  const handleCanvasPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (transitioning || finished) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = mapPointerToCanvasCoords(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      CANVAS_W,
      CANVAS_H
    );
    if (!coords) return;
    const gx = clampGrid(((coords.x - PAD) / PLOT_W) * (2 * R) - R);
    const gy = clampGrid(((CANVAS_H - PAD - coords.y) / PLOT_H) * (2 * R) - R);
    setCursorX(gx);
    setCursorY(gy);
    gameSfx.step(!soundEnabled);

    // On desktop mouse clicks, immediately test the lock for crisp responsiveness;
    // on touch screens, aim first so fat-finger taps never misfire!
    if (e.pointerType === 'mouse') {
      attemptLock(gx, gy);
    }
  };

  // 60fps Reactor Canvas Render
  useEffect(() => {
    let rafId = 0;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
      if (!ctx) return;

      const t = now / 1000;
      const st = stateRef.current;
      const cur = SYSTEM_REACTOR_MISSIONS[st.missionIdx];

      ctx.save();
      if (shakeRef.current > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current,
          (Math.random() - 0.5) * shakeRef.current
        );
        shakeRef.current *= 0.85;
      } else {
        shakeRef.current = 0;
      }

      // Ku mineral violet-slate reactor backdrop
      const bg = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H / 2,
        30,
        CANVAS_W / 2,
        CANVAS_H / 2,
        320
      );
      bg.addColorStop(0, '#2A2442');
      bg.addColorStop(1, '#191529');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Grid lines (-6..6)
      for (let g = -R; g <= R; g++) {
        const px = toCx(g);
        const py = toCy(g);

        ctx.strokeStyle =
          g === 0 ? 'rgba(148, 163, 184, 0.72)' : 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = g === 0 ? 2 : 1;

        ctx.beginPath();
        ctx.moveTo(px, PAD);
        ctx.lineTo(px, CANVAS_H - PAD);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(PAD, py);
        ctx.lineTo(CANVAS_W - PAD, py);
        ctx.stroke();

        if (g !== 0 && g % 2 === 0) {
          ctx.fillStyle = '#94A3B8';
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(g), px, toCy(0) + 15);
          ctx.textAlign = 'right';
          ctx.fillText(String(g), toCx(0) - 7, py + 4);
        }
      }

      // Axis arrows / labels
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('x', CANVAS_W - PAD + 14, toCy(0) + 4);
      ctx.fillText('y', toCx(0), PAD - 12);

      // Helper to clip and draw a glowing plasma line y = m*x + b
      const drawPlasmaBeam = (m: number, b: number, color: string, glow: string) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(PAD, PAD, PLOT_W, PLOT_H);
        ctx.clip();

        const x1 = -R - 1;
        const y1 = m * x1 + b;
        const x2 = R + 1;
        const y2 = m * x2 + b;

        ctx.strokeStyle = glow;
        ctx.lineWidth = 8;
        ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 5);
        ctx.beginPath();
        ctx.moveTo(toCx(x1), toCy(y1));
        ctx.lineTo(toCx(x2), toCy(y2));
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(toCx(x1), toCy(y1));
        ctx.lineTo(toCx(x2), toCy(y2));
        ctx.stroke();
        ctx.restore();
      };

      // Beam 1 (Cyan)
      drawPlasmaBeam(cur.m1, cur.b1, '#38BDF8', '#0284C7');
      // Beam 2 (Amber - live user dial!)
      drawPlasmaBeam(st.userM2, st.userB2, '#FBBF24', '#D97706');

      // Subtle glowing intersection ring if beams intersect inside grid (not parallel)
      if (cur.m1 !== st.userM2) {
        const ix = (st.userB2 - cur.b1) / (cur.m1 - st.userM2);
        const iy = cur.m1 * ix + cur.b1;
        if (Math.abs(ix) <= R && Math.abs(iy) <= R) {
          const ipx = toCx(ix);
          const ipy = toCy(iy);
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.shadowColor = '#FDE047';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(ipx, ipy, 4.5 + Math.sin(t * 7) * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Player Crosshair Reticle at (cursorX, cursorY)
      const cx = toCx(st.cursorX);
      const cy = toCy(st.cursorY);
      const pulse = 13 + Math.sin(t * 6) * 2;
      ctx.save();
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 20, cy);
      ctx.lineTo(cx - 8, cy);
      ctx.moveTo(cx + 8, cy);
      ctx.lineTo(cx + 20, cy);
      ctx.moveTo(cx, cy - 20);
      ctx.lineTo(cx, cy - 8);
      ctx.moveTo(cx, cy + 8);
      ctx.lineTo(cx, cy + 20);
      ctx.stroke();

      // Coordinate pill next to reticle
      const pill = `(${st.cursorX}, ${st.cursorY})`;
      ctx.font = '800 11px "IBM Plex Mono", monospace';
      const labelX = st.cursorX > 3 ? cx - 34 : cx + 34;
      const labelY = st.cursorY > 4 ? cy + 24 : cy - 20;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(labelX - 28, labelY - 10, 56, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A7F3D0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pill, labelX, labelY + 0.5);
      ctx.restore();

      // Ku monitoring reactor in bottom-left deck
      drawKiboPro(ctx, 48, CANVAS_H - 12, 0.52, t, kiboMoodRef.current);

      // FX layers
      updateAndDrawShockwaves(ctx, shockwavesRef.current);
      updateAndDrawParticles(ctx, particlesRef.current, 0.03);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleRestart = () => {
    setFinished(false);
    setScore(0);
    setStreak(0);
    setMistakes(0);
    setHintsUsed(0);
    loadMission(0);
  };

  const beam2Aligned =
    mission.mode === 'locate' ||
    (userM2 === mission.m2 && userB2 === mission.b2);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="reactor-sistemas"
            title="El Reactor de Sistemas"
            muted={!soundEnabled}
            onToggleMute={onToggleSound}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#232033]">
                  Núcleo {mission.sectorNumber}/{SYSTEM_REACTOR_MISSIONS.length}
                </span>
                <span className="text-[#58527A]">Pts {score}</span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    ×{Math.min(streak, 4)}
                  </span>
                )}
              </>
            }
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Reactor Coordinate Canvas */}
            <div className="lg:col-span-7 bg-[#241F36] border border-[#463F66] rounded-2xl p-2.5 sm:p-3 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-xs">
                <span className="font-semibold text-[#E2DCF8]">
                  {mission.title}
                </span>
                <span className="text-[11px] text-[#C5BEDF]">
                  Toca o haz clic en el plano para mover la mira
                </span>
              </div>

              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handleCanvasPointerDown}
                className="w-full h-auto aspect-[520/420] rounded-xl cursor-crosshair touch-none select-none border border-[#3E375B]"
                aria-label="Plano cartesiano del Reactor de Sistemas 2 por 2"
              />
            </div>

            {/* Right Control Panel */}
            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-22px_rgba(35,32,51,0.3)]">
              {/* System equations card */}
              <div className="bg-[#28233C] border border-[#463F66] rounded-xl p-3.5 space-y-2.5 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B9B2D6]">
                    Sistema lineal 2×2
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setShowHint((prev) => {
                        if (!prev) setHintsUsed((hCount) => hCount + 1);
                        return !prev;
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#F6C453] hover:text-amber-200"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    {showHint ? 'Ocultar' : 'Pista'}
                  </button>
                </div>

                <div className="space-y-1.5 font-mono text-sm">
                  <div className="flex items-center justify-between bg-[#342E4E] px-3 py-2 rounded-lg border-l-4 border-sky-400">
                    <span className="text-sky-300 text-xs font-sans font-semibold">
                      Haz Cian
                    </span>
                    <span className="font-bold text-white">{mission.eq1Label}</span>
                  </div>
                  <div className="flex items-center justify-between bg-[#342E4E] px-3 py-2 rounded-lg border-l-4 border-amber-400">
                    <span className="text-amber-300 text-xs font-sans font-semibold">
                      Haz Ámbar {mission.mode === 'align-and-locate' ? '(meta)' : ''}
                    </span>
                    <span className="font-bold text-white">{mission.eq2Label}</span>
                  </div>
                </div>
              </div>

              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
                  <strong>Pista de Ku:</strong> {mission.hint}
                </div>
              )}

              {/* Beam 2 Live Calibration Dials (Sectors 4–6) */}
              {mission.mode === 'align-and-locate' && (
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-950">
                      Calibrar Haz Ámbar:{' '}
                      <span className="font-mono">{formatLinearEquation(userM2, userB2)}</span>
                    </span>
                    {beam2Aligned && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Alineado
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white border border-amber-200 rounded-lg p-2 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium">Pendiente m</span>
                        <span className="font-mono font-bold text-slate-900">{userM2}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setUserM2((v) => Math.max(-3, v - 1));
                            gameSfx.step(!soundEnabled);
                          }}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center rounded-lg bg-[#F5F4FA] hover:bg-[#EBE8F7] text-[#232033]"
                          aria-label="Disminuir pendiente m"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserM2((v) => Math.min(3, v + 1));
                            gameSfx.step(!soundEnabled);
                          }}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center rounded-lg bg-[#F5F4FA] hover:bg-[#EBE8F7] text-[#232033]"
                          aria-label="Aumentar pendiente m"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-amber-200 rounded-lg p-2 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium">Corte b</span>
                        <span className="font-mono font-bold text-slate-900">{userB2}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setUserB2((v) => Math.max(-5, v - 1));
                            gameSfx.step(!soundEnabled);
                          }}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center rounded-lg bg-[#F5F4FA] hover:bg-[#EBE8F7] text-[#232033]"
                          aria-label="Disminuir corte b"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserB2((v) => Math.min(5, v + 1));
                            gameSfx.step(!soundEnabled);
                          }}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center rounded-lg bg-[#F5F4FA] hover:bg-[#EBE8F7] text-[#232033]"
                          aria-label="Aumentar corte b"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tactile D-Pad + Lock Button */}
              <div className="bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl p-3 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#433E61]">Mira del núcleo</span>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                    ({cursorX}, {cursorY})
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCursorX((x) => clampGrid(x - 1));
                      gameSfx.step(!soundEnabled);
                    }}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#FFFDF9] border border-[#DCD9EA] hover:bg-[#EBE8F7] text-[#232033] text-xs font-bold"
                    aria-label="Mover mira a la izquierda"
                  >
                    <ArrowLeft className="w-4 h-4" /> x−1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCursorY((y) => clampGrid(y + 1));
                      gameSfx.step(!soundEnabled);
                    }}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#FFFDF9] border border-[#DCD9EA] hover:bg-[#EBE8F7] text-[#232033] text-xs font-bold"
                    aria-label="Mover mira hacia arriba"
                  >
                    <ArrowUp className="w-4 h-4" /> y+1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCursorY((y) => clampGrid(y - 1));
                      gameSfx.step(!soundEnabled);
                    }}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#FFFDF9] border border-[#DCD9EA] hover:bg-[#EBE8F7] text-[#232033] text-xs font-bold"
                    aria-label="Mover mira hacia abajo"
                  >
                    <ArrowDown className="w-4 h-4" /> y−1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCursorX((x) => clampGrid(x + 1));
                      gameSfx.step(!soundEnabled);
                    }}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-[#FFFDF9] border border-[#DCD9EA] hover:bg-[#EBE8F7] text-[#232033] text-xs font-bold"
                    aria-label="Mover mira a la derecha"
                  >
                    <ArrowRight className="w-4 h-4" /> x+1
                  </button>
                </div>

                <button
                  type="button"
                  disabled={transitioning || finished}
                  onClick={() => attemptLock(cursorX, cursorY)}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-bold text-white bg-[#58527A] hover:bg-[#484366] border-b-[3px] border-[#312D48] active:border-b-0 active:translate-y-[2px] disabled:opacity-50 rounded-xl transition-all"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  Estabilizar núcleo en ({cursorX}, {cursorY})
                </button>
              </div>

              {/* Feedback */}
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium leading-relaxed border ${
                  feedback.kind === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : feedback.kind === 'retry'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-[#F5F4FA] border-[#DCD9EA] text-[#3F3B52]'
                }`}
              >
                {feedback.text}
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={finished}
            chapterId="reactor-sistemas"
            challengesCompleted={SYSTEM_REACTOR_MISSIONS.length}
            totalChallenges={SYSTEM_REACTOR_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            eyebrow="¡Fusión lineal sincronizada!"
            title="Reactor de Sistemas dominado"
            stars={earnedStars}
            xpEarned={xpAwarded}
            rewardTitle="Arquitecto de Sistemas"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
