import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Cog,
  Lightbulb,
} from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  PRIME_LEVERS,
  PrimeLever,
  VAULT_LOCKS,
  applyPrimeFactor,
  formatCanonicalFactorization,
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
import { GameHudHeader, GameStageFrame, GameVictoryModal } from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';

interface PrimeVaultGameProps {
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

const CANVAS_W = 520;
const CANVAS_H = 380;

export function PrimeVaultGame({
  onBackToMap,
  onComplete,
  soundEnabled,
  onToggleSound,
}: PrimeVaultGameProps) {
  const meta = getCanonicalAdventureMeta('boveda-primos');
  const chapter = meta.chapter;
  const [lockIndex, setLockIndex] = useState(0);
  const [currentValue, setCurrentValue] = useState(VAULT_LOCKS[0].startValue);
  const [collectedFactors, setCollectedFactors] = useState<number[]>([]);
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
    text: 'Activa engranajes de números primos (÷2, ÷3, ÷5, ÷7, ÷11) hasta reducir el código a 1.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const moodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');
  const gearSpinRef = useRef(0);
  const shakeRef = useRef(0);
  const liveRef = useRef({
    lock: VAULT_LOCKS[0],
    currentValue: VAULT_LOCKS[0].startValue,
    factors: [] as number[],
  });

  const currentLock = VAULT_LOCKS[lockIndex] ?? VAULT_LOCKS[VAULT_LOCKS.length - 1];

  useEffect(() => {
    liveRef.current = {
      lock: currentLock,
      currentValue,
      factors: collectedFactors,
    };
  }, [currentLock, currentValue, collectedFactors]);

