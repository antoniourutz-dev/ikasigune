import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Headphones,
  Loader2,
  Music,
  Pause,
  Play,
  Repeat,
  Sliders,
  Square,
  Upload,
} from 'lucide-react';
import {
  buildClassicalMidiBytes,
  CLASSICAL_WORKS,
  getEraLabel,
  type ClassicalWork,
  type MusicalEra,
} from '../../library/classicalCatalog';
import {
  musikaMidiEngine,
  type MidiEngineSnapshot,
} from '../../audio/MusikaMidiEngine';
import {
  getAvailableMelodicInstruments,
  type AudioInstrumentId,
} from '../../audio/audioEngine';
import type { StoredMediaAsset } from '../../library/mediaDb';
import { parseMusicXmlSummary } from '../../library/mediaValidators';
import { StaffScore } from '../notation/StaffScore';
import { StereoAudioPlayer } from './StereoAudioPlayer';
import { useI18n } from '../../i18n';

interface ClassicalLibraryPanelProps {
  mediaAssets: StoredMediaAsset[];
  selectedWorkId: string;
  onSelectWorkId: (id: string) => void;
  onOpenInListeningLab: (workId: string) => void;
  onOpenMediaManager: () => void;
}

export const ClassicalLibraryPanel: React.FC<ClassicalLibraryPanelProps> = ({
  mediaAssets,
  selectedWorkId,
  onSelectWorkId,
  onOpenInListeningLab,
  onOpenMediaManager,
}) => {
  const { t, language } = useI18n();
  const [eraFilter, setEraFilter] = useState<'all' | MusicalEra>('all');
  const [midiSnap, setMidiSnap] = useState<MidiEngineSnapshot>(() =>
    musikaMidiEngine.getSnapshot()
  );

  // Merge built-in works + published user-uploaded MIDI works
  const allWorks = useMemo<ClassicalWork[]>(() => {
    const publishedMidiAssets = mediaAssets.filter(
      (a) => a.published && a.kind === 'midi'
    );
    const userWorks: ClassicalWork[] = publishedMidiAssets.map((a) => ({
      id: `user-midi-${a.id}`,
      title: { es: a.title, eu: a.title, en: a.title },
      composer: a.author || 'Usuario / Importado',
      era: 'traditional',
      year: new Date(a.createdAt).getFullYear().toString(),
      genre: { es: 'Obra MIDI importada', eu: 'Inportatutako MIDI obra', en: 'Imported MIDI Work' },
      keySignature: 'MIDI',
      timeSignature: { numerator: 4, denominator: 4 },
      defaultBpm: 100,
      totalMeasures: 8,
      instrumentation: {
        es: 'Pistas MIDI multipista con instrumentos muestreados',
        eu: 'Pista anitzeko MIDI lagindutako instrumentuekin',
        en: 'Multi-track MIDI with real sampled instruments',
      },
      durationLabel: 'MIDI',
      difficulty: 'intermediate',
      concepts: a.tags.map((tag) => ({ es: tag, eu: tag, en: tag })),
      fragments: [],
      musicogram: [],
      midiAvailable: true,
      customMidiBytes: new Uint8Array(a.bytes),
      audioRecording: {
        status: 'not_bundled',
        performerNote: {
          es: 'Sin grabación estéreo vinculada.',
          eu: 'Grabazio estereo loturik ez.',
          en: 'No linked stereo audio recording.',
        },
      },
      musicXml: {
        status: 'not_bundled',
        note: { es: '—', eu: '—', en: '—' },
      },
      sourceName: a.sourceUrl || 'Archivo local importado',
      sourceUrl: a.sourceUrl || 'https://commons.wikimedia.org/',
      performer: {
        es: 'Interpretación MIDI multipista (MusikaMidiEngine)',
        eu: 'Pista anitzeko MIDI interpretazioa (MusikaMidiEngine)',
        en: 'Multi-track MIDI rendition (MusikaMidiEngine)',
      },
      licenses: {
        composition: a.license,
        edition: a.license,
        recording: 'MIDI multipista (sin grabación estéreo)',
      },
      isUserAdded: true,
      published: true,
    }));
    return [...CLASSICAL_WORKS, ...userWorks];
  }, [mediaAssets]);

  const filteredWorks = useMemo(
    () =>
      eraFilter === 'all'
        ? allWorks
        : allWorks.filter((w) => w.era === eraFilter),
    [allWorks, eraFilter]
  );

  const selectedWork =
    allWorks.find((w) => w.id === selectedWorkId) ?? allWorks[0];

  const linkedStereoAsset = useMemo(
    () =>
      mediaAssets.find(
        (a) =>
          a.published &&
          a.kind === 'audio' &&
          a.linkedTargetId === selectedWork.id
      ) ?? null,
    [mediaAssets, selectedWork.id]
  );

  const linkedMusicXmlAsset = useMemo(
    () =>
      mediaAssets.find(
        (a) =>
          a.published &&
          a.kind === 'musicxml' &&
          a.linkedTargetId === selectedWork.id
      ) ?? null,
    [mediaAssets, selectedWork.id]
  );

  const parsedXmlSummary = useMemo(() => {
    if (!linkedMusicXmlAsset) return null;
    const text = new TextDecoder('utf-8').decode(linkedMusicXmlAsset.bytes);
    return parseMusicXmlSummary(text);
  }, [linkedMusicXmlAsset]);

  const melodicOptions = useMemo(() => getAvailableMelodicInstruments(), []);

  useEffect(() => {
    const unsub = musikaMidiEngine.subscribe(setMidiSnap);
    return () => {
      unsub();
      musikaMidiEngine.stop();
    };
  }, []);

  // Load selected work's real binary Standard MIDI into MusikaMidiEngine
  useEffect(() => {
    const bytes = buildClassicalMidiBytes(selectedWork);
    if (!bytes) return;
    const overrideInstruments = selectedWork.trackBlueprints?.map(
      (bp) => bp.defaultInstrument
    );
    musikaMidiEngine.loadMidiBytes(bytes, {
      title: selectedWork.title[language],
      overrideInstruments,
    });
  }, [selectedWork, language]);

  return (
    <div className="space-y-6" data-testid="classical-library-panel">
      {/* Top Catalog Selector */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {t('soundLibrary.classical.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              {t('soundLibrary.classical.subtitle')}
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {(['all', 'baroque', 'classical', 'romantic'] as const).map((era) => (
              <button
                key={era}
                type="button"
                onClick={() => setEraFilter(era)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  eraFilter === era
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {era === 'all' ? t('soundLibrary.families.all') : getEraLabel(era, language)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredWorks.map((work) => {
            const isSel = work.id === selectedWork.id;
            return (
              <button
                key={work.id}
                type="button"
                data-testid={`work-card-${work.id}`}
                onClick={() => onSelectWorkId(work.id)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  isSel
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 ring-1 ring-sky-500/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-sky-700 dark:text-sky-400">
                    {getEraLabel(work.era, language)} · {work.year}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {work.keySignature} · {work.timeSignature.numerator}/{work.timeSignature.denominator}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {work.title[language]}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{work.composer}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Work Multi-Track MIDI Studio + Score + Metadata */}
      <div className="grid lg:grid-cols-[1.35fr_1fr] gap-6">
        {/* Left: Multi-Track MIDI Engine Player */}
        <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-400">
                {t('soundLibrary.originMidiPerformance')}
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {selectedWork.title[language]}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {selectedWork.composer} ({selectedWork.year}) · {selectedWork.instrumentation[language]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenInListeningLab(selectedWork.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 cursor-pointer whitespace-nowrap"
            >
              <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('soundLibrary.classical.useInListeningLab')}</span>
            </button>
          </div>

          {/* Synchronized VexFlow Score */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              <span>
                {t('soundLibrary.midi.measureLabel')}:{' '}
                <strong className="text-slate-900 dark:text-slate-100" data-testid="midi-current-measure">
                  {midiSnap.currentMeasure} / {midiSnap.totalMeasures}
                </strong>
              </span>
              <span className="font-mono">
                {midiSnap.bpm} BPM · {midiSnap.transposeSemitones >= 0 ? `+${midiSnap.transposeSemitones}` : midiSnap.transposeSemitones} st
              </span>
            </div>

            <StaffScore
              clef="treble"
              notes={midiSnap.syncScoreNotes.length > 0 ? midiSnap.syncScoreNotes : undefined}
              highlightIndex={midiSnap.syncHighlightIndex}
              width={520}
              height={130}
              compact
            />

            {/* Measure Stepper Bar */}
            <div className="flex flex-wrap items-center gap-1 pt-1">
              {Array.from({ length: midiSnap.totalMeasures }, (_, i) => i + 1).map((m) => {
                const inLoop =
                  midiSnap.loopEnabled &&
                  m >= midiSnap.loopStartMeasure &&
                  m <= midiSnap.loopEndMeasure;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => musikaMidiEngine.seekToMeasure(m)}
                    className={`w-8 h-7 text-xs font-mono font-bold rounded-md transition-colors cursor-pointer tabular-nums ${
                      midiSnap.currentMeasure === m
                        ? 'bg-sky-600 text-white'
                        : inLoop
                          ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transport + Tempo + Transpose + Loop Controls */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="midi-play-btn"
                onClick={() =>
                  midiSnap.isPlaying ? musikaMidiEngine.pause() : void musikaMidiEngine.play()
                }
                disabled={midiSnap.isPreloading}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white cursor-pointer disabled:opacity-60"
              >
                {midiSnap.isPreloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : midiSnap.isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>
                  {midiSnap.isPreloading
                    ? t('soundLibrary.midi.preloading')
                    : midiSnap.isPlaying
                      ? t('falling.pause')
                      : t('lab.play')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => musikaMidiEngine.stop()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>{t('lab.stop')}</span>
              </button>

              <button
                type="button"
                data-testid="midi-loop-toggle"
                onClick={() => musikaMidiEngine.setLoopEnabled(!midiSnap.loopEnabled)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                  midiSnap.loopEnabled
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>
                  {t('soundLibrary.midi.loopRange', {
                    a: midiSnap.loopStartMeasure,
                    b: midiSnap.loopEndMeasure,
                  })}
                </span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                  <span>{t('soundLibrary.midi.tempo')}</span>
                  <span>
                    {midiSnap.bpm} BPM ({Math.round((midiSnap.bpm / midiSnap.originalBpm) * 100)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min={48}
                  max={180}
                  value={midiSnap.bpm}
                  onChange={(e) => musikaMidiEngine.setBpm(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                  <span>{t('soundLibrary.midi.transpose')}</span>
                  <span data-testid="midi-transpose-val">
                    {midiSnap.transposeSemitones > 0
                      ? `+${midiSnap.transposeSemitones}`
                      : midiSnap.transposeSemitones}{' '}
                    st
                  </span>
                </div>
                <input
                  type="range"
                  data-testid="midi-transpose-slider"
                  min={-12}
                  max={12}
                  value={midiSnap.transposeSemitones}
                  onChange={(e) => musikaMidiEngine.setTranspose(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Educational Fragments quick loop */}
            {selectedWork.fragments.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t('soundLibrary.classical.fragmentsHeading')}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {selectedWork.fragments.map((frag) => (
                    <button
                      key={frag.id}
                      type="button"
                      onClick={() => {
                        musikaMidiEngine.setLoopRange(frag.startMeasure, frag.endMeasure, true);
                      }}
                      className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {frag.title[language]}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {frag.focusConcept[language]}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Multi-Track Mixer */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Sliders className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>{t('soundLibrary.midi.tracksMixer')}</span>
              </div>

              <div className="space-y-2">
                {midiSnap.tracks.map((tr) => (
                  <div
                    key={tr.index}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-[140px]">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {tr.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {tr.noteCount} notas · GM #{tr.gmProgram}
                      </p>
                    </div>

                    {!tr.isPercussion && (
                      <select
                        aria-label={`Instrument for ${tr.name}`}
                        value={tr.instrumentId}
                        onChange={(e) =>
                          void musikaMidiEngine.setTrackInstrument(
                            tr.index,
                            e.target.value as AudioInstrumentId
                          )
                        }
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 max-w-[180px]"
                      >
                        {melodicOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name[language]}
                          </option>
                        ))}
                      </select>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`track-mute-${tr.index}`}
                        onClick={() => musikaMidiEngine.toggleTrackMute(tr.index)}
                        className={`w-7 h-7 text-xs font-bold rounded-md cursor-pointer ${
                          tr.muted
                            ? 'bg-rose-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                        title={t('soundLibrary.midi.muteTrack')}
                      >
                        M
                      </button>
                      <button
                        type="button"
                        data-testid={`track-solo-${tr.index}`}
                        onClick={() => musikaMidiEngine.toggleTrackSolo(tr.index)}
                        className={`w-7 h-7 text-xs font-bold rounded-md cursor-pointer ${
                          tr.solo
                            ? 'bg-amber-500 text-white'
                            : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                        title={t('soundLibrary.midi.soloTrack')}
                      >
                        S
                      </button>
                      <input
                        type="range"
                        aria-label={`Volume ${tr.name}`}
                        min={0}
                        max={100}
                        value={Math.round(tr.volume * 100)}
                        onChange={(e) =>
                          musikaMidiEngine.setTrackVolume(
                            tr.index,
                            Number(e.target.value) / 100
                          )
                        }
                        className="w-20 accent-sky-600 cursor-pointer"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Independent Real Stereo Recording + MusicXML + Metadata & Licenses */}
        <div className="space-y-5">
          {/* Independent Stereo Recording Section */}
          <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t('soundLibrary.classical.realRecordingHeading')}
            </h3>

            {linkedStereoAsset ? (
              <StereoAudioPlayer asset={linkedStereoAsset} />
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" aria-hidden="true" />
                  <p>{selectedWork.audioRecording.performerNote[language]}</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenMediaManager}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('soundLibrary.classical.attachRecordingBtn')}</span>
                </button>
              </div>
            )}

            {selectedWork.pilot && selectedWork.musicXml.url && (
              <div className="space-y-2 rounded-xl border border-amber-200 dark:border-amber-800 p-3 text-xs">
                <p className="font-semibold text-amber-800 dark:text-amber-300">{language === 'eu' ? 'Berrikuspeneko zati pilotua' : language === 'en' ? 'Pilot excerpt — review pending' : 'Fragmento piloto — revisión pendiente'}</p>
                <p>{selectedWork.musicXml.note[language]}</p>
                <a className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300 underline" href={selectedWork.musicXml.url} download>MusicXML · {language === 'eu' ? 'Deskargatu' : language === 'en' ? 'Download' : 'Descargar'}</a>
              </div>
            )}
            {/* MusicXML Preview if linked */}
            {parsedXmlSummary && (
              <div className="p-3.5 rounded-xl bg-sky-50/50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                  <Music className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>MusicXML: {parsedXmlSummary.title}</span>
                </div>
                {parsedXmlSummary.notes.length > 0 && (
                  <StaffScore
                    clef={parsedXmlSummary.clef}
                    notes={parsedXmlSummary.notes.slice(0, 6)}
                    width={320}
                    height={115}
                    compact
                  />
                )}
              </div>
            )}
          </section>

          {/* Complete Work Metadata & Licenses */}
          <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t('soundLibrary.classical.metadataHeading')}
              </h3>
              <a
                href={selectedWork.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline"
              >
                <span>{selectedWork.sourceName}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('soundLibrary.classical.metaGenre')}</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">{selectedWork.genre[language]}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('soundLibrary.classical.metaKeyMeter')}</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {selectedWork.keySignature} · {selectedWork.timeSignature.numerator}/{selectedWork.timeSignature.denominator}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('soundLibrary.classical.metaDuration')}</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {selectedWork.durationLabel} ({selectedWork.totalMeasures} cc.)
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('soundLibrary.classical.metaDifficulty')}</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                  {selectedWork.difficulty}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500 dark:text-slate-400">{t('soundLibrary.classical.metaConcepts')}</dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-0.5">
                  {selectedWork.concepts.map((c) => c[language]).join(' · ')}
                </dd>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                <dt className="font-semibold text-slate-700 dark:text-slate-300">
                  {t('soundLibrary.classical.metaLicenses')}
                </dt>
                <dd className="text-slate-600 dark:text-slate-400">
                  • {t('soundLibrary.classical.licComp')}: {selectedWork.licenses.composition}
                </dd>
                <dd className="text-slate-600 dark:text-slate-400">
                  • {t('soundLibrary.classical.licEd')}: {selectedWork.licenses.edition}
                </dd>
                <dd className="text-slate-600 dark:text-slate-400">
                  • {t('soundLibrary.classical.licRec')}: {selectedWork.licenses.recording}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
};
