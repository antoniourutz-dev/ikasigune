import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import { Flame, HelpCircle, Zap } from 'lucide-react';
import { ADVENTURE_ASSETS } from '../../game/adventureEngine';
import { PYTHAGORAS_MISSIONS } from '../../game/strategistAdventureEngine';
import { gameSfx } from '../../game/soundFx';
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

interface PythagorasLaserGameProps {
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  onBackToMap: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const CANVAS_W = 880;
const CANVAS_H = 340;

export function PythagorasLaserGame({
  onComplete,
  onBackToMap,
  soundEnabled,
  onToggleSound,
}: PythagorasLaserGameProps) {
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = PYTHAGORAS_MISSIONS[missionIdx];

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [locked, setLocked] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState<{
    kind: 'info' | 'success' | 'retry';
    text: string;
  }>({
    kind: 'info',
    text: 'Calcula la longitud exacta para calibrar el haz láser y activar el relé óptico.',
  });
  const [finished, setFinished] = useState(false);
  const [earnedStars, setEarnedStars] = useState<1 | 2 | 3>(3);
  const [xpAwarded, setXpAwarded] = useState(0);

  // Stable deterministic shuffle per sector so choices aren't always first
  const orderedChoices = useMemo(() => {
    const arr = [...mission.choices];
    const shift = (mission.sectorNumber * 2 + 1) % arr.length;
    return arr.slice(shift).concat(arr.slice(0, shift));
  }, [mission]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const shakeRef = useRef(0);
  const kiboMoodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');

  const laserAnimRef = useRef({
    missionIdx: 0,
    firing: false,
    progress: 0,
    isCorrect: false,
    crystalShattered: false,
  });

  useEffect(() => {
    laserAnimRef.current.missionIdx = missionIdx;
  }, [missionIdx]);

  useEffect(() => {
    const img = new Image();
    img.src = ADVENTURE_ASSETS.orbitalLaserScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const handleSelectChoice = useCallback(
    (val: number) => {
      if (locked || finished) return;
      setSelectedChoice(val);
      setLocked(true);

      const isCorrect = val === mission.answer;
      laserAnimRef.current.firing = true;
      laserAnimRef.current.progress = 0;
      laserAnimRef.current.isCorrect = isCorrect;
      laserAnimRef.current.crystalShattered = false;
      gameSfx.laser(!soundEnabled);

      const startTs = performance.now();
      const durationMs = 420;

      const animateLaser = (now: number) => {
        const p = Math.min(1, (now - startTs) / durationMs);
        laserAnimRef.current.progress = p;
        if (p < 1) {
          requestAnimationFrame(animateLaser);
          return;
        }

        if (isCorrect) {
          laserAnimRef.current.crystalShattered = true;
          const nextStreak = streak + 1;
          setStreak(nextStreak);
          const pts = 130 * Math.min(nextStreak, 4);
          setScore((prev) => prev + pts);
          kiboMoodRef.current = 'cheer';
          shakeRef.current = 10;

          // Target crystal top-right position
          const targetX = 640;
          const targetY = 82;
          spawnShockwave(shockwavesRef.current, targetX, targetY, '#38BDF8', 86);
          spawnShockwave(shockwavesRef.current, targetX, targetY, '#FDE047', 52);
          spawnBurst(
            particlesRef.current,
            targetX,
            targetY,
            ['#38BDF8', '#34D399', '#FDE047', '#FFFFFF'],
            32
          );
          spawnFloatingText(
            popupsRef.current,
            targetX - 30,
            targetY + 24,
            `¡ENLACE +${pts}!`,
            '#34D399'
          );
          gameSfx.impact(!soundEnabled);
          gameSfx.combo(nextStreak, !soundEnabled);
          setFeedback({
            kind: 'success',
            text: `¡Calibración exacta! ${mission.formulaNote}`,
          });

          window.setTimeout(() => {
            laserAnimRef.current.firing = false;
            laserAnimRef.current.crystalShattered = false;
            kiboMoodRef.current = 'idle';
            if (missionIdx + 1 >= PYTHAGORAS_MISSIONS.length) {
              const stars: 1 | 2 | 3 = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
              const xp = 110 + stars * 20;
              const summary = buildAdventureMetricsSummary({
                chapterId: 'laser-pitagoras',
                challengesCompleted: PYTHAGORAS_MISSIONS.length,
                totalChallenges: PYTHAGORAS_MISSIONS.length,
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
              setMissionIdx((prev) => prev + 1);
              setSelectedChoice(null);
              setShowHint(false);
              setLocked(false);
              setFeedback({
                kind: 'info',
                text: 'Siguiente relé óptico detectado. Calcula la medida que falta.',
              });
            }
          }, 1350);
        } else {
          setStreak(0);
          setMistakes((prev) => prev + 1);
          kiboMoodRef.current = 'oops';
          shakeRef.current = 6;
          spawnBurst(
            particlesRef.current,
            450,
            190,
            ['#F43F5E', '#FB923C'],
            18
          );
          spawnFloatingText(
            popupsRef.current,
            450,
            165,
            'DESVIADO',
            '#FDA4AF'
          );
          gameSfx.gentleRetry(!soundEnabled);
          setFeedback({
            kind: 'retry',
            text: `Con ${val} ${mission.unit} el haz se desvía. Pista: ${mission.hint}`,
          });
          window.setTimeout(() => {
            laserAnimRef.current.firing = false;
            setLocked(false);
          }, 600);
        }
      };

      requestAnimationFrame(animateLaser);
    },
    [finished, hintsUsed, locked, mission, missionIdx, mistakes, onComplete, soundEnabled, streak]
  );

  // Desktop keyboard shortcuts 1-4
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked || finished) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < orderedChoices.length) {
        handleSelectChoice(orderedChoices[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, handleSelectChoice, locked, orderedChoices]);

  // 60fps Canvas Loop
  useEffect(() => {
    let rafId = 0;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
      if (!ctx) return;

      const t = now / 1000;
      const st = laserAnimRef.current;
      const cur = PYTHAGORAS_MISSIONS[st.missionIdx];

      ctx.save();
      if (shakeRef.current > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current,
          (Math.random() - 0.5) * shakeRef.current
        );
        shakeRef.current *= 0.84;
      } else {
        shakeRef.current = 0;
      }

      // Ku mineral observatory backdrop
      ctx.fillStyle = '#1D192E';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      if (bgImgRef.current) {
        ctx.save();
        ctx.globalAlpha = 0.36;
        ctx.drawImage(bgImgRef.current, 0, 0, CANVAS_W, CANVAS_H);
        ctx.restore();
      }

      // Warm violet-slate technical blueprint overlay
      const overlay = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      overlay.addColorStop(0, 'rgba(29, 25, 46, 0.78)');
      overlay.addColorStop(1, 'rgba(38, 33, 60, 0.68)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Blueprint grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < CANVAS_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_H);
        ctx.stroke();
      }
      for (let gy = 40; gy < CANVAS_H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }

      // Proportional right triangle geometry centered comfortably
      const ratio = cur.legB / Math.max(cur.legA, 1);
      const triW = ratio > 0.9 ? 280 : 380;
      const triH = Math.max(135, Math.min(200, Math.round(triW * Math.min(ratio, 0.92))));

      const ax = 240; // Emitter (bottom-left)
      const ay = 278;
      const bx = ax + triW; // Right-angle mirror buoy (bottom-right)
      const by = ay;
      const cx = bx; // Target crystal (top-right)
      const cy = ay - triH;

      // Soft glowing triangle interior
      ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fill();

      // Right angle 90° square symbol at B
      const sq = 20;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx - sq, by - sq, sq, sq);
      ctx.fillStyle = '#BAE6FD';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('90°', bx - sq - 6, by - 6);

      // Optional angle arc at A (trigonometry missions)
      if (cur.angleLabel) {
        const slopeAngle = Math.atan2(ay - cy, cx - ax);
        ctx.save();
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ax, ay, 44, -slopeAngle, 0);
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.font = '800 13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(cur.angleLabel, ax + 50, ay - 12);
        ctx.restore();
      }

      // Draw legs & hypotenuse
      const drawEdge = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        isUnknown: boolean
      ) => {
        ctx.save();
        ctx.strokeStyle = isUnknown ? '#FBBF24' : '#38BDF8';
        ctx.lineWidth = isUnknown ? 3.5 : 2.5;
        if (isUnknown) {
          ctx.setLineDash([10, 7]);
          ctx.lineDashOffset = -t * 32;
        }
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      };

      drawEdge(ax, ay, bx, by, cur.unknownSide === 'a');
      drawEdge(bx, by, cx, cy, cur.unknownSide === 'b');
      drawEdge(ax, ay, cx, cy, cur.unknownSide === 'c');

      // High-contrast label pills on each side
      const drawLabelBadge = (
        lx: number,
        ly: number,
        text: string,
        highlight: boolean
      ) => {
        ctx.save();
        ctx.font = '800 14px "IBM Plex Mono", monospace';
        const metrics = ctx.measureText(text);
        const padX = 11;
        const w = metrics.width + padX * 2;
        const h = 28;
        ctx.fillStyle = highlight ? 'rgba(245, 158, 11, 0.95)' : 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = highlight ? '#FEF3C7' : '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(lx - w / 2, ly - h / 2, w, h, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = highlight ? '#0F172A' : '#F8FAFC';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, lx, ly + 1);
        ctx.restore();
      };

      drawLabelBadge((ax + bx) / 2, ay + 24, cur.labelA, cur.unknownSide === 'a');
      drawLabelBadge(bx + 56, (by + cy) / 2, cur.labelB, cur.unknownSide === 'b');
      drawLabelBadge(
        (ax + cx) / 2 - 36,
        (ay + cy) / 2 - 16,
        cur.labelC,
        cur.unknownSide === 'c'
      );

      // Nodes: Emitter (A), Relay Mirror (B), Target Crystal (C)
      // Emitter
      ctx.save();
      ctx.fillStyle = '#0284C7';
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ax, ay, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Relay Mirror Buoy at B
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Target Crystal at C
      const crystalPulse = 1 + Math.sin(t * 5) * 0.1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(crystalPulse, crystalPulse);
      ctx.fillStyle = st.crystalShattered ? '#34D399' : '#38BDF8';
      ctx.shadowColor = st.crystalShattered ? '#34D399' : '#38BDF8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, 20);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Active firing laser beam animation!
      if (st.firing) {
        const p = st.progress;
        const endX = st.isCorrect
          ? ax + (cx - ax) * p
          : ax + (cx - ax) * p * 0.72;
        const endY = st.isCorrect
          ? ay + (cy - ay) * p
          : ay + (cy - ay) * p * 0.48 - 32 * p;

        ctx.save();
        ctx.strokeStyle = st.isCorrect ? '#34D399' : '#F43F5E';
        ctx.shadowColor = st.isCorrect ? '#34D399' : '#F43F5E';
        ctx.shadowBlur = 22;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.restore();
      }

      // Ku piloting beside the emitter
      drawKiboPro(ctx, 130, 276, 0.92, t, kiboMoodRef.current);

      // FX layers
      updateAndDrawShockwaves(ctx, shockwavesRef.current);
      updateAndDrawParticles(ctx, particlesRef.current, 0.04);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleRestart = () => {
    setFinished(false);
    setMissionIdx(0);
    setScore(0);
    setStreak(0);
    setMistakes(0);
    setHintsUsed(0);
    setLocked(false);
    setSelectedChoice(null);
    setShowHint(false);
    kiboMoodRef.current = 'idle';
    setFeedback({
      kind: 'info',
      text: 'Calcula la longitud exacta para calibrar el haz láser y activar el relé óptico.',
    });
  };

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="laser-pitagoras"
            title="El Láser de Pitágoras"
            muted={!soundEnabled}
            onToggleMute={onToggleSound}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#232033]">
                  Relé {mission.sectorNumber}/{PYTHAGORAS_MISSIONS.length}
                </span>
                <span className="text-[#58527A]">Pts {score}</span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    <Flame className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                    ×{Math.min(streak, 4)}
                  </span>
                )}
              </>
            }
          />

