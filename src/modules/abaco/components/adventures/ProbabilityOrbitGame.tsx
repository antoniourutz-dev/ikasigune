import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import { Dices, Flame, HelpCircle, Sparkles } from 'lucide-react';
import { PROBABILITY_MISSIONS } from '../../game/strategistAdventureEngine';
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

interface ProbabilityOrbitGameProps {
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  onBackToMap: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const CANVAS_W = 520;
const CANVAS_H = 380;

export function ProbabilityOrbitGame({
  onComplete,
  onBackToMap,
  soundEnabled,
  onToggleSound,
}: ProbabilityOrbitGameProps) {
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = PROBABILITY_MISSIONS[missionIdx];

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [locked, setLocked] = useState(false);
  const [pickedLabel, setPickedLabel] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [simTotal, setSimTotal] = useState(0);
  const [simLastOutcome, setSimLastOutcome] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'info' | 'success' | 'retry';
    text: string;
  }>({
    kind: 'info',
    text: 'Observa el anillo cuántico, simula un giro si quieres comprobarlo y elige la fracción exacta.',
  });
  const [finished, setFinished] = useState(false);
  const [earnedStars, setEarnedStars] = useState<1 | 2 | 3>(3);
  const [xpAwarded, setXpAwarded] = useState(0);

  const orderedChoices = useMemo(() => {
    const arr = [...mission.choiceLabels];
    const shift = (mission.sectorNumber + 1) % arr.length;
    return arr.slice(shift).concat(arr.slice(0, shift));
  }, [mission]);

  const totalUnits = useMemo(
    () => mission.sectors.reduce((acc, s) => acc + s.count, 0),
    [mission]
  );

  // Build individual equal wedges so sectors visually alternate cleanly when possible
  const flatWedges = useMemo(() => {
    const list: { label: string; colorHex: string }[] = [];
    mission.sectors.forEach((sec) => {
      for (let i = 0; i < sec.count; i++) {
        list.push({ label: sec.label, colorHex: sec.colorHex });
      }
    });
    return list;
  }, [mission]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);
  const kiboMoodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');

  const wheelRef = useRef({
    angle: 0,
    velocity: 0.008,
    spinning: false,
    wedges: flatWedges,
  });

  useEffect(() => {
    wheelRef.current.wedges = flatWedges;
  }, [flatWedges]);

  const triggerTestSpin = useCallback(() => {
    if (wheelRef.current.spinning) return;
    wheelRef.current.spinning = true;
    wheelRef.current.velocity = 0.28 + Math.random() * 0.16;
    gameSfx.launch(!soundEnabled);

    window.setTimeout(() => {
      // Determine which wedge sits under the top pointer (-PI/2)
      const wedges = wheelRef.current.wedges;
      const n = wedges.length;
      const slice = (Math.PI * 2) / n;
      const normalized =
        ((-Math.PI / 2 - wheelRef.current.angle) % (Math.PI * 2) + Math.PI * 2) %
        (Math.PI * 2);
      const idx = Math.floor(normalized / slice) % n;
      const landed = wedges[idx];
      wheelRef.current.spinning = false;
      setSimTotal((prev) => prev + 1);
      setSimLastOutcome(landed.label);
      spawnBurst(
        particlesRef.current,
        240,
        54,
        [landed.colorHex, '#FFFFFF', '#FDE047'],
        16
      );
      spawnFloatingText(
        popupsRef.current,
        240,
        44,
        landed.label.toUpperCase(),
        '#FDE047'
      );
      gameSfx.beacon(!soundEnabled);
    }, 950);
  }, [soundEnabled]);

