import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Lightbulb,
  Radar,
} from 'lucide-react';
import {
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  RADAR_MISSIONS,
  RADAR_RANGE,
  checkRadarPing,
  getQuadrantLabel,
} from '../../game/expandedAdventureEngine';
import { gameSfx } from '../../game/soundFx';
import {
  FloatingPopup,
  SparkParticle,
  drawKiboTaller,
  spawnBurst,
  spawnFloatingText,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
} from './kiboCanvasSprite';

import type { AdventureCompletionMetrics } from '../../math/progressStore';
import {
  GameFeedback,
  GameProgress,
  HintPanel,
} from '../../../../guardians/game-ui/IkasiGameKit';
import { mapPointerToCanvasCoords } from '../../utils/responsiveLayout';
import { GameHudHeader, GameStageFrame, GameVictoryModal } from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';

import { useAdventureLifetime, type AdventureSocialRun } from './adventureSocial';

interface CartesianRadarGameProps {
  arena?: AdventureSocialRun;
  onBackToMap: () => void;
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    solvedCount: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
}

const CANVAS_W = 500;
const CANVAS_H = 420;
const GRID_CENTER_X = 216;
const GRID_CENTER_Y = 212;
const STEP_PX = 33; // ±5 → 165px radius

export function CartesianRadarGame({
  onBackToMap,
  onComplete,
  soundEnabled,
  onToggleSound,
  arena,
}: CartesianRadarGameProps) {
  const {later}=useAdventureLifetime();
  const transitionRef=useRef(false);
  const meta = getCanonicalAdventureMeta('radar-coordenadas');
  const chapter = meta.chapter;
  const [missionIndex, setMissionIndex] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const muted = soundEnabled !== undefined ? !soundEnabled : localMuted;
  const handleToggleMute = useCallback(() => {
    if (onToggleSound) {
      onToggleSound(muted);
    } else {
      setLocalMuted((m) => !m);
    }
  }, [onToggleSound, muted]);
  const [finished, setFinished] = useState(false);
  const [completedReported, setCompletedReported] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'hint'; text: string }>({
    kind: 'idle',
    text: 'Toca o arrastra sobre el radar (o usa la cruceta táctil) para apuntar a (x, y) y pulsa «Lanzar pulso».',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const moodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');
  const pingWaveRef = useRef<{ x: number; y: number; r: number; alpha: number } | null>(null);
  const liveRef = useRef({
    mission: RADAR_MISSIONS[0],
    cursor: { x: 0, y: 0 },
  });

  const currentMission = RADAR_MISSIONS[missionIndex] ?? RADAR_MISSIONS[RADAR_MISSIONS.length - 1];

  useEffect(() => {
    liveRef.current = { mission: currentMission, cursor };
  }, [currentMission, cursor]);

  const toCanvas = (gx: number, gy: number) => ({
    px: GRID_CENTER_X + gx * STEP_PX,
    py: GRID_CENTER_Y - gy * STEP_PX,
  });

  const fireSonarAt = useCallback(
    (gx: number, gy: number) => {
      if (finished || transitionRef.current) return;
      const { px, py } = toCanvas(gx, gy);
      pingWaveRef.current = { x: px, y: py, r: 6, alpha: 1 };
      const res = checkRadarPing(currentMission, gx, gy);

      if (res.hit) {
        transitionRef.current=true;
        gameSfx.beacon(muted);
        moodRef.current = 'cheer';
        spawnBurst(particlesRef.current, px, py, ['#34D399', '#38BDF8', '#FDE047', '#FFFFFF'], 24);
        spawnFloatingText(popupsRef.current, px, py - 18, `(${gx}, ${gy}) ✓`, '#4ADE80');

        if (missionIndex + 1 >= RADAR_MISSIONS.length) {
          arena?.onStep(missionIndex+1);
          gameSfx.victory(muted);
          setFinished(true);
          setFeedback({
            kind: 'ok',
            text: '¡Radar calibrado al 100%! Dominas los 4 cuadrantes, reflejos y rectas cartesianas.',
          });
          if (!completedReported) {
            setCompletedReported(true);
            const stars = calculateAdventureStars(mistakes);
            const summary = buildAdventureMetricsSummary({
              chapterId: 'radar-coordenadas',
              challengesCompleted: RADAR_MISSIONS.length,
              totalChallenges: RADAR_MISSIONS.length,
              mistakes,
              hintsUsed,
              stars,
            });
            onComplete(stars, chapter.xpReward, RADAR_MISSIONS.length, summary.metrics);
          }
        } else {
          setFeedback({ kind: 'ok', text: `${res.feedback} Cargando siguiente señal...` });
          later(() => {
            arena?.onStep(missionIndex+1);
            transitionRef.current=false;
            setMissionIndex((i) => i + 1);
            setShowHint(false);
            moodRef.current = 'idle';
          }, 760);
        }
      } else {
        gameSfx.gentleRetry(muted);
        moodRef.current = 'oops';
        setMistakes((m) => m + 1);
        setShowHint(true);
        setFeedback({ kind: 'hint', text: res.feedback });
      }
    },
    [finished, currentMission, muted, missionIndex, completedReported, mistakes, hintsUsed, onComplete, chapter.xpReward,arena,later]
  );

  // Keyboard navigation + Enter to ping
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCursor((c) => ({ ...c, x: Math.min(RADAR_RANGE, c.x + 1) }));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCursor((c) => ({ ...c, x: Math.max(-RADAR_RANGE, c.x - 1) }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) => ({ ...c, y: Math.min(RADAR_RANGE, c.y + 1) }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => ({ ...c, y: Math.max(-RADAR_RANGE, c.y - 1) }));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        fireSonarAt(liveRef.current.cursor.x, liveRef.current.cursor.y);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, fireSonarAt]);

  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
        if (ctx) {
          const t = nowMs / 1000;
          const { mission, cursor: cur } = liveRef.current;
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          // Ku mineral astrolabe radar console background
          const bg = ctx.createRadialGradient(
            GRID_CENTER_X,
            GRID_CENTER_Y,
            24,
            GRID_CENTER_X,
            GRID_CENTER_Y,
            250
          );
          bg.addColorStop(0, '#373250');
          bg.addColorStop(1, '#1E1A30');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          const radius = RADAR_RANGE * STEP_PX + 14;

          // Circular radar rings & sweeping beam
          ctx.save();
          ctx.beginPath();
          ctx.arc(GRID_CENTER_X, GRID_CENTER_Y, radius, 0, Math.PI * 2);
          ctx.clip();

          // Sweep wedge
          const sweepAng = (t * 0.9) % (Math.PI * 2);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
          ctx.beginPath();
          ctx.moveTo(GRID_CENTER_X, GRID_CENTER_Y);
          ctx.arc(GRID_CENTER_X, GRID_CENTER_Y, radius, sweepAng - 0.55, sweepAng);
          ctx.closePath();
          ctx.fill();

          // Subtle concentric sonar rings
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.14)';
          ctx.lineWidth = 1;
          for (let ring = 1; ring <= 5; ring++) {
            ctx.beginPath();
            ctx.arc(GRID_CENTER_X, GRID_CENTER_Y, ring * STEP_PX, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          // Cartesian Grid lines (-5..+5)
          for (let i = -RADAR_RANGE; i <= RADAR_RANGE; i++) {
            const px = GRID_CENTER_X + i * STEP_PX;
            const py = GRID_CENTER_Y - i * STEP_PX;

            ctx.strokeStyle = i === 0 ? 'rgba(94, 234, 212, 0.85)' : 'rgba(56, 189, 248, 0.18)';
            ctx.lineWidth = i === 0 ? 2.2 : 1;

            ctx.beginPath();
            ctx.moveTo(px, GRID_CENTER_Y - RADAR_RANGE * STEP_PX);
            ctx.lineTo(px, GRID_CENTER_Y + RADAR_RANGE * STEP_PX);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(GRID_CENTER_X - RADAR_RANGE * STEP_PX, py);
            ctx.lineTo(GRID_CENTER_X + RADAR_RANGE * STEP_PX, py);
            ctx.stroke();

            // Axis numeric labels
            if (i !== 0) {
              ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
              ctx.font = '600 10px "IBM Plex Mono", monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillText(String(i), px, GRID_CENTER_Y + 5);
              ctx.textAlign = 'right';
              ctx.textBaseline = 'middle';
              ctx.fillText(String(i), GRID_CENTER_X - 6, py);
            }
          }

          // Quadrant watermarks (subtle, crisp)
          ctx.fillStyle = 'rgba(94, 234, 212, 0.28)';
          ctx.font = '700 12px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('I (+,+)', GRID_CENTER_X + 108, GRID_CENTER_Y - 142);
          ctx.fillText('II (−,+)', GRID_CENTER_X - 108, GRID_CENTER_Y - 142);
          ctx.fillText('III (−,−)', GRID_CENTER_X - 108, GRID_CENTER_Y + 148);
          ctx.fillText('IV (+,−)', GRID_CENTER_X + 108, GRID_CENTER_Y + 148);

          // Axis arrows X / Y
          ctx.fillStyle = '#5EEAD4';
          ctx.font = '800 12px "IBM Plex Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText('X', GRID_CENTER_X + RADAR_RANGE * STEP_PX + 8, GRID_CENTER_Y - 4);
          ctx.textAlign = 'center';
          ctx.fillText('Y', GRID_CENTER_X, GRID_CENTER_Y - RADAR_RANGE * STEP_PX - 14);

          // Reference points (for symmetry / midpoint / line missions)
          if (mission.referencePoints && mission.referencePoints.length > 0) {
            if (mission.referencePoints.length === 2) {
              const p1 = toCanvas(mission.referencePoints[0].x, mission.referencePoints[0].y);
              const p2 = toCanvas(mission.referencePoints[1].x, mission.referencePoints[1].y);
              ctx.save();
              ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 5]);
              ctx.beginPath();
              ctx.moveTo(p1.px, p1.py);
              ctx.lineTo(p2.px, p2.py);
              ctx.stroke();
              ctx.restore();
            }

            for (const rp of mission.referencePoints) {
              const pos = toCanvas(rp.x, rp.y);
              ctx.fillStyle = rp.color;
              ctx.beginPath();
              ctx.arc(pos.px, pos.py, 7, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.fillStyle = '#F8FAFC';
              ctx.font = '700 11px "IBM Plex Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(rp.label, pos.px, pos.py - 14);
            }
          }

          // Active ping ripple animation
          if (pingWaveRef.current) {
            const pw = pingWaveRef.current;
            pw.r += 2.2;
            pw.alpha -= 0.032;
            if (pw.alpha <= 0) {
              pingWaveRef.current = null;
            } else {
              ctx.save();
              ctx.strokeStyle = `rgba(52, 211, 153, ${pw.alpha})`;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(pw.x, pw.y, pw.r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          }

          // Crosshair cursor
          const cPos = toCanvas(cur.x, cur.y);
          ctx.save();
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cPos.px, cPos.py, 10 + Math.sin(t * 6) * 1.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cPos.px - 14, cPos.py);
          ctx.lineTo(cPos.px + 14, cPos.py);
          ctx.moveTo(cPos.px, cPos.py - 14);
          ctx.lineTo(cPos.px, cPos.py + 14);
          ctx.stroke();
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(cPos.px, cPos.py, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Right side Ku console column
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(404, 34, 84, 72, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#94A3B8';
          ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('MIRA SONAR', 446, 56);
          ctx.fillStyle = '#FDE047';
          ctx.font = '800 16px "IBM Plex Mono", monospace';
          ctx.fillText(`(${cur.x}, ${cur.y})`, 446, 84);

          drawKiboTaller(ctx, 446, 360, 0.92, t, moodRef.current);

          updateAndDrawParticles(ctx, particlesRef.current);
          updateAndDrawFloatingTexts(ctx, popupsRef.current);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getGridPointFromEvent = (
    e: React.PointerEvent<HTMLCanvasElement>
  ): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const pt = mapPointerToCanvasCoords(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      CANVAS_W,
      CANVAS_H
    );
    if (!pt) return null;
    const gx = Math.round((pt.x - GRID_CENTER_X) / STEP_PX);
    const gy = Math.round((GRID_CENTER_Y - pt.y) / STEP_PX);
    if (gx < -RADAR_RANGE || gx > RADAR_RANGE || gy < -RADAR_RANGE || gy > RADAR_RANGE) {
      return null;
    }
    return { x: gx, y: gy };
  };

  const nudgeCursor = useCallback(
    (dx: number, dy: number) => {
      if (finished) return;
      setCursor((c) => {
        const nx = Math.max(-RADAR_RANGE, Math.min(RADAR_RANGE, c.x + dx));
        const ny = Math.max(-RADAR_RANGE, Math.min(RADAR_RANGE, c.y + dy));
        if (nx !== c.x || ny !== c.y) {
          gameSfx.step(muted);
        }
        return { x: nx, y: ny };
      });
    },
    [finished, muted]
  );

  const handleRestart = () => {
    transitionRef.current=false;
    setMissionIndex(0);
    setCursor({ x: 0, y: 0 });
    setMistakes(0);
    setHintsUsed(0);
    setShowHint(false);
    setFinished(false);
    setCompletedReported(false);
    moodRef.current = 'idle';
    particlesRef.current = [];
    popupsRef.current = [];
    setFeedback({
      kind: 'idle',
      text: 'Radar reiniciado. Marca cada coordenada exacta haciendo clic en la cuadrícula.',
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="radar-coordenadas"
            title={chapter.title}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            onRestart={handleRestart}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-slate-700">
                  Señal{' '}
                  <strong>
                    {Math.min(missionIndex + 1, RADAR_MISSIONS.length)}/{RADAR_MISSIONS.length}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">
                  Mira: <strong className="text-[#4B456B]">({cursor.x}, {cursor.y})</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">
                  Ajustes: <strong>{mistakes}</strong>
                </span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={finished ? RADAR_MISSIONS.length : missionIndex}
            total={RADAR_MISSIONS.length}
            label="Señales localizadas"
            rightText={`${Math.min(missionIndex + 1, RADAR_MISSIONS.length)}/${RADAR_MISSIONS.length}`}
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 bg-[#1E1A30] rounded-2xl overflow-hidden border border-[#DCD9EA] shadow-xs">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerMove={(e) => {
                  if (e.pointerType === 'touch' && e.buttons === 0) return;
                  const pt = getGridPointFromEvent(e);
                  if (pt) setCursor(pt);
                }}
                onPointerDown={(e) => {
                  const pt = getGridPointFromEvent(e);
                  if (!pt) return;
                  setCursor(pt);
                  if (e.pointerType !== 'touch') {
                    fireSonarAt(pt.x, pt.y);
                  } else {
                    gameSfx.step(muted);
                  }
                }}
                className="w-full h-auto block cursor-crosshair select-none touch-none"
                aria-label="Radar cartesiano de 4 cuadrantes de menos 5 a más 5"
              />
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#58527A] inline-flex items-center gap-1.5">
                    <Radar className="w-3.5 h-3.5" aria-hidden="true" />
                    {currentMission.category} · Misión {currentMission.missionNumber} de{' '}
                    {RADAR_MISSIONS.length}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 leading-snug">
                    {currentMission.prompt}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowHint((h) => {
                      if (!h) setHintsUsed((c) => c + 1);
                      return !h;
                    });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  Pista
                </button>
              </div>

              <div className="bg-[#373250] text-white rounded-xl px-4 py-3 flex items-center justify-between border border-[#58527A]">
                <div>
                  <div className="text-[11px] text-[#DCD9EA]">Posición de tu mira</div>
                  <div className="text-xs text-amber-200 font-semibold">
                    {getQuadrantLabel(cursor.x, cursor.y)}
                  </div>
                </div>
                <div className="font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                  ({cursor.x}, {cursor.y})
                </div>
              </div>

              <div
                aria-label="Cruceta de precisión para ajustar la mira cartesiana"
                className="grid grid-cols-4 gap-2"
              >
                <button
                  type="button"
                  disabled={finished}
                  onClick={() => nudgeCursor(-1, 0)}
                  aria-label="Mover mira a la izquierda (x menos 1)"
                  className="min-h-[44px] rounded-xl bg-[#F5F4FA] hover:bg-[#EAE7F5] text-[#373250] border border-[#DCD9EA] border-b-2 border-b-[#B9B3D4] active:border-b-0 active:translate-y-[1px] inline-flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>x−1</span>
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={() => nudgeCursor(0, 1)}
                  aria-label="Mover mira arriba (y más 1)"
                  className="min-h-[44px] rounded-xl bg-[#F5F4FA] hover:bg-[#EAE7F5] text-[#373250] border border-[#DCD9EA] border-b-2 border-b-[#B9B3D4] active:border-b-0 active:translate-y-[1px] inline-flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  <span>y+1</span>
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={() => nudgeCursor(0, -1)}
                  aria-label="Mover mira abajo (y menos 1)"
                  className="min-h-[44px] rounded-xl bg-[#F5F4FA] hover:bg-[#EAE7F5] text-[#373250] border border-[#DCD9EA] border-b-2 border-b-[#B9B3D4] active:border-b-0 active:translate-y-[1px] inline-flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  <span>y−1</span>
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={() => nudgeCursor(1, 0)}
                  aria-label="Mover mira a la derecha (x más 1)"
                  className="min-h-[44px] rounded-xl bg-[#F5F4FA] hover:bg-[#EAE7F5] text-[#373250] border border-[#DCD9EA] border-b-2 border-b-[#B9B3D4] active:border-b-0 active:translate-y-[1px] inline-flex items-center justify-center gap-1 font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  <span>x+1</span>
                </button>
              </div>

              <button
                type="button"
                disabled={finished}
                onClick={() => fireSonarAt(cursor.x, cursor.y)}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-[#58527A] hover:bg-[#484266] border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all disabled:opacity-50 cursor-pointer"
              >
                <Crosshair className="w-4 h-4" aria-hidden="true" />
                <span>
                  Lanzar pulso en ({cursor.x}, {cursor.y})
                  <span className="hidden sm:inline"> · Enter</span>
                </span>
              </button>

              <HintPanel guardian="ku" open={showHint} hint={currentMission.hint} />

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'hint' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameVictoryModal
            chapterId="radar-coordenadas"
            open={!arena && finished}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title={`¡${chapter.rewardTitle}!`}
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={RADAR_MISSIONS.length}
            totalChallenges={RADAR_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
