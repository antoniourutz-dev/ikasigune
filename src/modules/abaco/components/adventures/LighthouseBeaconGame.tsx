import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import { Flame, Lightbulb } from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  LighthouseWave,
  calculateAdventureStars,
  generateLighthouseWave,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import { gameSfx } from '../../game/soundFx';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import {
  AnswerOption,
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

import { useAdventureLifetime, type AdventureSocialRun } from './adventureSocial';

interface LighthouseBeaconGameProps {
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

const TOTAL_WAVES = 6;

export function LighthouseBeaconGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
  arena,
}: LighthouseBeaconGameProps) {
  const {later}=useAdventureLifetime();
  const transitionRef=useRef(false);
  const meta = getCanonicalAdventureMeta('faro-isla');
  const chapter = meta.chapter;
  const [waveIndex, setWaveIndex] = useState(0);
  const [wave, setWave] = useState<LighthouseWave>(() => generateLighthouseWave(0));
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [streak, setStreak] = useState(0);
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
  const [feedback, setFeedback] = useState<{
    kind: 'idle' | 'ok' | 'retry';
    text: string;
  }>({
    kind: 'idle',
    text: '¡Elige la respuesta exacta para disparar el rayo arcoíris del faro y convertir la nube en luciérnagas!',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    cloudX: 735,
    cloudY: 118,
    beamTimer: 0,
    beamPower: 1,
    beamTargetX: 735,
    beamTargetY: 118,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    expression: wave.expression,
    cloudTag: wave.cloudTag,
    waveIdx: 0,
    victory: false,
    safetyBubbleActive: false,
  });

  useEffect(() => {
    animRef.current.expression = wave.expression;
    animRef.current.cloudTag = wave.cloudTag;
    animRef.current.waveIdx = waveIndex;
    animRef.current.cloudX = 735;
    animRef.current.safetyBubbleActive = false;
  }, [wave, waveIndex]);

  useEffect(() => {
    animRef.current.victory = status === 'VICTORY';
  }, [status]);

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = ADVENTURE_ASSETS.lighthouseScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const handleRestart = useCallback(() => {
    transitionRef.current=false;
    const w0 = generateLighthouseWave(0);
    setWaveIndex(0);
    setWave(w0);
    setMistakes(0);
    setHintsUsed(0);
    setStreak(0);
    setShowHint(false);
    setLocked(false);
    setWrongChoice(null);
    setStatus('PLAYING');
    setFeedback({
      kind: 'idle',
      text: '¡Nueva guardia del faro! Ilumina las 6 nubes dormilonas junto a Ku.',
    });
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current.cloudX = 735;
    animRef.current.beamTimer = 0;
    animRef.current.mood = 'idle';
    animRef.current.victory = false;
  }, []);

  const handleAnswer = useCallback(
    (choice: string) => {
      if (locked || status !== 'PLAYING' || (arena && transitionRef.current)) return;

      if (choice === wave.answer) {
        transitionRef.current=true;
        const nextStreak = streak + 1;
        setLocked(true);
        setWrongChoice(null);
        setShowHint(false);
        setStreak(nextStreak);
        gameSfx.beacon(muted);

        animRef.current.beamTargetX = animRef.current.cloudX;
        animRef.current.beamTargetY = animRef.current.cloudY;
        animRef.current.beamTimer = 38;
        animRef.current.beamPower = Math.min(3, nextStreak);
        animRef.current.mood = 'cheer';

        spawnBurst(
          particlesRef.current,
          animRef.current.cloudX,
          animRef.current.cloudY,
          ['#FDE047', '#38BDF8', '#F472B6', '#34D399', '#FBBF24'],
          24 + nextStreak * 6
        );
        spawnFloatingText(
          popupsRef.current,
          animRef.current.cloudX,
          animRef.current.cloudY - 46,
          nextStreak >= 2 ? `¡Super Rayo x${nextStreak}!` : '+Luz Solar',
          '#FDE047'
        );

        const nextIdx = waveIndex + 1;
        setFeedback({
          kind: 'ok',
          text:
            nextIdx >= TOTAL_WAVES
              ? '¡Rayo maestro activado! El cielo de la Isla de los Números brilla lleno de luciérnagas.'
              : `¡Bzzzt de luz! ${choice} era perfecto. ¡La nube se transformó en luciérnagas doradas!`,
        });

        later(() => {
          arena?.onStep(nextIdx);
          if (nextIdx >= TOTAL_WAVES) {
            const stars = calculateAdventureStars(mistakes);
            const summary = buildAdventureMetricsSummary({
              chapterId: 'faro-isla',
              challengesCompleted: TOTAL_WAVES,
              totalChallenges: TOTAL_WAVES,
              mistakes,
              hintsUsed,
              stars,
            });
            setStatus('VICTORY');
            gameSfx.victory(muted);
            onComplete(stars, chapter.xpReward, TOTAL_WAVES, summary.metrics);
          } else {
            gameSfx.success(muted);
            transitionRef.current=false;
            setWaveIndex(nextIdx);
            setWave(generateLighthouseWave(nextIdx));
            setLocked(false);
            animRef.current.mood = 'happy';
          }
        }, 760);
      } else {
        setMistakes((m) => m + 1);
        setStreak(0);
        setWrongChoice(choice);
        setShowHint(true);
        gameSfx.gentleRetry(muted);
        animRef.current.mood = 'oops';
        setFeedback({
          kind: 'retry',
          text: `¡Casi! El foco necesita otra respuesta. ${wave.hint}`,
        });
      }
    },
    [locked, status, wave, streak, muted, waveIndex, mistakes, hintsUsed, onComplete, chapter.xpReward,arena,later]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING' || locked) return;
      const num = Number(e.key);
      if (num >= 1 && num <= 4) {
        const picked = wave.choices[num - 1];
        if (picked !== undefined) {
          handleAnswer(picked);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, locked, wave.choices, handleAnswer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 880, 340);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 880;
      const h = 340;
      const anim = animRef.current;

      ctx.clearRect(0, 0, w, h);

      if (bgImgRef.current && bgImgRef.current.complete && bgImgRef.current.naturalWidth > 0) {
        ctx.drawImage(bgImgRef.current, 0, 0, w, h);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.fillRect(0, 0, w, h);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#1E1B4B');
        sky.addColorStop(0.6, '#4338CA');
        sky.addColorStop(1, '#0F172A');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.save();
      for (let i = 0; i < 16; i++) {
        const sx = (i * 61 + 28) % w;
        const sy = 24 + ((i * 37) % 130);
        const alpha = 0.35 + 0.5 * Math.sin(t * 2.5 + i);
        ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const lanternX = 148;
      const lanternY = 128;

      ctx.save();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(114, 340);
      ctx.lineTo(128, 152);
      ctx.lineTo(168, 152);
      ctx.lineTo(182, 340);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#EF4444';
      ctx.fillRect(123, 194, 50, 26);
      ctx.fillRect(118, 256, 60, 28);

      const halo = ctx.createRadialGradient(lanternX, lanternY, 8, lanternX, lanternY, 64);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      halo.addColorStop(0.5, 'rgba(251, 191, 36, 0.32)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, 64, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(130, 108, 36, 40, 8);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(124, 110);
      ctx.lineTo(148, 86);
      ctx.lineTo(172, 110);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(98, 290, 136, 14, 6);
      ctx.fill();
      ctx.restore();

      drawKiboMini(ctx, 200, 292, 0.95, t, anim.victory ? 'cheer' : anim.mood);

      if (!anim.victory) {
        if (anim.beamTimer <= 0 && anim.cloudX > 355) {
          anim.cloudX -= 0.28;
        }
        if (anim.cloudX <= 360) {
          anim.safetyBubbleActive = true;
        }
        const floatY = 122 + Math.sin(t * 2.1) * 10;
        anim.cloudY = floatY;

        if (anim.beamTimer <= 18) {
          ctx.save();
          const cx = anim.cloudX;
          const cy = floatY;

          if (anim.safetyBubbleActive) {
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.arc(cx, cy, 88, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          ctx.fillStyle = '#E0E7FF';
          ctx.beginPath();
          ctx.arc(cx - 48, cy + 8, 32, 0, Math.PI * 2);
          ctx.arc(cx - 12, cy - 16, 42, 0, Math.PI * 2);
          ctx.arc(cx + 34, cy - 10, 36, 0, Math.PI * 2);
          ctx.arc(cx + 58, cy + 12, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(cx - 64, cy - 2, 132, 42, 20);
          ctx.fill();

          ctx.fillStyle = '#4338CA';
          ctx.font = '700 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(anim.cloudTag.toUpperCase(), cx, cy - 14);

          ctx.fillStyle = '#0F172A';
          ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText(anim.expression, cx, cy + 14);
          ctx.restore();
        }
      }

      if (anim.beamTimer > 0) {
        anim.beamTimer -= 1;
        const alpha = Math.min(1, anim.beamTimer / 18);
        const powerBoost = anim.beamPower * 3;
        ctx.save();
        ctx.globalAlpha = alpha;
        const beamColors = ['#FDE047', '#38BDF8', '#A78BFA'];
        beamColors.forEach((col, i) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 18 + powerBoost - i * 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(lanternX + 12, lanternY);
          ctx.lineTo(anim.beamTargetX, anim.beamTargetY);
          ctx.stroke();
        });
        ctx.restore();
      }

      updateAndDrawParticles(ctx, particlesRef.current, -0.02);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(18, 16, 224, 34, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Nube ${Math.min(anim.waveIdx + 1, TOTAL_WAVES)} / ${TOTAL_WAVES}`, 30, 33);
      for (let i = 0; i < TOTAL_WAVES; i++) {
        ctx.fillStyle =
          i < anim.waveIdx ? '#FDE047' : i === anim.waveIdx ? '#38BDF8' : 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(138 + i * 16, 33, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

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
            chapterId="faro-isla"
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
                  Ola {Math.min(waveIndex + 1, TOTAL_WAVES)}/{TOTAL_WAVES}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#58527A]">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  x{Math.max(1, streak)}
                </span>
                <span className="hidden sm:inline text-slate-500">Ajustes: {mistakes}</span>
              </>
            }
          />

          <div className="ku-scene-console bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl overflow-hidden shadow-xs">
            <div className="relative bg-[#28233C]">
              <canvas
                ref={canvasRef}
                width={880}
                height={340}
                aria-label="Escenario 2.5D de El Guardián del Faro en el valle de Ku"
                className="w-full h-auto block select-none touch-none"
              />
            </div>

            <div className="p-4 sm:p-6 bg-[#FFFDF9] border-t border-[#DCD9EA] space-y-3.5 sm:space-y-4">
              <GameProgress
                guardian="ku"
                current={status === 'VICTORY' ? TOTAL_WAVES : waveIndex}
                total={TOTAL_WAVES}
                label="Nubes iluminadas"
                rightText={`${Math.min(waveIndex + 1, TOTAL_WAVES)}/${TOTAL_WAVES}`}
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="text-xs font-bold text-[#58527A]">
                    {wave.cloudTag} · {wave.prompt}
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {wave.expression}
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
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors self-start sm:self-center whitespace-nowrap cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                  {showHint ? 'Ocultar pista' : 'Pista de Ku'}
                </button>
              </div>

              <HintPanel guardian="ku" open={showHint} hint={wave.hint} />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {wave.choices.map((choice, idx) => {
                  const isWrong = wrongChoice === choice;
                  const isHit = locked && choice === wave.answer;
                  return (
                    <AnswerOption
                      key={`${wave.id}-${choice}`}
                      guardian="ku"
                      label={
                        <span className="font-mono text-lg sm:text-xl font-extrabold tabular-nums">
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
            chapterId="faro-isla"
            open={!arena && status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Faro del Valle Iluminado!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={TOTAL_WAVES}
            totalChallenges={TOTAL_WAVES}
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
