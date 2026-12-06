import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Music, Play, X } from 'lucide-react';
import { musikaAudioEngine } from '../../audio/audioEngine';
import { HERITAGE_RECORDINGS, heritageText, type HeritageRecording } from '../../library/heritageCatalog';
import { useI18n } from '../../i18n';

function RecordingPlayer({ recording }: { recording: HeritageRecording }) {
  const { language } = useI18n();
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);
  const [snapshot, setSnapshot] = useState(() => musikaAudioEngine.getSnapshot());
  const getMedia = () => audioRef.current ?? videoRef.current;

  useEffect(() => musikaAudioEngine.subscribe(setSnapshot), []);
  useEffect(() => {
    const media = getMedia();
    if (!media) return;
    media.volume = snapshot.masterVolume;
    media.muted = snapshot.muted;
    if (snapshot.muted || snapshot.masterVolume === 0) media.pause();
  }, [snapshot.masterVolume, snapshot.muted]);
  useEffect(() => {
    const media = getMedia();
    return () => { media?.pause(); };
  }, []);
  const enforceMaster = () => {
    const media = getMedia();
    if (!media) return;
    if (snapshot.muted && !media.muted) media.muted = true;
    if (media.volume > snapshot.masterVolume) media.volume = snapshot.masterVolume;
  };
  const guardPlay = () => {
    if (snapshot.muted || snapshot.masterVolume === 0) getMedia()?.pause();
    else musikaAudioEngine.stopAll();
  };

  return (
    <div className="space-y-2">
      {recording.kind === 'video' ? (
        <video ref={videoRef} className="w-full max-h-[360px] rounded-xl bg-slate-950" controls playsInline preload="none" src={recording.mediaUrl} onPlay={guardPlay} onVolumeChange={enforceMaster} onError={() => setError(true)} aria-label={recording.name[language]} />
      ) : (
        <audio ref={audioRef} className="w-full" controls preload="none" src={recording.mediaUrl} onPlay={guardPlay} onVolumeChange={enforceMaster} onError={() => setError(true)} aria-label={recording.name[language]} />
      )}
      {(snapshot.muted || snapshot.masterVolume === 0) && <p role="status" className="text-sm text-slate-600 dark:text-slate-400">{heritageText.muted[language]}</p>}
      {error && <p role="status" className="text-sm text-rose-700 dark:text-rose-300">{heritageText.error[language]} <a href={recording.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{heritageText.original[language]}</a></p>}
    </div>
  );
}

export function HeritageListeningPanel() {
  const { language } = useI18n();
  const [selectedId, setSelectedId] = useState(HERITAGE_RECORDINGS[0].id);
  const [playerOpen, setPlayerOpen] = useState(false);
  const selected = HERITAGE_RECORDINGS.find((item) => item.id === selectedId) ?? HERITAGE_RECORDINGS[0];

  return (
    <section className="space-y-5">
      <header className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0"><Headphones className="w-5 h-5" aria-hidden="true" /></div>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{heritageText.heading[language]}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{heritageText.intro[language]}</p>
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 content-start">
          {HERITAGE_RECORDINGS.map((item) => (
            <button type="button" key={item.id} aria-pressed={item.id === selected.id}
              onClick={() => { if (item.id !== selected.id) { setPlayerOpen(false); setSelectedId(item.id); } }}
              className={'text-left flex items-center gap-3 p-3 rounded-xl border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500 ' + (item.id === selected.id ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-sky-400')}>
              <Music className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-sm text-slate-900 dark:text-slate-100">{item.name[language]}</span>
                <span className="block text-xs text-slate-600 dark:text-slate-400">{heritageText[item.family][language]} · {item.delivery === 'external_preview' ? item.durationSec + ' s' : heritageText.pending[language]}</span>
              </span>
            </button>
          ))}
        </div>
        <article className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div>
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">{heritageText[selected.delivery === 'external_preview' ? 'real' : 'pending'][language]}</p>
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">{selected.name[language]}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selected.description[language]}</p>
          </div>
          {selected.delivery === 'external_preview' && selected.mediaUrl && <div className="space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">{heritageText.external[language]}</p>
            <button type="button" onClick={() => setPlayerOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500" aria-expanded={playerOpen}>
              {playerOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
              {heritageText[playerOpen ? 'close' : 'listen'][language]}
            </button>
            {playerOpen && <RecordingPlayer key={selected.id} recording={selected} />}
          </div>}
          {selected.delivery === 'external_preview' && <section className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{heritageText.challenge[language]}</h4>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{selected.prompt[language]}</p>
            <details key={selected.id} className="mt-3 text-sm text-slate-700 dark:text-slate-300">
              <summary className="cursor-pointer font-semibold text-sky-700 dark:text-sky-300">{heritageText.reflection[language]}</summary>
              <p className="mt-2">{selected.reflection[language]}</p>
            </details>
          </section>}
          <details key={selected.id + '-credits'} className="text-xs text-slate-600 dark:text-slate-400">
            <summary className="cursor-pointer font-semibold">{heritageText.credits[language]}</summary>
            <div className="mt-2 space-y-1">
              <p>{selected.sourceTitle} — {selected.credit}</p>
              {selected.licenseUrl && selected.license ? <p><a href={selected.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{selected.license}</a> · {heritageText.unchanged[language]}</p> : <p>{heritageText.pending[language]}</p>}
              <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline break-words">{heritageText.original[language]}</a>
            </div>
          </details>
        </article>
      </div>
    </section>
  );
}
