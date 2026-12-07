import React, { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import { ArrowDown, ArrowUp, Flame, Heart, Pause, Play, RotateCcw } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import {
  clampRunnerLane,
  createRunnerCourse,
  RUNNER_SCALE_NOTES,
  RUNNER_STAGES,
  stepRunnerCourse,
  type RunnerItem,
  type RunnerStageId,
} from '../../games/arcadeEngines';
import { audioEngine, type AudioInstrumentId } from '../../audio/audioEngine';
import { formatNoteName } from '../../music/theory';
import { GameShell } from './GameShell';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useGameRecordActivity } from '../../store/progressContext';
import { useMusicArena } from '../../games/musicSocial';

const MAX_HEARTS = 3;
const PLAYER_X = 0.18;
const RUNNER_INSTRUMENTS: AudioInstrumentId[] = [
  'piano',
  'flute',
  'ocarina',
  'koto',
  'kalimba',
];

interface TrailParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export const PitchRunnerGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, language, notation } = useI18n();
  const arena=useMusicArena();
  const recordActivity=useGameRecordActivity();

  const [stageId, setStageId] = useState<RunnerStageId>(
    config.level === 3
      ? 'runner-arpeggio'
      : config.level === 2
        ? 'runner-ode'
        : 'runner-scale'
  );
  const [instrument, setInstrument] = useState<AudioInstrumentId>('piano');
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    collected: 0,
    totalGems: 18,
    hearts: MAX_HEARTS,
    currentLane: 2,
  });
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  const instrumentRef = useRef(instrument);
  const notationRef = useRef(notation);
  const stageIdRef = useRef(stageId);

  const itemsRef = useRef<RunnerItem[]>([]);
  const speedRef = useRef(0.25);
  const targetLaneRef = useRef(2);
  const visualLaneRef = useRef(2);
  const squashRef = useRef(1);
  const invulnRef = useRef(0);
  const shakeRef = useRef(0);
  const scrollOffsetRef = useRef(0);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const collectedRef = useRef(0);
  const totalGemsRef = useRef(18);
  const heartsRef = useRef(MAX_HEARTS);
  const lastFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const trailRef = useRef<TrailParticle[]>(
    Array.from({ length: 64 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.4,
      color: '#FBBF24',
    }))
  );
  const trailCursorRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
    document.body.dataset.state = phase;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  useEffect(() => {
    instrumentRef.current = instrument;
  }, [instrument]);

  useEffect(() => {
    notationRef.current = notation;
  }, [notation]);

  useEffect(() => {
    stageIdRef.current = stageId;
  }, [stageId]);

  const spawnTrail = useCallback((x: number, y: number, color: string, count: number) => {
    const pool = trailRef.current;
    for (let i = 0; i < count; i++) {
      const p = pool[trailCursorRef.current];
      trailCursorRef.current = (trailCursorRef.current + 1) % pool.length;
      p.active = true;
      p.x = x;
      p.y = y + (Math.random() - 0.5) * 14;
      p.vx = -60 - Math.random() * 110;
      p.vy = (Math.random() - 0.5) * 90;
      p.maxLife = 0.28 + Math.random() * 0.22;
      p.life = p.maxLife;
      p.color = color;
    }
  }, []);

  const syncHud = useCallback(() => {
    setHud({
      score: scoreRef.current,
      combo: comboRef.current,
      collected: collectedRef.current,
      totalGems: totalGemsRef.current,
      hearts: heartsRef.current,
      currentLane: targetLaneRef.current,
    });
  }, []);

  const finishGame = useCallback(
    (defeated: boolean) => {
      if (phaseRef.current==='gameover') return;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      phaseRef.current = 'gameover';
      setPhase('gameover');

      const total = Math.max(1, totalGemsRef.current);
      const res = recordActivity({
        gameId: 'pitch-runner',
        category: 'theory',
        score: collectedRef.current,
        total,
        arenaPoints:scoreRef.current,
        arenaVictory:!defeated,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
        practicedConcepts: [
          { conceptKey: 'theory:staff-contour', labelKey: 'games.catalog.pitch-runner.title' },
        ],
        mistakes: defeated
          ? [{ conceptKey: 'theory:staff-navigation', labelKey: 'games.catalog.pitch-runner.title' }]
          : [],
      });

      setSummary({
        score: collectedRef.current,
        total,
        xpEarned: res.xpEarned,
        stars: defeated ? Math.min(1, res.stars) as 0 | 1 : res.stars,
      });
    },
    [config.isDailyChallenge, config.sourceLessonId, recordActivity]
  );

  // Maps lane 0..7 (C4..C5) to Y pixel on canvas
  const laneToY = (lane: number, H: number) => {
    const bottomY = H - 48;
    const stepPx = (H - 96) / 7;
    return bottomY - lane * stepPx;
  };

  const drawFrame = useCallback((dt: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, 760, 340);
    if (!ctx) return;

    const W = 760;
    const H = 340;

    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - dt * 3.5);
    }
    const mag = shakeRef.current * shakeRef.current * 8;
    const sx = (Math.random() - 0.5) * mag;
    const sy = (Math.random() - 0.5) * mag;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(sx, sy);

    // Warm Doinu walnut acoustic amphitheater gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#251A11');
    grad.addColorStop(0.5, '#372619');
    grad.addColorStop(1, '#20160E');
    ctx.fillStyle = grad;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    // Parallax vertical brass measure bars
    const barSpacing = 140;
    const off = (scrollOffsetRef.current * 380) % barSpacing;
    ctx.strokeStyle = 'rgba(242, 214, 168, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = W - off; x >= 0; x -= barSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, H - 24);
      ctx.stroke();
    }

    // 5-line Treble Staff in warm parchment-gold
    for (let l = 0; l < 8; l++) {
      const y = laneToY(l, H);
      const isStaffLine = l === 2 || l === 4 || l === 6;
      ctx.beginPath();
      ctx.moveTo(46, y);
      ctx.lineTo(W - 16, y);
      ctx.strokeStyle = isStaffLine
        ? 'rgba(250, 232, 198, 0.52)'
        : 'rgba(224, 190, 140, 0.14)';
      ctx.lineWidth = isStaffLine ? 2 : 1;
      ctx.stroke();

      // Left note ladder label
      ctx.fillStyle = targetLaneRef.current === l ? '#F3C46B' : '#C7AE8D';
      ctx.font = targetLaneRef.current === l
        ? '800 12px "Plus Jakarta Sans", sans-serif'
        : '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        formatNoteName(RUNNER_SCALE_NOTES[l], notationRef.current, false),
        38,
        y
      );
    }

    // Draw items (burnished golden gems + terracotta rest barriers)
    for (const item of itemsRef.current) {
      if (item.collected || item.x < -0.1 || item.x > 1.15) continue;
      const ix = item.x * W;
      const iy = laneToY(item.lane, H);

      if (item.kind === 'gem') {
        // Ledger line for C4
        if (item.lane === 0) {
          ctx.strokeStyle = '#F5E4C3';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ix - 22, iy);
          ctx.lineTo(ix + 22, iy);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(ix, iy, 15, 0, Math.PI * 2);
        ctx.fillStyle = item.hit ? 'rgba(199, 174, 141, 0.35)' : '#E69F38';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#FFF4D9';
        ctx.stroke();

        ctx.fillStyle = '#241911';
        ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatNoteName(item.note, notationRef.current, false), ix, iy + 0.5);
      } else {
        // Terracotta rest-barrier obstacle
        ctx.fillStyle = '#C44536';
        ctx.beginPath();
        ctx.roundRect(ix - 13, iy - 13, 26, 26, 6);
        ctx.fill();
        ctx.strokeStyle = '#FDE2DD';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFDF9';
        ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('𝄽', ix, iy + 1);
      }
    }

    // Pooled trail particles
    for (const p of trailRef.current) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = p.life / p.maxLife;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5 * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Animated Doinu acoustic note explorer with squash & stretch
    visualLaneRef.current +=
      (targetLaneRef.current - visualLaneRef.current) * Math.min(1, dt * 16);
    squashRef.current += (1 - squashRef.current) * Math.min(1, dt * 12);

    const px = PLAYER_X * W;
    const py = laneToY(visualLaneRef.current, H);
    const blinkHide = invulnRef.current > 0 && Math.floor(invulnRef.current * 18) % 2 === 0;

    if (!blinkHide) {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(2 - squashRef.current, squashRef.current);

      // Warm hammered-copper note explorer body
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 14, -0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#D9822B';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFF2D6';
      ctx.stroke();

      // Stem & flowing acoustic flag
      ctx.strokeStyle = '#FFF2D6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(12, -32);
      ctx.quadraticCurveTo(26, -26, 22, -14);
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#241911';
      ctx.beginPath();
      ctx.arc(4, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(-4, -1, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }, []);

  const loop = useCallback(
    (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const rawDt = (now - lastFrameRef.current) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      lastFrameRef.current = now;

      scrollOffsetRef.current += speedRef.current * dt;
      if (invulnRef.current > 0) {
        invulnRef.current = Math.max(0, invulnRef.current - dt);
      }

      const res = stepRunnerCourse(
        itemsRef.current,
        PLAYER_X,
        targetLaneRef.current,
        speedRef.current,
        dt,
        invulnRef.current
      );

      const canvas = canvasRef.current;
      if (res.collectedGems.length > 0) {
        for (const gem of res.collectedGems) {
          collectedRef.current += 1;
          comboRef.current += 1;
          scoreRef.current += 100 * (comboRef.current >= 5 ? 2 : 1);
          void audioEngine.playNote(gem.note, '8n', instrumentRef.current);
          if (canvas) {
            spawnTrail(PLAYER_X * 760, laneToY(gem.lane, 340), '#FBBF24', 12);
          }
        }
        syncHud();
      }

      if (res.missedGems.length > 0) {
        comboRef.current = 0;
        syncHud();
      }

      if (res.hitBarriers.length > 0) {
        heartsRef.current = Math.max(0, heartsRef.current - 1);
        comboRef.current = 0;
        invulnRef.current = 1.1;
        shakeRef.current = 0.85;
        if (canvas) {
          spawnTrail(PLAYER_X * 760, laneToY(targetLaneRef.current, 340), '#FB7185', 16);
        }
        syncHud();
        if (heartsRef.current <= 0) {
          drawFrame(dt);
          finishGame(true);
          return;
        }
      }

      drawFrame(dt);

      if (res.allResolved) {
        finishGame(false);
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    },
    [drawFrame, finishGame, spawnTrail, syncHud]
  );

  const startGame = useCallback(
    (selectedStage: RunnerStageId = stageIdRef.current) => {
      if(arena&&phaseRef.current!=='title')return;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
      void audioEngine.preloadInstrument(instrumentRef.current);

      const { spec, items } = createRunnerCourse(selectedStage);
      itemsRef.current = items;
      speedRef.current = spec.baseSpeed;
      targetLaneRef.current = spec.melodyLanes[0] ?? 2;
      visualLaneRef.current = targetLaneRef.current;
      totalGemsRef.current = items.filter((i) => i.kind === 'gem').length;
      scoreRef.current = 0;
      comboRef.current = 0;
      collectedRef.current = 0;
      heartsRef.current = MAX_HEARTS;
      invulnRef.current = 0;
      shakeRef.current = 0;

      setSummary(null);
      phaseRef.current = 'playing';
      setPhase('playing');
      syncHud();

      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    },
    [loop, syncHud,arena]
  );

  const moveLane = useCallback(
    (delta: number) => {
      if (phaseRef.current !== 'playing') return;
      const next = clampRunnerLane(targetLaneRef.current + delta);
      if (next !== targetLaneRef.current) {
        targetLaneRef.current = next;
        squashRef.current = 1.24;
        syncHud();
      }
    },
    [syncHud]
  );

  const setExactLane = useCallback(
    (lane: number) => {
      if (phaseRef.current !== 'playing') return;
      const clamped = clampRunnerLane(lane);
      if (clamped !== targetLaneRef.current) {
        targetLaneRef.current = clamped;
        squashRef.current = 1.22;
        syncHud();
      }
    },
    [syncHud]
  );

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      phaseRef.current = 'paused';
      setPhase('paused');
    } else if (phaseRef.current === 'paused') {
      phaseRef.current = 'playing';
      setPhase('playing');
      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    }
  }, [loop]);

  useEffect(() => {
    const { spec, items } = createRunnerCourse(stageId);
    itemsRef.current = items;
    speedRef.current = spec.baseSpeed;
    drawFrame(0.016);
  }, [stageId, drawFrame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (phaseRef.current === 'title' && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (k === 'escape' || k === 'p') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          e.preventDefault();
          togglePause();
        }
        return;
      }
      if (phaseRef.current !== 'playing') return;
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        moveLane(1);
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        moveLane(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
    };
  }, [moveLane, startGame, togglePause]);

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3 w-full">
      <div className="flex flex-wrap items-center gap-2">
        {RUNNER_STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => {
              setStageId(st.id);
              if (phase === 'playing') startGame(st.id);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap transition-colors ${
              stageId === st.id
                ? 'bg-[#B4691E] text-white shadow-xs'
                : 'bg-[#FAF1DF] dark:bg-[#2F2319] text-[#5B3C1C] dark:text-[#EAD8BC] hover:bg-[#F3E2C3]'
            }`}
          >
            {st.title[language]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <select
          aria-label={t('nav.instruments')}
          value={instrument}
          onChange={(e) => setInstrument(e.target.value as AudioInstrumentId)}
          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FFFDF9] dark:bg-[#241A12] text-[#3B2616] dark:text-[#F5E6CE]"
        >
          {RUNNER_INSTRUMENTS.map((id) => (
            <option key={id} value={id}>
              {id === 'piano'
                ? 'Piano'
                : id === 'flute'
                  ? 'Flauta'
                  : id === 'ocarina'
                    ? 'Ocarina'
                    : id === 'koto'
                      ? 'Koto'
                      : 'Kalimba'}
            </option>
          ))}
        </select>

        {phase === 'playing' && (
          <button
            type="button"
            onClick={togglePause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] text-[#5B3C1C] dark:text-[#F5E6CE] bg-[#FFFDF9] dark:bg-[#241A12] cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>{t('falling.pause')}</span>
          </button>
        )}
      </div>
    </div>
  );

  const focus = usePlayFocusCountdown({
    onBeginLive: () => {
      startGame();
    },
    onExitFocus: () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
      if (phaseRef.current === 'playing') {
        phaseRef.current = 'paused';
        setPhase('paused');
      }
    },
  });

  const { setFocusedOnly } = focus;
  useEffect(() => {
    if (summary) setFocusedOnly(false);
  }, [summary, setFocusedOnly]);

  return (
    <GameShell
      title={t('games.catalog.pitch-runner.title')}
      subtitle={t('games.catalog.pitch-runner.desc')}
      skill="theory"
      onExit={onExit}
      onRestart={() => startGame()}
      isDailyChallenge={config.isDailyChallenge}
      controls={controls}
      summary={
        summary
          ? {
              score: summary.score,
              total: summary.total,
              xpEarned: summary.xpEarned,
              stars: summary.stars,
              extraDetails: (
                <p className="text-xs text-[#6B543F] dark:text-[#D9C6AA] tabular-nums">
                  {t('arcade.pointsLabel')}: <strong>{hud.score}</strong>
                </p>
              ),
            }
          : null
      }
    >
      <PlayFocusFrame
        isFocused={focus.isFocused}
        isCountingDown={focus.isCountingDown}
        countdownRemaining={focus.countdownRemaining}
        title={t('games.catalog.pitch-runner.title')}
        language={language}
        onExitFocus={focus.exitFocus}
        onSkipCountdown={focus.skipCountdown}
      >
      <div className="space-y-2.5 w-full">
        {/* Compact Single-Row Doinu Walnut HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#2B1E14] border border-[#5A3E28] text-[#FDF6E9] tabular-nums shadow-sm">
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="inline-flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#C7AE8D]">
                {t('arcade.pointsLabel')}
              </span>
              <strong className="text-base font-bold">{hud.score}</strong>
            </span>
            <span className="inline-flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#C7AE8D]">
                {t('arcade.notesCollected')}
              </span>
              <strong className="text-base font-bold text-[#F3C46B]">
                {hud.collected}/{hud.totalGems}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#E69F38]">
              <Flame className="w-3.5 h-3.5" />
              <span>{hud.combo}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${
                  idx < hud.hearts ? 'fill-[#E06055] text-[#E06055]' : 'text-[#523B2B]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Living Staff Canvas */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-[#6B4A2E] bg-[#20160E] shadow-[0_8px_24px_rgba(43,30,20,0.22)]">
          <canvas
            ref={canvasRef}
            width={760}
            height={340}
            data-testid="pitch-runner-canvas"
            onPointerDown={(e) => {
              if (phaseRef.current !== 'playing') return;
              const rect = e.currentTarget.getBoundingClientRect();
              const relY = (e.clientY - rect.top) / rect.height;
              const approxLane = Math.round((1 - (relY - 0.12) / 0.76) * 7);
              setExactLane(approxLane);
            }}
            className={`w-full block cursor-pointer transition-all duration-300 ${
              focus.isFocused
                ? 'h-[clamp(280px,58dvh,520px)]'
                : 'h-[clamp(220px,42dvh,336px)]'
            }`}
          />

          {phase === 'title' && !focus.isCountingDown && (
            <div className="absolute inset-0 bg-[#1C130C]/78 flex flex-col items-center justify-center gap-3 p-4 text-center text-[#FDF6E9]">
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                {t('games.catalog.pitch-runner.title')}
              </h2>
              <p className="text-xs sm:text-sm text-[#EAD8BC] max-w-md">
                {t('arcade.runnerHint')}
              </p>
              <button
                type="button"
                data-start="true"
                onClick={() => {
                  void audioEngine.ensureStarted();
                  focus.startFocusWithCountdown();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white font-bold text-sm shadow-[0_3px_0_#7A420E] cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>{t('arcade.startPlay')}</span>
              </button>
              <p className="text-[11px] text-[#C7AE8D]">
                ↑ / ↓ &nbsp;·&nbsp; W / S &nbsp;|&nbsp; P {t('falling.pause')}
              </p>
            </div>
          )}

          {phase === 'paused' && (
            <div className="absolute inset-0 bg-[#1C130C]/82 flex flex-col items-center justify-center gap-3 p-4 text-center text-[#FDF6E9]">
              <h2 className="font-display text-xl font-bold">{t('arcade.pausedTitle')}</h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white font-bold text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>{t('arcade.resume')}</span>
                </button>
                {!arena&&<button
                  type="button"
                  onClick={() => startGame()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#8C5A2B] text-[#FDF6E9] text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('games.restart')}</span>
                </button>}
              </div>
            </div>
          )}
        </div>

        {/* Direct Note Ladder & Up/Down Touch Controls */}
        <div data-testid="pitch-runner-controls" className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => moveLane(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white text-xs font-bold cursor-pointer shadow-xs"
            >
              <ArrowUp className="w-4 h-4" />
              <span>{t('arcade.moveUp')}</span>
            </button>
            <button
              type="button"
              onPointerDown={() => moveLane(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6E4725] hover:bg-[#58371B] text-white text-xs font-bold cursor-pointer shadow-xs"
            >
              <ArrowDown className="w-4 h-4" />
              <span>{t('arcade.moveDown')}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {RUNNER_SCALE_NOTES.map((n, laneIdx) => (
              <button
                key={laneIdx}
                type="button"
                onPointerDown={() => setExactLane(laneIdx)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  hud.currentLane === laneIdx
                    ? 'bg-[#B4691E] text-white shadow-xs'
                    : 'bg-[#FAF1DF] dark:bg-[#2F2319] text-[#5B3C1C] dark:text-[#EAD8BC] border border-[#E6D3B3] dark:border-[#4A3726]'
                }`}
              >
                {formatNoteName(n, notation, false)}
              </button>
            ))}
          </div>
        </div>
      </div>
      </PlayFocusFrame>
    </GameShell>
  );
};
