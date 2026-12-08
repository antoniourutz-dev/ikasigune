import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  CheckCircle2,
  Flame,
  HelpCircle,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ADVENTURE_ASSETS } from '../../game/adventureEngine';
import { gameSfx } from '../../game/soundFx';
import {
  evaluatePolynomialForge,
  formatBinomialFactor,
  formatExpandedQuadratic,
  formatFactoredProduct,
  POLYNOMIAL_FORGE_MISSIONS,
  PolynomialForgeMission,
} from '../../game/strategistAdventureEngine';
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

interface PolynomialForgeGameProps {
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

function formatAxisLabel(val: number): string {
  if (val === 0) return '0';
  return val > 0 ? `+${val}` : `−${Math.abs(val)}`;
}

function formatXAreaLabel(val: number): string {
  if (val === 0) return '0x';
  if (val === 1) return '+x';
  if (val === -1) return '−x';
  return val > 0 ? `+${val}x` : `−${Math.abs(val)}x`;
}

function formatCornerAreaLabel(val: number): string {
  if (val === 0) return '0';
  return val > 0 ? `+${val}` : `−${Math.abs(val)}`;
}

export function PolynomialForgeGame({
  soundEnabled,
  onToggleSound,
  onComplete,
  onBackToMap,
}: PolynomialForgeGameProps) {
  const muted = !soundEnabled;

  const [missionIdx, setMissionIdx] = useState(0);
  const [firstDial, setFirstDial] = useState<number>(
    POLYNOMIAL_FORGE_MISSIONS[0].initialFirst
  );
  const [secondDial, setSecondDial] = useState<number>(
    POLYNOMIAL_FORGE_MISSIONS[0].initialSecond
  );
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    POLYNOMIAL_FORGE_MISSIONS[0].storyPrompt
  );
  const [statusTone, setStatusTone] = useState<'neutral' | 'success' | 'retry'>('neutral');
  const [phase, setPhase] = useState<'playing' | 'sector-clear' | 'victory'>('playing');

  const mission: PolynomialForgeMission = POLYNOMIAL_FORGE_MISSIONS[missionIdx];
  const trueB = mission.p + mission.q;
  const trueC = mission.p * mission.q;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const shakeRef = useRef(0);
  const forgeFlashRef = useRef(0);
  const kiboMoodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');

  const stateRef = useRef({
    mission,
    firstDial,
    secondDial,
    phase,
  });
  stateRef.current = { mission, firstDial, secondDial, phase };

