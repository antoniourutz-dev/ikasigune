import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Lightbulb,
} from 'lucide-react';
import {
  GridPoint,
  MAZE_GRID_SIZE,
  MazeCrystalQuest,
  calculateAdventureStars,
  generateMazeQuest,
  getAdventureChapterById,
  getMazeRadarStatus,
} from '../../game/adventureEngine';
import { gameSfx } from '../../game/soundFx';
import {
  detectSwipeDirection,
  mapPointerToCanvasCoords,
} from '../../utils/responsiveLayout';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import {
  GameFeedback,
  GameProgress,
  HintPanel,
} from '../../../../guardians/game-ui/IkasiGameKit';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';
import {
  FloatingPopup,
  SparkParticle,
  drawKiboMini,
  spawnBurst,
  spawnFloatingText,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
} from './kiboCanvasSprite';

import { type AdventureSocialRun } from './adventureSocial';

interface MazeTreasureGameProps {
  arena?: AdventureSocialRun;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  onBackToMap: () => void;
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    solvedCount: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
}

const TOTAL_CRYSTALS = 5;
const START_POS: GridPoint = { x: 1, y: 1 };

export function MazeTreasureGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
  arena,
}: MazeTreasureGameProps) {
  const meta = getCanonicalAdventureMeta('laberinto-tesoro');
  const chapter = meta.chapter;
  const [pos, setPos] = useState<GridPoint>(START_POS);
  const [trail, setTrail] = useState<GridPoint[]>([START_POS]);
  const [questIndex, setQuestIndex] = useState(0);
  const [quest, setQuest] = useState<MazeCrystalQuest>(() => generateMazeQuest(0, START_POS));
  const [collected, setCollected] = useState<GridPoint[]>([]);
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
  const [status, setStatus] = useState<'PLAYING' | 'VICTORY'>('PLAYING');
  const [kiboMsg, setKiboMsg] = useState(
    '¡Hola! Lee las coordenadas o los pasos de la brújula y mueve a Ku hasta el cristal oculto.'
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    renderX: START_POS.x,
    renderY: START_POS.y,
    targetX: START_POS.x,
    targetY: START_POS.y,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    collected: [] as GridPoint[],
    trail: [START_POS] as GridPoint[],
    questTarget: quest.target,
    revealTarget: false,
  });

  useEffect(() => {
    animRef.current.targetX = pos.x;
    animRef.current.targetY = pos.y;
  }, [pos]);

  useEffect(() => {
    animRef.current.collected = collected;
    animRef.current.trail = trail;
    animRef.current.questTarget = quest.target;
    animRef.current.revealTarget = showHint;
  }, [collected, trail, quest.target, showHint]);

  const radar = getMazeRadarStatus(pos, quest.target);

  const handleRestart = useCallback(() => {
    const q0 = generateMazeQuest(0, START_POS);
    setPos(START_POS);
    setTrail([START_POS]);
    setQuestIndex(0);
    setQuest(q0);
    setCollected([]);
    setHintsUsed(0);
    setShowHint(false);
    setStatus('PLAYING');
    setKiboMsg('¡Mapa reiniciado! Encuentra los 5 cristales de energía del templo.');
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current.renderX = START_POS.x;
    animRef.current.renderY = START_POS.y;
    animRef.current.targetX = START_POS.x;
    animRef.current.targetY = START_POS.y;
    animRef.current.mood = 'idle';
  }, []);

  const moveBy = useCallback(
    (dx: number, dy: number) => {
      if (status !== 'PLAYING') return;
      const nx = Math.max(0, Math.min(MAZE_GRID_SIZE - 1, pos.x + dx));
      const ny = Math.max(0, Math.min(MAZE_GRID_SIZE - 1, pos.y + dy));
      if (nx === pos.x && ny === pos.y) {
        gameSfx.gentleRetry(muted);
        setKiboMsg('¡Tope con los setos del templo! Prueba en otra dirección.');
        return;
      }

      const nextPos = { x: nx, y: ny };
      setPos(nextPos);
      setTrail((prev) => [...prev.slice(-7), nextPos]);
      gameSfx.step(muted);

      if (nx === quest.target.x && ny === quest.target.y) {
        const nextCollected = [...collected, nextPos];
        setCollected(nextCollected);
        setTrail([nextPos]);
        setShowHint(false);
        animRef.current.mood = 'cheer';

        const padLeft = 58;
        const padTop = 26;
        const cellSize = 54;
        const px = padLeft + nx * cellSize + cellSize / 2;
        const py = padTop + (MAZE_GRID_SIZE - 1 - ny) * cellSize + cellSize / 2;
        spawnBurst(particlesRef.current, px, py, ['#34D399', '#FBBF24', '#38BDF8', '#A78BFA'], 24);
        spawnFloatingText(popupsRef.current, px, py - 24, '+1 Cristal', '#FDE047');

        const nextIndex = questIndex + 1;
        arena?.onStep(nextIndex);
        if (nextIndex >= TOTAL_CRYSTALS) {
          const stars = calculateAdventureStars(hintsUsed);
          const summary = buildAdventureMetricsSummary({
            chapterId: 'laberinto-tesoro',
            challengesCompleted: TOTAL_CRYSTALS,
            totalChallenges: TOTAL_CRYSTALS,
            mistakes: 0,
            hintsUsed,
            stars,
          });
          setStatus('VICTORY');
          gameSfx.victory(muted);
          setKiboMsg('¡Increíble! Conseguiste los 5 cristales del valle con tu brújula matemática.');
          onComplete(stars, chapter.xpReward, TOTAL_CRYSTALS, summary.metrics);
        } else {
          gameSfx.success(muted);
          const nextQ = generateMazeQuest(nextIndex, nextPos);
          setQuestIndex(nextIndex);
          setQuest(nextQ);
          setKiboMsg(`¡Cristal ${nextIndex}/${TOTAL_CRYSTALS} encontrado en (${nx}, ${ny})! Vamos a por el siguiente.`);
        }
      } else {
        const nextRadar = getMazeRadarStatus(nextPos, quest.target);
        animRef.current.mood = nextRadar.distance <= 1 ? 'happy' : 'idle';
        setKiboMsg(`Estás en (${nx}, ${ny}). Radar: ${nextRadar.label}.`);
      }
    },
    [status, pos, quest.target, collected, questIndex, hintsUsed, muted, onComplete, chapter.xpReward,arena]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveBy(0, 1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveBy(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveBy(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveBy(-1, 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, moveBy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 410, 410);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 410;
      const h = 410;
      const anim = animRef.current;

      const padLeft = 58;
      const padTop = 26;
      const cellSize = 54;
      const boardSize = cellSize * MAZE_GRID_SIZE;

      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#373250');
      bg.addColorStop(1, '#4B456B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#58527A';
      ctx.beginPath();
      ctx.roundRect(padLeft - 14, padTop - 14, boardSize + 28, boardSize + 28, 18);
      ctx.fill();

      for (let gx = 0; gx < MAZE_GRID_SIZE; gx++) {
        for (let gy = 0; gy < MAZE_GRID_SIZE; gy++) {
          const sx = padLeft + gx * cellSize;
          const sy = padTop + (MAZE_GRID_SIZE - 1 - gy) * cellSize;
          const isEven = (gx + gy) % 2 === 0;
          const isCurrent = gx === anim.targetX && gy === anim.targetY;
          const isAdj = Math.abs(gx - anim.targetX) + Math.abs(gy - anim.targetY) === 1;

          ctx.fillStyle = isCurrent
            ? '#FEF3C7'
            : isAdj
              ? '#EDE9F8'
              : isEven
                ? '#FAF8F3'
                : '#EFECE3';
          ctx.beginPath();
          ctx.roundRect(sx + 2, sy + 2, cellSize - 4, cellSize - 4, 8);
          ctx.fill();

          if (isAdj) {
            ctx.strokeStyle = 'rgba(88, 82, 122, 0.55)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          // Hide corner label strictly under Ku's occupied tile so antennas never overlap text
          if (!isCurrent) {
            ctx.fillStyle = '#78716C';
            ctx.font = '600 10px monospace';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(`${gx},${gy}`, sx + 6, sy + 5);
          }

          if (anim.revealTarget && gx === anim.questTarget.x && gy === anim.questTarget.y) {
            const pulse = 0.45 + 0.35 * Math.sin(t * 5);
            ctx.save();
            ctx.strokeStyle = `rgba(245, 158, 11, ${pulse})`;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.roundRect(sx + 4, sy + 4, cellSize - 8, cellSize - 8, 8);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Draw golden exploration breadcrumb trail
      if (anim.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        anim.trail.forEach((pt, idx) => {
          const tx = padLeft + pt.x * cellSize + cellSize / 2;
          const ty = padTop + (MAZE_GRID_SIZE - 1 - pt.y) * cellSize + cellSize / 2;
          if (idx === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Collected crystal markers
      anim.collected.forEach((pt) => {
        const cx = padLeft + pt.x * cellSize + cellSize / 2;
        const cy = padTop + (MAZE_GRID_SIZE - 1 - pt.y) * cellSize + cellSize / 2;
        ctx.save();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 9);
        ctx.lineTo(cx + 7, cy);
        ctx.lineTo(cx, cy + 9);
        ctx.lineTo(cx - 7, cy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Axes
      ctx.fillStyle = '#ECFDF5';
      ctx.font = '700 13px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let gx = 0; gx < MAZE_GRID_SIZE; gx++) {
        const cx = padLeft + gx * cellSize + cellSize / 2;
        ctx.fillText(String(gx), cx, padTop + boardSize + 24);
      }
      for (let gy = 0; gy < MAZE_GRID_SIZE; gy++) {
        const cy = padTop + (MAZE_GRID_SIZE - 1 - gy) * cellSize + cellSize / 2;
        ctx.fillText(String(gy), padLeft - 28, cy);
      }

      ctx.fillStyle = '#A7F3D0';
      ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Eje X (Este →)', padLeft + boardSize / 2, padTop + boardSize + 44);
      ctx.save();
      ctx.translate(14, padTop + boardSize / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Eje Y (Norte ↑)', 0, 0);
      ctx.restore();

      // Mini Compass Rose indicator at bottom-left corner of frame
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
      ctx.beginPath();
      ctx.arc(28, padTop + boardSize + 32, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.font = '800 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', 28, padTop + boardSize + 23);
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('S', 28, padTop + boardSize + 41);
      ctx.fillText('O', 19, padTop + boardSize + 32);
      ctx.fillText('E', 37, padTop + boardSize + 32);
      ctx.restore();

      anim.renderX += (anim.targetX - anim.renderX) * 0.24;
      anim.renderY += (anim.targetY - anim.renderY) * 0.24;
      const kx = padLeft + anim.renderX * cellSize + cellSize / 2;
      const ky = padTop + (MAZE_GRID_SIZE - 1 - anim.renderY) * cellSize + cellSize - 6;

      drawKiboMini(ctx, kx, ky, 0.62, t, anim.mood);
      updateAndDrawParticles(ctx, particlesRef.current, 0.04);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (status !== 'PLAYING') return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (status !== 'PLAYING') return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;

    if (start) {
      const swipe = detectSwipeDirection(e.clientX - start.x, e.clientY - start.y, 26);
      if (swipe === 'up') {
        moveBy(0, 1);
        return;
      }
      if (swipe === 'down') {
        moveBy(0, -1);
        return;
      }
      if (swipe === 'right') {
        moveBy(1, 0);
        return;
      }
      if (swipe === 'left') {
        moveBy(-1, 0);
        return;
      }
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = mapPointerToCanvasCoords(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      410,
      410
    );
    if (!coords) return;

    const padLeft = 58;
    const padTop = 26;
    const cellSize = 54;
    const gx = Math.floor((coords.x - padLeft) / cellSize);
    const gy = MAZE_GRID_SIZE - 1 - Math.floor((coords.y - padTop) / cellSize);

    if (gx >= 0 && gx < MAZE_GRID_SIZE && gy >= 0 && gy < MAZE_GRID_SIZE) {
      const dx = gx - pos.x;
      const dy = gy - pos.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) {
        moveBy(dx, dy);
      }
    }
  };

  const earnedStars = calculateAdventureStars(hintsUsed);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="laberinto-tesoro"
            title={chapter.title}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            onRestart={handleRestart}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#4B456B]">
                  Cristales {collected.length}/{TOTAL_CRYSTALS}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-[#4B456B]">
                  ({pos.x}, {pos.y})
                </span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={status === 'VICTORY' ? TOTAL_CRYSTALS : collected.length}
            total={TOTAL_CRYSTALS}
            label="Cristales recuperados"
            rightText={`${collected.length}/${TOTAL_CRYSTALS}`}
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            <div className="lg:col-span-7 relative bg-[#373250] border border-[#DCD9EA] rounded-2xl overflow-hidden flex items-center justify-center p-2 shadow-xs">
              <canvas
                ref={canvasRef}
                width={410}
                height={410}
                onPointerDown={handleCanvasPointerDown}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={() => {
                  swipeStartRef.current = null;
                }}
                aria-label="Tablero 6 por 6 de coordenadas del Laberinto del Tesoro con Ku"
                className="w-full max-w-[330px] sm:max-w-[420px] max-h-[42svh] sm:max-h-none aspect-square block cursor-pointer select-none touch-none"
              />
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-2xs">
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#58527A]">
                    <span>
                      Cristal {Math.min(questIndex + 1, TOTAL_CRYSTALS)} de {TOTAL_CRYSTALS}
                    </span>
                    <span>
                      {quest.kind === 'coordenada' ? 'Coordenadas (x, y)' : 'Brújula N/S/E/O'}
                    </span>
                  </div>
                  <p className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {quest.clue}
                  </p>
                </div>

                <div className="bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl p-3 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#373250]">
                    <Compass className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                    <span>Radar de energía: {radar.label}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500 text-center">
                    Desliza en el tablero, toca casilla vecina o usa la cruceta
                  </div>
                  <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto">
                    <div />
                    <button
                      type="button"
                      onClick={() => moveBy(0, 1)}
                      aria-label="Mover al Norte"
                      className="min-h-[48px] py-2 px-3 rounded-xl bg-[#58527A] hover:bg-[#484266] text-white border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" aria-hidden="true" />
                      Norte
                    </button>
                    <div />

                    <button
                      type="button"
                      onClick={() => moveBy(-1, 0)}
                      aria-label="Mover al Oeste"
                      className="min-h-[48px] py-2 px-3 rounded-xl bg-[#58527A] hover:bg-[#484266] text-white border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      Oeste
                    </button>
                    <div className="min-h-[48px] rounded-xl bg-[#F5F4FA] border border-[#DCD9EA] flex items-center justify-center font-mono text-xs font-bold text-[#373250] tabular-nums">
                      ({pos.x},{pos.y})
                    </div>
                    <button
                      type="button"
                      onClick={() => moveBy(1, 0)}
                      aria-label="Mover al Este"
                      className="min-h-[48px] py-2 px-3 rounded-xl bg-[#58527A] hover:bg-[#484266] text-white border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      Este
                    </button>

                    <div />
                    <button
                      type="button"
                      onClick={() => moveBy(0, -1)}
                      aria-label="Mover al Sur"
                      className="min-h-[48px] py-2 px-3 rounded-xl bg-[#58527A] hover:bg-[#484266] text-white border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                      Sur
                    </button>
                    <div />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECEAF3] space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!showHint) {
                      setHintsUsed((h) => h + 1);
                      setShowHint(true);
                    } else {
                      setShowHint(false);
                    }
                  }}
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                  {showHint ? 'Ocultar pista del radar' : 'Iluminar casilla con pista de Ku'}
                </button>
                <HintPanel guardian="ku" open={showHint} hint={quest.hint} />
                <GameFeedback guardian="ku" text={kiboMsg} />
              </div>
            </div>
          </div>

          <GameVictoryModal
            chapterId="laberinto-tesoro"
            open={!arena && status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡5 cristales recuperados!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={TOTAL_CRYSTALS}
            totalChallenges={TOTAL_CRYSTALS}
            mistakes={0}
            hintsUsed={hintsUsed}
            replayLabel="Explorar de nuevo"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
