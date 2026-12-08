import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  CheckCircle2,
  Cpu,
  HelpCircle,
  Lock,
  Power,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ADVENTURE_ASSETS } from '../../game/adventureEngine';
import { gameSfx } from '../../game/soundFx';
import {
  BOOLEAN_AIRLOCK_MISSIONS,
  BooleanAirlockMission,
  evaluateBooleanCircuit,
} from '../../game/strategistAdventureEngine';
import { mapPointerToCanvasCoords } from '../../utils/responsiveLayout';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import { buildAdventureMetricsSummary } from './adventureMeta';
import { GameHudHeader, GameStageFrame, GameVictoryModal } from './GameResponsiveShell';
import {
  drawKiboPro,
  FloatingPopup,
  ShockwaveRing,
  SparkParticle,
  spawnBurst,
  spawnFloatingText,
  spawnShockwave,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
  updateAndDrawShockwaves,
} from './kiboCanvasSprite';

interface BooleanAirlockGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  onBackToMap: () => void;
}

const CANVAS_W = 640;
const CANVAS_H = 380;

const SWITCH_LABELS = ['A', 'B', 'C'] as const;

function getSwitchPositions(inputCount: 2 | 3): { x: number; y: number }[] {
  if (inputCount === 2) {
    return [
      { x: 96, y: 120 },
      { x: 96, y: 235 },
    ];
  }
  return [
    { x: 92, y: 92 },
    { x: 92, y: 186 },
    { x: 92, y: 280 },
  ];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawPoweredWire(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  active: boolean,
  timeSec: number,
  accentHex = '#38BDF8'
) {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Base conduit
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.lineWidth = active ? 7 : 5;
  ctx.strokeStyle = active ? 'rgba(56, 189, 248, 0.25)' : 'rgba(15, 23, 42, 0.72)';
  ctx.stroke();

  // Inner core
  ctx.lineWidth = active ? 3.2 : 2.2;
  ctx.strokeStyle = active ? accentHex : '#475569';
  ctx.stroke();

  // Flowing electric pulse dots when active
  if (active) {
    const segLengths: number[] = [];
    let totalLen = 0;
    for (let i = 1; i < points.length; i++) {
      const len = Math.hypot(
        points[i][0] - points[i - 1][0],
        points[i][1] - points[i - 1][1]
      );
      segLengths.push(len);
      totalLen += len;
    }

    const pulseSpacing = 44;
    const offset = (timeSec * 82) % pulseSpacing;
    for (let d = offset; d < totalLen; d += pulseSpacing) {
      let acc = 0;
      for (let i = 0; i < segLengths.length; i++) {
        if (d <= acc + segLengths[i]) {
          const t = segLengths[i] > 0 ? (d - acc) / segLengths[i] : 0;
          const px = points[i][0] + (points[i + 1][0] - points[i][0]) * t;
          const py = points[i][1] + (points[i + 1][1] - points[i][1]) * t;
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.arc(px, py, 3.1, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        acc += segLengths[i];
      }
    }
  }
  ctx.restore();
}

function drawLogicGate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  gate: 'AND' | 'OR' | 'XOR' | 'NOT',
  outputActive: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);

  if (gate === 'NOT') {
    ctx.fillStyle = outputActive ? '#0F2942' : '#0F172A';
    ctx.strokeStyle = outputActive ? '#34D399' : '#64748B';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -18);
    ctx.lineTo(14, 0);
    ctx.lineTo(-22, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inversion bubble
    ctx.fillStyle = outputActive ? '#34D399' : '#1E293B';
    ctx.beginPath();
    ctx.arc(20, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = outputActive ? '#A7F3D0' : '#94A3B8';
    ctx.font = '800 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOT', -9, 0);
    ctx.restore();
    return;
  }

  const strokeColor = outputActive ? '#38BDF8' : '#64748B';
  ctx.fillStyle = outputActive ? '#0C2442' : '#0F172A';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.6;

  if (gate === 'AND') {
    ctx.beginPath();
    ctx.moveTo(-30, -25);
    ctx.lineTo(2, -25);
    ctx.arc(2, 0, 25, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-30, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // OR / XOR shield
    ctx.beginPath();
    ctx.moveTo(-30, -25);
    ctx.quadraticCurveTo(4, -25, 30, 0);
    ctx.quadraticCurveTo(4, 25, -30, 25);
    ctx.quadraticCurveTo(-16, 0, -30, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (gate === 'XOR') {
      ctx.beginPath();
      ctx.moveTo(-37, -23);
      ctx.quadraticCurveTo(-23, 0, -37, 23);
      ctx.stroke();
    }
  }

  ctx.fillStyle = outputActive ? '#E0F2FE' : '#94A3B8';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(gate, -2, 0);

  ctx.restore();
}

export function BooleanAirlockGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  onBackToMap,
}: BooleanAirlockGameProps) {
  const muted = !soundEnabled;

  const [missionIdx, setMissionIdx] = useState(0);
  const [inputs, setInputs] = useState<(0 | 1)[]>(() => [
    ...BOOLEAN_AIRLOCK_MISSIONS[0].initialInputs,
  ]);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    BOOLEAN_AIRLOCK_MISSIONS[0].storyPrompt
  );
  const [statusTone, setStatusTone] = useState<'neutral' | 'success' | 'retry'>('neutral');
  const [phase, setPhase] = useState<'playing' | 'sector-clear' | 'victory'>('playing');

  const mission: BooleanAirlockMission = BOOLEAN_AIRLOCK_MISSIONS[missionIdx];
  const liveEval = evaluateBooleanCircuit(mission, inputs);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const doorOpenRef = useRef(0);
  const shakeRef = useRef(0);
  const kiboMoodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');

  const stateRef = useRef({
    mission,
    inputs,
    liveEval,
    phase,
  });
  stateRef.current = { mission, inputs, liveEval, phase };

  useEffect(() => {
    const img = new Image();
    img.src = ADVENTURE_ASSETS.orbitalLogicScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const loadMission = useCallback((idx: number) => {
    const next = BOOLEAN_AIRLOCK_MISSIONS[idx];
    setMissionIdx(idx);
    setInputs([...next.initialInputs]);
    setShowHint(false);
    setStatusMessage(next.storyPrompt);
    setStatusTone('neutral');
    setPhase('playing');
    doorOpenRef.current = 0;
    kiboMoodRef.current = 'idle';
  }, []);

  const toggleSwitch = useCallback(
    (index: number) => {
      if (phase !== 'playing') return;
      if (index >= mission.inputCount) return;
      if (mission.lockedSwitch && mission.lockedSwitch.index === index) {
        gameSfx.gentleRetry(muted);
        shakeRef.current = 5;
        setStatusTone('retry');
        setStatusMessage(`Interruptor bloqueado: ${mission.lockedSwitch.reason}.`);
        return;
      }
      gameSfx.step(muted);
      setInputs((prev) => {
        const next = [...prev];
        next[index] = next[index] === 1 ? 0 : 1;
        return next;
      });
      setStatusTone('neutral');
    },
    [mission, muted, phase]
  );

  const handleTestAirlock = useCallback(() => {
    if (phase !== 'playing') return;
    const evaluation = evaluateBooleanCircuit(mission, inputs);

    if (evaluation.unlocked) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setStatusTone('success');
      setStatusMessage(evaluation.feedback);
      setPhase('sector-clear');
      kiboMoodRef.current = 'cheer';
      gameSfx.combo(nextStreak, muted);
      spawnShockwave(shockwavesRef.current, 558, 185, '#34D399', 88);
      spawnBurst(
        particlesRef.current,
        558,
        185,
        ['#34D399', '#38BDF8', '#FDE047', '#FFFFFF'],
        26
      );
      spawnFloatingText(
        popupsRef.current,
        525,
        118,
        nextStreak >= 2 ? `¡ABIERTA! ×${nextStreak}` : '¡ESCLUSA ABIERTA!',
        '#6EE7B7'
      );

      window.setTimeout(() => {
        if (missionIdx + 1 >= BOOLEAN_AIRLOCK_MISSIONS.length) {
          const stars: 1 | 2 | 3 = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
          const xpEarned = 145 + stars * 18;
          const summary = buildAdventureMetricsSummary({
            chapterId: 'esclusa-logica',
            challengesCompleted: BOOLEAN_AIRLOCK_MISSIONS.length,
            totalChallenges: BOOLEAN_AIRLOCK_MISSIONS.length,
            mistakes,
            hintsUsed,
            stars,
          });
          setPhase('victory');
          gameSfx.victory(muted);
          onComplete(stars, xpEarned, summary.metrics);
        } else {
          loadMission(missionIdx + 1);
        }
      }, 1550);
    } else {
      setMistakes((m) => m + 1);
      setStreak(0);
      setStatusTone('retry');
      setStatusMessage(evaluation.feedback);
      kiboMoodRef.current = 'oops';
      shakeRef.current = 8;
      gameSfx.gentleRetry(muted);
      spawnFloatingText(popupsRef.current, 535, 130, 'CERRADA (0)', '#FDA4AF');
    }
  }, [hintsUsed, inputs, loadMission, mission, missionIdx, mistakes, muted, onComplete, phase, streak]);

  // Keyboard shortcuts: A, B, C to toggle switches; Enter to test airlock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const key = e.key.toLowerCase();
      if (key === 'a') {
        e.preventDefault();
        toggleSwitch(0);
      } else if (key === 'b') {
        e.preventDefault();
        toggleSwitch(1);
      } else if (key === 'c' && mission.inputCount === 3) {
        e.preventDefault();
        toggleSwitch(2);
      } else if (key === 'enter') {
        e.preventDefault();
        handleTestAirlock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTestAirlock, mission.inputCount, phase, toggleSwitch]);

  // Canvas pointer tap directly on switch nodes
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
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

    const positions = getSwitchPositions(mission.inputCount);
    for (let i = 0; i < positions.length; i++) {
      if (Math.hypot(coords.x - positions[i].x, coords.y - positions[i].y) <= 34) {
        toggleSwitch(i);
        return;
      }
    }
    // Clicking directly on the blast door also tests the airlock
    if (coords.x >= 500 && coords.x <= 622 && coords.y >= 72 && coords.y <= 300) {
      handleTestAirlock();
    }
  };

  // Main 2D Canvas animation loop
  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
      if (!ctx) return;

      const timeSec = nowMs / 1000;
      const { mission: m, inputs: inp, liveEval: ev, phase: ph } = stateRef.current;

      // Animate blast doors opening smoothly when sector clears
      const targetDoor = ph === 'sector-clear' || ph === 'victory' ? 1 : 0;
      doorOpenRef.current += (targetDoor - doorOpenRef.current) * 0.11;

      // Subtle screen shake decay
      let shakeX = 0;
      let shakeY = 0;
      if (shakeRef.current > 0.2) {
        shakeX = (Math.random() - 0.5) * shakeRef.current;
        shakeY = (Math.random() - 0.5) * shakeRef.current;
        shakeRef.current *= 0.84;
      } else {
        shakeRef.current = 0;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // 1. Background image + Ku mineral slate tint
      if (bgImgRef.current) {
        ctx.drawImage(bgImgRef.current, 0, 0, CANVAS_W, CANVAS_H);
        ctx.fillStyle = 'rgba(26, 22, 42, 0.78)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
        bgGrad.addColorStop(0, '#1B172C');
        bgGrad.addColorStop(1, '#2B2542');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Crisp technical schematic grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 32; gx < CANVAS_W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_H);
        ctx.stroke();
      }
      for (let gy = 32; gy < CANVAS_H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }

      // Top telemetry formula banner inside canvas
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      drawRoundedRect(ctx, 18, 14, 456, 36, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SECTOR ${m.sectorNumber}/6 · CIRCUITO:`, 30, 32);

      ctx.fillStyle = '#38BDF8';
      ctx.font = '800 13px "IBM Plex Mono", monospace';
      ctx.fillText(m.formulaLabel, 174, 32);

      // 2. Draw circuit wires & gates according to circuitId
      const switches = getSwitchPositions(m.inputCount);
      const aOn = inp[0] === 1;
      const bOn = inp[1] === 1;
      const cOn = inp[2] === 1;
      const stage1On = ev.stage1Value === 1;
      const notOn = ev.notValue === 1;
      const finalOn = ev.finalOutput === 1;

      if (m.circuitId === 'and-2' || m.circuitId === 'xor-2') {
        const gateX = 315;
        const gateY = 178;
        drawPoweredWire(ctx, [[switches[0].x + 26, switches[0].y], [210, switches[0].y], [210, gateY - 12], [gateX - 28, gateY - 12]], aOn, timeSec);
        drawPoweredWire(ctx, [[switches[1].x + 26, switches[1].y], [210, switches[1].y], [210, gateY + 12], [gateX - 28, gateY + 12]], bOn, timeSec);
        drawPoweredWire(ctx, [[gateX + 26, gateY], [512, gateY]], finalOn, timeSec, '#34D399');
        drawLogicGate(ctx, gateX, gateY, m.circuitId === 'and-2' ? 'AND' : 'XOR', finalOn);
      } else if (m.circuitId === 'and-not-2') {
        const notX = 216;
        const notY = switches[1].y;
        const gateX = 354;
        const gateY = 178;
        drawPoweredWire(ctx, [[switches[0].x + 26, switches[0].y], [284, switches[0].y], [284, gateY - 12], [gateX - 28, gateY - 12]], aOn, timeSec);
        drawPoweredWire(ctx, [[switches[1].x + 26, switches[1].y], [notX - 22, notY]], bOn, timeSec);
        drawPoweredWire(ctx, [[notX + 26, notY], [284, notY], [284, gateY + 12], [gateX - 28, gateY + 12]], notOn, timeSec, '#34D399');
        drawPoweredWire(ctx, [[gateX + 26, gateY], [512, gateY]], finalOn, timeSec, '#34D399');
        drawLogicGate(ctx, notX, notY, 'NOT', notOn);
        drawLogicGate(ctx, gateX, gateY, 'AND', finalOn);
      } else {
        // 3-input circuits: Stage 1 gate on (A,B), NOT gate on C, Final gate combining both
        const s1X = 250;
        const s1Y = 139;
        const notX = 250;
        const notY = switches[2].y;
        const finalX = 408;
        const finalY = 198;

        const stage1Gate =
          m.circuitId === 'or-and-not-3'
            ? 'OR'
            : m.circuitId === 'and-or-not-3'
            ? 'AND'
            : 'XOR';
        const finalGate = m.circuitId === 'and-or-not-3' ? 'OR' : 'AND';

        drawPoweredWire(ctx, [[switches[0].x + 24, switches[0].y], [174, switches[0].y], [174, s1Y - 12], [s1X - 28, s1Y - 12]], aOn, timeSec);
        drawPoweredWire(ctx, [[switches[1].x + 24, switches[1].y], [174, switches[1].y], [174, s1Y + 12], [s1X - 28, s1Y + 12]], bOn, timeSec);
        drawPoweredWire(ctx, [[switches[2].x + 24, switches[2].y], [notX - 22, notY]], cOn, timeSec);

        drawPoweredWire(ctx, [[s1X + 26, s1Y], [338, s1Y], [338, finalY - 12], [finalX - 28, finalY - 12]], stage1On, timeSec);
        drawPoweredWire(ctx, [[notX + 26, notY], [338, notY], [338, finalY + 12], [finalX - 28, finalY + 12]], notOn, timeSec, '#34D399');
        drawPoweredWire(ctx, [[finalX + 26, finalY], [512, finalY]], finalOn, timeSec, '#34D399');

        drawLogicGate(ctx, s1X, s1Y, stage1Gate, stage1On);
        drawLogicGate(ctx, notX, notY, 'NOT', notOn);
        drawLogicGate(ctx, finalX, finalY, finalGate, finalOn);
      }

      // 3. Draw clickable Switch Nodes (A, B, [C])
      switches.forEach((pos, idx) => {
        const isOn = inp[idx] === 1;
        const isLocked = m.lockedSwitch?.index === idx;

        ctx.save();
        ctx.translate(pos.x, pos.y);

        // Outer ring glow
        if (isOn) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.beginPath();
          ctx.arc(0, 0, 31, 0, Math.PI * 2);
          ctx.fill();
        }

        // Main switch casing
        ctx.fillStyle = isOn ? '#0EA5E9' : '#1E293B';
        ctx.strokeStyle = isLocked ? '#F59E0B' : isOn ? '#BAE6FD' : '#64748B';
        ctx.lineWidth = isLocked ? 3 : 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Label + bit value
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(SWITCH_LABELS[idx], 0, -6);

        ctx.fillStyle = isOn ? '#FEF08A' : '#94A3B8';
        ctx.font = '800 13px "IBM Plex Mono", monospace';
        ctx.fillText(isOn ? '1' : '0', 0, 9);

        if (isLocked) {
          ctx.fillStyle = '#F59E0B';
          drawRoundedRect(ctx, -22, 26, 44, 15, 5);
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('FIJO', 0, 33.5);
        }

        ctx.restore();
      });

      // 4. Draw Armored Orbital Airlock Blast Door on the right
      const doorX = 510;
      const doorY = 66;
      const doorW = 112;
      const doorH = 248;

      // Inner portal glow visible as doors slide apart
      ctx.save();
      drawRoundedRect(ctx, doorX, doorY, doorW, doorH, 14);
      ctx.clip();

      const portalGrad = ctx.createLinearGradient(doorX, doorY, doorX + doorW, doorY + doorH);
      portalGrad.addColorStop(0, ev.unlocked ? '#059669' : '#0F172A');
      portalGrad.addColorStop(1, ev.unlocked ? '#38BDF8' : '#1E293B');
      ctx.fillStyle = portalGrad;
      ctx.fillRect(doorX, doorY, doorW, doorH);

      // Stars inside opened portal
      if (doorOpenRef.current > 0.05) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ACCESO', doorX + doorW / 2, doorY + doorH / 2 - 8);
        ctx.fillText('ACTIVO', doorX + doorW / 2, doorY + doorH / 2 + 10);
      }

      // Sliding upper & lower blast panels
      const slidePx = doorOpenRef.current * (doorH / 2 - 14);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(doorX, doorY - slidePx, doorW, doorH / 2);
      ctx.fillRect(doorX, doorY + doorH / 2 + slidePx, doorW, doorH / 2);

      // Center seam bar
      ctx.strokeStyle = finalOn ? '#34D399' : '#F43F5E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(doorX + 6, doorY + doorH / 2 - slidePx);
      ctx.lineTo(doorX + doorW - 6, doorY + doorH / 2 - slidePx);
      ctx.moveTo(doorX + 6, doorY + doorH / 2 + slidePx);
      ctx.lineTo(doorX + doorW - 6, doorY + doorH / 2 + slidePx);
      ctx.stroke();

      // Status lock badge on closed door
      if (doorOpenRef.current < 0.35) {
        ctx.fillStyle = finalOn ? '#064E3B' : '#3F1220';
        ctx.strokeStyle = finalOn ? '#34D399' : '#FB7185';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(doorX + doorW / 2, doorY + doorH / 2, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = finalOn ? '#6EE7B7' : '#FDA4AF';
        ctx.font = '800 20px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(finalOn ? '1' : '0', doorX + doorW / 2, doorY + doorH / 2);
      }
      ctx.restore();

      // Door frame outline
      ctx.strokeStyle = finalOn ? '#34D399' : '#475569';
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, doorX, doorY, doorW, doorH, 14);
      ctx.stroke();

      ctx.fillStyle = finalOn ? '#6EE7B7' : '#CBD5E1';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        ev.unlocked ? 'LISTA PARA ABRIR' : finalOn ? 'REVISA LÍMITE' : 'SALIDA: 0',
        doorX + doorW / 2,
        doorY + doorH + 18
      );

      // 5. Ku hovering in bottom-left cockpit
      drawKiboPro(ctx, 42, 355, 0.56, timeSec, kiboMoodRef.current);

      // 6. FX overlays
      updateAndDrawShockwaves(ctx, shockwavesRef.current);
      updateAndDrawParticles(ctx, particlesRef.current, 0.06);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const onesActive = inputs.slice(0, mission.inputCount).filter((v) => v === 1).length;
  const finalStars: 1 | 2 | 3 = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
  const finalXp = 145 + finalStars * 18;

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="esclusa-logica"
            title="La Esclusa Booleana"
            muted={muted}
            onToggleMute={onToggleSound}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#232033]">
                  Sector {mission.sectorNumber}/{BOOLEAN_AIRLOCK_MISSIONS.length}
                </span>
                <span className="text-[#DCD9EA]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#58527A]">Racha {streak}</span>
                <span className="text-[#DCD9EA]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#6E6A85]">Errores {mistakes}</span>
              </>
            }
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Interactive 2D Circuit Canvas */}
            <div className="lg:col-span-7 bg-[#241F36] rounded-2xl border border-[#463F66] overflow-hidden shadow-md">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handleCanvasPointerDown}
                className="w-full h-auto block touch-none cursor-pointer"
                aria-label={`Circuito lógico interactivo ${mission.formulaLabel}`}
              />
              <div className="px-4 py-2.5 bg-[#1D192E] border-t border-[#3E375B] flex flex-wrap items-center justify-between gap-2 text-xs text-[#D5CEF0]">
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#F6C453]" aria-hidden="true" />
                  Toca los interruptores A, B{mission.inputCount === 3 ? ', C' : ''} en el circuito o usa el panel
                </span>
                <span className="font-mono text-[11px] text-[#F6C453]">
                  Teclas: A / B{mission.inputCount === 3 ? ' / C' : ''} · Enter
                </span>
              </div>
            </div>

            {/* Right Control Deck */}
            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-22px_rgba(35,32,51,0.3)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#58527A]">
                  <span>{mission.title}</span>
                  <span className="font-mono text-[#433E61] tabular-nums">
                    Salida: {liveEval.finalOutput}
                  </span>
                </div>
                <p className="text-sm text-[#3F3B52] leading-relaxed">
                  {mission.storyPrompt}
                </p>
              </div>

              {/* Active Formula & Hardware Constraints */}
              <div className="rounded-xl bg-[#F5F4FA] border border-[#DCD9EA] px-3.5 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#6E6A85]">
                    Fórmula del circuito
                  </span>
                  <span className="font-mono text-sm font-bold text-[#232033]">
                    {mission.formulaLabel}
                  </span>
                </div>
                {mission.maxOnes !== undefined && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[#DCD9EA]">
                    <span className="text-amber-800 font-semibold inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                      Límite de energía: máx. {mission.maxOnes} en 1
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        onesActive <= mission.maxOnes ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      Usados: {onesActive}/{mission.maxOnes}
                    </span>
                  </div>
                )}
                {mission.lockedSwitch && (
                  <div className="text-xs text-amber-800 font-semibold inline-flex items-center gap-1 pt-1 border-t border-[#DCD9EA]">
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {mission.lockedSwitch.reason}
                  </div>
                )}
              </div>

              {/* Tactile Switch Controls */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#6E6A85]">
                  Interruptores de entrada
                </div>
                <div
                  className={`grid gap-2.5 ${
                    mission.inputCount === 3 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {Array.from({ length: mission.inputCount }).map((_, idx) => {
                    const isOn = inputs[idx] === 1;
                    const isLocked = mission.lockedSwitch?.index === idx;
                    return (
                      <button
                        key={SWITCH_LABELS[idx]}
                        type="button"
                        onClick={() => toggleSwitch(idx)}
                        disabled={phase !== 'playing'}
                        className={`min-h-[56px] rounded-xl border-2 px-3 py-2 flex flex-col items-center justify-center gap-0.5 transition-all ${
                          isLocked
                            ? 'bg-amber-50 border-amber-300 text-amber-900 cursor-not-allowed'
                            : isOn
                            ? 'bg-[#58527A] border-[#3E3959] text-white shadow-xs'
                            : 'bg-[#FFFDF9] border-[#DCD9EA] text-[#232033] hover:border-[#58527A]'
                        }`}
                      >
                        <span className="text-xs font-bold flex items-center gap-1">
                          {isLocked ? (
                            <Lock className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Power className="w-3 h-3" aria-hidden="true" />
                          )}
                          Entrada {SWITCH_LABELS[idx]}
                        </span>
                        <span className="font-mono text-sm font-extrabold">
                          {isOn ? '1 (ON)' : '0 (OFF)'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Action + Hint */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTestAirlock}
                  disabled={phase !== 'playing'}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#58527A] hover:bg-[#484366] text-white font-bold text-sm border-b-[3px] border-[#312D48] active:border-b-0 active:translate-y-[2px] disabled:opacity-60 transition-all whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Probar esclusa
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setShowHint((h) => {
                      if (!h) setHintsUsed((hCount) => hCount + 1);
                      return !h;
                    })
                  }
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] text-[#433E61] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {showHint ? 'Ocultar pista' : 'Ver pista'}
                </button>
              </div>

              {/* Status Feedback */}
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                  statusTone === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : statusTone === 'retry'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-[#F5F4FA] border-[#DCD9EA] text-[#3F3B52]'
                }`}
              >
                {statusMessage}
              </div>

              {/* Collapsible Hint + Quick Logic Reference */}
              {showHint && (
                <div className="rounded-xl bg-[#F5F4FA] border border-[#DCD9EA] p-3 space-y-2 text-xs text-[#232033]">
                  <div className="font-bold text-[#433E61] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#58527A]" aria-hidden="true" />
                    Pista de Ku
                  </div>
                  <p className="leading-relaxed">{mission.hint}</p>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#DCD9EA] font-mono text-[11px] text-[#3F3B52]">
                    <span>AND: ambos 1</span>
                    <span>OR: al menos un 1</span>
                    <span>XOR: distintos</span>
                    <span>NOT: invierte 0↔1</span>
                  </div>
                </div>
              )}

              <div className="pt-1 border-t border-[#ECEAF4] flex items-center justify-between text-xs text-[#6E6A85]">
                <span>6 sectores · Sin cronómetro</span>
                <button
                  type="button"
                  onClick={() => {
                    setMistakes(0);
                    setHintsUsed(0);
                    setStreak(0);
                    loadMission(0);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#58527A] hover:text-[#232033]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reiniciar
                </button>
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={phase === 'victory'}
            chapterId="esclusa-logica"
            challengesCompleted={BOOLEAN_AIRLOCK_MISSIONS.length}
            totalChallenges={BOOLEAN_AIRLOCK_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            eyebrow="Esclusa Booleana dominada"
            title="¡Circuitos Lógicos Desbloqueados!"
            stars={finalStars}
            xpEarned={finalXp}
            rewardTitle="Arquitecto Booleano"
            onRestart={() => {
              setMistakes(0);
              setHintsUsed(0);
              setStreak(0);
              loadMission(0);
            }}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