  const handleChoose = useCallback(
    (label: string) => {
      if (locked || finished) return;
      setPickedLabel(label);
      setLocked(true);

      const isCorrect = label === mission.correctLabel;
      if (isCorrect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pts = 135 * Math.min(nextStreak, 4);
        setScore((prev) => prev + pts);
        kiboMoodRef.current = 'cheer';
        wheelRef.current.velocity = 0.34;
        wheelRef.current.spinning = true;

        spawnShockwave(shockwavesRef.current, 240, 192, mission.highlightColorHex, 130);
        spawnShockwave(shockwavesRef.current, 240, 192, '#FDE047', 88);
        spawnBurst(
          particlesRef.current,
          240,
          192,
          [mission.highlightColorHex, '#FDE047', '#34D399', '#FFFFFF'],
          36
        );
        spawnFloatingText(
          popupsRef.current,
          240,
          172,
          `¡EXACTO! +${pts}`,
          '#34D399'
        );
        gameSfx.impact(!soundEnabled);
        gameSfx.combo(nextStreak, !soundEnabled);
        setFeedback({ kind: 'success', text: mission.explanation });

        window.setTimeout(() => {
          wheelRef.current.spinning = false;
          kiboMoodRef.current = 'idle';
          if (missionIdx + 1 >= PROBABILITY_MISSIONS.length) {
            const stars: 1 | 2 | 3 = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
            const xp = 115 + stars * 20;
            const summary = buildAdventureMetricsSummary({
              chapterId: 'orbita-probabilidad',
              challengesCompleted: PROBABILITY_MISSIONS.length,
              totalChallenges: PROBABILITY_MISSIONS.length,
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
            setPickedLabel(null);
            setShowHint(false);
            setSimTotal(0);
            setSimLastOutcome(null);
            setLocked(false);
            setFeedback({
              kind: 'info',
              text: 'Nueva configuración orbital cargada. Calcula la probabilidad exacta.',
            });
          }
        }, 1400);
      } else {
        setStreak(0);
        setMistakes((prev) => prev + 1);
        kiboMoodRef.current = 'oops';
        spawnBurst(particlesRef.current, 240, 192, ['#F43F5E', '#FB923C'], 16);
        gameSfx.gentleRetry(!soundEnabled);
        setFeedback({
          kind: 'retry',
          text: `${label} no coincide con este experimento. Pista: ${mission.hint}`,
        });
        window.setTimeout(() => {
          setLocked(false);
        }, 550);
      }
    },
    [finished, hintsUsed, locked, mission, missionIdx, mistakes, onComplete, soundEnabled, streak]
  );

  // Keyboard 1-4 shortcuts on desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked || finished) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < orderedChoices.length) {
        handleChoose(orderedChoices[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, handleChoose, locked, orderedChoices]);

  // 60fps Quantum Wheel Canvas Loop
  useEffect(() => {
    let rafId = 0;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
      if (!ctx) return;

      const t = now / 1000;
      const w = wheelRef.current;

      // Smooth rotational physics
      if (w.spinning) {
        w.angle += w.velocity;
        w.velocity *= 0.968;
        if (w.velocity < 0.01) w.velocity = 0.01;
      } else {
        w.angle += 0.0055; // calm orbital drift
      }

      // Ku mineral violet-slate observatory gradient
      const bg = ctx.createRadialGradient(240, 192, 24, 240, 192, 290);
      bg.addColorStop(0, '#312A4E');
      bg.addColorStop(1, '#181427');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle starfield dots
      for (let i = 0; i < 28; i++) {
        const sx = ((i * 89 + 31) % (CANVAS_W - 20)) + 10;
        const sy = ((i * 53 + 17) % (CANVAS_H - 20)) + 10;
        const twinkle = 0.35 + 0.5 * Math.sin(t * 2.5 + i);
        ctx.fillStyle = `rgba(226, 232, 240, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) * 0.6 + 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      const cx = 240;
      const cy = 192;
      const radius = 128;

      // Outer golden orbital halo rings
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius + 24, radius + 10, t * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius + 16, radius + 26, -t * 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Draw colored wheel wedges
      const n = w.wedges.length;
      const slice = (Math.PI * 2) / n;
      w.wedges.forEach((wedge, idx) => {
        const startA = w.angle + idx * slice;
        const endA = startA + slice;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startA, endA);
        ctx.closePath();
        ctx.fillStyle = wedge.colorHex;
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      });

      // Metallic rim + glowing studs
      ctx.save();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      for (let idx = 0; idx < n; idx++) {
        const a = w.angle + idx * slice;
        const sx = cx + Math.cos(a) * radius;
        const sy = cy + Math.sin(a) * radius;
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Center core hub
      ctx.save();
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.font = '800 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`n=${n}`, cx, cy + 0.5);
      ctx.restore();

      // Top golden needle pointer
      ctx.save();
      ctx.fillStyle = '#FBBF24';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius + 12);
      ctx.lineTo(cx - 13, cy - radius - 18);
      ctx.lineTo(cx + 13, cy - radius - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Ku hovering on the right deck
      drawKiboPro(ctx, 444, 315, 0.84, t, kiboMoodRef.current);

      // FX layers
      updateAndDrawShockwaves(ctx, shockwavesRef.current);
      updateAndDrawParticles(ctx, particlesRef.current, 0.04);
      updateAndDrawFloatingTexts(ctx, popupsRef.current);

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
    setPickedLabel(null);
    setShowHint(false);
    setSimTotal(0);
    setSimLastOutcome(null);
    kiboMoodRef.current = 'idle';
    setFeedback({
      kind: 'info',
      text: 'Observa el anillo cuántico, simula un giro si quieres comprobarlo y elige la fracción exacta.',
    });
  };

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="orbita-probabilidad"
            title="Órbita de Probabilidad"
            muted={!soundEnabled}
            onToggleMute={onToggleSound}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#232033]">
                  Experimento {mission.sectorNumber}/{PROBABILITY_MISSIONS.length}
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

          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Quantum Wheel Canvas */}
            <div className="lg:col-span-6 bg-[#241F36] border border-[#463F66] rounded-2xl p-2.5 sm:p-3 shadow-lg space-y-2.5">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="w-full h-auto aspect-[520/380] rounded-xl border border-[#3E375B]"
                aria-label={`Ruleta cuántica del experimento ${mission.title}`}
              />

              {/* Sector legend + empirical simulator */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex flex-wrap items-center gap-2">
                  {mission.sectors.map((sec) => (
                    <span
                      key={sec.label}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E2DCF8] bg-[#1B172A] border border-[#463F66] px-2 py-1 rounded-lg"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sec.colorHex }}
                      />
                      {sec.label}: {sec.count}/{totalUnits}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={triggerTestSpin}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#C88A2E] hover:bg-[#B27722] text-white text-xs font-bold transition-colors"
                >
                  <Dices className="w-4 h-4" aria-hidden="true" />
                  Simular giro
                </button>
              </div>

              {simTotal > 0 && simLastOutcome && (
                <div className="px-2 pb-0.5 text-[11px] text-[#F6C453] font-mono">
                  Pruebas lanzadas: {simTotal} · Último resultado: <strong>{simLastOutcome}</strong>
                </div>
              )}
            </div>

            {/* Right Strategy Console */}
            <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_12px_28px_-22px_rgba(35,32,51,0.3)]">
              <div className="flex items-start justify-between gap-2">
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
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#58527A] hover:text-[#2E2A45] shrink-0"
                >
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  {showHint ? 'Ocultar' : 'Pista'}
                </button>
              </div>

              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
                  <strong>Pista de Ku:</strong> {mission.hint}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#6E6A85]">
                  Elige la probabilidad exacta:
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {orderedChoices.map((label, idx) => {
                    const isPicked = pickedLabel === label;
                    const isRight = label === mission.correctLabel;
                    let cls =
                      'bg-[#F5F4FA] hover:bg-[#ECE8F8] border-[#DCD9EA] hover:border-[#58527A] text-[#232033]';
                    if (isPicked && isRight) {
                      cls = 'bg-emerald-700 border-emerald-700 text-white';
                    } else if (isPicked && !isRight) {
                      cls = 'bg-rose-600 border-rose-700 text-white';
                    }

                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={locked || finished}
                        onClick={() => handleChoose(label)}
                        className={`min-h-[56px] px-4 py-3 rounded-xl border-2 font-mono text-lg font-bold transition-all flex items-center justify-center gap-2 ${cls}`}
                      >
                        <span className="hidden sm:inline-flex items-center justify-center w-5 h-5 rounded bg-black/10 text-[11px]">
                          {idx + 1}
                        </span>
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`rounded-xl px-3.5 py-3 text-xs sm:text-sm font-medium border flex items-start gap-2 ${
                  feedback.kind === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : feedback.kind === 'retry'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-[#F5F4FA] border-[#DCD9EA] text-[#3F3B52]'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{feedback.text}</span>
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={finished}
            chapterId="orbita-probabilidad"
            challengesCompleted={PROBABILITY_MISSIONS.length}
            totalChallenges={PROBABILITY_MISSIONS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            eyebrow="¡Probabilidad calibrada!"
            title="Órbita de Probabilidad dominada"
            stars={earnedStars}
            xpEarned={xpAwarded}
            rewardTitle="Estratega del Azar"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