  useEffect(() => {
    const img = new Image();
    img.src = ADVENTURE_ASSETS.orbitalForgeScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const loadMission = useCallback((idx: number) => {
    const next = POLYNOMIAL_FORGE_MISSIONS[idx];
    setMissionIdx(idx);
    setFirstDial(next.initialFirst);
    setSecondDial(next.initialSecond);
    setShowHint(false);
    setStatusMessage(next.storyPrompt);
    setStatusTone('neutral');
    setPhase('playing');
    kiboMoodRef.current = 'idle';
  }, []);

  const adjustDial = useCallback(
    (which: 'first' | 'second', delta: number) => {
      if (phase !== 'playing') return;
      gameSfx.step(muted);
      const min = mission.mode === 'expand' ? -25 : -9;
      const max = mission.mode === 'expand' ? 25 : 9;
      if (which === 'first') {
        setFirstDial((v) => Math.max(min, Math.min(max, v + delta)));
      } else {
        setSecondDial((v) => Math.max(min, Math.min(max, v + delta)));
      }
      setStatusTone('neutral');
    },
    [mission.mode, muted, phase]
  );

  const handleForge = useCallback(() => {
    if (phase !== 'playing') return;
    const result = evaluatePolynomialForge(mission, firstDial, secondDial);

    if (result.hit) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setStatusTone('success');
      setStatusMessage(result.feedback);
      setPhase('sector-clear');
      kiboMoodRef.current = 'cheer';
      forgeFlashRef.current = 1;
      shakeRef.current = 5;
      gameSfx.impact(muted);
      gameSfx.combo(nextStreak, muted);
      spawnShockwave(shockwavesRef.current, 338, 205, '#FBBF24', 120);
      spawnBurst(
        particlesRef.current,
        338,
        205,
        ['#FBBF24', '#38BDF8', '#34D399', '#FFFFFF'],
        30
      );
      spawnFloatingText(
        popupsRef.current,
        338,
        118,
        nextStreak >= 2 ? `¡FORJADO! ×${nextStreak}` : '¡IDENTIDAD FORJADA!',
        '#FDE047'
      );

      window.setTimeout(() => {
        if (missionIdx + 1 >= POLYNOMIAL_FORGE_MISSIONS.length) {
          const stars: 1 | 2 | 3 = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
          const xpEarned = 155 + stars * 18;
          const summary = buildAdventureMetricsSummary({
            chapterId: 'forja-identidades',
            challengesCompleted: POLYNOMIAL_FORGE_MISSIONS.length,
            totalChallenges: POLYNOMIAL_FORGE_MISSIONS.length,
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
      }, 1650);
    } else {
      setMistakes((m) => m + 1);
      setStreak(0);
      setStatusTone('retry');
      setStatusMessage(result.feedback);
      kiboMoodRef.current = 'oops';
      shakeRef.current = 7;
      gameSfx.gentleRetry(muted);
      spawnFloatingText(popupsRef.current, 338, 130, 'AJUSTA LAS SALAS', '#FDA4AF');
    }
  }, [
    firstDial,
    hintsUsed,
    loadMission,
    mission,
    missionIdx,
    mistakes,
    muted,
    onComplete,
    phase,
    secondDial,
    streak,
  ]);

  // Keyboard shortcuts: Left/Right adjust dial 1, Up/Down adjust dial 2, Enter forges
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        adjustDial('first', -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        adjustDial('first', 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        adjustDial('second', -1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        adjustDial('second', 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleForge();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adjustDial, handleForge, phase]);

  // 2D Geometric Area-Model Forge Canvas Loop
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
      const { mission: m, firstDial: d1, secondDial: d2 } = stateRef.current;

      // Active chamber dimensions: fixed blueprint in expand mode, live player dials in factor mode
      const visP = m.mode === 'expand' ? m.p : d1;
      const visQ = m.mode === 'expand' ? m.q : d2;
      const cornerVal = visP * visQ;

      let shakeX = 0;
      let shakeY = 0;
      if (shakeRef.current > 0.2) {
        shakeX = (Math.random() - 0.5) * shakeRef.current;
        shakeY = (Math.random() - 0.5) * shakeRef.current;
        shakeRef.current *= 0.85;
      } else {
        shakeRef.current = 0;
      }

      if (forgeFlashRef.current > 0.01) {
        forgeFlashRef.current *= 0.9;
      } else {
        forgeFlashRef.current = 0;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // 1. Backdrop + Ku mineral violet-slate forge veil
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

      // Architectural forge grid
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.07)';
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

      // Top blueprint header
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      drawRoundedRect(ctx, 18, 14, 604, 38, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#FCD34D';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        m.mode === 'expand'
          ? `MODO EXPANSIÓN · PLANO ${formatFactoredProduct(m.p, m.q)}`
          : `MODO FACTORIZACIÓN · OBJETIVO ${formatExpandedQuadratic(m.p + m.q, m.p * m.q)}`,
        30,
        33
      );

      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`SECTOR ${m.sectorNumber}/6`, 608, 33);

      // 2. Compute 4-chamber geometry
      const originX = 164;
      const originY = 98;
      const xSize = 152;
      const pWidth = Math.max(58, Math.min(182, 58 + Math.abs(visP) * 20));
      const qHeight = Math.max(54, Math.min(118, 54 + Math.abs(visQ) * 12));
      const gap = 8;

      const pulse = 0.08 * Math.sin(timeSec * 3.2);

      // Dimension header ticks (Top: x and p)
      ctx.fillStyle = '#93C5FD';
      ctx.font = '800 15px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('x', originX + xSize / 2, originY - 18);

      ctx.fillStyle = visP >= 0 ? '#FCD34D' : '#FDA4AF';
      ctx.fillText(formatAxisLabel(visP), originX + xSize + gap + pWidth / 2, originY - 18);

      // Dimension header ticks (Left: x and q)
      ctx.textAlign = 'right';
      ctx.fillStyle = '#93C5FD';
      ctx.fillText('x', originX - 16, originY + xSize / 2);

      ctx.fillStyle = visQ >= 0 ? '#5EEAD4' : '#FDA4AF';
      ctx.fillText(
        formatAxisLabel(visQ),
        originX - 16,
        originY + xSize + gap + qHeight / 2
      );

      // Helper to render each glowing chamber
      const drawChamber = (
        x: number,
        y: number,
        w: number,
        h: number,
        fillRgba: string,
        borderHex: string,
        titleText: string,
        subText: string
      ) => {
        ctx.save();
        ctx.fillStyle = fillRgba;
        drawRoundedRect(ctx, x, y, w, h, 12);
        ctx.fill();
        ctx.strokeStyle = borderHex;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '800 20px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(titleText, x + w / 2, y + h / 2 - (subText ? 9 : 0));

        if (subText) {
          ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(subText, x + w / 2, y + h / 2 + 13);
        }
        ctx.restore();
      };

      // Chamber 1: x² (Top-Left)
      drawChamber(
        originX,
        originY,
        xSize,
        xSize,
        `rgba(37, 99, 235, ${0.42 + pulse})`,
        '#60A5FA',
        'x²',
        'x · x'
      );

      // Chamber 2: p·x (Top-Right)
      drawChamber(
        originX + xSize + gap,
        originY,
        pWidth,
        xSize,
        visP > 0
          ? 'rgba(217, 119, 6, 0.42)'
          : visP < 0
          ? 'rgba(225, 29, 72, 0.42)'
          : 'rgba(71, 85, 105, 0.35)',
        visP > 0 ? '#FBBF24' : visP < 0 ? '#FB7185' : '#94A3B8',
        formatXAreaLabel(visP),
        `(${formatAxisLabel(visP)})·x`
      );

      // Chamber 3: q·x (Bottom-Left)
      drawChamber(
        originX,
        originY + xSize + gap,
        xSize,
        qHeight,
        visQ > 0
          ? 'rgba(13, 148, 136, 0.42)'
          : visQ < 0
          ? 'rgba(225, 29, 72, 0.42)'
          : 'rgba(71, 85, 105, 0.35)',
        visQ > 0 ? '#2DD4BF' : visQ < 0 ? '#FB7185' : '#94A3B8',
        formatXAreaLabel(visQ),
        `(${formatAxisLabel(visQ)})·x`
      );

      // Chamber 4: p·q corner (Bottom-Right)
      drawChamber(
        originX + xSize + gap,
        originY + xSize + gap,
        pWidth,
        qHeight,
        cornerVal > 0
          ? 'rgba(16, 185, 129, 0.45)'
          : cornerVal < 0
          ? 'rgba(244, 63, 94, 0.48)'
          : 'rgba(71, 85, 105, 0.35)',
        cornerVal > 0 ? '#34D399' : cornerVal < 0 ? '#FB7185' : '#94A3B8',
        formatCornerAreaLabel(cornerVal),
        `(${visP})·(${visQ})`
      );

      // Live summary ribbon at the bottom right of canvas
      const liveSumLabel =
        m.mode === 'expand'
          ? `Tu respuesta: ${formatExpandedQuadratic(d1, d2)}`
          : `Tu plano suma: ${formatExpandedQuadratic(visP + visQ, cornerVal)}`;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      drawRoundedRect(ctx, 114, 336, 496, 30, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(liveSumLabel, 362, 351);

      // Golden flash veil on successful forge
      if (forgeFlashRef.current > 0.02) {
        ctx.fillStyle = `rgba(251, 191, 36, ${forgeFlashRef.current * 0.24})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Ku hovering on lower-left
      drawKiboPro(ctx, 56, 350, 0.62, timeSec, kiboMoodRef.current);

      // FX overlays
      updateAndDrawShockwaves(ctx, shockwavesRef.current);
      updateAndDrawParticles(ctx, particlesRef.current, 0.08);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const finalStars: 1 | 2 | 3 = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
  const finalXp = 155 + finalStars * 18;

  const isExpand = mission.mode === 'expand';

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="forja-identidades"
            title="La Forja de Polinomios"
            muted={muted}
            onToggleMute={onToggleSound}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#232033]">
                  Sector {mission.sectorNumber}/{POLYNOMIAL_FORGE_MISSIONS.length}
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
            {/* 2D Geometric Area-Model Canvas */}
            <div className="lg:col-span-7 bg-[#241F36] rounded-2xl border border-[#463F66] overflow-hidden shadow-md">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="w-full h-auto block"
                aria-label={`Plano geométrico de 4 salas para ${mission.title}`}
              />
              <div className="px-4 py-2.5 bg-[#1D192E] border-t border-[#3E375B] flex flex-wrap items-center justify-between gap-2 text-xs text-[#D5CEF0]">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#F6C453]" aria-hidden="true" />
                  {isExpand
                    ? 'Suma las 4 salas del plano para obtener x² + Bx + C'
                    : 'Ajusta p y q para que el área de las 4 salas iguale el objetivo'}
                </span>
                <span className="font-mono text-[11px] text-[#F6C453]">
                  Flechas · Enter
                </span>
              </div>
            </div>

            {/* Right Forge Controls */}
            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-22px_rgba(35,32,51,0.3)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#58527A]">
                  <span>{mission.title}</span>
                  <span className="text-[#6E6A85]">{mission.conceptTag}</span>
                </div>
                <p className="text-sm text-[#3F3B52] leading-relaxed">
                  {mission.storyPrompt}
                </p>
              </div>

              {/* Target vs Live Equation Preview */}
              <div className="rounded-xl bg-[#F5F4FA] border border-[#DCD9EA] px-3.5 py-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#6E6A85]">
                    {isExpand ? 'Producto a expandir' : 'Polinomio objetivo'}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[#232033]">
                    {isExpand
                      ? formatFactoredProduct(mission.p, mission.q)
                      : formatExpandedQuadratic(trueB, trueC)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs pt-1.5 border-t border-[#DCD9EA]">
                  <span className="font-semibold text-[#6E6A85]">
                    {isExpand ? 'Tu polinomio' : 'Tu factorización'}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[#58527A]">
                    {isExpand
                      ? formatExpandedQuadratic(firstDial, secondDial)
                      : `${formatBinomialFactor(firstDial)}${formatBinomialFactor(secondDial)}`}
                  </span>
                </div>
              </div>

              {/* Dial 1 & Dial 2 Steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#DCD9EA] bg-[#FFFDF9] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#433E61]">
                    <span>{isExpand ? 'Coeficiente B (de x)' : 'Dimensión p'}</span>
                    <span className="font-mono text-base font-extrabold text-[#232033] tabular-nums">
                      {firstDial > 0 ? `+${firstDial}` : firstDial}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustDial('first', -1)}
                      disabled={phase !== 'playing'}
                      aria-label={isExpand ? 'Reducir B' : 'Reducir p'}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] text-[#232033] font-bold transition-colors"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustDial('first', 1)}
                      disabled={phase !== 'playing'}
                      aria-label={isExpand ? 'Aumentar B' : 'Aumentar p'}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] text-[#232033] font-bold transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DCD9EA] bg-[#FFFDF9] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#433E61]">
                    <span>{isExpand ? 'Término C (esquina)' : 'Dimensión q'}</span>
                    <span className="font-mono text-base font-extrabold text-[#232033] tabular-nums">
                      {secondDial > 0 ? `+${secondDial}` : secondDial}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustDial('second', -1)}
                      disabled={phase !== 'playing'}
                      aria-label={isExpand ? 'Reducir C' : 'Reducir q'}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] text-[#232033] font-bold transition-colors"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustDial('second', 1)}
                      disabled={phase !== 'playing'}
                      aria-label={isExpand ? 'Aumentar C' : 'Aumentar q'}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#F5F4FA] hover:bg-[#EBE8F7] border border-[#DCD9EA] text-[#232033] font-bold transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleForge}
                  disabled={phase !== 'playing'}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#58527A] hover:bg-[#484366] text-white font-bold text-sm border-b-[3px] border-[#312D48] active:border-b-0 active:translate-y-[2px] disabled:opacity-60 transition-all whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Forjar polinomio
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

              {/* Feedback */}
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

              {showHint && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-1.5 text-xs text-slate-800">
                  <div className="font-bold text-amber-900 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                    Regla visual de Ku
                  </div>
                  <p className="leading-relaxed">{mission.hint}</p>
                  <p className="font-medium text-amber-900">{mission.visualRule}</p>
                </div>
              )}

              <div className="pt-1 border-t border-[#ECEAF4] flex items-center justify-between text-xs text-[#6E6A85]">
                <span>4 salas · (x + p)(x + q) = x² + (p+q)x + pq</span>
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
            chapterId="forja-identidades"
            challengesCompleted={POLYNOMIAL_FORGE_MISSIONS.length}
            totalChallenges={POLYNOMIAL_FORGE_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            eyebrow="Forja de Polinomios completada"
            title="¡Maestro de Identidades y Factorización!"
            stars={finalStars}
            xpEarned={finalXp}
            rewardTitle="Maestro de la Forja"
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
