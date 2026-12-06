import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Repeat, Square, Volume2 } from 'lucide-react';
import type { StoredMediaAsset } from '../../library/mediaDb';
import { useI18n } from '../../i18n';

interface StereoAudioPlayerProps {
  asset: StoredMediaAsset;
}

function formatTimeMMSS(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Dedicated independent player for REAL stereo audio recordings (WAV/MP3/OGG).
 * Intentionally separated from multi-track MIDI controls so users never confuse
 * stereo recording capabilities (scrub, speed, A–B fragment loop) with MIDI tracks.
 */
export const StereoAudioPlayer: React.FC<StereoAudioPlayerProps> = ({ asset }) => {
  const { t } = useI18n();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loopStart, setLoopStart] = useState(0);
  const [loopEnd, setLoopEnd] = useState(0);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [rate, setRate] = useState<0.75 | 1 | 1.25>(1);

  const objectUrl = useMemo(() => {
    const mime =
      asset.format === 'wav'
        ? 'audio/wav'
        : asset.format === 'ogg'
          ? 'audio/ogg'
          : 'audio/mpeg';
    const blob = new Blob([asset.bytes], { type: mime });
    return URL.createObjectURL(blob);
  }, [asset]);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = rate;
  }, [rate]);

  const handleTimeUpdate = () => {
    const el = audioRef.current;
    if (!el) return;
    const now = el.currentTime;
    if (loopEnabled && loopEnd > loopStart + 0.1 && now >= loopEnd) {
      el.currentTime = loopStart;
      setCurrentTime(loopStart);
      return;
    }
    setCurrentTime(now);
  };

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (loopEnabled && (el.currentTime < loopStart || el.currentTime >= loopEnd)) {
        el.currentTime = loopStart;
      }
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const stopPlayback = () => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = loopEnabled ? loopStart : 0;
    setCurrentTime(el.currentTime);
    setIsPlaying(false);
  };

  const jumpToFragment = (startSec: number, endSec: number) => {
    const el = audioRef.current;
    setLoopStart(startSec);
    setLoopEnd(endSec);
    setLoopEnabled(true);
    if (el) {
      el.currentTime = startSec;
      setCurrentTime(startSec);
      void el.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  return (
    <div
      className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 space-y-3"
      data-testid="stereo-audio-player"
    >
      <audio
        ref={audioRef}
        src={objectUrl}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          setDuration(d);
          setLoopEnd(Number.isFinite(d) ? Math.round(d * 10) / 10 : 0);
        }}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <Volume2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <strong className="text-slate-900 dark:text-slate-100">{asset.title}</strong>
          <span className="font-mono uppercase text-emerald-700 dark:text-emerald-400">
            {asset.format}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
          {t('soundLibrary.originRealRecording')}
        </span>
      </div>

      {/* Transport & Timeline */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? t('falling.pause') : t('lab.play')}</span>
        </button>

        <button
          type="button"
          onClick={stopPlayback}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <Square className="w-3 h-3" />
          <span>{t('lab.stop')}</span>
        </button>

        <input
          type="range"
          min={0}
          max={Math.max(1, duration)}
          step={0.1}
          value={currentTime}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (audioRef.current) audioRef.current.currentTime = v;
            setCurrentTime(v);
          }}
          aria-label="Audio timeline"
          className="flex-1 min-w-[140px] accent-emerald-600 cursor-pointer"
        />

        <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
          {formatTimeMMSS(currentTime)} / {formatTimeMMSS(duration)}
        </span>
      </div>

      {/* Fragment A-B Selection & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200/60 dark:border-emerald-900/60 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1">
            <span className="text-slate-600 dark:text-slate-400">A (s):</span>
            <input
              type="number"
              min={0}
              max={Math.max(0, loopEnd)}
              step={0.5}
              value={loopStart}
              onChange={(e) => setLoopStart(Math.max(0, Number(e.target.value)))}
              className="w-16 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums"
            />
          </label>
          <label className="inline-flex items-center gap-1">
            <span className="text-slate-600 dark:text-slate-400">B (s):</span>
            <input
              type="number"
              min={loopStart}
              max={Math.max(loopStart, Math.ceil(duration))}
              step={0.5}
              value={loopEnd}
              onChange={(e) => setLoopEnd(Math.max(loopStart, Number(e.target.value)))}
              className="w-16 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums"
            />
          </label>
          <button
            type="button"
            onClick={() => setLoopEnabled((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
              loopEnabled
                ? 'bg-emerald-700 text-white'
                : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{t('soundLibrary.midi.loopFragment')}</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {([0.75, 1, 1.25] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRate(r)}
              className={`px-2 py-1 rounded font-mono font-semibold cursor-pointer ${
                rate === r
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {/* Named fragments defined in Media Manager */}
      {asset.fragments.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {asset.fragments.map((frag) => (
            <button
              key={frag.id}
              type="button"
              onClick={() => jumpToFragment(frag.startSec, frag.endSec)}
              className="px-2.5 py-1 text-xs font-medium rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 cursor-pointer tabular-nums"
            >
              {frag.label} ({frag.startSec}s–{frag.endSec}s)
            </button>
          ))}
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {t('soundLibrary.stereoDistinctionNote')}
      </p>
    </div>
  );
};
