import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Lightbulb,
  Zap,
} from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  PemdasCircuitNode,
  generatePemdasNode,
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
  AnswerOption,
  GameFeedback,
  GameProgress,
  HintPanel,
} from '../../../../guardians/game-ui/IkasiGameKit';
import { GameHudHeader, GameStageFrame, GameVictoryModal } from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';

interface PemdasCircuitGameProps {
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

const TOTAL_NODES = 6;

export function PemdasCircuitGame({
  onBackToMap,
  onComplete,
  soundEnabled,
  onToggleSound,
}: PemdasCircuitGameProps) {
  const meta = getCanonicalAdventureMeta('circuito-pemdas');
  const chapter = meta.chapter;
  const [nodeIndex, setNodeIndex] = useState(0);
  const [node, setNode] = useState<PemdasCircuitNode>(() => generatePemdasNode(0));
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
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [status, setStatus] = useState<'PLAYING' | 'VICTORY'>('PLAYING');
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'retry'; text: string }>({
    kind: 'idle',
    text: 'Respeta la jerarquía PEMDAS (Paréntesis → Potencias → ×/÷ → +/−) para activar cada nodo de la turbina.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    poweredNodes: 0,
    arcTimer: 0,
    expression: node.expression,
    ruleBadge: node.ruleBadge,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    victory: false,
  });

  useEffect(() => {
    animRef.current.poweredNodes = nodeIndex;
    animRef.current.expression = node.expression;
    animRef.current.ruleBadge = node.ruleBadge;
    animRef.current.victory = status === 'VICTORY';
  }, [nodeIndex, node, status]);

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = ADVENTURE_ASSETS.circuitScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const handleRestart = useCallback(() => {
    const n0 = generatePemdasNode(0);
    setNodeIndex(0);
    setNode(n0);
    setMistakes(0);
    setHintsUsed(0);
    setShowHint(false);
    setLocked(false);
    setWrongChoice(null);
    setStatus('PLAYING');
    setFeedback({
      kind: 'idle',
      text: '¡Turbina reiniciada! Enciende los 6 nodos aplicando PEMDAS paso a paso.',
    });
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current.arcTimer = 0;
    animRef.current.mood = 'idle';
  }, []);

  const handleAnswer = useCallback(
    (choice: string) => {
      if (locked || status !== 'PLAYING') return;

      const nodeX = 165 + nodeIndex * 105;
      const nodeY = 232;

      if (choice === node.answer) {
        setLocked(true);
        setWrongChoice(null);
        setShowHint(false);
        gameSfx.beacon(muted);
        animRef.current.arcTimer = 34;
        animRef.current.mood = 'cheer';

        spawnBurst(particlesRef.current, nodeX, nodeY, ['#38BDF8', '#FDE047', '#34D399', '#60A5FA'], 26);
        spawnFloatingText(popupsRef.current, nodeX, nodeY - 38, '¡Nodo ON!', '#38BDF8');

        const nextIdx = nodeIndex + 1;
        setFeedback({
          kind: 'ok',
          text:
            nextIdx >= TOTAL_NODES
              ? '¡Circuito completado! Toda la Ciudadela del Taller brilla con energía limpia.'
              : `¡Corriente estable! ${node.firstStepLabel} → resultado ${choice}. Siguiente nodo listo.`,
        });

        window.setTimeout(() => {
          if (nextIdx >= TOTAL_NODES) {
            const stars = calculateAdventureStars(mistakes);
            const summary = buildAdventureMetricsSummary({
              chapterId: 'circuito-pemdas',
              challengesCompleted: TOTAL_NODES,
              totalChallenges: TOTAL_NODES,
              mistakes,
              hintsUsed,
              stars,
            });
            setStatus('VICTORY');
            gameSfx.victory(muted);
            onComplete(stars, chapter.xpReward, TOTAL_NODES, summary.metrics);
          } else {
            gameSfx.success(muted);
            setNodeIndex(nextIdx);
            setNode(generatePemdasNode(nextIdx));
            setLocked(false);
            animRef.current.mood = 'happy';
          }
        }, 760);
      } else {
        setMistakes((m) => m + 1);
        setWrongChoice(choice);
        setShowHint(true);
        animRef.current.mood = 'oops';
        gameSfx.gentleRetry(muted);
        spawnFloatingText(popupsRef.current, nodeX, nodeY - 30, '¡Revisa el orden!', '#FDA4AF');
        setFeedback({
          kind: 'retry',
          text: `Ese valor provocaría un cortocircuito. ${node.hint}`,
        });
      }
    },
    [locked, status, nodeIndex, node, muted, mistakes, hintsUsed, onComplete, chapter.xpReward]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING' || locked) return;
      const num = Number(e.key);
      if (num >= 1 && num <= 4) {
        const picked = node.choices[num - 1];
        if (picked !== undefined) handleAnswer(picked);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, locked, node.choices, handleAnswer]);

  // 2D Turbine Circuit Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 880, 325);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 880;
      const h = 325;
      const anim = animRef.current;

      ctx.clearRect(0, 0, w, h);

