import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronsDown,
  ChevronsUp,
  Lightbulb,
} from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  ELEVATOR_MAX_FLOOR,
  ELEVATOR_MIN_FLOOR,
  ElevatorMission,
  formatFloor,
  generateElevatorMission,
  getFloorZoneName,
} from '../../game/constructorAdventureEngine';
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

interface IntegerElevatorGameProps {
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

const TOTAL_MISSIONS = 6;
const START_FLOOR = 2;

export function IntegerElevatorGame({
  onBackToMap,
  onComplete,
  soundEnabled,
  onToggleSound,
}: IntegerElevatorGameProps) {
  const meta = getCanonicalAdventureMeta('ascensor-enteros');
  const chapter = meta.chapter;
  const [missionIndex, setMissionIndex] = useState(0);
  const [floor, setFloor] = useState(START_FLOOR);
  const [mission, setMission] = useState<ElevatorMission>(() =>
    generateElevatorMission(0, START_FLOOR)
  );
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
  const [status, setStatus] = useState<'PLAYING' | 'VICTORY'>('PLAYING');
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'retry'; text: string }>({
    kind: 'idle',
    text: 'Mueve la cabina con los mandos o tocando el hueco del ascensor hasta la planta exacta y pulsa «Confirmar planta».',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    renderFloor: START_FLOOR,
    targetFloor: START_FLOOR,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    missionIdx: 0,
    victory: false,
  });

  useEffect(() => {
    animRef.current.targetFloor = floor;
    animRef.current.missionIdx = missionIndex;
    animRef.current.victory = status === 'VICTORY';
  }, [floor, missionIndex, status]);

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = ADVENTURE_ASSETS.elevatorScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const handleRestart = useCallback(() => {
    const m0 = generateElevatorMission(0, START_FLOOR);
    setMissionIndex(0);
    setFloor(START_FLOOR);
    setMission(m0);
    setMistakes(0);
    setHintsUsed(0);
    setShowHint(false);
    setStatus('PLAYING');
    setFeedback({
      kind: 'idle',
      text: '¡Ascensor reiniciado en la planta +2! A por las 6 rutas de números enteros.',
    });
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current.renderFloor = START_FLOOR;
    animRef.current.mood = 'idle';
  }, []);

  const moveCabin = useCallback(
    (delta: number) => {
      if (status !== 'PLAYING') return;
      setFloor((prev) => {
        const next = Math.max(ELEVATOR_MIN_FLOOR, Math.min(ELEVATOR_MAX_FLOOR, prev + delta));
        if (next !== prev) {
          gameSfx.step(muted);
          animRef.current.mood = 'idle';
        } else {
          gameSfx.gentleRetry(muted);
        }
        return next;
      });
    },
    [status, muted]
  );

