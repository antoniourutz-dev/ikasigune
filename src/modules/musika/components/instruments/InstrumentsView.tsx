import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Layers, Piano, Volume2 } from 'lucide-react';
import { INSTRUMENT_CATALOG, type InstrumentFamily } from '../../data/curriculum';
import { audioEngine, getCatalogEntry } from '../../audio/audioEngine';
import { VirtualPiano } from './VirtualPiano';
import { OrkestraStudio } from '../studios/OrkestraStudio';
import { InteractivePianoStudio } from '../studios/InteractivePianoStudio';
import { useI18n } from '../../i18n';
import type { Language } from '../../types/music';
import type { InteractivePianoSong } from '../../logic/interactivePianoLogic';

export type InstrumentsTabId = 'orkestra' | 'piano' | 'catalog';

const TAB_LABELS: Record<
  Language,
  { orkestra: string; piano: string; catalog: string }
> = {
  es: {
    orkestra: 'Orkestra',
    piano: 'Piano interactivo',
    catalog: 'Piano libre y catálogo',
  },
  eu: {
    orkestra: 'Orkestra',
    piano: 'Piano interaktiboa',
    catalog: 'Piano librea eta katalogoa',
  },
  en: {
    orkestra: 'Orkestra',
    piano: 'Interactive Piano',
    catalog: 'Free Piano & Catalog',
  },
};

export const InstrumentsView: React.FC<{ initialTab?: InstrumentsTabId; initialSong?: InteractivePianoSong }> = ({
  initialTab = 'orkestra', initialSong,
}) => {
  const { t, language } = useI18n();
  const [activeTab, setActiveTab] = useState<InstrumentsTabId>(initialTab);
  const [familyFilter, setFamilyFilter] = useState<'all' | InstrumentFamily>('all');
  const [unavailableNoticeId, setUnavailableNoticeId] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const switchTab = (next: InstrumentsTabId) => {
    audioEngine.stopAll();
    setActiveTab(next);
  };

  const filtered =
    familyFilter === 'all'
      ? INSTRUMENT_CATALOG
      : INSTRUMENT_CATALOG.filter((i) => i.family === familyFilter);

  const familyLabel = (fam: InstrumentFamily) => {
    switch (fam) {
      case 'strings':
        return t('instruments.familyStrings');
      case 'woodwind':
        return t('instruments.familyWoodwind');
      case 'brass':
        return t('instruments.familyBrass');
      case 'percussion':
        return t('instruments.familyPercussion');
      case 'basque':
        return t('instruments.familyBasque');
    }
  };

  const tabCopy = TAB_LABELS[language];

  return (
    <div className="space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#EBDCB8]/70 dark:border-[#2E251B]">
        <div className="space-y-0.5">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
            {t('instruments.title')}
          </h1>
          {activeTab === 'catalog' && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {t('instruments.subtitle')}
            </p>
          )}
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[#FAF3E6] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-0.5">
          <button
            type="button"
            data-testid="instruments-tab-orkestra"
            onClick={() => switchTab('orkestra')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'orkestra'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F0B469]" aria-hidden="true" />
            <span>{tabCopy.orkestra}</span>
          </button>

          <button
            type="button"
            data-testid="instruments-tab-piano"
            onClick={() => switchTab('piano')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'piano'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Piano className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F0B469]" aria-hidden="true" />
            <span>{tabCopy.piano}</span>
          </button>

          <button
            type="button"
            data-testid="instruments-tab-catalog"
            onClick={() => switchTab('catalog')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#B4691E] dark:text-[#F0B469]" aria-hidden="true" />
            <span>{tabCopy.catalog}</span>
          </button>
        </div>
      </header>

      {activeTab === 'orkestra' && <OrkestraStudio />}
      {activeTab === 'piano' && <InteractivePianoStudio key={initialSong?.id ?? 'default'} initialSong={initialSong} />}

      {activeTab === 'catalog' && (
        <div className="space-y-10">
          <VirtualPiano />

          {/* Educational Instrument Catalog */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {t('instruments.catalogTitle')}
              </h2>

              <div className="inline-flex flex-wrap rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                {([
                  { id: 'all' as const, label: t('instruments.familyAll') },
                  { id: 'strings' as const, label: t('instruments.familyStrings') },
                  { id: 'woodwind' as const, label: t('instruments.familyWoodwind') },
                  { id: 'brass' as const, label: t('instruments.familyBrass') },
                  { id: 'percussion' as const, label: t('instruments.familyPercussion') },
                  { id: 'basque' as const, label: t('instruments.familyBasque') },
                ]).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFamilyFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      familyFilter === tab.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((inst) => {
                const catalogAudio = inst.audioInstrument
                  ? getCatalogEntry(inst.audioInstrument)
                  : null;
                const hasRealRecording =
                  catalogAudio !== null && catalogAudio.availability === 'available';

                return (
                  <article
                    key={inst.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-sky-700 dark:text-sky-400">
                          {familyLabel(inst.family)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{inst.rangeText}</span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {inst.name[language]}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {inst.description[language]}
                      </p>

                      <dl className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                        <div className="flex gap-2">
                          <dt className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                            {t('instruments.originLabel')}:
                          </dt>
                          <dd className="text-slate-600 dark:text-slate-400">
                            {inst.origin[language]}
                          </dd>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {inst.characteristics[language]}
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-2">
                      {hasRealRecording && inst.audioInstrument ? (
                        <button
                          type="button"
                          onClick={() => {
                            setUnavailableNoticeId(null);
                            void audioEngine.playNote(
                              inst.referencePitch,
                              '2n',
                              inst.audioInstrument ?? 'piano'
                            );
                          }}
                          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                          <span>{t('instruments.listenPitchRange')}</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setUnavailableNoticeId((prev) =>
                                prev === inst.id ? null : inst.id
                              )
                            }
                            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 transition-colors cursor-pointer"
                          >
                            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{t('instruments.recordingUnavailableShort')}</span>
                          </button>
                          {unavailableNoticeId === inst.id && (
                            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                              {catalogAudio?.unavailableReason?.[language] ??
                                t('instruments.recordingUnavailableDetail')}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