          <div className="ku-scene-console">
          {/* Canvas Arena */}
          <div className="bg-[#241F36] border border-[#463F66] rounded-2xl p-2.5 sm:p-3 shadow-lg">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full h-auto aspect-[880/340] rounded-xl border border-[#3E375B]"
              aria-label={`Diagrama de triángulo rectángulo del sector ${mission.sectorNumber}: ${mission.title}`}
            />
          </div>

          {/* Prompt & Choice Console */}
          <div className="bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-22px_rgba(35,32,51,0.3)]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#433E61] bg-[#F1EFF9] border border-[#DCD9EA] px-2.5 py-0.5 rounded-md">
                  {mission.category} · {mission.title}
                </span>
                <p className="text-sm sm:text-base font-medium text-[#232033] leading-relaxed">
                  {mission.prompt}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setShowHint((prev) => {
                    if (!prev) setHintsUsed((hCount) => hCount + 1);
                    return !prev;
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#58527A] hover:text-[#2E2A45] shrink-0"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                {showHint ? 'Ocultar pista' : 'Ver pista'}
              </button>
            </div>

            {showHint && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
                <strong>Pista de Ku:</strong> {mission.hint}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {orderedChoices.map((choice, idx) => {
                const isPicked = selectedChoice === choice;
                const isRight = choice === mission.answer;
                let styleClass =
                  'bg-[#F5F4FA] hover:bg-[#ECE8F8] border-[#DCD9EA] hover:border-[#58527A] text-[#232033]';
                if (isPicked && isRight) {
                  styleClass = 'bg-emerald-700 border-emerald-700 text-white';
                } else if (isPicked && !isRight) {
                  styleClass = 'bg-rose-600 border-rose-700 text-white';
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={locked || finished}
                    onClick={() => handleSelectChoice(choice)}
                    className={`min-h-[56px] px-4 py-3 rounded-xl border-2 font-mono text-lg font-bold transition-all flex items-center justify-center gap-2 disabled:cursor-default ${styleClass}`}
                  >
                    <span className="hidden sm:inline-flex items-center justify-center w-5 h-5 rounded bg-black/10 text-[11px]">
                      {idx + 1}
                    </span>
                    <span>
                      {choice} {mission.unit}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center gap-2 ${
                feedback.kind === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : feedback.kind === 'retry'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-[#F5F4FA] border-[#DCD9EA] text-[#3F3B52]'
              }`}
            >
              <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedback.text}</span>
            </div>
          </div>

          </div>
          <GameVictoryModal
            open={finished}
            chapterId="laser-pitagoras"
            challengesCompleted={PYTHAGORAS_MISSIONS.length}
            totalChallenges={PYTHAGORAS_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            eyebrow="¡Circuito óptico completado!"
            title="Láser de Pitágoras dominado"
            stars={earnedStars}
            xpEarned={xpAwarded}
            rewardTitle="Maestro de la Óptica"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
