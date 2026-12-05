import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Heart, Pause, Play, RotateCcw } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import {
  createHighwayNotes,
  evaluateHighwayTap,
  getComboMultiplier,
  HIGHWAY_TRACKS,
  sweepMissedHighwayNotes,
  type HighwayJudgment,
  type HighwayNote,
  type HighwayTrackId,
} from '../../games/arcadeEngines';
import { audioEngine, type AudioInstrumentId } from '../../audio/audioEngine';
import { formatNoteName } from '../../music/theory';
import { GameShell } from './GameShell';
import { PlayFocusFrame, usePlayFocusCountdown } from '../shared/PlayFocusStage';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const MAX_HEARTS = 5;
const LANE_KEYS = ['D', 'F', 'J', 'K'] as const;
const LANE_COLORS = ['#38BDF8', '#34D399', '#FBBF24', '#FB7185'] as const;
const PLAYABLE_INSTRUMENTS: AudioInstrumentId[] = [
  'piano',
  'marimba',
  'cp80_electric_grand',
  'steel_drums',
];

interface PooledSpark {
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

export const RhythmHighwayGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, language, notation } = useI18n();
  const { recordActivity } = useProgress();

  const [trackId, setTrackId] = useState<HighwayTrackId>(
    config.level === 3
      ? 'highway-syncopa'
      : config.level === 2
        ? 'highway-waltz'
        : 'highway-march'
  );
  const [instrument, setInstrument] = useState<AudioInstrumentId>('piano');
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    maxCombo: 0,
    multiplier: 1 as 1 | 2 | 3 | 4,
    hearts: MAX_HEARTS,
    hits: 0,
    totalNotes: 22,
    judgment: null as HighwayJudgment | null,
    deltaMs: 0,
  });
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
    defeated?: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  const instrumentRef = useRef(instrument);
  const notationRef = useRef(notation);
  const trackIdRef = useRef(trackId);

  const notesRef = useRef<HighwayNote[]>([]);
  const endTimeRef = useRef(18);
  const bpmRef = useRef(96);
  const songTimeRef = useRef(0);
  const lastBeatClickRef = useRef(-1);
  const lastFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const heartsRef = useRef(MAX_HEARTS);
  const hitsRef = useRef(0);
  const shakeRef = useRef(0);
  const laneFlashRef = useRef<[number, number, number, number]>([0, 0, 0, 0]);
  const judgmentBannerRef = useRef<{ text: string; color: string; timer: number }>({
    text: '',
    color: '#38BDF8',
    timer: 0,
  });

  // Zero-GC pooled particle ring buffer
  const poolRef = useRef<PooledSpark[]>(
    Array.from({ length: 84 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.45,
      color: '#38BDF8',
      size: 4,
    }))
  );
  const poolCursorRef = useRef(0);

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
    trackIdRef.current = trackId;
  }, [trackId]);

  const spawnBurst = useCallback((x: number, y: number, color: string, count: number) => {
    const pool = poolRef.current;
    for (let i = 0; i < count; i++) {
      const p = pool[poolCursorRef.current];
      poolCursorRef.current = (poolCursorRef.current + 1) % pool.length;
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = 75 + Math.random() * 190;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 40;
      p.maxLife = 0.28 + Math.random() * 0.22;
      p.life = p.maxLife;
      p.color = color;
      p.size = 3 + Math.random() * 3.5;
    }
  }, []);

  const syncHud = useCallback((judgment: HighwayJudgment | null = null, deltaMs = 0) => {
    setHud({
      score: scoreRef.current,
      combo: comboRef.current,
      maxCombo: maxComboRef.current,
      multiplier: getComboMultiplier(comboRef.current),
      hearts: heartsRef.current,
      hits: hitsRef.current,
      totalNotes: notesRef.current.length || 1,
      judgment,
      deltaMs,
    });
  }, []);

  const finishGame = useCallback(
    (defeated: boolean) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      phaseRef.current = 'gameover';
      setPhase('gameover');

      const total = notesRef.current.length || 1;
      const hits = hitsRef.current;
      const res = recordActivity({
        gameId: 'rhythm-highway',
        category: 'rhythm',
        score: hits,
        total,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
        practicedConcepts: [{ conceptKey: 'rhythm:highway', labelKey: 'games.catalog.rhythm-highway.title' }],
        mistakes:
          hits < total
            ? [{ conceptKey: 'rhythm:pulse-sync', labelKey: 'games.catalog.rhythm-highway.title' }]
            : [],
      });

      if (!defeated) {
        void audioEngine.playChord(
          [
            { pitchClass: 'C', accidental: '', octave: 4 },
            { pitchClass: 'E', accidental: '', octave: 4 },
            { pitchClass: 'G', accidental: '', octave: 4 },
            { pitchClass: 'C', accidental: '', octave: 5 },
          ],
          '2n',
          instrumentRef.current
        );
      }

      setSummary({
        score: hits,
        total,
        xpEarned: res.xpEarned,
        stars: defeated ? Math.min(1, res.stars) as 0 | 1 : res.stars,
        defeated,
      });
    },
    [config.isDailyChallenge, config.sourceLessonId, recordActivity]
  );

  const drawFrame = useCallback((dt: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - dt * 3.4);
    }
    const shakeMag = shakeRef.current * shakeRef.current * 8;
    const sx = (Math.random() - 0.5) * shakeMag;
    const sy = (Math.random() - 0.5) * shakeMag;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.translate(sx, sy);

    // Rich concert-stage dark backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0B1120');
    bgGrad.addColorStop(0.55, '#111C35');
    bgGrad.addColorStop(1, '#090E1B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    // Perspective highway geometry
    const topY = 26;
    const hitY = H - 58;
    const topHalfW = W * 0.2;
    const botHalfW = W * 0.42;
    const cx = W * 0.5;

    const projectX = (laneFloat: number, progress: number) => {
      const halfW = topHalfW + (botHalfW - topHalfW) * progress;
      const norm = (laneFloat - 2) / 2; // -1..+1
      return cx + norm * halfW;
    };

    // Highway deck trapezoid
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW, topY);
    ctx.lineTo(cx + topHalfW, topY);
    ctx.lineTo(cx + botHalfW, H);
    ctx.lineTo(cx - botHalfW, H);
    ctx.closePath();
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = getComboMultiplier(comboRef.current) >= 3 ? '#F59E0B' : '#334155';
    ctx.lineWidth = getComboMultiplier(comboRef.current) >= 3 ? 2.5 : 1.5;
    ctx.stroke();

    // Subtle lane glows on key press
    for (let l = 0; l < 4; l++) {
      if (laneFlashRef.current[l] > 0) {
        laneFlashRef.current[l] = Math.max(0, laneFlashRef.current[l] - dt * 5);
        ctx.beginPath();
        ctx.moveTo(projectX(l, 0), topY);
        ctx.lineTo(projectX(l + 1, 0), topY);
        ctx.lineTo(projectX(l + 1, 1), hitY);
        ctx.lineTo(projectX(l, 1), hitY);
        ctx.closePath();
        ctx.fillStyle = `${LANE_COLORS[l]}${Math.round(laneFlashRef.current[l] * 48)
          .toString(16)
          .padStart(2, '0')}`;
        ctx.fill();
      }
    }

    // Lane divider rails
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    for (let l = 1; l < 4; l++) {
      ctx.beginPath();
      ctx.moveTo(projectX(l, 0), topY);
      ctx.lineTo(projectX(l, 1.08), H);
      ctx.stroke();
    }

    // Scrolling beat grid horizontal lines
    const lookAheadSec = 1.9;
    const beatSec = 60 / bpmRef.current;
    const nowSec = songTimeRef.current;
    const firstBeat = Math.floor(nowSec / beatSec);
    for (let b = firstBeat; b <= firstBeat + 8; b++) {
      const tDiff = b * beatSec - nowSec;
      const p = 1 - tDiff / lookAheadSec;
      if (p < 0 || p > 1.05) continue;
      const y = topY + (hitY - topY) * Math.pow(p, 1.35);
      const halfW = topHalfW + (botHalfW - topHalfW) * Math.pow(p, 1.35);
      ctx.beginPath();
      ctx.moveTo(cx - halfW, y);
      ctx.lineTo(cx + halfW, y);
      ctx.strokeStyle = b % 4 === 0 ? 'rgba(248, 250, 252, 0.28)' : 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = b % 4 === 0 ? 1.8 : 1;
      ctx.stroke();
    }

    // Hit receptor line & 4 circular target pads
    ctx.beginPath();
    ctx.moveTo(cx - botHalfW * 0.94, hitY);
    ctx.lineTo(cx + botHalfW * 0.94, hitY);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    for (let l = 0; l < 4; l++) {
      const rx = projectX(l + 0.5, 1);
      const flash = laneFlashRef.current[l];
      ctx.beginPath();
      ctx.ellipse(rx, hitY, 34 + flash * 5, 13 + flash * 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = flash > 0.05 ? LANE_COLORS[l] : 'rgba(15, 23, 42, 0.92)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = LANE_COLORS[l];
      ctx.stroke();

      ctx.fillStyle = flash > 0.05 ? '#0F172A' : '#E2E8F0';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(LANE_KEYS[l], rx, hitY + 1);
    }

    // Incoming musical note gems
    for (const n of notesRef.current) {
      if (n.state !== 'pending') continue;
      const tDiff = n.timeSec - nowSec;
      if (tDiff > lookAheadSec || tDiff < -0.25) continue;
      const linP = 1 - tDiff / lookAheadSec;
      const p = Math.pow(Math.max(0, linP), 1.35);
      const y = topY + (hitY - topY) * p;
      const x = projectX(n.lane + 0.5, p);
      const radX = 14 + p * 22;
      const radY = 6 + p * 9;

      // Shadow
      ctx.beginPath();
      ctx.ellipse(x, y + 4, radX, radY, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
      ctx.fill();

      // Gem body
      ctx.beginPath();
      ctx.ellipse(x, y, radX, radY, 0, 0, Math.PI * 2);
      ctx.fillStyle = LANE_COLORS[n.lane];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Note name label on larger approaching gems
      if (p > 0.35) {
        ctx.fillStyle = '#0F172A';
        ctx.font = `700 ${Math.round(9 + p * 4)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatNoteName(n.note, notationRef.current, false), x, y + 0.5);
      }
    }

    // Pooled spark particles
    for (const p of poolRef.current) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 380 * dt;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating judgment callout
    if (judgmentBannerRef.current.timer > 0) {
      judgmentBannerRef.current.timer = Math.max(0, judgmentBannerRef.current.timer - dt);
      const a = Math.min(1, judgmentBannerRef.current.timer * 3);
      ctx.globalAlpha = a;
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = judgmentBannerRef.current.color;
      ctx.fillText(judgmentBannerRef.current.text, cx, hitY - 46);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }, []);

  const loop = useCallback(
    (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const rawDt = (now - lastFrameRef.current) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      lastFrameRef.current = now;

      songTimeRef.current += dt;

      // Gentle rhythmic pulse click on beat ticks
      const beatSec = 60 / bpmRef.current;
      const currentBeat = Math.floor(songTimeRef.current / beatSec);
      if (currentBeat > lastBeatClickRef.current && currentBeat >= 0) {
        lastBeatClickRef.current = currentBeat;
        audioEngine.playClick(currentBeat % 4 === 0);
      }

      // Sweep missed notes
      const newlyMissed = sweepMissedHighwayNotes(notesRef.current, songTimeRef.current);
      if (newlyMissed.length > 0) {
        comboRef.current = 0;
        heartsRef.current = Math.max(0, heartsRef.current - newlyMissed.length);
        shakeRef.current = 0.7;
        judgmentBannerRef.current = { text: 'MISS', color: '#FB7185', timer: 0.55 };
        syncHud('miss', 0);
        if (heartsRef.current <= 0) {
          drawFrame(dt);
          finishGame(true);
          return;
        }
      }

      drawFrame(dt);

      if (songTimeRef.current >= endTimeRef.current) {
        finishGame(false);
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    },
    [drawFrame, finishGame, syncHud]
  );

  const startGame = useCallback(
    (selectedTrack: HighwayTrackId = trackIdRef.current) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
      void audioEngine.preloadInstrument(instrumentRef.current);

      const { spec, notes, endTimeSec } = createHighwayNotes(selectedTrack);
      notesRef.current = notes;
      endTimeRef.current = endTimeSec;
      bpmRef.current = spec.bpm;
      songTimeRef.current = 0;
      lastBeatClickRef.current = -1;
      scoreRef.current = 0;
      comboRef.current = 0;
      maxComboRef.current = 0;
      heartsRef.current = MAX_HEARTS;
      hitsRef.current = 0;
      shakeRef.current = 0;
      laneFlashRef.current = [0, 0, 0, 0];
      judgmentBannerRef.current = { text: '', color: '#38BDF8', timer: 0 };

      setSummary(null);
      phaseRef.current = 'playing';
      setPhase('playing');
      syncHud(null, 0);

      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    },
    [loop, syncHud]
  );

  const triggerLane = useCallback(
    (lane: 0 | 1 | 2 | 3) => {
      if (phaseRef.current !== 'playing') return;
      laneFlashRef.current[lane] = 1;

      const res = evaluateHighwayTap(notesRef.current, lane, songTimeRef.current);
      const canvas = canvasRef.current;
      const hitX = canvas ? canvas.width * (0.2 + lane * 0.2) : 300;
      const hitY = canvas ? canvas.height - 58 : 300;

      if (res.matchedNote) {
        comboRef.current += 1;
        maxComboRef.current = Math.max(maxComboRef.current, comboRef.current);
        hitsRef.current += 1;
        const mult = getComboMultiplier(comboRef.current);
        scoreRef.current += res.basePoints * mult;

        void audioEngine.playNote(res.matchedNote.note, '8n', instrumentRef.current);
        spawnBurst(hitX, hitY, LANE_COLORS[lane], res.judgment === 'perfect' ? 16 : 9);

        judgmentBannerRef.current = {
          text:
            res.judgment === 'perfect'
              ? 'PERFECT!'
              : res.judgment === 'great'
                ? 'GREAT'
                : 'GOOD',
          color:
            res.judgment === 'perfect'
              ? '#34D399'
              : res.judgment === 'great'
                ? '#38BDF8'
                : '#FBBF24',
          timer: 0.55,
        };
        syncHud(res.judgment, res.deltaMs);
      } else {
        comboRef.current = 0;
        shakeRef.current = 0.45;
        judgmentBannerRef.current = { text: 'MISS', color: '#FB7185', timer: 0.45 };
        syncHud('miss', 0);
      }
    },
    [spawnBurst, syncHud]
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

  // Initial static render of stage
  useEffect(() => {
    const { spec, notes, endTimeSec } = createHighwayNotes(trackId);
    notesRef.current = notes;
    bpmRef.current = spec.bpm;
    endTimeRef.current = endTimeSec;
    drawFrame(0.016);
  }, [trackId, drawFrame]);

  // Keyboard controls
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
      if (k === 'r' && (phaseRef.current === 'playing' || phaseRef.current === 'paused')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (phaseRef.current !== 'playing') return;
      if (k === 'd' || k === '1') triggerLane(0);
      else if (k === 'f' || k === '2') triggerLane(1);
      else if (k === 'j' || k === '3') triggerLane(2);
      else if (k === 'k' || k === '4') triggerLane(3);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopAll();
    };
  }, [startGame, togglePause, triggerLane]);

  const pendingTrackRef = useRef<HighwayTrackId | undefined>(undefined);
  const focus = usePlayFocusCountdown({
    onBeginLive: () => {
      startGame(pendingTrackRef.current);
      pendingTrackRef.current = undefined;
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

  const launchWithCountdown = (overrideTrack?: HighwayTrackId) => {
    pendingTrackRef.current = overrideTrack;
    void audioEngine.ensureStarted();
    focus.startFocusWithCountdown();
  };

  const controls = (
    <div className="flex flex-wrap items-center gap-3 w-full justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {HIGHWAY_TRACKS.map((tr) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => {
              setTrackId(tr.id);
              if (phase === 'playing') startGame(tr.id);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              trackId === tr.id
                ? 'bg-sky-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {tr.title[language]} · {tr.bpm} BPM
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <select
          aria-label={t('nav.instruments')}
          value={instrument}
          onChange={(e) => setInstrument(e.target.value as AudioInstrumentId)}
          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        >
          {PLAYABLE_INSTRUMENTS.map((id) => (
            <option key={id} value={id}>
              {id === 'piano'
                ? 'Piano'
                : id === 'marimba'
                  ? 'Marimba'
                  : id === 'cp80_electric_grand'
                    ? 'CP-80 Electric'
                    : 'Steel Drums'}
            </option>
          ))}
        </select>
        {(phase === 'playing' || phase === 'paused') && (
          <button
            type="button"
            onClick={togglePause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {phase === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{phase === 'paused' ? t('arcade.resume') : t('falling.pause')}</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <GameShell
      title={t('games.catalog.rhythm-highway.title')}
      subtitle={t('games.catalog.rhythm-highway.desc')}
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
                <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  {t('arcade.pointsLabel')}: <strong>{hud.score}</strong> ·{' '}
                  {t('arcade.maxCombo')}: <strong>x{hud.maxCombo}</strong>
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
        title={t('games.catalog.rhythm-highway.title')}
        language={language}
        onExitFocus={focus.exitFocus}
        onSkipCountdown={focus.skipCountdown}
      >
      <div className="space-y-2.5 w-full">
        {/* Compact Single-Row Arcade HUD Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-slate-900 text-slate-100 tabular-nums">
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="inline-flex items-baseline gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                {t('arcade.pointsLabel')}
              </span>
              <strong className="text-base font-bold">{hud.score}</strong>
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-amber-400">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{hud.combo}</span>
              <span className="text-xs text-sky-300">×{hud.multiplier}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5" role="img" aria-label={`HP ${hud.hearts}/${MAX_HEARTS}`}>
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${
                  idx < hud.hearts
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-slate-700'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>

        {/* Live 60FPS Canvas Stage */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
          <canvas
            ref={canvasRef}
            width={760}
            height={360}
            data-testid="rhythm-highway-canvas"
            className={`w-full block transition-all duration-300 ${
              focus.isFocused
                ? 'h-[clamp(280px,58dvh,520px)]'
                : 'h-[clamp(220px,42dvh,350px)]'
            }`}
          />

          {phase === 'title' && !focus.isCountingDown && (
            <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                {t('games.catalog.rhythm-highway.title')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                {t('arcade.highwayHint')}
              </p>
              <button
                type="button"
                data-start="true"
                onClick={() => launchWithCountdown()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{t('arcade.startPlay')}</span>
              </button>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                D · F · J · K &nbsp;|&nbsp; P {t('falling.pause')} &nbsp;|&nbsp; R {t('games.restart')}
              </p>
            </div>
          )}

          {phase === 'paused' && (
            <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
              <h2 className="font-display text-xl font-bold">{t('arcade.pausedTitle')}</h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>{t('arcade.resume')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startGame()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-600 text-slate-100 text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('games.restart')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 4 Touch/Click Lane Triggers */}
        <div data-testid="rhythm-highway-lanes" className="grid grid-cols-4 gap-2">
          {LANE_KEYS.map((keyLabel, idx) => (
            <button
              key={keyLabel}
              type="button"
              onPointerDown={() => triggerLane(idx as 0 | 1 | 2 | 3)}
              className="py-2.5 rounded-xl font-bold text-sm sm:text-base border-2 transition-transform active:scale-95 cursor-pointer select-none"
              style={{
                borderColor: LANE_COLORS[idx],
                backgroundColor: `${LANE_COLORS[idx]}18`,
                color: LANE_COLORS[idx],
              }}
            >
              {keyLabel}
            </button>
          ))}
        </div>
      </div>
      </PlayFocusFrame>
    </GameShell>
  );
};
