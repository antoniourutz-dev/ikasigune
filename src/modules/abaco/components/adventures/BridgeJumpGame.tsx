import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Lightbulb } from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  BridgeDifficultyMode,
  BridgeStepChallenge,
  calculateAdventureStars,
  generateBridgeStep,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import { gameSfx } from '../../game/soundFx';
import { mapPointerToCanvasCoords } from '../../utils/responsiveLayout';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';
import {
  FloatingPopup,
  SparkParticle,
  drawKiboMini,
  spawnBurst,
  spawnFloatingText,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
} from './kiboCanvasSprite';

interface BridgeJumpGameProps {
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  onBackToMap: () => void;
  onComplete: (stars: 1 | 2 | 3, xpEarned: number, solvedCount: number) => void;
}

const TOTAL_STEPS = 6;

export function BridgeJumpGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
}: BridgeJumpGameProps) {
  const chapter = getAdventureChapterById('puente-tablas');
  const [difficulty, setDifficulty] = useState<BridgeDifficultyMode>('aventura');
  const [stepIndex, setStepIndex] = useState(0);
  const [challenge, setChallenge] = useState<BridgeStepChallenge>(() =>
    generateBridgeStep(0, 'aventura')
  );
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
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
  const [feedback, setFeedback] = useState<{
    kind: 'idle' | 'ok' | 'retry';
    text: string;
  }>({
    kind: 'idle',
    text: '¡Elige la piedra con el resultado correcto para que Kibo salte al siguiente pilar!',
  });
  const [showTrick, setShowTrick] = useState(false);
  const [locked, setLocked] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    kiboX: 115,
    kiboY: 285,
    fromX: 115,
    fromY: 285,
    toX: 115,
    toY: 285,
    jumpProgress: 1,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    shakeTimer: 0,
    highlightIdx: -1,
    choices: challenge.choices,
    stepIdx: 0,
    victory: false,
  });

  useEffect(() => {
    animRef.current.choices = challenge.choices;
    animRef.current.stepIdx = stepIndex;
  }, [challenge.choices, stepIndex]);

  useEffect(() => {
    animRef.current.victory = status === 'VICTORY';
  }, [status]);

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = ADVENTURE_ASSETS.bridgeScene;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const startFreshRun = useCallback((mode: BridgeDifficultyMode) => {
    const first = generateBridgeStep(0, mode);
    setDifficulty(mode);
    setStepIndex(0);
    setChallenge(first);
    setMistakes(0);
    setStreak(0);
    setStatus('PLAYING');
    setShowTrick(false);
    setLocked(false);
    setWrongChoice(null);
    setFeedback({
      kind: 'idle',
      text:
        mode === 'desafio'
          ? '¡Modo Desafío activado! Factores ocultos y multiplicaciones mentales para expertos.'
          : '¡Nueva travesía! Elige la piedra correcta para cruzar el cañón con Kibo.',
    });
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current = {
      ...animRef.current,
      kiboX: 115,
      kiboY: 285,
      fromX: 115,
      fromY: 285,
      toX: 115,
      toY: 285,
      jumpProgress: 1,
      mood: 'idle',
      shakeTimer: 0,
      highlightIdx: -1,
      choices: first.choices,
      stepIdx: 0,
      victory: false,
    };
  }, []);

  const handleChoose = useCallback(
    (choice: number, choiceIdx: number) => {
      if (locked || status !== 'PLAYING') return;

      const pillarPositions = [
        { x: 350, y: 270 },
        { x: 515, y: 245 },
        { x: 680, y: 270 },
      ];
      const targetPillar = pillarPositions[choiceIdx] ?? pillarPositions[1];

      if (choice === challenge.answer) {
        const nextStreak = streak + 1;
        setLocked(true);
        setWrongChoice(null);
        setShowTrick(false);
        setStreak(nextStreak);
        gameSfx.jump(muted);

        animRef.current.fromX = animRef.current.kiboX;
        animRef.current.fromY = animRef.current.kiboY;
        animRef.current.toX = targetPillar.x;
        animRef.current.toY = targetPillar.y - 24;
        animRef.current.jumpProgress = 0;
        animRef.current.mood = 'cheer';
        animRef.current.highlightIdx = choiceIdx;

        spawnBurst(
          particlesRef.current,
          targetPillar.x,
          targetPillar.y - 38,
          ['#FBBF24', '#34D399', '#38BDF8', '#FB923C'],
          nextStreak >= 3 ? 28 : 18
        );
        spawnFloatingText(
          popupsRef.current,
          targetPillar.x,
          targetPillar.y - 68,
          nextStreak >= 2 ? `¡Racha x${nextStreak}!` : '¡Boing exacto!',
          nextStreak >= 3 ? '#FDE047' : '#6EE7B7'
        );

        const nextStep = stepIndex + 1;
        const bonusXp = difficulty === 'desafio' ? chapter.xpReward + 20 : chapter.xpReward;
        setFeedback({
          kind: 'ok',
          text:
            nextStep >= TOTAL_STEPS
              ? '¡Súper salto final! Kibo cruzó el Puente de las Tablas completo.'
              : `¡Boing exacto! ${challenge.expression.replace('?', String(choice))}. ¡Siguiente tramo!`,
        });

        window.setTimeout(() => {
          gameSfx.success(muted);
          if (nextStep >= TOTAL_STEPS) {
            const earnedStars = calculateAdventureStars(mistakes);
            setStatus('VICTORY');
            gameSfx.victory(muted);
            onComplete(earnedStars, bonusXp, TOTAL_STEPS);
          } else {
            const nextChallenge = generateBridgeStep(nextStep, difficulty);
            setStepIndex(nextStep);
            setChallenge(nextChallenge);
            setLocked(false);
            animRef.current.fromX = 115;
            animRef.current.fromY = 285;
            animRef.current.toX = 115;
            animRef.current.toY = 285;
            animRef.current.kiboX = 115;
            animRef.current.kiboY = 285;
            animRef.current.jumpProgress = 1;
            animRef.current.mood = 'happy';
            animRef.current.highlightIdx = -1;
          }
        }, 720);
      } else {
        setMistakes((m) => m + 1);
        setStreak(0);
        setWrongChoice(choice);
        setShowTrick(true);
        gameSfx.gentleRetry(muted);
        animRef.current.mood = 'oops';
        animRef.current.shakeTimer = 18;
        spawnFloatingText(popupsRef.current, targetPillar.x, targetPillar.y - 54, '¡Casi!', '#FDA4AF');
        setFeedback({
          kind: 'retry',
          text: `¡Casi! Esa piedra se movió un poco. ${challenge.trick}`,
        });
      }
    },
    [locked, status, challenge, streak, muted, stepIndex, difficulty, chapter.xpReward, mistakes, onComplete]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'PLAYING' || locked) return;
      if (e.key === '1' && challenge.choices[0] !== undefined) {
        handleChoose(challenge.choices[0], 0);
      } else if (e.key === '2' && challenge.choices[1] !== undefined) {
        handleChoose(challenge.choices[1], 1);
      } else if (e.key === '3' && challenge.choices[2] !== undefined) {
        handleChoose(challenge.choices[2], 2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, locked, challenge.choices, handleChoose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const anim = animRef.current;

      ctx.clearRect(0, 0, w, h);

      if (bgImgRef.current && bgImgRef.current.complete && bgImgRef.current.naturalWidth > 0) {
        ctx.drawImage(bgImgRef.current, 0, 0, w, h);
        const veil = ctx.createLinearGradient(0, 0, 0, h);
        veil.addColorStop(0, 'rgba(15, 23, 42, 0.14)');
        veil.addColorStop(0.65, 'rgba(15, 23, 42, 0.08)');
        veil.addColorStop(1, 'rgba(15, 23, 42, 0.34)');
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, w, h);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#BAE6FD');
        sky.addColorStop(0.62, '#FEF3C7');
        sky.addColorStop(1, '#0284C7');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
      }

      // Animated Turquoise River Shimmer
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const rx = ((i * 155 + t * 28) % (w + 90)) - 45;
        const ry = 328 + (i % 3) * 14;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + 26, ry - 4, rx + 52, ry);
        ctx.stroke();
      }
      ctx.restore();

      // Left Stone Ledge
      ctx.save();
      ctx.fillStyle = '#78716C';
      ctx.beginPath();
      ctx.roundRect(24, 285, 180, 90, [18, 22, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.roundRect(24, 282, 180, 14, [14, 14, 4, 4]);
      ctx.fill();
      ctx.restore();

      // Right Goal Flag Ledge
      ctx.save();
      ctx.fillStyle = '#78716C';
      ctx.beginPath();
      ctx.roundRect(760, 282, 110, 95, [22, 16, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.roundRect(760, 279, 110, 14, [14, 14, 4, 4]);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(815, 280);
      ctx.lineTo(815, 212);
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(815, 214);
      ctx.lineTo(855, 227 + Math.sin(t * 5) * 2.5);
      ctx.lineTo(815, 241);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const pillars = [
        { x: 350, y: 270, key: '1' },
        { x: 515, y: 245, key: '2' },
        { x: 680, y: 270, key: '3' },
      ];

      pillars.forEach((p, idx) => {
        const floatY = Math.sin(t * 2.4 + idx * 1.4) * 3;
        const py = p.y + floatY;
        const isHit = anim.highlightIdx === idx;

        ctx.save();
        ctx.fillStyle = isHit ? '#059669' : '#57534E';
        ctx.beginPath();
        ctx.roundRect(p.x - 54, py, 108, h - py + 10, [18, 18, 0, 0]);
        ctx.fill();

        ctx.fillStyle = isHit ? '#34D399' : '#FFFBEB';
        ctx.beginPath();
        ctx.roundRect(p.x - 58, py - 24, 116, 48, 16);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = isHit ? '#047857' : '#D97706';
        ctx.stroke();

        const val = anim.choices[idx];
        ctx.fillStyle = isHit ? '#FFFFFF' : '#0F172A';
        ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(val !== undefined ? String(val) : '', p.x, py);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.roundRect(p.x - 16, py + 32, 32, 20, 6);
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.font = '700 11px monospace';
        ctx.fillText(`[${p.key}]`, p.x, py + 42);
        ctx.restore();
      });

      if (anim.jumpProgress < 1) {
        anim.jumpProgress = Math.min(1, anim.jumpProgress + 0.045);
        const u = anim.jumpProgress;
        const arcHeight = 115 * Math.sin(u * Math.PI);
        anim.kiboX = anim.fromX + (anim.toX - anim.fromX) * u;
        anim.kiboY = anim.fromY + (anim.toY - anim.fromY) * u - arcHeight;
      }

      let shakeX = 0;
      if (anim.shakeTimer > 0) {
        anim.shakeTimer -= 1;
        shakeX = Math.sin(anim.shakeTimer * 1.9) * 5;
      }

      drawKiboMini(
        ctx,
        (anim.victory ? 812 : anim.kiboX) + shakeX,
        anim.victory ? 279 : anim.kiboY,
        1.08,
        t,
        anim.victory ? 'cheer' : anim.mood
      );

      updateAndDrawParticles(ctx, particlesRef.current);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      // Top Progress Bar inside Canvas
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.beginPath();
      ctx.roundRect(18, 16, 210, 34, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Tramo ${Math.min(anim.stepIdx + 1, TOTAL_STEPS)} / ${TOTAL_STEPS}`, 30, 33);
      for (let i = 0; i < TOTAL_STEPS; i++) {
        ctx.fillStyle = i < anim.stepIdx ? '#34D399' : i === anim.stepIdx ? '#FBBF24' : 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(130 + i * 16, 33, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (status !== 'PLAYING' || locked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = mapPointerToCanvasCoords(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      canvas.width,
      canvas.height
    );
    if (!coords) return;

    const pillars = [
      { x: 350, y: 270 },
      { x: 515, y: 245 },
      { x: 680, y: 270 },
    ];
    pillars.forEach((p, idx) => {
      if (Math.abs(coords.x - p.x) <= 72 && coords.y >= p.y - 44 && coords.y <= p.y + 100) {
        const choice = challenge.choices[idx];
        if (choice !== undefined) {
          handleChoose(choice, idx);
        }
      }
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);
  const xpEarned = difficulty === 'desafio' ? chapter.xpReward + 20 : chapter.xpReward;

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            backLabel="Mapa de la isla"
            eyebrow="Capítulo 1 · Videojuego de saltos 2D"
            eyebrowColorClass="text-[#EA580C]"
            title={chapter.title}
            borderClass="border-2 border-[#EEDFC8]"
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <div
                  role="tablist"
                  aria-label="Dificultad del puente"
                  className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg font-sans"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={difficulty === 'aventura'}
                    onClick={() => startFreshRun('aventura')}
                    className={`px-2 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      difficulty === 'aventura'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Aventura
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={difficulty === 'desafio'}
                    onClick={() => startFreshRun('desafio')}
                    className={`px-2 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      difficulty === 'desafio'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Desafío
                  </button>
                </div>
                <span className="text-slate-700">
                  {Math.min(stepIndex + 1, TOTAL_STEPS)}/{TOTAL_STEPS}
                </span>
                <span className="inline-flex items-center gap-1 text-[#EA580C]">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {streak}
                </span>
                <span className="hidden sm:inline text-slate-500">
                  Tropezones: {mistakes}
                </span>
              </>
            }
          />

          {/* Interactive 2D Canvas Stage */}
          <div className="bg-white border-2 border-[#EEDFC8] rounded-2xl overflow-hidden shadow-xs">
            <div className="relative bg-slate-900">
              <canvas
                ref={canvasRef}
                width={880}
                height={360}
                onPointerDown={handleCanvasPointerDown}
                aria-label="Escenario 2D de El Puente de las Tablas con Kibo Mini y tres piedras con resultados"
                className="w-full h-auto block cursor-pointer select-none touch-none"
              />
            </div>

            <div className="p-4 sm:p-6 bg-[#FFFDF8] border-t border-[#EEDFC8] space-y-3.5 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="text-xs font-semibold text-slate-500">{challenge.prompt}</div>
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                    {challenge.expression}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTrick((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors self-start sm:self-center whitespace-nowrap"
                >
                  <Lightbulb className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  {showTrick ? 'Ocultar truco' : 'Truco de Kibo'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {challenge.choices.map((choice, idx) => {
                  const isWrong = wrongChoice === choice;
                  return (
                    <button
                      key={`${challenge.id}-${choice}`}
                      type="button"
                      disabled={locked || status !== 'PLAYING'}
                      onClick={() => handleChoose(choice, idx)}
                      className={`min-h-[54px] py-3 px-2 sm:px-4 rounded-xl font-mono text-xl sm:text-2xl font-extrabold transition-all border-b-[3px] active:border-b-0 active:translate-y-[2px] flex items-center justify-center gap-2 tabular-nums ${
                        isWrong
                          ? 'bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-300'
                          : 'bg-white hover:bg-amber-50 text-slate-900 border-amber-400 ring-1 ring-amber-200'
                      }`}
                    >
                      <span className="hidden sm:inline text-xs font-semibold text-slate-400">
                        [{idx + 1}]
                      </span>
                      <span>{choice}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className={`rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium ${
                  feedback.kind === 'ok'
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : feedback.kind === 'retry'
                    ? 'bg-amber-50 text-amber-950 border border-amber-200'
                    : 'bg-slate-50 text-slate-700 border border-slate-200'
                }`}
              >
                <strong className="font-bold">Kibo Mini:</strong>{' '}
                {showTrick && feedback.kind === 'idle' ? challenge.trick : feedback.text}
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={status === 'VICTORY'}
            eyebrow="¡Cañón superado!"
            title="¡Kibo cruzó el Puente de las Tablas!"
            stars={earnedStars}
            xpEarned={xpEarned}
            rewardTitle={chapter.rewardTitle}
            accentHex="#EA580C"
            borderClass="border-amber-300"
            onRestart={() => startFreshRun(difficulty)}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
