import { useEffect, useRef, useState, useCallback, type PointerEvent } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Crosshair,
  Flame,
  HelpCircle,
  Minus,
  Plus,
  Rocket,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ADVENTURE_ASSETS } from '../../game/adventureEngine';
import {
  PARABOLIC_A_OPTIONS,
  PARABOLIC_MISSIONS,
  evaluateParabolaShot,
  evaluateParabolaY,
  formatParabolaFormula,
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

import { useAdventureLifetime, type AdventureSocialRun } from './adventureSocial';

interface ParabolicCannonGameProps {
  arena?: AdventureSocialRun;
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  onBackToMap: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const CANVAS_W = 640;
const CANVAS_H = 380;
const PAD_L = 48;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 42;
const PLOT_W = CANVAS_W - PAD_L - PAD_R;
const PLOT_H = CANVAS_H - PAD_T - PAD_B;
const MAX_X = 10;
const MAX_Y = 8;

function toCanvasX(wx: number): number {
  return PAD_L + (wx / MAX_X) * PLOT_W;
}

function toCanvasY(wy: number): number {
  return CANVAS_H - PAD_B - (wy / MAX_Y) * PLOT_H;
}

function toWorldX(cx: number): number {
  return ((cx - PAD_L) / PLOT_W) * MAX_X;
}

function toWorldY(cy: number): number {
  return ((CANVAS_H - PAD_B - cy) / PLOT_H) * MAX_Y;
}

function snapHalf(val: number, min: number, max: number): number {
  const snapped = Math.round(val * 2) / 2;
  return Math.max(min, Math.min(max, snapped));
}

export function ParabolicCannonGame({
  onComplete,
  onBackToMap,
  soundEnabled,
  onToggleSound,
  arena,
}: ParabolicCannonGameProps) {
  const {later,frame}=useAdventureLifetime();
  const transitionRef=useRef(false);
  const [missionIndex, setMissionIndex] = useState(0);
  const mission = PARABOLIC_MISSIONS[missionIndex];

  const [a, setA] = useState(mission.initialA);
  const [h, setH] = useState(mission.initialH);
  const [k, setK] = useState(mission.initialK);
  const [attempts, setAttempts] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isFiring, setIsFiring] = useState(false);
  const [draggingVertex, setDraggingVertex] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'info' | 'success' | 'retry';
    text: string;
  }>({
    kind: 'info',
    text: 'Arrastra el vértice dorado (h, k) en la pantalla o usa los mandos y pulsa «¡Lanzar sonda!».',
  });
  const [finished, setFinished] = useState(false);
  const [earnedStars, setEarnedStars] = useState<1 | 2 | 3>(3);
  const [xpAwarded, setXpAwarded] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const shakeRef = useRef(0);
  const kiboMoodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');

  const animStateRef = useRef({
    a,
    h,
    k,
    missionIndex,
    draggingVertex: false,
    probeActive: false,
    probeProgress: 0,
    probeEndX: mission.targetX,
    probeHitTarget: false,
    probeHitObstacle: false,
    collectedRingIdx: new Set<number>(),
    trail: [] as { x: number; y: number }[],
  });

  useEffect(() => {
    animStateRef.current.a = a;
    animStateRef.current.h = h;
    animStateRef.current.k = k;
    animStateRef.current.missionIndex = missionIndex;
    animStateRef.current.draggingVertex = draggingVertex;
  }, [a, h, k, missionIndex, draggingVertex]);

  useEffect(() => {
    const img = new Image();
    img.src = ADVENTURE_ASSETS.orbitalCannonScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const loadMission = useCallback((idx: number) => {
    const next = PARABOLIC_MISSIONS[idx];
    setMissionIndex(idx);
    setA(next.initialA);
    setH(next.initialH);
    setK(next.initialK);
    setShowHint(false);
    setIsFiring(false);
    kiboMoodRef.current = 'idle';
    animStateRef.current.probeActive = false;
    animStateRef.current.trail = [];
    animStateRef.current.collectedRingIdx.clear();
    setFeedback({
      kind: 'info',
      text: next.storyPrompt,
    });
  }, []);

  const handleRestart = () => {
    transitionRef.current=false;
    setFinished(false);
    setAttempts(0);
    setMistakes(0);
    setHintsUsed(0);
    setStreak(0);
    setScore(0);
    particlesRef.current = [];
    popupsRef.current = [];
    shockwavesRef.current = [];
    loadMission(0);
  };

  const handleLaunch = useCallback(() => {
    if (isFiring || finished || transitionRef.current) return;
    transitionRef.current=true;
    const evaluation = evaluateParabolaShot(mission, a, h, k);
    setAttempts((prev) => prev + 1);
    setIsFiring(true);
    gameSfx.launch(!soundEnabled);

    const endX = evaluation.hitObstacle && mission.obstacle
      ? mission.obstacle.x
      : evaluation.hitTarget
      ? mission.targetX
      : Math.min(MAX_X, mission.targetX + 1.2);

    animStateRef.current.probeActive = true;
    animStateRef.current.probeProgress = 0;
    animStateRef.current.probeEndX = endX;
    animStateRef.current.probeHitTarget = evaluation.hitTarget;
    animStateRef.current.probeHitObstacle = evaluation.hitObstacle;
    animStateRef.current.collectedRingIdx.clear();
    animStateRef.current.trail = [];

    const flightDurationMs = 760;
    const startTs = performance.now();

    const stepFlight = (now: number) => {
      const t = Math.min(1, (now - startTs) / flightDurationMs);
      animStateRef.current.probeProgress = t;

      const curX = mission.launchX + (endX - mission.launchX) * t;
      const curY = evaluateParabolaY(curX, a, h, k);
      const px = toCanvasX(curX);
      const py = toCanvasY(curY);
      animStateRef.current.trail.push({ x: px, y: py });
      if (animStateRef.current.trail.length > 36) {
        animStateRef.current.trail.shift();
      }

      // Check ring pickups along flight
      mission.rings.forEach((ring, rIdx) => {
        if (
          !animStateRef.current.collectedRingIdx.has(rIdx) &&
          Math.abs(curX - ring.x) < 0.35 &&
          Math.abs(curY - ring.y) < 0.65
        ) {
          animStateRef.current.collectedRingIdx.add(rIdx);
          spawnBurst(
            particlesRef.current,
            toCanvasX(ring.x),
            toCanvasY(ring.y),
            ['#FDE047', '#F59E0B', '#FFFFFF'],
            14
          );
          spawnFloatingText(
            popupsRef.current,
            toCanvasX(ring.x),
            toCanvasY(ring.y) - 16,
            '+50 ANILLO',
            '#FDE047'
          );
          gameSfx.beacon(!soundEnabled);
        }
      });

      if (t < 1) {
        frame(stepFlight);
        return;
      }

      animStateRef.current.probeActive = false;

      if (evaluation.hitTarget) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const bonusRings = evaluation.ringsCollected * 50;
        const pts = 140 * Math.min(nextStreak, 4) + bonusRings;
        setScore((prev) => prev + pts);
        kiboMoodRef.current = 'cheer';
        shakeRef.current = 11;

        const tx = toCanvasX(mission.targetX);
        const ty = toCanvasY(mission.targetY);
        spawnShockwave(shockwavesRef.current, tx, ty, '#38BDF8', 82);
        spawnShockwave(shockwavesRef.current, tx, ty, '#FDE047', 54);
        spawnBurst(
          particlesRef.current,
          tx,
          ty,
          ['#38BDF8', '#FDE047', '#34D399', '#FFFFFF'],
          34
        );
        spawnFloatingText(
          popupsRef.current,
          tx,
          ty - 24,
          `¡IMPACTO! +${pts}`,
          '#34D399'
        );
        gameSfx.impact(!soundEnabled);
        gameSfx.combo(nextStreak, !soundEnabled);
        setFeedback({ kind: 'success', text: evaluation.feedback });

        later(() => {
          arena?.onStep(missionIndex+1);
          if (missionIndex + 1 >= PARABOLIC_MISSIONS.length) {
            const stars: 1 | 2 | 3 = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
            const xp = 115 + stars * 20;
            const summary = buildAdventureMetricsSummary({
              chapterId: 'canon-parabolico',
              challengesCompleted: PARABOLIC_MISSIONS.length,
              totalChallenges: PARABOLIC_MISSIONS.length,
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
            transitionRef.current=false;
            loadMission(missionIndex + 1);
          }
        }, 1250);
      } else {
        setStreak(0);
        setMistakes((prev) => prev + 1);
        kiboMoodRef.current = 'oops';
        shakeRef.current = evaluation.hitObstacle ? 9 : 4;

        const crashX = toCanvasX(endX);
        const crashY = Math.max(
          PAD_T,
          Math.min(CANVAS_H - PAD_B, toCanvasY(evaluateParabolaY(endX, a, h, k)))
        );
        spawnShockwave(shockwavesRef.current, crashX, crashY, '#F43F5E', 52);
        spawnBurst(
          particlesRef.current,
          crashX,
          crashY,
          ['#F43F5E', '#FB923C', '#FDE047'],
          20
        );
        spawnFloatingText(
          popupsRef.current,
          crashX,
          crashY - 18,
          evaluation.hitObstacle ? '¡ESCUDO!' : 'AJUSTA (h, k)',
          '#FDA4AF'
        );
        gameSfx.gentleRetry(!soundEnabled);
        setFeedback({ kind: 'retry', text: evaluation.feedback });
        transitionRef.current=false;
        setIsFiring(false);
      }
    };

    frame(stepFlight);
  }, [
    a,
    finished,
    h,
    hintsUsed,
    isFiring,
    k,
    loadMission,
    mission,
    missionIndex,
    mistakes,
    onComplete,
    soundEnabled,
    streak,
    arena,later,frame,
  ]);

  // Pointer drag on canvas to move vertex (h, k) directly!
  const updateVertexFromPointer = useCallback((e: PointerEvent<HTMLCanvasElement>) => {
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
    const nextH = snapHalf(toWorldX(coords.x), 1, 9);
    const nextK = snapHalf(toWorldY(coords.y), 1, 7.5);
    setH(nextH);
    setK(nextK);
  }, []);

  const handleCanvasPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (isFiring || finished) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingVertex(true);
    updateVertexFromPointer(e);
    gameSfx.step(!soundEnabled);
  };

  const handleCanvasPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!draggingVertex || isFiring || finished) return;
    updateVertexFromPointer(e);
  };

  const handleCanvasPointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (draggingVertex) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer already released
      }
      setDraggingVertex(false);
    }
  };

  // Main 60fps Canvas Render Loop
  useEffect(() => {
    let rafId = 0;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
      if (!ctx) return;

      const t = now / 1000;
      const st = animStateRef.current;
      const curMission = PARABOLIC_MISSIONS[st.missionIndex];

      ctx.save();

      // Screen shake decay
      if (shakeRef.current > 0.2) {
        const dx = (Math.random() - 0.5) * shakeRef.current;
        const dy = (Math.random() - 0.5) * shakeRef.current;
        ctx.translate(dx, dy);
        shakeRef.current *= 0.85;
      } else {
        shakeRef.current = 0;
      }

      // 1. Ku mineral twilight backdrop
      ctx.fillStyle = '#1E1A30';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      if (bgImgRef.current) {
        ctx.save();
        ctx.globalAlpha = 0.36;
        ctx.drawImage(bgImgRef.current, 0, 0, CANVAS_W, CANVAS_H);
        ctx.restore();
      }

      // Warm violet-slate observatory gradient for crisp graph readability
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, 'rgba(30, 26, 48, 0.62)');
      grad.addColorStop(1, 'rgba(20, 17, 34, 0.86)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 2. Coordinate Grid (0..10 x 0..8)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= MAX_X; gx++) {
        const px = toCanvasX(gx);
        ctx.beginPath();
        ctx.moveTo(px, PAD_T);
        ctx.lineTo(px, CANVAS_H - PAD_B);
        ctx.stroke();

        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(gx), px, CANVAS_H - PAD_B + 16);
      }
      for (let gy = 0; gy <= MAX_Y; gy++) {
        const py = toCanvasY(gy);
        ctx.beginPath();
        ctx.moveTo(PAD_L, py);
        ctx.lineTo(CANVAS_W - PAD_R, py);
        ctx.stroke();

        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(String(gy), PAD_L - 9, py + 4);
      }

      // Bright axes
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(PAD_L, PAD_T);
      ctx.lineTo(PAD_L, CANVAS_H - PAD_B);
      ctx.lineTo(CANVAS_W - PAD_R, CANVAS_H - PAD_B);
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = '#38BDF8';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('x (km)', CANVAS_W - PAD_R - 12, CANVAS_H - 8);
      ctx.fillText('y', PAD_L - 22, PAD_T + 8);

      // 3. Obstacle shield wall (if any)
      if (curMission.obstacle) {
        const obs = curMission.obstacle;
        const ox = toCanvasX(obs.x);
        const yTop = toCanvasY(obs.yMax);
        const yBot = toCanvasY(obs.yMin);

        // Shield energy glow
        ctx.save();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
        ctx.fillRect(ox - 10, yTop, 20, yBot - yTop);
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 3;
        ctx.strokeRect(ox - 7, yTop, 14, yBot - yTop);

        // Animated hazard chevrons
        ctx.fillStyle = '#FDA4AF';
        for (let yy = yTop + 10; yy < yBot - 6; yy += 16) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 6 + yy * 0.2);
          ctx.globalAlpha = 0.4 + pulse * 0.5;
          ctx.fillRect(ox - 4, yy, 8, 4);
        }
        ctx.restore();

        // Top warning beacon
        ctx.fillStyle = '#F43F5E';
        ctx.beginPath();
        ctx.arc(ox, yTop, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Bonus golden orbital rings
      curMission.rings.forEach((ring, rIdx) => {
        const rx = toCanvasX(ring.x);
        const ry = toCanvasY(ring.y);
        const collected = st.collectedRingIdx.has(rIdx);
        if (collected) return;

        const pulse = 1 + Math.sin(t * 5 + rIdx) * 0.14;
        ctx.save();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 10 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 5. Live preview parabola curve y = -a(x - h)^2 + k
      ctx.save();
      ctx.beginPath();
      let started = false;
      for (let sx = 0; sx <= MAX_X; sx += 0.08) {
        const sy = evaluateParabolaY(sx, st.a, st.h, st.k);
        if (sy < -1.5 || sy > MAX_Y + 2) {
          started = false;
          continue;
        }
        const px = toCanvasX(sx);
        const py = toCanvasY(sy);
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 28;
      ctx.stroke();
      ctx.restore();

      // Axis of symmetry guide at x = h
      const vx = toCanvasX(st.h);
      const vy = toCanvasY(st.k);
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx, CANVAS_H - PAD_B);
      ctx.stroke();
      ctx.restore();

      // 6. Launch Cannon Platform at (launchX, launchY)
      const lx = toCanvasX(curMission.launchX);
      const ly = toCanvasY(curMission.launchY);
      ctx.save();
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.arc(lx, ly, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Point barrel toward vertex
      const angle = Math.atan2(vy - ly, vx - lx);
      ctx.translate(lx, ly);
      ctx.rotate(angle);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, -4.5, 22, 9);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(18, -3, 5, 6);
      ctx.restore();

      // Launch coordinate badge
      ctx.fillStyle = '#BAE6FD';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`(${curMission.launchX}, ${curMission.launchY})`, lx, ly + 24);

      // 7. Target Satellite Core at (targetX, targetY)
      const tx = toCanvasX(curMission.targetX);
      const ty = toCanvasY(curMission.targetY);
      const targetPulse = 14 + Math.sin(t * 5.2) * 3;
      ctx.save();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tx, ty, targetPulse + 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#10B981';
      ctx.shadowColor = '#34D399';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(tx, ty, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ECFDF5';
      ctx.beginPath();
      ctx.arc(tx, ty, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#6EE7B7';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Blanco (${curMission.targetX}, ${curMission.targetY})`, tx, ty + 28);

      // 8. Draggable Golden Vertex Handle V(h, k)
      ctx.save();
      const vRadius = st.draggingVertex ? 14 : 11 + Math.sin(t * 4) * 1.2;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
      ctx.beginPath();
      ctx.arc(vx, vy, vRadius + 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(vx, vy, vRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Label above vertex
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '800 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`V(${st.h}, ${st.k})`, vx, Math.max(18, vy - 18));
      ctx.restore();

      // 9. Active plasma probe flight & glowing trail
      if (st.probeActive && st.trail.length > 1) {
        ctx.save();
        for (let i = 1; i < st.trail.length; i++) {
          const alpha = i / st.trail.length;
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.9})`;
          ctx.lineWidth = 2 + alpha * 4;
          ctx.beginPath();
          ctx.moveTo(st.trail[i - 1].x, st.trail[i - 1].y);
          ctx.lineTo(st.trail[i].x, st.trail[i].y);
          ctx.stroke();
        }
        const head = st.trail[st.trail.length - 1];
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Ku observing from the orbital launch deck
      drawKiboPro(ctx, Math.max(36, lx - 24), CANVAS_H - 18, 0.56, t, kiboMoodRef.current);

      // 11. FX layers
      updateAndDrawShockwaves(ctx, shockwavesRef.current);
      updateAndDrawParticles(ctx, particlesRef.current, 0.04);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const formulaText = formatParabolaFormula(a, h, k);
  const yAtLaunchPreview = evaluateParabolaY(mission.launchX, a, h, k);
  const launchDeltaOk = Math.abs(yAtLaunchPreview - mission.launchY) <= 0.65;

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="canon-parabolico"
            title="El Cañón Parabólico"
            muted={!soundEnabled}
            onToggleMute={onToggleSound}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#232033]">
                  Sector {mission.sectorNumber}/{PARABOLIC_MISSIONS.length}
                </span>
                <span className="text-[#58527A]">Pts {score}</span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    ×{Math.min(streak, 4)}
                  </span>
                )}
                <span className="text-[#6E6A85]">Disparos: {attempts}</span>
              </>
            }
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Interactive 2D Trajectory Canvas */}
            <div className="lg:col-span-7 bg-[#241F36] border border-[#463F66] rounded-2xl p-2.5 sm:p-3 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-xs">
                <span className="font-semibold text-[#E2DCF8] inline-flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-[#F6C453]" aria-hidden="true" />
                  {mission.title}
                </span>
                <span className="font-mono text-amber-200 bg-[#1B172A] border border-[#463F66] px-2.5 py-0.5 rounded-lg">
                  {formulaText}
                </span>
              </div>

              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                className="w-full h-auto aspect-[640/380] rounded-xl cursor-grab active:cursor-grabbing touch-none select-none border border-[#3E375B]"
                aria-label="Plano de trayectoria parabólica interactivo. Arrastra el vértice dorado para ajustar h y k."
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#C5BEDF]">
                <span>
                  Arrastra el círculo dorado <strong className="text-amber-300">V(h, k)</strong> directamente en la gráfica
                </span>
                <span
                  className={
                    launchDeltaOk ? 'text-emerald-300 font-semibold' : 'text-amber-300'
                  }
                >
                  Cañón y({mission.launchX}) = {yAtLaunchPreview.toFixed(1)}{' '}
                  {launchDeltaOk ? '✓' : `(meta: ${mission.launchY})`}
                </span>
              </div>
            </div>

            {/* Tactical Quadratic Control Deck */}
            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-22px_rgba(35,32,51,0.3)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#433E61] bg-[#F1EFF9] border border-[#DCD9EA] px-2.5 py-0.5 rounded-md">
                    {mission.conceptTag}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setShowHint((prev) => {
                        if (!prev) setHintsUsed((hCount) => hCount + 1);
                        return !prev;
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#58527A] hover:text-[#2E2A45]"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    {showHint ? 'Ocultar pista' : 'Ver pista'}
                  </button>
                </div>
                <p className="text-sm text-[#3F3B52] leading-relaxed">
                  {mission.storyPrompt}
                </p>
              </div>

              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 leading-relaxed">
                  <strong>Pista de Ku:</strong> {mission.hint}
                </div>
              )}

              {/* Formula & Parameters */}
              <div className="bg-[#28233C] text-white rounded-xl p-3.5 space-y-3 border border-[#463F66]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[#B9B2D6] font-semibold">
                    Ecuación activa
                  </span>
                  <span className="font-mono text-base font-bold text-[#F6C453]">
                    {formulaText}
                  </span>
                </div>

                {/* Vertex h & k precision steppers */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#342E4E] rounded-lg p-2.5 space-y-1.5 border border-[#4A436B]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#DCD6F4] font-medium">Vértice h (x)</span>
                      <span className="font-mono font-bold text-amber-300">{h}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isFiring}
                        onClick={() => {
                          setH((prev) => snapHalf(prev - 0.5, 1, 9));
                          gameSfx.step(!soundEnabled);
                        }}
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#474069] hover:bg-[#58527A] text-white disabled:opacity-40"
                        aria-label="Disminuir h en 0.5"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isFiring}
                        onClick={() => {
                          setH((prev) => snapHalf(prev + 0.5, 1, 9));
                          gameSfx.step(!soundEnabled);
                        }}
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#474069] hover:bg-[#58527A] text-white disabled:opacity-40"
                        aria-label="Aumentar h en 0.5"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#342E4E] rounded-lg p-2.5 space-y-1.5 border border-[#4A436B]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#DCD6F4] font-medium">Altura k (y)</span>
                      <span className="font-mono font-bold text-amber-300">{k}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isFiring}
                        onClick={() => {
                          setK((prev) => snapHalf(prev - 0.5, 1, 7.5));
                          gameSfx.step(!soundEnabled);
                        }}
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#474069] hover:bg-[#58527A] text-white disabled:opacity-40"
                        aria-label="Disminuir k en 0.5"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isFiring}
                        onClick={() => {
                          setK((prev) => snapHalf(prev + 0.5, 1, 7.5));
                          gameSfx.step(!soundEnabled);
                        }}
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center rounded-lg bg-[#474069] hover:bg-[#58527A] text-white disabled:opacity-40"
                        aria-label="Aumentar k en 0.5"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Curvature opening 'a' selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#DCD6F4] font-medium">
                      Abertura <span className="font-mono text-[#F6C453]">a</span>
                    </span>
                    <span className="text-[11px] text-[#B9B2D6]">
                      {mission.allowAdjustA
                        ? 'Menor a = arco más ancho'
                        : `Fijada en a = ${mission.solutionA} en este sector`}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {PARABOLIC_A_OPTIONS.map((opt) => {
                      const active = Math.abs(a - opt) < 1e-6;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={!mission.allowAdjustA || isFiring}
                          onClick={() => {
                            setA(opt);
                            gameSfx.step(!soundEnabled);
                          }}
                          className={`min-h-[40px] rounded-lg font-mono text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#C88A2E] text-white shadow-sm'
                              : 'bg-[#342E4E] text-[#DCD6F4] hover:bg-[#474069] disabled:opacity-40'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Feedback ribbon */}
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

              {/* Primary Fire & Reset actions */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isFiring || finished}
                  onClick={handleLaunch}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-bold text-white bg-[#58527A] hover:bg-[#484366] border-b-[3px] border-[#312D48] active:border-b-0 active:translate-y-[2px] disabled:opacity-50 rounded-xl transition-all"
                >
                  <Rocket className="w-4 h-4" aria-hidden="true" />
                  {isFiring ? 'Sonda en vuelo…' : '¡Lanzar sonda!'}
                </button>
                <button
                  type="button"
                  disabled={isFiring}
                  onClick={() => {
                    setA(mission.initialA);
                    setH(mission.initialH);
                    setK(mission.initialK);
                  }}
                  title="Restablecer parámetros del sector"
                  aria-label="Restablecer parámetros del sector"
                  className="inline-flex items-center justify-center w-12 min-h-[48px] rounded-xl bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] text-[#433E61] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Sector progress dots */}
              <div className="flex items-center justify-between pt-1 border-t border-[#ECEAF4] text-xs text-[#6E6A85]">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  Anillos extra dan +50 pts
                </span>
                <div className="flex items-center gap-1.5">
                  {PARABOLIC_MISSIONS.map((m, idx) => (
                    <span
                      key={m.id}
                      className={`w-2.5 h-2.5 rounded-full ${
                        idx < missionIndex
                          ? 'bg-emerald-500'
                          : idx === missionIndex
                          ? 'bg-[#58527A] ring-2 ring-[#DCD9EA]'
                          : 'bg-[#E2DFEE]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={!arena && finished}
            chapterId="canon-parabolico"
            challengesCompleted={PARABOLIC_MISSIONS.length}
            totalChallenges={PARABOLIC_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            eyebrow="¡Trayectoria parabólica calibrada!"
            title="Cañón Parabólico dominado"
            stars={earnedStars}
            xpEarned={xpAwarded}
            rewardTitle="Ingeniero de Trayectorias"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
