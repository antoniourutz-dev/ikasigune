import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Heart, Pause, Play, RotateCcw, Shield, Volume2 } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import {
  createInvaderEntity,
  createWaveQueue,
  resolveInvaderShot,
  stepInvaderEntity,
  type InvaderArchetype,
  type InvaderEntity,
} from '../../games/arcadeEngines';
import { audioEngine, type AudioInstrumentId } from '../../audio/audioEngine';
import { GameShell } from './GameShell';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useGameRecordActivity } from '../../store/progressContext';
import { useMusicArena } from '../../games/musicSocial';

const MAX_HEARTS = 3;
const TOTAL_WAVES = 3;
const INVADER_INSTRUMENTS: AudioInstrumentId[] = [
  'piano',
  'violin',
  'trumpet',
  'celesta',
  'mellotron_choir',
];

interface LaserBeam {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  life: number;
  color: string;
}

interface ExplosionSpark {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export const IntervalInvadersGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, language } = useI18n();
  const arena=useMusicArena();
  const recordActivity=useGameRecordActivity();

  const [instrument, setInstrument] = useState<AudioInstrumentId>('piano');
  const [showVisualHint, setShowVisualHint] = useState(config.level !== 3);
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [activeEnemyUi, setActiveEnemyUi] = useState<InvaderEntity | null>(null);
  const [hud, setHud] = useState({
    score: 0,
    wave: 1,
    hearts: MAX_HEARTS,
    combo: 0,
    destroyed: 0,
    totalTargets: 15,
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
  const hintRef = useRef(showVisualHint);

  const activeEnemyRef = useRef<InvaderEntity | null>(null);
  const waveQueueRef = useRef<InvaderArchetype[]>([]);
  const waveRef = useRef(1);
  const seedRef = useRef(1);
  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const heartsRef = useRef(MAX_HEARTS);
  const comboRef = useRef(0);
  const destroyedRef = useRef(0);
  const totalSpawnedRef = useRef(0);
  const turretAngleRef = useRef(-Math.PI / 2);
  const shakeRef = useRef(0);
  const hitstopRef = useRef(0);
  const lasersRef = useRef<LaserBeam[]>([]);
  const lastFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const signalTimer=useRef<number|null>(null);
  useEffect(()=>()=>{if(signalTimer.current!==null)window.clearTimeout(signalTimer.current);},[]);

  const sparksRef = useRef<ExplosionSpark[]>(
    Array.from({ length: 72 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.45,
      color: '#E69F38',
      size: 3.5,
    }))
  );
  const sparkCursorRef = useRef(0);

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
    hintRef.current = showVisualHint;
  }, [showVisualHint]);

  const spawnExplosion = useCallback((x: number, y: number, color: string, count: number) => {
    const pool = sparksRef.current;
    for (let i = 0; i < count; i++) {
      const p = pool[sparkCursorRef.current];
      sparkCursorRef.current = (sparkCursorRef.current + 1) % pool.length;
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 190;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
      p.maxLife = 0.25 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.color = color;
      p.size = 2.5 + Math.random() * 4;
    }
  }, []);

  const playEnemySignal = useCallback((enemy: InvaderEntity | null) => {
    if (!enemy || enemy.dyingTimer > 0) return;
    if (enemy.challenge.kind === 'chord') {
      void audioEngine.playChord(enemy.challenge.notes, '2n', instrumentRef.current);
    } else {
      void audioEngine.playSequence(enemy.challenge.notes, 380, instrumentRef.current);
    }
  }, []);

  const syncHud = useCallback(() => {
    setHud({
      score: scoreRef.current,
      wave: waveRef.current,
      hearts: heartsRef.current,
      combo: comboRef.current,
      destroyed: destroyedRef.current,
      totalTargets: Math.max(totalSpawnedRef.current, 1),
    });
    setActiveEnemyUi(activeEnemyRef.current ? { ...activeEnemyRef.current } : null);
  }, []);

  const finishGame = useCallback(
    (victory: boolean) => {
      if (phaseRef.current==='gameover') return;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      phaseRef.current = 'gameover';
      setPhase('gameover');

      const total = Math.max(1, totalSpawnedRef.current);
      const res = recordActivity({
        gameId: 'interval-invaders',
        category: 'ear',
        score: destroyedRef.current,
        total,
        arenaPoints:scoreRef.current,
        arenaVictory:victory,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
        practicedConcepts: [
          { conceptKey: 'ear:invaders-intervals', labelKey: 'games.catalog.interval-invaders.title' },
        ],
        mistakes: victory
          ? []
          : [{ conceptKey: 'ear:invaders-defense', labelKey: 'games.catalog.interval-invaders.title' }],
      });

      setSummary({
        score: destroyedRef.current,
        total,
        xpEarned: res.xpEarned,
        stars: victory ? Math.max(2, res.stars) as 2 | 3 : res.stars,
      });
    },
    [config.isDailyChallenge, config.sourceLessonId, recordActivity]
  );

  const spawnNextEnemy = useCallback(() => {
    if (waveQueueRef.current.length === 0) {
      if (waveRef.current >= TOTAL_WAVES) {
        finishGame(true);
        return;
      }
      waveRef.current += 1;
      waveQueueRef.current = createWaveQueue(waveRef.current);
    }

    if(totalSpawnedRef.current>0)arena?.event({kind:'enemy',index:totalSpawnedRef.current});
    const archetype = waveQueueRef.current.shift()!;
    seedRef.current += 1;
    totalSpawnedRef.current += 1;
    const enemy = createInvaderEntity(
      nextIdRef.current++,
      waveRef.current,
      archetype,
      seedRef.current
    );
    activeEnemyRef.current = enemy;
    syncHud();
    playEnemySignal(enemy);
  }, [finishGame, playEnemySignal, syncHud,arena]);

  const drawFrame = useCallback((dt: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - dt * 3.2);
    }
    const mag = shakeRef.current * shakeRef.current * 9;
    const sx = (Math.random() - 0.5) * mag;
    const sy = (Math.random() - 0.5) * mag;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(sx, sy);

    // Warm Doinu bronze & walnut harmonic chamber backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#20160E');
    grad.addColorStop(0.65, '#332216');
    grad.addColorStop(1, '#3D291A');
    ctx.fillStyle = grad;
    ctx.fillRect(-12, -12, W + 24, H + 24);

    // Subtle 5-line gilded resonance staff backdrop
    ctx.strokeStyle = 'rgba(245, 224, 189, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = 78 + i * 32;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Defense perimeter line
    const defY = H * 0.84;
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(217, 107, 67, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, defY);
    ctx.lineTo(W, defY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active harmonic resonator entity
    const enemy = activeEnemyRef.current;
    if (enemy) {
      const ex = enemy.x * W;
      const ey = enemy.y * H;
      const dissolve = enemy.dyingTimer > 0 ? enemy.dyingTimer / 0.35 : 1;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(dissolve, dissolve);
      ctx.globalAlpha = dissolve;

      const flash = enemy.hitFlash > 0;
      if (enemy.archetype === 'boss') {
        // Burnished Copper-Crimson Boss Resonator
        ctx.fillStyle = flash ? '#FFFDF9' : '#B83B2E';
        ctx.beginPath();
        ctx.moveTo(0, 28);
        ctx.lineTo(44, 4);
        ctx.lineTo(34, -22);
        ctx.lineTo(-34, -22);
        ctx.lineTo(-44, 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#F3C46B';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Boss shield pips
        for (let p = 0; p < enemy.maxHp; p++) {
          ctx.fillStyle = p < enemy.hp ? '#F3C46B' : 'rgba(255,248,235,0.22)';
          ctx.fillRect(-22 + p * 16, -34, 12, 5);
        }
      } else if (enemy.archetype === 'flanker') {
        // Warm Plum-Bronze Harmonic Flanker
        ctx.fillStyle = flash ? '#FFFDF9' : '#9E629A';
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.lineTo(30, -8);
        ctx.lineTo(12, -18);
        ctx.lineTo(-12, -18);
        ctx.lineTo(-30, -8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#F5E4F3';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Acoustic Sage-Teal Melodic Sphere
        ctx.fillStyle = flash ? '#FFFDF9' : '#3EA88A';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#DFF5EE';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Signal emblem on hull
      ctx.fillStyle = '#241911';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        hintRef.current ? enemy.challenge.hintSymbol : enemy.challenge.kind === 'chord' ? '♫' : '♪',
        0,
        1
      );
      ctx.restore();

      // Aim acoustic resonator turret smoothly toward target
      const desired = Math.atan2(ey - (H - 28), ex - W / 2);
      turretAngleRef.current += (desired - turretAngleRef.current) * Math.min(1, dt * 10);
    }

    // Harmonic resonance beams
    for (let i = lasersRef.current.length - 1; i >= 0; i--) {
      const b = lasersRef.current[i];
      b.life -= dt;
      if (b.life <= 0) {
        lasersRef.current.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 4);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(b.fromX, b.fromY);
      ctx.lineTo(b.toX, b.toY);
      ctx.stroke();
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Pooled resonance spark particles
    for (const p of sparksRef.current) {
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
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Player hammered-copper harmonic resonator at bottom center
    ctx.save();
    ctx.translate(W / 2, H - 24);
    ctx.rotate(turretAngleRef.current + Math.PI / 2);
    ctx.fillStyle = '#D9822B';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(16, 12);
    ctx.lineTo(-16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFF3D6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }, []);

  const loop = useCallback(
    (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const rawDt = (now - lastFrameRef.current) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      lastFrameRef.current = now;

      if (hitstopRef.current > 0) {
        hitstopRef.current = Math.max(0, hitstopRef.current - dt);
        drawFrame(dt);
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const enemy = activeEnemyRef.current;
      if (enemy) {
        const { breached, finishedDying } = stepInvaderEntity(enemy, dt);
        if (finishedDying) {
          activeEnemyRef.current = null;
          spawnNextEnemy();
        } else if (breached) {
          heartsRef.current = Math.max(0, heartsRef.current - 1);
          comboRef.current = 0;
          shakeRef.current = 0.85;
          const canvas = canvasRef.current;
          if (canvas) {
            spawnExplosion(enemy.x * canvas.width, enemy.y * canvas.height, '#FB7185', 22);
          }
          activeEnemyRef.current = null;
          syncHud();
          if (heartsRef.current <= 0) {
            drawFrame(dt);
            finishGame(false);
            return;
          }
          spawnNextEnemy();
        }
      }

      drawFrame(dt);
      rafRef.current = requestAnimationFrame(loop);
    },
    [drawFrame, finishGame, spawnExplosion, spawnNextEnemy, syncHud]
  );

  const startGame = useCallback(() => {
    if(arena&&phaseRef.current!=='title')return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    audioEngine.stopAll();
    void audioEngine.preloadInstrument(instrumentRef.current);

    waveRef.current = 1;
    if(arena){seedRef.current=arena.seed;nextIdRef.current=1;}
    waveQueueRef.current = createWaveQueue(1);
    scoreRef.current = 0;
    heartsRef.current = MAX_HEARTS;
    comboRef.current = 0;
    destroyedRef.current = 0;
    totalSpawnedRef.current = 0;
    lasersRef.current = [];
    shakeRef.current = 0;
    hitstopRef.current = 0;
    activeEnemyRef.current = null;

    setSummary(null);
    phaseRef.current = 'playing';
    setPhase('playing');
    spawnNextEnemy();

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(loop);
  }, [loop, spawnNextEnemy,arena]);

  const fireWeapon = useCallback(
    (answerId: string) => {
      if (phaseRef.current !== 'playing') return;
      const enemy = activeEnemyRef.current;
      const canvas = canvasRef.current;
      if (!enemy || enemy.dyingTimer > 0) return;

      seedRef.current += 1;
      const res = resolveInvaderShot(enemy, answerId, waveRef.current, seedRef.current);
      if (canvas) {
        lasersRef.current.push({
          fromX: canvas.width / 2,
          fromY: canvas.height - 28,
          toX: enemy.x * canvas.width,
          toY: enemy.y * canvas.height,
          life: 0.22,
          color: res.hit ? '#3EA88A' : '#E06055',
        });
      }

      if (res.hit) {
        comboRef.current += 1;
        scoreRef.current += res.points * (comboRef.current >= 5 ? 2 : 1);
        hitstopRef.current = res.destroyed ? 0.055 : 0.035;
        shakeRef.current = res.destroyed ? 0.65 : 0.35;
        if (canvas) {
          spawnExplosion(
            enemy.x * canvas.width,
            enemy.y * canvas.height,
            res.destroyed ? '#F3C46B' : '#E69F38',
            res.destroyed ? 24 : 12
          );
        }
        if (res.destroyed) {
          destroyedRef.current += 1;
        } else {
          // Boss shield shattered -> play new challenge signal!
          if(signalTimer.current!==null)window.clearTimeout(signalTimer.current);
          signalTimer.current=window.setTimeout(()=>{if(phaseRef.current==='playing'&&activeEnemyRef.current===enemy)playEnemySignal(enemy);},260);
        }
        syncHud();
      } else {
        comboRef.current = 0;
        shakeRef.current = 0.5;
        // Enemy surges slightly closer on wrong fire
        enemy.y = Math.min(0.8, enemy.y + 0.05);
        syncHud();
      }
    },
    [playEnemySignal, spawnExplosion, syncHud]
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
    drawFrame(0.016);
  }, [drawFrame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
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
      if (k === ' ') {
        e.preventDefault();
        playEnemySignal(activeEnemyRef.current);
        return;
      }
      const idx = ['1', '2', '3', '4'].indexOf(k);
      if (idx !== -1 && activeEnemyRef.current?.challenge.options[idx]) {
        fireWeapon(activeEnemyRef.current.challenge.options[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
    };
  }, [fireWeapon, playEnemySignal, startGame, togglePause]);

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

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3 w-full">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowVisualHint((v) => !v)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
            showVisualHint
              ? 'bg-[#B4691E] text-white shadow-xs'
              : 'bg-[#FAF1DF] dark:bg-[#2F2319] text-[#5B3C1C] dark:text-[#EAD8BC]'
          }`}
        >
          {showVisualHint ? t('arcade.hintModeOn') : t('arcade.earOnlyMode')}
        </button>

        <select
          aria-label={t('nav.instruments')}
          value={instrument}
          onChange={(e) => setInstrument(e.target.value as AudioInstrumentId)}
          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FFFDF9] dark:bg-[#241A12] text-[#3B2616] dark:text-[#F5E6CE]"
        >
          {INVADER_INSTRUMENTS.map((id) => (
            <option key={id} value={id}>
              {id === 'piano'
                ? 'Piano'
                : id === 'violin'
                  ? 'Violín'
                  : id === 'trumpet'
                    ? 'Trompeta'
                    : id === 'celesta'
                      ? 'Celesta'
                      : 'Mellotron Choir'}
            </option>
          ))}
        </select>
      </div>

      {phase === 'playing' && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playEnemySignal(activeEnemyRef.current)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#8A4F17] hover:bg-[#734112] text-white cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t('arcade.replaySignal')}</span>
          </button>
          <button
            type="button"
            onClick={togglePause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E6D3B3] dark:border-[#4A3726] text-[#5B3C1C] dark:text-[#F5E6CE] bg-[#FFFDF9] dark:bg-[#241A12] cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>{t('falling.pause')}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <GameShell
      title={t('games.catalog.interval-invaders.title')}
      subtitle={t('games.catalog.interval-invaders.desc')}
      skill="ear"
      onExit={onExit}
      onRestart={startGame}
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
                  {t('arcade.pointsLabel')}: <strong>{hud.score}</strong> · {t('arcade.waveLabel')}{' '}
                  <strong>{hud.wave}/{TOTAL_WAVES}</strong>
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
        title={t('games.catalog.interval-invaders.title')}
        language={language}
        onExitFocus={focus.exitFocus}
        onSkipCountdown={focus.skipCountdown}
        focusHeaderControls={arena&&phase==='playing'?<button type="button" className="rounded-lg bg-[#8A4F17] px-3 py-2 text-xs font-bold text-white" onClick={()=>playEnemySignal(activeEnemyRef.current)}>{t('arcade.replaySignal')}</button>:undefined}
      >
      <div className="space-y-2.5 w-full">
        {arena&&phase==='playing'&&!focus.isFocused&&<button type="button" className="rounded-lg bg-[#8A4F17] px-3 py-2 text-xs font-bold text-white" onClick={()=>playEnemySignal(activeEnemyRef.current)}>{t('arcade.replaySignal')}</button>}
        {/* Compact Single-Row Doinu Acoustic Chamber HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#2B1E14] border border-[#5A3E28] text-[#FDF6E9] tabular-nums shadow-sm">
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="inline-flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#C7AE8D]">
                {t('arcade.waveLabel')}
              </span>
              <strong className="text-base font-bold text-[#F3C46B]">
                {hud.wave}/{TOTAL_WAVES}
              </strong>
            </span>
            <span className="inline-flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#C7AE8D]">
                {t('arcade.pointsLabel')}
              </span>
              <strong className="text-base font-bold">{hud.score}</strong>
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#E69F38]">
              <Flame className="w-3.5 h-3.5" />
              <span>{hud.combo}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeEnemyUi?.archetype === 'boss' && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F3C46B] mr-2">
                <Shield className="w-4 h-4" />
                BOSS {activeEnemyUi.hp}/{activeEnemyUi.maxHp}
              </span>
            )}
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

        {/* Canvas Arena */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-[#6B4A2E] bg-[#20160E] shadow-[0_8px_24px_rgba(43,30,20,0.22)]">
          <canvas
            ref={canvasRef}
            width={760}
            height={340}
            data-testid="interval-invaders-canvas"
            className={`w-full block transition-all duration-300 ${
              focus.isFocused
                ? 'h-[clamp(280px,58dvh,520px)]'
                : 'h-[clamp(220px,42dvh,336px)]'
            }`}
          />

          {phase === 'title' && !focus.isCountingDown && (
            <div className="absolute inset-0 bg-[#1C130C]/78 flex flex-col items-center justify-center gap-3 p-4 text-center text-[#FDF6E9]">
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                {t('games.catalog.interval-invaders.title')}
              </h2>
              <p className="text-xs sm:text-sm text-[#EAD8BC] max-w-md">
                {t('arcade.invadersHint')}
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
                1–4 {t('arcade.fireLabel')} &nbsp;|&nbsp; Space {t('arcade.replaySignal')} &nbsp;|&nbsp; P {t('falling.pause')}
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
                  onClick={startGame}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#8C5A2B] text-[#FDF6E9] text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('games.restart')}</span>
                </button>}
              </div>
            </div>
          )}
        </div>

        {/* 4 Harmonic Weapon Trigger Buttons */}
        <div data-testid="interval-invaders-weapons" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(activeEnemyUi?.challenge.options ?? []).map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              disabled={phase !== 'playing'}
              onClick={() => fireWeapon(opt.id)}
              className="py-2.5 px-3 rounded-xl border-2 border-[#E6D3B3] dark:border-[#4A3726] bg-[#FFFDF9] dark:bg-[#241A12] hover:border-[#B4691E] hover:bg-[#FAF1DF] dark:hover:bg-[#35261A] text-xs sm:text-sm font-bold text-[#3B2616] dark:text-[#FDF6E9] transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="text-[11px] font-mono text-[#9A7A58] mr-1.5">[{idx + 1}]</span>
              {opt.label[language]}
            </button>
          ))}
        </div>
      </div>
      </PlayFocusFrame>
    </GameShell>
  );
};
