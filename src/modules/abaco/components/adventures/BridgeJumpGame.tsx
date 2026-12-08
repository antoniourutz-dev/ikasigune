import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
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
  AnswerOption,
  GameFeedback,
  GameHUD,
  GameProgress,
  GameResults,
  GameShell,
  HintPanel,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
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

interface BridgeJumpGameProps {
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

const TOTAL_STEPS = 6;

export function BridgeJumpGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
  arena,
}: BridgeJumpGameProps) {
  const {later}=useAdventureLifetime();
  const transitionRef=useRef(false);
  const meta = getCanonicalAdventureMeta('puente-tablas');
  const chapter = meta.chapter;
  const [difficulty, setDifficulty] = useState<BridgeDifficultyMode>('aventura');
  const [stepIndex, setStepIndex] = useState(0);
  const [challenge, setChallenge] = useState<BridgeStepChallenge>(() =>
    arena?.bridgeStep?.(0, 'aventura') ?? generateBridgeStep(0, 'aventura')
  );
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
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
    text: 'Elige el bloque de piedra con el resultado exacto para que Ku cruce al siguiente pilar del puente.',
  });
  const [showTrick, setShowTrick] = useState(false);
  const [locked, setLocked] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);

  const animRef = useRef({
    kiboX: 112,
    kiboY: 282,
    fromX: 112,
    fromY: 282,
    toX: 112,
    toY: 282,
    jumpProgress: 1,
    mood: 'idle' as 'idle' | 'happy' | 'cheer' | 'oops',
    shakeTimer: 0,
    highlightIdx: -1,
    wrongIdx: -1,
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
    transitionRef.current=false;
    const first = generateBridgeStep(0, mode);
    setDifficulty(mode);
    setStepIndex(0);
    setChallenge(first);
    setMistakes(0);
    setHintsUsed(0);
    setStreak(0);
    setStatus('PLAYING');
    setShowTrick(false);
    setLocked(false);
    setWrongChoice(null);
    setFeedback({
      kind: 'idle',
      text:
        mode === 'desafio'
          ? 'Modo Desafío activado: factores ocultos y cálculo mental sobre los pilares minerales.'
          : 'Nueva travesía por el valle de los números. Elige el bloque mineral correcto.',
    });
    particlesRef.current = [];
    popupsRef.current = [];
    animRef.current = {
      ...animRef.current,
      kiboX: 112,
      kiboY: 282,
      fromX: 112,
      fromY: 282,
      toX: 112,
      toY: 282,
      jumpProgress: 1,
      mood: 'idle',
      shakeTimer: 0,
      highlightIdx: -1,
      wrongIdx: -1,
      choices: first.choices,
      stepIdx: 0,
      victory: false,
    };
  }, []);

  const handleChoose = useCallback(
    (choice: number, choiceIdx: number) => {
      if (locked || status !== 'PLAYING' || (arena && transitionRef.current)) return;

      const pillarPositions = [
        { x: 344, y: 268 },
        { x: 512, y: 244 },
        { x: 680, y: 268 },
      ];
      const targetPillar = pillarPositions[choiceIdx] ?? pillarPositions[1];

      if (choice === challenge.answer) {
        transitionRef.current=true;
        const nextStreak = streak + 1;
        setLocked(true);
        setWrongChoice(null);
        setShowTrick(false);
        setStreak(nextStreak);
        gameSfx.jump(muted);

        animRef.current.fromX = animRef.current.kiboX;
        animRef.current.fromY = animRef.current.kiboY;
        animRef.current.toX = targetPillar.x;
        animRef.current.toY = targetPillar.y - 26;
        animRef.current.jumpProgress = 0;
        animRef.current.mood = 'cheer';
        animRef.current.highlightIdx = choiceIdx;
        animRef.current.wrongIdx = -1;

        // Mineral quartz & warm gold dust burst tailored to Ku's world
        spawnBurst(
          particlesRef.current,
          targetPillar.x,
          targetPillar.y - 36,
          ['#DDD6FE', '#A5B4FC', '#EAB308', '#F8FAFC'],
          nextStreak >= 3 ? 26 : 18
        );
        spawnFloatingText(
          popupsRef.current,
          targetPillar.x,
          targetPillar.y - 68,
          nextStreak >= 2 ? `Racha ×${nextStreak}` : 'Exacto',
          '#FDE68A'
        );

        const nextStep = stepIndex + 1;
        const bonusXp = difficulty === 'desafio' ? chapter.xpReward + 20 : chapter.xpReward;
        setFeedback({
          kind: 'ok',
          text:
            nextStep >= TOTAL_STEPS
              ? '¡Travesía completada! Ku alcanzó la orilla del valle sobre todos los pilares.'
              : `Precisión exacta: ${challenge.expression.replace('?', String(choice))}. Avanzamos al siguiente tramo.`,
        });

        later(() => {
          arena?.onStep(nextStep);
          gameSfx.success(muted);
          if (nextStep >= TOTAL_STEPS) {
            const earnedStars = calculateAdventureStars(mistakes);
            const summary = buildAdventureMetricsSummary({
              chapterId: 'puente-tablas',
              challengesCompleted: TOTAL_STEPS,
              totalChallenges: TOTAL_STEPS,
              mistakes,
              hintsUsed,
              stars: earnedStars,
            });
            setStatus('VICTORY');
            gameSfx.victory(muted);
            onComplete(earnedStars, bonusXp, TOTAL_STEPS, summary.metrics);
          } else {
            const nextChallenge = arena?.bridgeStep?.(nextStep,difficulty) ?? generateBridgeStep(nextStep, difficulty);
            transitionRef.current=false;
            setStepIndex(nextStep);
            setChallenge(nextChallenge);
            setLocked(false);
            animRef.current.fromX = 112;
            animRef.current.fromY = 282;
            animRef.current.toX = 112;
            animRef.current.toY = 282;
            animRef.current.kiboX = 112;
            animRef.current.kiboY = 282;
            animRef.current.jumpProgress = 1;
            animRef.current.mood = 'happy';
            animRef.current.highlightIdx = -1;
            animRef.current.wrongIdx = -1;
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
        animRef.current.wrongIdx = choiceIdx;
        spawnBurst(
          particlesRef.current,
          targetPillar.x,
          targetPillar.y - 16,
          ['#CBD5E1', '#94A3B8', '#E2E8F0'],
          10
        );
        spawnFloatingText(popupsRef.current, targetPillar.x, targetPillar.y - 54, 'Revisa', '#FDE68A');
        setFeedback({
          kind: 'retry',
          text: `Ese bloque cedió ligeramente. Revisa la pista de Ku e inténtalo en otro pilar.`,
        });
      }
    },
    [locked, status, challenge, streak, muted, stepIndex, difficulty, chapter.xpReward, mistakes, hintsUsed, onComplete, arena, later]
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
    const ctx = prepareHiDpiCanvas(canvas, 880, 360);
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const drawCarvedStonePillar = (
      px: number,
      py: number,
      h: number,
      value: number | undefined,
      keyLabel: string,
      isHit: boolean,
      isWrong: boolean
    ) => {
      ctx.save();

      // Grounded stone column shaft descending into the mineral river
      const colGrad = ctx.createLinearGradient(px - 52, py, px + 52, py);
      if (isHit) {
        colGrad.addColorStop(0, '#4E476E');
        colGrad.addColorStop(0.5, '#6C6494');
        colGrad.addColorStop(1, '#3D3758');
      } else {
        colGrad.addColorStop(0, '#6B667E');
        colGrad.addColorStop(0.45, '#8A849D');
        colGrad.addColorStop(1, '#555068');
      }
      ctx.fillStyle = colGrad;
      ctx.beginPath();
      ctx.roundRect(px - 48, py + 12, 96, h - py + 8, [10, 10, 0, 0]);
      ctx.fill();

      // Subtle architectural flutes / masonry seams on column shaft
      ctx.strokeStyle = 'rgba(248, 245, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px - 24, py + 24);
      ctx.lineTo(px - 24, h);
      ctx.moveTo(px + 24, py + 24);
      ctx.lineTo(px + 24, h);
      ctx.stroke();

      // Sculpted chamfered limestone capstone (integrated physical block, NOT a floating pill)
      const capGrad = ctx.createLinearGradient(px, py - 28, px, py + 24);
      if (isHit) {
        capGrad.addColorStop(0, '#ECE9F8');
        capGrad.addColorStop(1, '#CFC8EA');
      } else if (isWrong) {
        capGrad.addColorStop(0, '#F9ECE9');
        capGrad.addColorStop(1, '#E6D0CB');
      } else {
        capGrad.addColorStop(0, '#F7F4EC');
        capGrad.addColorStop(1, '#DFD9CA');
      }

      // Soft cast shadow beneath capstone lip
      ctx.fillStyle = 'rgba(30, 27, 46, 0.28)';
      ctx.beginPath();
      ctx.roundRect(px - 58, py - 20, 116, 48, 13);
      ctx.fill();

      // Main limestone tablet block
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.roundRect(px - 58, py - 26, 116, 48, 13);
      ctx.fill();

      // Carved inner bezel & warm brass/slate mineral border
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isHit ? '#58527A' : isWrong ? '#C46A5E' : '#9E96B4';
      ctx.stroke();

      // Top sunlight highlight edge (3D matte clay bevel)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px - 44, py - 23);
      ctx.lineTo(px + 44, py - 23);
      ctx.stroke();

      // Engraved numeral integrated directly into the stone face
      ctx.fillStyle = isHit ? '#373250' : isWrong ? '#8C342B' : '#28243A';
      ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(value !== undefined ? String(value) : '', px, py - 1);

      // Small carved brass key index on the column plinth
      ctx.fillStyle = 'rgba(40, 36, 58, 0.68)';
      ctx.beginPath();
      ctx.roundRect(px - 14, py + 31, 28, 18, 5);
      ctx.fill();
      ctx.fillStyle = '#EFECE6';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.fillText(keyLabel, px, py + 40);

      ctx.restore();
    };

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = 880;
      const h = 360;
      const anim = animRef.current;

      ctx.clearRect(0, 0, w, h);

      // 1. Sculpted 2.5D Mineral Canyon Diorama (cropped cleanly edge-to-edge)
      if (bgImgRef.current && bgImgRef.current.complete && bgImgRef.current.naturalWidth > 0) {
        const iw = bgImgRef.current.naturalWidth;
        const ih = bgImgRef.current.naturalHeight;
        ctx.drawImage(
          bgImgRef.current,
          iw * 0.05,
          ih * 0.05,
          iw * 0.9,
          ih * 0.86,
          0,
          0,
          w,
          h
        );
        const veil = ctx.createLinearGradient(0, 0, 0, h);
        veil.addColorStop(0, 'rgba(38, 34, 56, 0.12)');
        veil.addColorStop(0.65, 'rgba(38, 34, 56, 0.04)');
        veil.addColorStop(1, 'rgba(38, 34, 56, 0.24)');
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, w, h);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#E8E4F3');
        sky.addColorStop(0.62, '#F4EFE4');
        sky.addColorStop(1, '#7D9AA6');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
      }

      // Subtle alpine water ripples at canyon floor
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const rx = ((i * 175 + t * 22) % (w + 90)) - 45;
        const ry = 330 + (i % 3) * 10;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + 24, ry - 3, rx + 48, ry);
        ctx.stroke();
      }
      ctx.restore();

      // Left sculpted limestone bridge abutment
      ctx.save();
      const leftGrad = ctx.createLinearGradient(0, 276, 0, h);
      leftGrad.addColorStop(0, '#B5AEC4');
      leftGrad.addColorStop(0.25, '#8A839E');
      leftGrad.addColorStop(1, '#5C5670');
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.roundRect(16, 282, 184, 88, [16, 20, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#EFECE3';
      ctx.beginPath();
      ctx.roundRect(16, 276, 184, 14, [12, 14, 4, 4]);
      ctx.fill();
      ctx.restore();

      // Right destination abutment with carved quartz beacon cairn
      ctx.save();
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.roundRect(756, 279, 114, 90, [20, 14, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#EFECE3';
      ctx.beginPath();
      ctx.roundRect(756, 273, 114, 14, [14, 12, 4, 4]);
      ctx.fill();

      // Sculpted quartz crystal beacon on right ledge (replaces cartoon red/orange flag)
      ctx.fillStyle = '#DDD6FE';
      ctx.beginPath();
      ctx.moveTo(816, 212);
      ctx.lineTo(832, 246);
      ctx.lineTo(824, 273);
      ctx.lineTo(808, 273);
      ctx.lineTo(800, 246);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7C73A8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = `rgba(253, 230, 138, ${0.42 + Math.sin(t * 2.8) * 0.16})`;
      ctx.beginPath();
      ctx.arc(816, 224, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Three carved stone bridge columns
      const pillars = [
        { x: 344, y: 268, key: '1' },
        { x: 512, y: 244, key: '2' },
        { x: 680, y: 268, key: '3' },
      ];

      pillars.forEach((p, idx) => {
        const gentleSway = Math.sin(t * 1.8 + idx * 1.4) * 2;
        const py = p.y + gentleSway;
        drawCarvedStonePillar(
          p.x,
          py,
          h,
          anim.choices[idx],
          p.key,
          anim.highlightIdx === idx,
          anim.wrongIdx === idx
        );
      });

      if (anim.jumpProgress < 1) {
        anim.jumpProgress = Math.min(1, anim.jumpProgress + 0.045);
        const u = anim.jumpProgress;
        const arcHeight = 110 * Math.sin(u * Math.PI);
        anim.kiboX = anim.fromX + (anim.toX - anim.fromX) * u;
        anim.kiboY = anim.fromY + (anim.toY - anim.fromY) * u - arcHeight;
      }

      let shakeX = 0;
      if (anim.shakeTimer > 0) {
        anim.shakeTimer -= 1;
        shakeX = Math.sin(anim.shakeTimer * 1.9) * 4.5;
      }

      drawKiboMini(
        ctx,
        (anim.victory ? 806 : anim.kiboX) + shakeX,
        anim.victory ? 273 : anim.kiboY,
        1.06,
        t,
        anim.victory ? 'cheer' : anim.mood
      );

      updateAndDrawParticles(ctx, particlesRef.current);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

      // Subtle mineral progress stone plaque top-left inside scene
      ctx.save();
      ctx.fillStyle = 'rgba(40, 36, 58, 0.72)';
      ctx.beginPath();
      ctx.roundRect(16, 14, 214, 32, 11);
      ctx.fill();
      ctx.fillStyle = '#F7F4EC';
      ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Tramo ${Math.min(anim.stepIdx + 1, TOTAL_STEPS)} / ${TOTAL_STEPS}`, 28, 30);
      for (let i = 0; i < TOTAL_STEPS; i++) {
        ctx.fillStyle =
          i < anim.stepIdx
            ? '#86EFAC'
            : i === anim.stepIdx
              ? '#FDE68A'
              : 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(130 + i * 16, 30, 4.5, 0, Math.PI * 2);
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
      880,
      360
    );
    if (!coords) return;

    const pillars = [
      { x: 344, y: 268 },
      { x: 512, y: 244 },
      { x: 680, y: 268 },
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
  const victorySummary = buildAdventureMetricsSummary({
    chapterId: 'puente-tablas',
    challengesCompleted: TOTAL_STEPS,
    totalChallenges: TOTAL_STEPS,
    mistakes,
    hintsUsed,
    stars: earnedStars,
  });

  return (
    <GameShell guardian="ku">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="ku"
            regionName={meta.regionName}
            landmarkName={chapter.title}
            backdropSrc={meta.sceneSrc}
          />

          <GameHUD
            guardian="ku"
            title={chapter.title}
            regionLabel={meta.eyebrow}
            backLabel={meta.backLabel}
            onBack={onBackToMap}
            onRestart={() => startFreshRun(difficulty)}
            muted={muted}
            onToggleMute={handleToggleMute}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                {!arena && <div
                  role="tablist"
                  aria-label="Dificultad del puente"
                  className="inline-flex items-center gap-1 p-0.5 bg-[#F0EFF6] border border-[#DCD9EA] rounded-lg font-sans"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={difficulty === 'aventura'}
                    onClick={() => startFreshRun('aventura')}
                    className={`px-2 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      difficulty === 'aventura'
                        ? 'bg-white text-[#373250] shadow-xs'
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
                    className={`px-2 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      difficulty === 'desafio'
                        ? 'bg-white text-[#373250] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Desafío
                  </button>
                </div>}
                <span className="inline-flex items-center gap-1 text-[#58527A]">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {streak}
                </span>
                <span className="hidden sm:inline text-slate-500">Ajustes: {mistakes}</span>
              </>
            }
          />

          {/* Interactive 2.5D Mineral Canyon Stage */}
          <div className="ku-scene-console bg-[#FFFDF9] border border-[#DCD9EA] rounded-3xl overflow-hidden shadow-xs">
            <div className="relative bg-[#ECE9F4]">
              <canvas
                ref={canvasRef}
                width={880}
                height={360}
                onPointerDown={handleCanvasPointerDown}
                aria-label="Escenario 2.5D de El Puente de las Tablas en el valle de Ku con tres pilares de piedra tallada"
                className="w-full h-auto block cursor-pointer select-none touch-none"
              />
            </div>

            <div className="p-4 sm:p-5 bg-[#FFFDF9] border-t border-[#DCD9EA] space-y-3.5">
              <GameProgress
                guardian="ku"
                current={status === 'VICTORY' ? TOTAL_STEPS : stepIndex}
                total={TOTAL_STEPS}
                label="Avance del puente"
                rightText={`${Math.min(stepIndex + 1, TOTAL_STEPS)}/${TOTAL_STEPS}`}
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="text-xs font-semibold text-[#58527A]">{challenge.prompt}</div>
                  <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                    {challenge.expression}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowTrick((v) => {
                      if (!v) setHintsUsed((h) => h + 1);
                      return !v;
                    });
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#373250] bg-[#F0EFF6] hover:bg-[#E5E2F1] border border-[#DCD9EA] rounded-xl transition-colors self-start sm:self-center whitespace-nowrap cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                  {showTrick ? 'Ocultar pista' : 'Pista de Ku'}
                </button>
              </div>

              <HintPanel guardian="ku" open={showTrick} hint={challenge.trick} />

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {challenge.choices.map((choice, idx) => {
                  const isWrong = wrongChoice === choice;
                  const isHit = locked && choice === challenge.answer;
                  return (
                    <AnswerOption
                      key={`${challenge.id}-${choice}`}
                      guardian="ku"
                      label={
                        <span className="font-mono text-xl sm:text-2xl font-extrabold tabular-nums">
                          {choice}
                        </span>
                      }
                      shortcut={String(idx + 1)}
                      state={isHit ? 'correct' : isWrong ? 'wrong' : 'idle'}
                      disabled={locked || status !== 'PLAYING'}
                      onClick={() => handleChoose(choice, idx)}
                      className="justify-center"
                    />
                  );
                })}
              </div>

              <GameFeedback
                guardian="ku"
                tone={
                  feedback.kind === 'ok'
                    ? 'success'
                    : feedback.kind === 'retry'
                      ? 'retry'
                      : 'neutral'
                }
                message={feedback.text}
              />
            </div>
          </div>

          <GameResults
            guardian="ku"
            open={!arena && status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Ku cruzó El Puente de las Tablas!"
            stars={earnedStars}
            xpEarned={xpEarned}
            rewardTitle={chapter.rewardTitle}
            challengesSummary={victorySummary.challengesSummary}
            accuracySummary={victorySummary.accuracySummary}
            guardianMessage={victorySummary.guardianMessage}
            backLabel={meta.backLabel}
            onRestart={() => startFreshRun(difficulty)}
            onBack={onBackToMap}
          />
        </>
      )}
    </GameShell>
  );
}
