import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Download, FileMusic, Headphones, Loader2, Music, X } from 'lucide-react';
import { musikaAudioEngine } from '../../audio/audioEngine';
import { musikaMidiEngine } from '../../audio/MusikaMidiEngine';
import { useI18n } from '../../i18n';
import { loadSharedCatalog, loadSharedResource, sharedMime, type SharedCatalog, type SharedResource } from '../../library/sharedCatalog';
import { sharedLabels as labels } from '../../library/sharedLabels';
import { parseMusicXmlSummary } from '../../library/mediaValidators';
import { StaffScore } from '../notation/StaffScore';

interface Loaded { resource: SharedResource; bytes: ArrayBuffer }

function ResourcePreview({ item, onClose }: { item: Loaded; onClose: () => void }) {
  const { language } = useI18n();
  const { resource, bytes } = item;
  const [url, setUrl] = useState('');
  const audio = useRef<HTMLAudioElement>(null);
  const [snapshot, setSnapshot] = useState(() => musikaAudioEngine.getSnapshot());
  const [playbackError, setPlaybackError] = useState(false);
  useEffect(() => {
    const objectUrl = URL.createObjectURL(new Blob([bytes], { type: sharedMime[resource.format] }));
    setUrl(objectUrl);
    const el = audio.current;
    return () => { el?.pause(); URL.revokeObjectURL(objectUrl); };
  }, [bytes, resource.format]);
  useEffect(() => musikaAudioEngine.subscribe(setSnapshot), []);
  useEffect(() => {
    if (!audio.current) return;
    audio.current.volume = snapshot.masterVolume;
    audio.current.muted = snapshot.muted;
    if (snapshot.muted || snapshot.masterVolume === 0) audio.current.pause();
  }, [snapshot.masterVolume, snapshot.muted, url]);
  const isAudio = resource.format === 'wav' || resource.format === 'mp3' || resource.format === 'ogg';
  const score = resource.format === 'musicxml' ? parseMusicXmlSummary(new TextDecoder().decode(bytes)) : null;
  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-900 dark:bg-slate-950/60" data-testid="shared-resource-preview">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{resource.title[language]}</h4>
        <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-800" aria-label={labels.close[language]}><X className="w-4 h-4" aria-hidden="true" /></button>
      </div>
      {isAudio && url && (
        <>
          <audio ref={audio} src={url} controls preload="none" className="w-full" aria-label={resource.title[language]}
            onPlay={() => {
              if (snapshot.muted || snapshot.masterVolume === 0) { audio.current?.pause(); return; }
              musikaMidiEngine.stop();
              musikaAudioEngine.stopAll();
            }}
            onVolumeChange={() => {
              const el = audio.current;
              if (el && snapshot.muted && !el.muted) el.muted = true;
              if (el && el.volume > snapshot.masterVolume) el.volume = snapshot.masterVolume;
            }}
            onError={() => setPlaybackError(true)} />
          {(snapshot.muted || snapshot.masterVolume === 0) && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{labels.muted[language]}</p>}
          {playbackError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{labels.playbackError[language]}</p>}
        </>
      )}
      {score && (
        <div className="space-y-2">
          <p className="text-sm text-slate-600 dark:text-slate-300">{labels.meter[language]}: {score.timeSignature} · {labels.notes[language]}: {score.noteCount}</p>
          {score.notes.length > 0 && <div className="overflow-x-auto"><StaffScore clef={score.clef} notes={score.notes.slice(0, 8)} width={400} compact ariaLabel={labels.scorePreview[language]} /></div>}
          <p className="text-xs text-slate-600 dark:text-slate-400">{labels.scorePreview[language]}</p>
        </div>
      )}
      {resource.format === 'mid' && <p className="text-sm text-slate-600 dark:text-slate-300">{labels.midiHint[language]}</p>}
      {url && <a href={url} download={resource.file} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"><Download className="w-4 h-4" aria-hidden="true" />{labels.download[language]}</a>}
      <details className="text-xs text-slate-600 dark:text-slate-400">
        <summary className="cursor-pointer font-semibold">{labels.credits[language]}</summary>
        <p className="mt-2">{resource.rights.credit} · {resource.rights.license}</p>
        {resource.rights.sourceUrl && <a href={resource.rights.sourceUrl} target="_blank" rel="noopener noreferrer" className="block underline break-words">{labels.source[language]}</a>}
        {resource.rights.licenseUrl && <a href={resource.rights.licenseUrl} target="_blank" rel="noopener noreferrer" className="block underline break-words">{resource.rights.license}</a>}
      </details>
    </div>
  );
}

