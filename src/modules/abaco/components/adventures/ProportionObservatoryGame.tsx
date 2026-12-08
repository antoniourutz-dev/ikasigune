import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Lightbulb,
  Telescope,
} from 'lucide-react';
import {
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  ObservatoryMission,
  generateObservatoryMission,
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

interface ProportionObservatoryGameProps {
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

export function ProportionObservatoryGame({
  onBackToMap,
  onComplete,
  soundEnabled,
  onToggleSound,
}: ProportionObservatoryGameProps) {
  const meta = getCanonicalAdventureMeta('observatorio-proporciones');
  const chapter = meta.chapter;
  const [missionIndex, setMissionIndex] = useState(0);
  const [mission, setMission] = useState<ObservatoryMission>(() =>
    generateObservatoryMission(0)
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
  const [locked, setLocked] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [status, setStatus] = useState<'PLAYING' | 'VICTORY'>('PLAYING');
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'retry'; text: string }>({
    kind: 'idle',
    text: 'Observa el medidor de proporción y elige el cálculo exacto para calibrar el prisma estelar.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    calibratedCount: 0,
    beamTimer: 0,
    barPercent: mission.barPercent,
    barLabel: mission.barLabel,
    category: mission.category,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    victory: false,
  });

  useEffect(() => {
    animRef.current.calibratedCount = missionIndex;
    animRef.current.barPercent = mission.barPercent;
    animRef.current.barLabel = mission.barLabel;
    animRef.current.category = mission.category;
    animRef.current.victory = status === 'VICTORY';
  }, [missionIndex, mission, status]);

  const handleRestart = useCallback(() => {
    const m0 = generateObservatoryMission(0);
    setMissionIndex(0);
    setMission(m0);
    setMistakes(0);
    setHintsUsed(0);
    setShowHint(false);
    setLocked(false);
    setWrongChoice(null);
    setStatus('PLAYING');
    setFeedback({
      kind: 'idle',
      text: '¡Cúpula lista! Calibra los 6 prismas de porcentajes, descuentos, escalas y razones.',
    });
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current.beamTimer = 0;
    animRef.current.mood = 'idle';
  }, []);

  const handleAnswer = useCallback(
    (choice: string) => {
      if (locked || status !== 'PLAYING') return;

      if (choice === mission.answer) {
        setLocked(true);
        setWrongChoice(null);
        setShowHint(false);
        gameSfx.beacon(muted);
        animRef.current.beamTimer = 36;
        animRef.current.mood = 'cheer';

        spawnBurst(particlesRef.current, 610, 128, ['#A78BFA', '#FDE047', '#38BDF8', '#34D399'], 28);
        spawnFloatingText(popupsRef.current, 610, 82, '¡Prisma alineado!', '#E9D5FF');

        const nextIdx = missionIndex + 1;
        setFeedback({
          kind: 'ok',
          text:
            nextIdx >= TOTAL_MISSIONS
              ? '¡Constelación completa! El Observatorio de la Ciudadela brilla en toda la bahía.'
              : `¡Calibración perfecta (${choice})! ${mission.formulaNote}. Pasamos al siguiente prisma.`,
        });

        window.setTimeout(() => {
          if (nextIdx >= TOTAL_MISSIONS) {
            const stars = calculateAdventureStars(mistakes);
            const summary = buildAdventureMetricsSummary({
              chapterId: 'observatorio-proporciones',
              challengesCompleted: TOTAL_MISSIONS,
              totalChallenges: TOTAL_MISSIONS,
              mistakes,
              hintsUsed,
              stars,
            });
            setStatus('VICTORY');
            gameSfx.victory(muted);
            onComplete(stars, chapter.xpReward, TOTAL_MISSIONS, summary.metrics);
          } else {
            gameSfx.success(muted);
            setMissionIndex(nextIdx);
            setMission(generateObservatoryMission(nextIdx));
            setLocked(false);
            animRef.current.mood = 'happy';
          }
        }, 780);
      } else {
        setMistakes((m) => m + 1);
        setWrongChoice(choice);
        setShowHint(true);
        animRef.current.mood = 'oops';
        gameSfx.gentleRetry(muted);
        setFeedback({
          kind: 'retry',
          text: `El haz se desvió un poco con ${choice}. ${mission.hint}`,
        });
      }
    },
    [locked, status, mission, muted, missionIndex, mistakes, hintsUsed, onComplete, chapter.xpReward]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING' || locked) return;
      const num = Number(e.key);
      if (num >= 1 && num <= 4) {
        const picked = mission.choices[num - 1];
        if (picked !== undefined) handleAnswer(picked);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, locked, mission.choices, handleAnswer]);

  // 2D Domed Starlight Observatory Canvas Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 880, 305);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 880;
      const h = 305;
      const anim = animRef.current;

      // Deep Indigo Observatory Dome Sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0F172A');
      sky.addColorStop(0.65, '#1E1B4B');
      sky.addColorStop(1, '#312E81');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Dome brass ribs
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h + 40, 460, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h + 40, 340, Math.PI, 0);
      ctx.stroke();

      // Twinkling starfield
      for (let i = 0; i < 28; i++) {
        const sx = (i * 73 + 22) % w;
        const sy = 18 + ((i * 41) % 210);
        const alpha = 0.25 + 0.55 * Math.sin(t * 2 + i);
        ctx.fillStyle = `rgba(224, 231, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Observatory deck floor
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, h - 54, w, 54);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(0, h - 54, w, 4);

      // Brass Telescope & Ku on the Left
      ctx.save();
      ctx.translate(225, h - 54);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(0, -56);
      ctx.lineTo(22, 0);
      ctx.stroke();

      // Angled telescope barrel pointing at the prism ring
      ctx.translate(0, -64);
      ctx.rotate(-0.34);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(-24, -12, 86, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(58, -14, 10, 28);
      ctx.restore();

      drawKiboTaller(ctx, 130, h - 52, 0.92, t, anim.victory ? 'cheer' : anim.mood);

      // Constellation Ring of 6 Star Prisms on Right
      const centerX = 610;
      const centerY = 128;
      const ringR = 68;
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.38)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(centerX, centerY, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < TOTAL_MISSIONS; i++) {
        const ang = -Math.PI / 2 + (Math.PI * 2 * i) / TOTAL_MISSIONS;
        const px = centerX + Math.cos(ang) * ringR;
        const py = centerY + Math.sin(ang) * ringR;
        const lit = anim.victory || i < anim.calibratedCount;
        const active = !anim.victory && i === anim.calibratedCount;

        ctx.fillStyle = lit ? '#FDE047' : active ? '#A78BFA' : '#334155';
        ctx.beginPath();
        ctx.moveTo(px, py - 12);
        ctx.lineTo(px + 10, py);
        ctx.lineTo(px, py + 12);
        ctx.lineTo(px - 10, py);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = active ? 2.5 : 1.2;
        ctx.stroke();
      }

      // Live Visual Proportion / Percentage Bar Gauge in the Center-Bottom
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(295, 212, 460, 62, 12);
      ctx.fill();
      ctx.strokeStyle = '#8B5CF6';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#DDD6FE';
      ctx.font = '700 11px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${anim.category.toUpperCase()} · ${anim.barLabel}`, 312, 231);

      // Bar track + animated fill
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.roundRect(312, 246, 426, 14, 7);
      ctx.fill();
      const fillW = Math.max(14, (426 * anim.barPercent) / 100);
      const barGrad = ctx.createLinearGradient(312, 0, 312 + fillW, 0);
      barGrad.addColorStop(0, '#7C3AED');
      barGrad.addColorStop(1, '#38BDF8');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(312, 246, fillW, 14, 7);
      ctx.fill();

      // Optical Calibration Beam on correct answer
      if (anim.beamTimer > 0) {
        anim.beamTimer -= 1;
        const alpha = Math.min(1, anim.beamTimer / 18);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#A78BFA';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(286, h - 138);
        ctx.lineTo(centerX, centerY);
        ctx.stroke();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      updateAndDrawParticles(ctx, particlesRef.current, -0.01);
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
            chapterId="observatorio-proporciones"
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
                  <Telescope className="w-3.5 h-3.5" aria-hidden="true" />
                  Prisma {Math.min(missionIndex + 1, TOTAL_MISSIONS)}/{TOTAL_MISSIONS}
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
                height={305}
                aria-label="Observatorio de Proporciones 2D con Ku, telescopio y anillo de 6 prismas estelares"
                className="w-full h-auto block select-none touch-none"
              />
            </div>

            <div className="p-5 sm:p-6 bg-[#FFFDF9] border-t border-[#DCD9EA] space-y-4">
              <GameProgress
                guardian="ku"
                current={status === 'VICTORY' ? TOTAL_MISSIONS : missionIndex}
                total={TOTAL_MISSIONS}
                label="Prismas calibrados"
                rightText={`${Math.min(missionIndex + 1, TOTAL_MISSIONS)}/${TOTAL_MISSIONS}`}
              />

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#58527A]">{mission.category}</div>
                  <p className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                    {mission.prompt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowHint((v) => {
                      if (!v) setHintsUsed((h) => h + 1);
                      return !v;
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors self-start shrink-0 whitespace-nowrap cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                  {showHint ? 'Ocultar estrategia' : 'Estrategia de Ku'}
                </button>
              </div>

              <HintPanel guardian="ku" open={showHint} hint={mission.hint} />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {mission.choices.map((choice, idx) => {
                  const isWrong = wrongChoice === choice;
                  const isHit = locked && choice === mission.answer;
                  return (
                    <AnswerOption
                      key={`${mission.id}-${choice}`}
                      guardian="ku"
                      label={
                        <span className="font-mono text-lg font-extrabold tabular-nums">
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
            chapterId="observatorio-proporciones"
            open={status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Arquitecto de la Ciudadela!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={TOTAL_MISSIONS}
            totalChallenges={TOTAL_MISSIONS}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            replayLabel="Calibrar de nuevo"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