  const handleShaftPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (status !== 'PLAYING') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pt = mapPointerToCanvasCoords(
        e.clientX,
        e.clientY,
        canvas.getBoundingClientRect(),
        460,
        368
      );
      if (!pt) return;
      const topY = 26;
      const bottomY = 342;
      const span = ELEVATOR_MAX_FLOOR - ELEVATOR_MIN_FLOOR;
      const ratio = Math.max(0, Math.min(1, (pt.y - topY) / (bottomY - topY)));
      const target = Math.round(ELEVATOR_MAX_FLOOR - ratio * span);
      const clamped = Math.max(ELEVATOR_MIN_FLOOR, Math.min(ELEVATOR_MAX_FLOOR, target));
      if (clamped !== floor) {
        setFloor(clamped);
        gameSfx.step(muted);
        animRef.current.mood = 'idle';
      }
    },
    [status, floor, muted]
  );

  const handleConfirm = useCallback(() => {
    if (status !== 'PLAYING') return;
    const cabinY = 26 + ((ELEVATOR_MAX_FLOOR - floor) / (ELEVATOR_MAX_FLOOR - ELEVATOR_MIN_FLOOR)) * 316;

    if (floor === mission.targetFloor) {
      animRef.current.mood = 'cheer';
      spawnBurst(particlesRef.current, 230, cabinY, ['#2DD4BF', '#FBBF24', '#38BDF8', '#34D399'], 24);
      spawnFloatingText(popupsRef.current, 230, cabinY - 26, `¡Planta ${formatFloor(floor)}!`, '#5EEAD4');

      const nextIdx = missionIndex + 1;
      setShowHint(false);
      if (nextIdx >= TOTAL_MISSIONS) {
        const stars = calculateAdventureStars(mistakes);
        const summary = buildAdventureMetricsSummary({
          chapterId: 'ascensor-enteros',
          challengesCompleted: TOTAL_MISSIONS,
          totalChallenges: TOTAL_MISSIONS,
          mistakes,
          hintsUsed,
          stars,
        });
        setStatus('VICTORY');
        gameSfx.victory(muted);
        setFeedback({
          kind: 'ok',
          text: '¡Ruta completa! Dominas los números enteros desde el mirador hasta las cavernas.',
        });
        onComplete(stars, chapter.xpReward, TOTAL_MISSIONS, summary.metrics);
      } else {
        gameSfx.success(muted);
        const nextM = generateElevatorMission(nextIdx, floor);
        setMissionIndex(nextIdx);
        setMission(nextM);
        setFeedback({
          kind: 'ok',
          text: `¡Exacto! Aterrizaste en la planta ${formatFloor(floor)} (${getFloorZoneName(floor)}). Siguiente orden recibida.`,
        });
      }
    } else {
      setMistakes((m) => m + 1);
      setShowHint(true);
      animRef.current.mood = 'oops';
      gameSfx.gentleRetry(muted);
      const dir = mission.targetFloor > floor ? 'más arriba' : 'más abajo';
      spawnFloatingText(popupsRef.current, 230, cabinY - 22, 'Ajusta el piso', '#FDA4AF');
      setFeedback({
        kind: 'retry',
        text: `Ahora estás en ${formatFloor(floor)}, pero el destino queda ${dir}. ${mission.hint}`,
      });
    }
  }, [status, floor, mission, missionIndex, mistakes, hintsUsed, muted, onComplete, chapter.xpReward]);

  // Keyboard ↑ / ↓ / Enter
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveCabin(1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveCabin(-1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, moveCabin, handleConfirm]);

  // 2D Elevator Shaft Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 460, 368);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 460;
      const h = 368;
      const anim = animRef.current;

      ctx.clearRect(0, 0, w, h);

      if (bgImgRef.current && bgImgRef.current.complete && bgImgRef.current.naturalWidth > 0) {
        ctx.drawImage(bgImgRef.current, 0, 0, w, h);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.fillRect(0, 0, w, h);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0EA5E9');
        bg.addColorStop(0.5, '#78716C');
        bg.addColorStop(1, '#0F172A');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      const shaftX = 230;
      const topY = 26;
      const bottomY = 342;
      const span = ELEVATOR_MAX_FLOOR - ELEVATOR_MIN_FLOOR;

      // Vertical Brass Shaft Rails
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(shaftX - 58, 12, 116, h - 24, 14);
      ctx.fill();
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Floor Scale Ruler (-8 to +8) on the Left of the Shaft
      for (let f = ELEVATOR_MIN_FLOOR; f <= ELEVATOR_MAX_FLOOR; f++) {
        const fy = topY + ((ELEVATOR_MAX_FLOOR - f) / span) * (bottomY - topY);
        const isZero = f === 0;
        const isCurrent = f === anim.targetFloor;

        // Tick mark
        ctx.strokeStyle = isZero ? '#FBBF24' : isCurrent ? '#2DD4BF' : 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = isZero ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(shaftX - 58, fy);
        ctx.lineTo(shaftX + 58, fy);
        ctx.stroke();

        // Floor number badge on left column
        if (f % 2 === 0 || isCurrent) {
          ctx.fillStyle = isCurrent
            ? '#0F766E'
            : isZero
            ? '#B45309'
            : 'rgba(15, 23, 42, 0.8)';
          ctx.beginPath();
          ctx.roundRect(shaftX - 114, fy - 10, 46, 20, 6);
          ctx.fill();

          ctx.fillStyle = isCurrent ? '#FFFFFF' : isZero ? '#FEF08A' : '#E2E8F0';
          ctx.font = '700 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(formatFloor(f), shaftX - 91, fy);
        }
      }

      // Zone labels on right side
      const zones = [
        { y: 58, label: 'MIRADOR (+)', color: '#BAE6FD' },
        { y: 184, label: 'NIVEL 0', color: '#FDE68A' },
        { y: 312, label: 'CAVERNAS (−)', color: '#5EEAD4' },
      ];
      zones.forEach((z) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.roundRect(shaftX + 70, z.y - 12, 114, 24, 8);
        ctx.fill();
        ctx.fillStyle = z.color;
        ctx.font = '700 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(z.label, shaftX + 127, z.y);
      });

      // Smoothly interpolate elevator cabin
      anim.renderFloor += (anim.targetFloor - anim.renderFloor) * 0.2;
      const cabinY = topY + ((ELEVATOR_MAX_FLOOR - anim.renderFloor) / span) * (bottomY - topY);

      // Suspension cable
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(shaftX, 12);
      ctx.lineTo(shaftX, cabinY - 32);
      ctx.stroke();

      // Brass-and-Glass Elevator Cabin
      ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
      ctx.beginPath();
      ctx.roundRect(shaftX - 42, cabinY - 34, 84, 62, 10);
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Cabin floor platform
      ctx.fillStyle = '#B45309';
      ctx.fillRect(shaftX - 42, cabinY + 20, 84, 8);

      // Ku riding inside the cabin!
      drawKiboTaller(ctx, shaftX, cabinY + 20, 0.56, t, anim.victory ? 'cheer' : anim.mood);
      ctx.restore();

      updateAndDrawParticles(ctx, particlesRef.current, 0.05);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const earnedStars = calculateAdventureStars(mistakes);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="ascensor-enteros"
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
                  Misión {Math.min(missionIndex + 1, TOTAL_MISSIONS)}/{TOTAL_MISSIONS}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-[#4B456B]">Planta {formatFloor(floor)}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">Ajustes: {mistakes}</span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={status === 'VICTORY' ? TOTAL_MISSIONS : missionIndex}
            total={TOTAL_MISSIONS}
            label="Rutas completadas"
            rightText={`${Math.min(missionIndex + 1, TOTAL_MISSIONS)}/${TOTAL_MISSIONS}`}
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            <div className="lg:col-span-6 relative bg-[#28233C] border border-[#DCD9EA] rounded-2xl overflow-hidden flex items-center justify-center shadow-xs">
              <canvas
                ref={canvasRef}
                width={460}
                height={368}
                onPointerDown={handleShaftPointerDown}
                aria-label="Ascensor de los Enteros de planta +8 a -8 con Ku"
                className="w-full max-w-[360px] sm:max-w-none max-h-[40svh] sm:max-h-none h-auto block select-none touch-none cursor-pointer"
              />
            </div>

            <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xs">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#58527A]">
                      {mission.tag} · Misión {mission.missionNumber} de {TOTAL_MISSIONS}
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                      {mission.operationLabel}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{mission.storyPrompt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint((v) => {
                        if (!v) setHintsUsed((h) => h + 1);
                        return !v;
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                    {showHint ? 'Ocultar pista' : 'Pista de Ku'}
                  </button>
                </div>

                {/* Mineral Cabin Readout */}
                <div className="bg-[#373250] text-white rounded-xl px-4 py-3 flex items-center justify-between border border-[#58527A]">
                  <div>
                    <div className="text-[11px] text-[#DCD9EA]">Planta actual de la cabina</div>
                    <div className="text-xs font-semibold text-amber-200">{getFloorZoneName(floor)}</div>
                  </div>
                  <div className="font-mono text-3xl font-extrabold text-amber-300 tabular-nums">
                    {formatFloor(floor)}
                  </div>
                </div>

                {/* Tactile Elevator Controls */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => moveCabin(1)}
                    aria-label="Subir 1 planta"
                    className="min-h-[46px] py-3 px-3 rounded-xl bg-[#58527A] hover:bg-[#484266] text-white font-mono text-sm font-bold border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] flex items-center justify-center gap-1 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                    Subir +1
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCabin(-1)}
                    aria-label="Bajar 1 planta"
                    className="min-h-[46px] py-3 px-3 rounded-xl bg-[#58527A] hover:bg-[#484266] text-white font-mono text-sm font-bold border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] flex items-center justify-center gap-1 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    Bajar −1
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCabin(5)}
                    aria-label="Subir 5 plantas"
                    className="min-h-[46px] py-3 px-3 rounded-xl bg-[#F5F4FA] hover:bg-[#EAE7F5] text-[#373250] font-mono text-sm font-bold border border-[#DCD9EA] border-b-[3px] border-b-[#C4BEDB] active:border-b active:translate-y-[2px] flex items-center justify-center gap-1 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <ChevronsUp className="w-4 h-4" aria-hidden="true" />
                    +5 pisos
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCabin(-5)}
                    aria-label="Bajar 5 plantas"
                    className="min-h-[46px] py-3 px-3 rounded-xl bg-[#F5F4FA] hover:bg-[#EAE7F5] text-[#373250] font-mono text-sm font-bold border border-[#DCD9EA] border-b-[3px] border-b-[#C4BEDB] active:border-b active:translate-y-[2px] flex items-center justify-center gap-1 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <ChevronsDown className="w-4 h-4" aria-hidden="true" />
                    −5 pisos
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#433E5F] hover:bg-[#373250] text-white text-sm font-bold border-b-[3px] border-[#262238] active:border-b-0 active:translate-y-[2px] transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Confirmar planta {formatFloor(floor)}{' '}
                    <span className="hidden sm:inline">(Enter)</span>
                  </span>
                </button>

                <HintPanel guardian="ku" open={showHint} hint={mission.hint} />
              </div>

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'retry' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameVictoryModal
            chapterId="ascensor-enteros"
            open={status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Piloto de Números Enteros!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={TOTAL_MISSIONS}
            totalChallenges={TOTAL_MISSIONS}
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