export function SharedLibraryPanel() {
  const { language } = useI18n();
  const [catalog, setCatalog] = useState<SharedCatalog | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [resourceError, setResourceError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setCatalogError(false);
    void loadSharedCatalog(controller.signal).then((next) => {
      if (controller.signal.aborted) return;
      setCatalog(next);
      setSelectedId(next.collections[0].id);
    }).catch(() => { if (!controller.signal.aborted) setCatalogError(true); });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => () => { request.current?.abort(); }, []);
  const clearResource = () => {
    request.current?.abort();
    request.current = null;
    setLoaded(null);
    setBusy(null);
    setResourceError(false);
  };
  const openResource = async (resource: SharedResource) => {
    clearResource();
    const controller = new AbortController();
    request.current = controller;
    setBusy(resource.id);
    try {
      const bytes = await loadSharedResource(resource, controller.signal);
      if (!controller.signal.aborted && request.current === controller) setLoaded({ resource, bytes });
    } catch {
      if (!controller.signal.aborted && request.current === controller) setResourceError(true);
    } finally {
      if (request.current === controller) { request.current = null; setBusy(null); }
    }
  };
  const selected = catalog?.collections.find((c) => c.id === selectedId);
  return (
    <section className="space-y-5" data-testid="shared-musical-library">
      <header className="flex items-start gap-3">
        <div className="w-11 h-11 shrink-0 rounded-xl bg-sky-600 text-white flex items-center justify-center"><BookOpen className="w-5 h-5" aria-hidden="true" /></div>
        <div><h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{labels.title[language]}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{labels.intro[language]}</p></div>
      </header>
      {!catalog && !catalogError && <p role="status" className="flex items-center gap-2 text-sm"><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />{labels.loading[language]}</p>}
      {catalogError && <div role="alert" className="space-y-2 text-sm text-rose-700 dark:text-rose-300"><p>{labels.error[language]}</p><button type="button" className="underline font-semibold" onClick={() => setAttempt((n) => n + 1)}>{labels.retry[language]}</button></div>}
      {catalog && selected && (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 content-start">
              {catalog.collections.map((c) => (
                <button key={c.id} type="button" aria-pressed={c.id === selected.id}
                  onClick={() => { if (c.id !== selected.id) { clearResource(); setSelectedId(c.id); } }}
                  className={'text-left flex gap-3 items-center p-3 rounded-xl border focus-visible:outline focus-visible:outline-sky-500 transition-colors ' + (c.id === selected.id ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-sky-400')}>
                  <Music className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" /><span className="font-semibold text-sm text-slate-900 dark:text-slate-100">{c.title[language]}</span>
                </button>
              ))}
            </div>
            <article className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">{selected.title[language]}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{selected.goal[language]}</p>
              <div className="space-y-2">
                {selected.resources.map((resource) => {
                  const Icon = resource.origin === 'score' ? BookOpen : resource.origin === 'midi' ? FileMusic : Headphones;
                  return <div key={resource.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                    <Icon className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                    <div className="min-w-0 flex-1"><p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{resource.title[language]}</p><p className="text-xs text-slate-600 dark:text-slate-400">{labels[resource.origin][language]} · {resource.format.toUpperCase()} · {Math.max(1, Math.round(resource.sizeBytes/1024))} KB</p></div>
                    <button type="button" disabled={busy === resource.id} onClick={() => void openResource(resource)}
                      className="px-3 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 disabled:opacity-60 focus-visible:outline focus-visible:outline-sky-500"
                      aria-label={labels.open[language] + ' ' + resource.title[language]}>
                      {busy === resource.id ? labels.preparing[language] : labels.open[language]}
                    </button>
                  </div>;
                })}
              </div>
              {resourceError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{labels.error[language]}</p>}
              {loaded && <ResourcePreview key={loaded.resource.id + ':' + loaded.resource.revision} item={loaded} onClose={clearResource} />}
            </article>
          </div>
          <p className="text-xs text-slate-500">{labels.version[language]} {catalog.version}.{catalog.revision}</p>
        </>
      )}
    </section>
  );
}