      if (bgImgRef.current && bgImgRef.current.complete && bgImgRef.current.naturalWidth > 0) {
        ctx.drawImage(bgImgRef.current, 0, 0, w, h);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
        ctx.fillRect(0, 0, w, h);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0F172A');
        bg.addColorStop(1, '#1E3A8A');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      // Main Copper Power Bus connecting 6 Circuit Nodes to Ku on the right
      const nodeY = 232;
      const nodeXs = [165, 270, 375, 480, 585, 690];

      ctx.save();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(65, nodeY);
      ctx.lineTo(785, nodeY);
      ctx.stroke();

      // Energized Cyan Current Line up to active node
      const activeCount = anim.victory ? TOTAL_NODES : anim.poweredNodes;
      if (activeCount > 0) {
        const endX = anim.victory ? 785 : nodeXs[Math.min(activeCount - 1, TOTAL_NODES - 1)];
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(65, nodeY);
        ctx.lineTo(endX, nodeY);
        ctx.stroke();
      }

      // Animated electric pulse on just-solved node
      if (anim.arcTimer > 0) {
        anim.arcTimer -= 1;
        const targetX = nodeXs[Math.min(anim.poweredNodes, TOTAL_NODES - 1)];
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(targetX - 95, nodeY);
        for (let step = 1; step <= 6; step++) {
          const px = targetX - 95 + (95 * step) / 6;
          const py = nodeY + (step % 2 === 0 ? -10 : 10) * Math.sin(t * 40 + step);
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Draw the 6 glowing Circuit Nodes
      nodeXs.forEach((nx, idx) => {
        const isDone = anim.victory || idx < anim.poweredNodes;
        const isCurrent = !anim.victory && idx === anim.poweredNodes;

        if (isCurrent) {
          const pulseR = 30 + Math.sin(t * 5) * 4;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.beginPath();
          ctx.arc(nx, nodeY, pulseR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isDone ? '#059669' : isCurrent ? '#2563EB' : '#1E293B';
        ctx.beginPath();
        ctx.arc(nx, nodeY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDone ? '#6EE7B7' : isCurrent ? '#FDE047' : '#64748B';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 14px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isDone ? '✓' : `N${idx + 1}`, nx, nodeY);
      });

      // Holographic Expression Panel above the active circuit
      if (!anim.victory) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath();
        ctx.roundRect(215, 42, 450, 108, 16);
        ctx.fill();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#7DD3FC';
        ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(anim.ruleBadge, 440, 68);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 34px monospace';
        ctx.fillText(anim.expression, 440, 112);
      }

      // Draw Ku operating the right power console
      drawKiboTaller(ctx, 815, 286, 0.92, t, anim.victory ? 'cheer' : anim.mood);
      ctx.restore();

      updateAndDrawParticles(ctx, particlesRef.current, 0.04);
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
            chapterId="circuito-pemdas"
            title={chapter.title}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            onRestart={handleRestart}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="inline-flex items-center gap-1 text-[#4B456B]">
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  Nodo {Math.min(nodeIndex + 1, TOTAL_NODES)}/{TOTAL_NODES}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">Ajustes: {mistakes}</span>
              </>
            }
          />

          <div className="ku-scene-console bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl overflow-hidden shadow-xs">
            <div className="relative bg-[#27223B]">
              <canvas
                ref={canvasRef}
                width={880}
                height={325}
                aria-label="Circuito eléctrico PEMDAS con 6 nodos y Ku"
                className="w-full h-auto block select-none touch-none"
              />
            </div>

            <div className="p-5 sm:p-6 bg-[#FFFDF9] border-t border-[#DCD9EA] space-y-4">
              <GameProgress
                guardian="ku"
                current={status === 'VICTORY' ? TOTAL_NODES : nodeIndex}
                total={TOTAL_NODES}
                label="Nodos energizados"
                rightText={`${Math.min(nodeIndex + 1, TOTAL_NODES)}/${TOTAL_NODES}`}
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#58527A]">
                    Orden PEMDAS: Paréntesis → Potencias → × y ÷ → + y −
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {node.expression} = ?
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors self-start sm:self-center whitespace-nowrap cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                  {showHint ? 'Ocultar paso 1' : 'Ver primer paso PEMDAS'}
                </button>
              </div>

              <HintPanel guardian="ku" open={showHint} hint={node.hint} />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {node.choices.map((choice, idx) => {
                  const isWrong = wrongChoice === choice;
                  const isHit = locked && choice === node.answer;
                  return (
                    <AnswerOption
                      key={`${node.id}-${choice}`}
                      guardian="ku"
                      label={
                        <span className="font-mono text-xl font-extrabold tabular-nums">
                          {choice}
                        </span>
                      }
                      shortcut={String(idx + 1)}
                      state={isHit ? 'correct' : isWrong ? 'wrong' : 'idle'}
                      disabled={locked || status !== 'PLAYING'}
                      onClick={() => handleAnswer(choice)}
                      className="justify-center"
                    />
                  );
                })}
              </div>

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'retry' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameVictoryModal
            chapterId="circuito-pemdas"
            open={status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Circuito PEMDAS Energizado!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={TOTAL_NODES}
            totalChallenges={TOTAL_NODES}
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
