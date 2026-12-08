import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Lightbulb,
  Scale,
} from 'lucide-react';
import {
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  BalanceEquationChallenge,
  BalanceOp,
  BalanceState,
  applyBalanceOp,
  formatBalanceEquation,
  generateBalanceEquation,
  isBalanceSolved,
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
import { GameHudHeader, GameStageFrame, GameVictoryModal } from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';

interface AlgebraBalanceGameProps {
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

const TOTAL_LEVELS = 6;

export function AlgebraBalanceGame({
  onBackToMap,
  onComplete,
  soundEnabled,
  onToggleSound,
}: AlgebraBalanceGameProps) {
  const meta = getCanonicalAdventureMeta('balanza-ecuaciones');
  const chapter = meta.chapter;
  const [levelIndex, setLevelIndex] = useState(0);
  const [challenge, setChallenge] = useState<BalanceEquationChallenge>(() =>
    generateBalanceEquation(0)
  );
  const [balanceState, setBalanceState] = useState<BalanceState>(() =>
    generateBalanceEquation(0).initial
  );
  const [stepsHistory, setStepsHistory] = useState<string[]>([]);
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
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState<'PLAYING' | 'VICTORY'>('PLAYING');
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'retry'; text: string }>({
    kind: 'idle',
    text: 'Aplica la misma operación en ambos platillos para despejar la caja misteriosa x sin perder el equilibrio.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    state: balanceState,
    tiltVelocity: 0,
    tiltAngle: 0,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    victory: false,
  });

  useEffect(() => {
    animRef.current.state = balanceState;
    animRef.current.victory = status === 'VICTORY';
  }, [balanceState, status]);

  const loadLevel = useCallback((idx: number) => {
    const nextCh = generateBalanceEquation(idx);
    setLevelIndex(idx);
    setChallenge(nextCh);
    setBalanceState(nextCh.initial);
    setStepsHistory([formatBalanceEquation(nextCh.initial)]);
    setShowHint(false);
    setLocked(false);
  }, []);

  const handleRestart = useCallback(() => {
    setMistakes(0);
    setHintsUsed(0);
    setStatus('PLAYING');
    particlesRef.current = [];
    popupsRef.current = [];
    loadLevel(0);
    setFeedback({
      kind: 'idle',
      text: '¡Balanza calibrada! Despeja las 6 ecuaciones aplicando operaciones equivalentes.',
    });
  }, [loadLevel]);

  // Initialize first history step on mount
  useEffect(() => {
    setStepsHistory([formatBalanceEquation(challenge.initial)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyOp = (op: BalanceOp) => {
    if (status !== 'PLAYING' || locked) return;
    const res = applyBalanceOp(balanceState, op);

    if (!res.ok) {
      setMistakes((m) => m + 1);
      setShowHint(true);
      animRef.current.tiltVelocity = 0.08;
      animRef.current.mood = 'oops';
      gameSfx.gentleRetry(muted);
      spawnFloatingText(popupsRef.current, 270, 110, 'Primero despeja', '#FDA4AF');
      setFeedback({ kind: 'retry', text: res.message });
      return;
    }

    setBalanceState(res.next);
    setStepsHistory((prev) => [...prev, `${op.label} → ${formatBalanceEquation(res.next)}`]);
    animRef.current.tiltVelocity = -0.045;
    gameSfx.pour(muted);

    if (isBalanceSolved(res.next)) {
      setLocked(true);
      animRef.current.mood = 'cheer';
      spawnBurst(particlesRef.current, 270, 145, ['#FBBF24', '#34D399', '#38BDF8', '#F59E0B'], 28);
      spawnFloatingText(popupsRef.current, 270, 95, `¡x = ${res.next.rightConst}!`, '#FDE047');

      const nextIdx = levelIndex + 1;
      setFeedback({ kind: 'ok', text: res.message });

      window.setTimeout(() => {
        if (nextIdx >= TOTAL_LEVELS) {
          const stars = calculateAdventureStars(mistakes);
          const summary = buildAdventureMetricsSummary({
            chapterId: 'balanza-ecuaciones',
            challengesCompleted: TOTAL_LEVELS,
            totalChallenges: TOTAL_LEVELS,
            mistakes,
            hintsUsed,
            stars,
          });
          setStatus('VICTORY');
          gameSfx.victory(muted);
          onComplete(stars, chapter.xpReward, TOTAL_LEVELS, summary.metrics);
        } else {
          gameSfx.success(muted);
          loadLevel(nextIdx);
          animRef.current.mood = 'happy';
          setFeedback({
            kind: 'ok',
            text: `¡Ecuación ${nextIdx}/${TOTAL_LEVELS} resuelta! Vamos a equilibrar la siguiente.`,
          });
        }
      }, 900);
    } else {
      animRef.current.mood = 'happy';
      spawnFloatingText(popupsRef.current, 270, 105, '¡Nivelada!', '#6EE7B7');
      setFeedback({ kind: 'idle', text: res.message });
    }
  };

  // 2D Physical Brass Balance Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 540, 360);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 540;
      const h = 360;
      const anim = animRef.current;

      // Damped harmonic oscillation for physical beam bounce
      anim.tiltAngle += anim.tiltVelocity;
      anim.tiltVelocity += -anim.tiltAngle * 0.14;
      anim.tiltVelocity *= 0.84;

      // Ku violet-slate mineral stone studio gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#27223B');
      bg.addColorStop(0.55, '#373250');
      bg.addColorStop(1, '#4B456B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      // Ground stone floor
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, h - 56, w, 56);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, h - 56, w, 4);

      const pivotX = 270;
      const pivotY = 140;

      // Brass Central Pillar & Pedestal
      ctx.save();
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.roundRect(pivotX - 42, h - 78, 84, 24, 8);
      ctx.fill();
      ctx.fillStyle = '#D97706';
      ctx.fillRect(pivotX - 10, pivotY, 20, h - 78 - pivotY);

      // Tilting Beam
      ctx.translate(pivotX, pivotY);
      ctx.rotate(anim.tiltAngle);

      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-165, 0);
      ctx.lineTo(165, 0);
      ctx.stroke();

      // Center brass ornament
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw Left Pan & Right Pan hanging straight down
      const drawPan = (offsetX: number, side: 'left' | 'right') => {
        ctx.save();
        ctx.translate(offsetX, 0);
        ctx.rotate(-anim.tiltAngle); // Pans always stay level via gravity!

        // Chains
        ctx.strokeStyle = '#FCD34D';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-56, 86);
        ctx.moveTo(0, 0);
        ctx.lineTo(56, 86);
        ctx.stroke();

        // Brass Dish
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.roundRect(-64, 86, 128, 16, [4, 4, 12, 12]);
        ctx.fill();
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (side === 'left') {
          // Draw coeffX glowing mystery 'x' crates
          const countX = Math.min(4, anim.state.coeffX);
          const crateW = 26;
          const totalW = countX * (crateW + 4);
          const startX = -totalW / 2;
          for (let i = 0; i < countX; i++) {
            const cx = startX + i * (crateW + 4);
            ctx.fillStyle = '#0D9488';
            ctx.beginPath();
            ctx.roundRect(cx, 54, crateW, 30, 6);
            ctx.fill();
            ctx.strokeStyle = '#99F6E4';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '800 15px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('x', cx + crateW / 2, 69);
          }

          // Draw leftConst badge (+k gold weights or -k helium float)
          if (anim.state.leftConst !== 0) {
            const isPos = anim.state.leftConst > 0;
            ctx.fillStyle = isPos ? '#F59E0B' : '#38BDF8';
            ctx.beginPath();
            ctx.roundRect(-24, isPos ? 22 : 16, 48, 24, 8);
            ctx.fill();
            ctx.fillStyle = '#0F172A';
            ctx.font = '800 13px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              isPos ? `+${anim.state.leftConst}` : `−${Math.abs(anim.state.leftConst)}`,
              0,
              isPos ? 34 : 28
            );
          }
        } else {
          // Right side: crisp stacked golden weight bar displaying rightConst
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.roundRect(-42, 46, 84, 38, 10);
          ctx.fill();
          ctx.strokeStyle = '#FEF3C7';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#0F172A';
          ctx.font = '800 22px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(anim.state.rightConst), 0, 65);
        }

        ctx.restore();
      };

      drawPan(-155, 'left');
      drawPan(155, 'right');
      ctx.restore();

      // Equality symbol floating between pans
      ctx.fillStyle = '#34D399';
      ctx.font = '800 24px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('=', pivotX, 224);

      // Ku observing beside the pedestal
      drawKiboTaller(ctx, 72, h - 52, 0.72, t, anim.victory ? 'cheer' : anim.mood);

      // Live equation pill at top center
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(pivotX - 115, 18, 230, 42, 12);
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 22px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatBalanceEquation(anim.state), pivotX, 39);
      ctx.restore();

      updateAndDrawParticles(ctx, particlesRef.current, 0.06);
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
            chapterId="balanza-ecuaciones"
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
                  Ecuación {Math.min(levelIndex + 1, TOTAL_LEVELS)}/{TOTAL_LEVELS}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">Ajustes: {mistakes}</span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={status === 'VICTORY' ? TOTAL_LEVELS : levelIndex}
            total={TOTAL_LEVELS}
            label="Ecuaciones equilibradas"
            rightText={`${Math.min(levelIndex + 1, TOTAL_LEVELS)}/${TOTAL_LEVELS}`}
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            <div className="lg:col-span-7 relative bg-[#27223B] border border-[#DCD9EA] rounded-2xl overflow-hidden flex items-center justify-center shadow-xs">
              <canvas
                ref={canvasRef}
                width={540}
                height={360}
                aria-label="Balanza física de ecuaciones de primer grado con cajas x y pesas numéricas"
                className="w-full h-auto block select-none touch-none"
              />
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#58527A]">
                      <Scale className="w-4 h-4" aria-hidden="true" />
                      {challenge.title}
                    </div>
                    <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                      {formatBalanceEquation(balanceState)}
                    </div>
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
                    {showHint ? 'Ocultar' : 'Pista'}
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    Elige la operación equilibrada en ambos platillos:
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {challenge.ops.map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        disabled={locked || status !== 'PLAYING'}
                        onClick={() => handleApplyOp(op)}
                        className="w-full min-h-[46px] py-2.5 px-4 rounded-xl text-left text-sm font-semibold text-slate-900 bg-[#F5F4FA] hover:bg-[#EAE7F5] border border-[#DCD9EA] border-b-[3px] border-b-[#B9B3D4] active:border-b active:translate-y-[1px] transition-all flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span>{op.label}</span>
                        <span className="font-mono text-xs font-bold text-[#4B456B]">
                          {op.kind === 'add'
                            ? `+${op.value}`
                            : op.kind === 'sub'
                              ? `−${op.value}`
                              : `÷${op.value}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-[#58527A]">
                    Cuaderno de equivalencia
                  </div>
                  <div className="space-y-0.5 font-mono text-xs text-slate-800">
                    {stepsHistory.slice(-3).map((step, i) => (
                      <div key={`${step}-${i}`} className="truncate">
                        {step}
                      </div>
                    ))}
                  </div>
                </div>

                <HintPanel guardian="ku" open={showHint} hint={challenge.hint} />
              </div>

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'retry' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameVictoryModal
            chapterId="balanza-ecuaciones"
            open={status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Maestro del Equilibrio Algebraico!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={TOTAL_LEVELS}
            totalChallenges={TOTAL_LEVELS}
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