  useEffect(() => {
    const img = new Image();
    img.src = ADVENTURE_ASSETS.vaultScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
        if (ctx) {
          const t = nowMs / 1000;
          const { lock, currentValue: val, factors } = liveRef.current;
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          if (bgImgRef.current) {
            ctx.drawImage(bgImgRef.current, 0, 0, CANVAS_W, CANVAS_H);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          } else {
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          }

          gearSpinRef.current *= 0.94;
          shakeRef.current *= 0.85;
          const shakeX = Math.sin(t * 50) * shakeRef.current;

          const cx = CANVAS_W * 0.56 + shakeX;
          const cy = 188;

          // Outer spinning brass vault wheel
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.15 + gearSpinRef.current);
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(0, 0, 108, 0, Math.PI * 2);
          ctx.stroke();

          // Gear teeth
          for (let i = 0; i < 12; i++) {
            const ang = (Math.PI * 2 * i) / 12;
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = '#F59E0B';
            ctx.fillRect(104, -7, 15, 14);
            ctx.restore();
          }
          ctx.restore();

          // Inner vault core
          ctx.save();
          ctx.translate(cx, cy);
          const coreGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 96);
          coreGrad.addColorStop(0, val === 1 ? '#065F46' : '#1E293B');
          coreGrad.addColorStop(1, '#0F172A');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(0, 0, 96, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = val === 1 ? '#34D399' : '#38BDF8';
          ctx.lineWidth = 3.5;
          ctx.stroke();

          // Center locked number readout
          ctx.fillStyle = '#94A3B8';
          ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(val === 1 ? 'DESBLOQUEADA' : `CÓDIGO (${lock.startValue})`, 0, -34);

          ctx.fillStyle = val === 1 ? '#4ADE80' : '#F8FAFC';
          ctx.font = '800 52px "IBM Plex Mono", monospace';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(val), 0, 6);

          ctx.fillStyle = '#FDE68A';
          ctx.font = '700 13px "IBM Plex Mono", monospace';
          ctx.fillText(
            factors.length > 0 ? formatCanonicalFactorization(factors) : 'Sin factores aún',
            0,
            52
          );
          ctx.restore();

          // Top lock banner
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(18, 16, CANVAS_W - 36, 40, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FDE68A';
          ctx.font = '700 13px "Bricolage Grotesque", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Cámara ${lock.lockNumber}/6 · ${lock.title}`, 32, 36);
          ctx.fillStyle = '#38BDF8';
          ctx.font = '700 12px "IBM Plex Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`Original: ${lock.startValue}`, CANVAS_W - 32, 36);
          ctx.restore();

          // Chain of prime gear badges along bottom
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.beginPath();
          ctx.roundRect(114, 322, CANVAS_W - 132, 42, 12);
          ctx.fill();
          ctx.fillStyle = '#94A3B8';
          ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText('Factores:', 126, 343);

          factors.forEach((f, i) => {
            const bx = 198 + i * 44;
            ctx.fillStyle = '#0F766E';
            ctx.strokeStyle = '#5EEAD4';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(bx, 343, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '800 12px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(String(f), bx, 344);
          });
          ctx.restore();

          // Ku engineer inspecting vault
          drawKiboTaller(ctx, 64, 348, 0.96, t, moodRef.current);

          updateAndDrawParticles(ctx, particlesRef.current);
          updateAndDrawFloatingTexts(ctx, popupsRef.current);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleTryPrime = (prime: PrimeLever) => {
    if (finished || currentValue <= 1) return;
    const res = applyPrimeFactor(currentValue, prime);
    if (res.ok) {
      const nextFactors = [...collectedFactors, prime];
      setCurrentValue(res.next);
      setCollectedFactors(nextFactors);
      gearSpinRef.current = 1.6;
      gameSfx.beacon(muted);
      moodRef.current = res.next === 1 ? 'cheer' : 'happy';
      spawnBurst(
        particlesRef.current,
        CANVAS_W * 0.56,
        188,
        ['#F59E0B', '#38BDF8', '#34D399', '#FDE047'],
        res.next === 1 ? 30 : 14
      );
      spawnFloatingText(
        popupsRef.current,
        CANVAS_W * 0.56,
        125,
        res.next === 1 ? `¡${formatCanonicalFactorization(nextFactors)}!` : `÷${prime} → ${res.next}`,
        res.next === 1 ? '#4ADE80' : '#38BDF8'
      );

      if (res.next === 1) {
        if (lockIndex + 1 >= VAULT_LOCKS.length) {
          gameSfx.victory(muted);
          setFinished(true);
          setFeedback({
            kind: 'ok',
            text: '¡Todas las bóvedas abiertas! Dominas la factorización en números primos.',
          });
          if (!completedReported) {
            setCompletedReported(true);
            const stars = calculateAdventureStars(mistakes);
            const summary = buildAdventureMetricsSummary({
              chapterId: 'boveda-primos',
              challengesCompleted: VAULT_LOCKS.length,
              totalChallenges: VAULT_LOCKS.length,
              mistakes,
              hintsUsed,
              stars,
            });
            onComplete(stars, chapter.xpReward, VAULT_LOCKS.length, summary.metrics);
          }
        } else {
          setFeedback({
            kind: 'ok',
            text: `¡Bóveda abierta! ${currentLock.startValue} = ${formatCanonicalFactorization(nextFactors)}. Pasando a la siguiente cámara...`,
          });
          window.setTimeout(() => {
            const nextIdx = lockIndex + 1;
            setLockIndex(nextIdx);
            setCurrentValue(VAULT_LOCKS[nextIdx].startValue);
            setCollectedFactors([]);
            setShowHint(false);
            moodRef.current = 'idle';
          }, 850);
        }
      } else {
        setFeedback({ kind: 'ok', text: res.message });
      }
    } else {
      gameSfx.gentleRetry(muted);
      shakeRef.current = 8;
      moodRef.current = 'oops';
      setMistakes((m) => m + 1);
      setFeedback({ kind: 'hint', text: res.message });
    }
  };

  const handleRestart = () => {
    setLockIndex(0);
    setCurrentValue(VAULT_LOCKS[0].startValue);
    setCollectedFactors([]);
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
      text: 'Nueva sesión en la cámara acorazada. Descompón cada código en sus factores primos.',
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="boveda-primos"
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
                  Bóveda{' '}
                  <strong>
                    {Math.min(lockIndex + 1, VAULT_LOCKS.length)}/{VAULT_LOCKS.length}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">
                  Actual: <strong className="text-[#4B456B]">{currentValue}</strong>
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
            current={finished ? VAULT_LOCKS.length : lockIndex}
            total={VAULT_LOCKS.length}
            label="Cámaras desbloqueadas"
            rightText={`${Math.min(lockIndex + 1, VAULT_LOCKS.length)}/${VAULT_LOCKS.length}`}
          />

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 bg-[#27223B] rounded-2xl overflow-hidden border border-[#DCD9EA] shadow-xs">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="w-full h-auto block select-none touch-none"
                aria-label="Bóveda de engranajes primos con Ku"
              />
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#58527A] inline-flex items-center gap-1.5">
                    <Cog className="w-3.5 h-3.5" aria-hidden="true" />
                    {currentLock.title} · Descomposición factorial
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                    {currentLock.startValue} → {currentValue}
                  </div>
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
                  Criterio
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600">
                  Elige un divisor primo exacto para {currentValue}:
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {PRIME_LEVERS.map((prime) => (
                    <button
                      key={prime}
                      type="button"
                      onClick={() => handleTryPrime(prime)}
                      disabled={finished || currentValue <= 1}
                      className="min-h-[50px] py-3 rounded-xl border border-[#DCD9EA] bg-[#F5F4FA] hover:bg-[#EAE7F5] font-mono text-sm sm:text-base font-extrabold text-[#373250] border-b-[3px] border-b-[#58527A] active:border-b active:translate-y-[2px] disabled:opacity-40 transition-all cursor-pointer"
                    >
                      ÷{prime}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl p-3.5 space-y-1">
                <div className="text-[11px] font-semibold text-[#58527A]">
                  Factorización acumulada
                </div>
                <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {collectedFactors.length > 0
                    ? `${collectedFactors.join(' × ')}   (= ${formatCanonicalFactorization(collectedFactors)})`
                    : 'Pulsa el primer factor primo para empezar'}
                </div>
              </div>

              <HintPanel guardian="ku" open={showHint} hint={currentLock.hint} />

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'hint' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameVictoryModal
            chapterId="boveda-primos"
            open={finished}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title={`¡${chapter.rewardTitle}!`}
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={VAULT_LOCKS.length}
            totalChallenges={VAULT_LOCKS.length}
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
