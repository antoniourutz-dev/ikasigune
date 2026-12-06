import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Music,
  Play,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  getCatalogEntry,
  musikaAudioEngine,
  SOUND_CATALOG,
  type AudioEngineSnapshot,
  type AudioInstrumentId,
  type InstrumentFamilyKey,
} from '../../audio/audioEngine';
import { midiNumberToMusicalNote } from '../../audio/MusikaMidiEngine';
import { formatNoteName } from '../../music/theory';
import type { StoredInstrumentManifest } from '../../library/mediaDb';
import { useI18n } from '../../i18n';
import { getInstrumentAudit } from '../../library/musicSourceRegistry';

interface InstrumentBankPanelProps {
  customManifests: StoredInstrumentManifest[];
  onGoToManager: () => void;
}

const FAMILY_ORDER: ('all' | InstrumentFamilyKey)[] = [
  'all',
  'strings',
  'woodwind',
  'brass',
  'percussion',
  'keyboard',
  'traditional',
];

export const InstrumentBankPanel: React.FC<InstrumentBankPanelProps> = ({
  customManifests,
  onGoToManager,
}) => {
  const { t, language, notation } = useI18n();
  const [family, setFamily] = useState<'all' | InstrumentFamilyKey>('all');
  const [selectedId, setSelectedId] = useState<AudioInstrumentId>('piano');
  const [dynamicVel, setDynamicVel] = useState<36 | 88 | 122>(88);
  const [snap, setSnap] = useState<AudioEngineSnapshot>(() =>
    musikaAudioEngine.getSnapshot()
  );

  useEffect(() => {
    return musikaAudioEngine.subscribe(setSnap);
  }, []);

  const filtered = useMemo(
    () =>
      family === 'all'
        ? SOUND_CATALOG
        : SOUND_CATALOG.filter((e) => e.family === family),
    [family]
  );

  const selected = getCatalogEntry(selectedId);
  const audit = getInstrumentAudit(selectedId);
  const originLabel = audit?.origin === 'general_midi_sample_bank'
    ? { es: 'Banco General MIDI (timbre aproximado)', eu: 'General MIDI bankua (hurbileko tinbrea)', en: 'General MIDI bank (approximate timbre)' }
    : audit?.origin === 'unavailable'
      ? { es: 'Muestras no disponibles', eu: 'Laginak ez daude erabilgarri', en: 'Samples unavailable' }
      : { es: 'Instrumento muestreado', eu: 'Lagin bidezko instrumentua', en: 'Sampled instrument' };
  const runtime = snap.instruments[selectedId];
  const isUnavailable = selected.availability === 'unavailable';
  const isDrums = selected.driver === 'DrumMachine';

  const availableCount = SOUND_CATALOG.filter((i) => i.availability === 'available').length;
  const publishedCustom = customManifests.filter((m) => m.published);

  const familyLabel = (fam: 'all' | InstrumentFamilyKey): string => {
    const map: Record<'all' | InstrumentFamilyKey, string> = {
      all: t('soundLibrary.families.all'),
      strings: t('soundLibrary.families.strings'),
      woodwind: t('soundLibrary.families.woodwind'),
      brass: t('soundLibrary.families.brass'),
      percussion: t('soundLibrary.families.percussion'),
      keyboard: t('soundLibrary.families.keyboard'),
      traditional: t('soundLibrary.families.traditional'),
    };
    return map[fam];
  };

  const playSingleReference = async () => {
    if (isUnavailable) return;
    if (isDrums) {
      await musikaAudioEngine.playDrum('snare');
      return;
    }
    const refNote = midiNumberToMusicalNote(selected.referenceMidi);
    await musikaAudioEngine.playNote(refNote, {
      instrument: selectedId,
      velocity: dynamicVel,
      duration: '2n',
    });
  };

  const playRegisterScale = async () => {
    if (isUnavailable || isDrums) return;
    const baseMidi = Math.max(
      selected.minMidi,
      Math.min(selected.maxMidi - 12, selected.referenceMidi - (selected.referenceMidi % 12))
    );
    const intervals = [0, 2, 4, 5, 7, 9, 11, 12];
    const scaleNotes = intervals.map((st) => midiNumberToMusicalNote(baseMidi + st));
    await musikaAudioEngine.playScale(scaleNotes, 108, {
      instrument: selectedId,
      velocity: dynamicVel,
      ascendingAndDescending: true,
    });
  };

  const playShortMelody = async () => {
    if (isUnavailable) return;
    if (isDrums) {
      await musikaAudioEngine.playDrum('kick');
      window.setTimeout(() => void musikaAudioEngine.playDrum('hihat'), 220);
      window.setTimeout(() => void musikaAudioEngine.playDrum('snare'), 440);
      window.setTimeout(() => void musikaAudioEngine.playDrum('hihat'), 660);
      return;
    }
    const baseMidi = Math.max(
      selected.minMidi,
      Math.min(selected.maxMidi - 9, selected.referenceMidi)
    );
    const motif = [0, 2, 4, 7, 4, 2, 0].map((st) => midiNumberToMusicalNote(baseMidi + st));
    await musikaAudioEngine.playSequence(motif, 340, selectedId, {
      velocity: dynamicVel,
    });
  };

  const playIntensityComparison = async () => {
    if (isUnavailable || isDrums) return;
    const refNote = midiNumberToMusicalNote(selected.referenceMidi);
    const inst = await musikaAudioEngine.preloadInstrument(selectedId);
    if (!inst) return;
    await musikaAudioEngine.playNote(refNote, {
      instrument: selectedId,
      velocity: 36,
      duration: 0.45,
    });
    window.setTimeout(() => {
      void musikaAudioEngine.playNote(refNote, {
        instrument: selectedId,
        velocity: 84,
        duration: 0.45,
      });
    }, 520);
    window.setTimeout(() => {
      void musikaAudioEngine.playNote(refNote, {
        instrument: selectedId,
        velocity: 124,
        duration: 0.7,
      });
    }, 1040);
  };

  return (
    <div className="space-y-6" data-testid="instrument-bank-panel">
      {/* Header & Family Filter */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {t('soundLibrary.instruments.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              {t('soundLibrary.instruments.subtitle', {
                total: SOUND_CATALOG.length,
                available: availableCount,
                pending: SOUND_CATALOG.length - availableCount,
              })}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
              {t('soundLibrary.instruments.loadedRam', { count: snap.loadedInstrumentCount })}
            </span>
          </div>
        </div>

        {/* Family tabs */}
        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          {FAMILY_ORDER.map((fam) => {
            const count =
              fam === 'all'
                ? SOUND_CATALOG.length
                : SOUND_CATALOG.filter((e) => e.family === fam).length;
            return (
              <button
                key={fam}
                type="button"
                onClick={() => setFamily(fam)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  family === fam
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {familyLabel(fam)} ({count})
              </button>
            );
          })}
        </div>

        {/* Audition Stage for Selected Instrument */}
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  {familyLabel(selected.family)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  MIDI {selected.minMidi}–{selected.maxMidi} ({formatNoteName(midiNumberToMusicalNote(selected.referenceMidi), notation, true)} · {selected.referenceFrequencyHz.toFixed(2)} Hz)
                </span>
                <span aria-hidden="true">·</span>
                <span className={audit?.sourceReview === 'open' ? 'font-semibold text-emerald-700 dark:text-emerald-400' : 'font-semibold text-amber-700 dark:text-amber-400'}>
                  {selected.license}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {selected.name[language]}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selected.sampleDescriptor} · {selected.author}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{originLabel[language]} · {language === 'eu' ? 'Entzumen bidezko kalitate-proba egiteko' : language === 'en' ? 'Listening QA pending' : 'Calidad sonora pendiente de prueba auditiva'}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={selected.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-400 hover:bg-white dark:hover:bg-slate-900"
              >
                <span>{selected.sourceName}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              {!isUnavailable && runtime?.status === 'ready' && (
                <button
                  type="button"
                  onClick={() => musikaAudioEngine.evictInstrument(selectedId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('soundLibrary.instruments.releaseRam')}</span>
                </button>
              )}
            </div>
          </div>

          {isUnavailable ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs"
            >
              <div className="flex items-start gap-2.5 max-w-2xl">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <p className="font-bold">{t('lab.audioLab.unavailableBannerTitle')}</p>
                  <p className="mt-0.5">{selected.unavailableReason?.[language]}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoToManager}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                {t('soundLibrary.instruments.importInManager')}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="bank-play-note"
                  onClick={playSingleReference}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('soundLibrary.instruments.playNote')}</span>
                </button>

                {!isDrums && (
                  <>
                    <button
                      type="button"
                      onClick={playRegisterScale}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      <span>{t('soundLibrary.instruments.playScale')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={playShortMelody}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Music className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                      <span>{t('soundLibrary.instruments.playMelody')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={playIntensityComparison}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>{t('soundLibrary.instruments.playDynamics')}</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => musikaAudioEngine.stopAll()}
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
                >
                  <Square className="w-3 h-3" aria-hidden="true" />
                  <span>{t('lab.stop')}</span>
                </button>
              </div>

              {/* Velocity selector */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {t('soundLibrary.instruments.intensityLabel')}:
                </span>
                {([
                  { v: 36 as const, label: 'pp' },
                  { v: 88 as const, label: 'mf' },
                  { v: 122 as const, label: 'ff' },
                ]).map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setDynamicVel(opt.v)}
                    className={`px-2 py-1 rounded-md font-mono font-bold cursor-pointer ${
                      dynamicVel === opt.v
                        ? 'bg-sky-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 40-Instrument Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((item) => {
            const st = snap.instruments[item.id];
            const isSel = selectedId === item.id;
            const unavail = item.availability === 'unavailable';
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`bank-inst-${item.id}`}
                onClick={() => {
                  musikaAudioEngine.stopAll();
                  setSelectedId(item.id);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  isSel
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 ring-1 ring-sky-500/40'
                    : unavail
                      ? 'border-amber-200/80 dark:border-amber-900/50 bg-amber-50/30 dark:bg-amber-950/10 hover:border-amber-400'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.name[language]}
                  </p>
                  {st?.status === 'ready' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  ) : st?.status === 'loading' ? (
                    <Loader2 className="w-4 h-4 text-sky-600 animate-spin shrink-0" aria-hidden="true" />
                  ) : unavail ? (
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{familyLabel(item.family)}</span>
                  <span className="font-mono tabular-nums">
                    MIDI {item.minMidi}–{item.maxMidi}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800">
                  {unavail ? (
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {t('soundLibrary.instruments.pendingBank')}
                    </span>
                  ) : (
                    <>
                      <span className="truncate text-slate-500 dark:text-slate-400">
                        {item.driver}
                      </span>
                      <span
                        className={`font-semibold shrink-0 tabular-nums ${
                          st?.status === 'ready'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : st?.status === 'loading'
                              ? 'text-sky-700 dark:text-sky-400'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {st?.status === 'ready'
                          ? t('lab.audioLab.statusReady')
                          : st?.status === 'loading'
                            ? t('lab.audioLab.statusLoading', { pct: st.progress })
                            : item.supportsDynamicLayers
                              ? 'Multi-vel.'
                              : t('lab.audioLab.statusIdle')}
                      </span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Published JSON Instrument Manifests */}
        {publishedCustom.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t('soundLibrary.instruments.customManifestsHeading')} ({publishedCustom.length})
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {publishedCustom.map((cm) => (
                <div
                  key={cm.id}
                  className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-1 text-xs"
                >
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    {cm.manifest.name}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    {familyLabel(cm.manifest.family)} · {Object.keys(cm.manifest.samples).length} muestras · {cm.manifest.license}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 truncate">
                    {cm.manifest.author}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
