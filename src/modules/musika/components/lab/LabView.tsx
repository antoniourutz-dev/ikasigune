import React, { useEffect, useState } from 'react';
import { AudioWaveform, Drum, Grid3X3, Timer } from 'lucide-react';
import { RhythmLabStudio } from '../studios/RhythmLabStudio';
import { GridSequencer } from './GridSequencer';
import { MetronomeTool } from './MetronomeTool';
import { AudioTestLab } from './AudioTestLab';
import { audioEngine } from '../../audio/audioEngine';
import { useI18n } from '../../i18n';
import type { Language } from '../../types/music';

export type LabTabId = 'rhythmLab' | 'sequencer' | 'metronome' | 'audioLab';

const RHYTHM_TAB_LABEL: Record<Language, string> = {
  es: 'Laboratorio de ritmos',
  eu: 'Erritmo laborategia',
  en: 'Rhythm Lab',
};

export const LabView: React.FC<{ initialTab?: LabTabId }> = ({
  initialTab = 'rhythmLab',
}) => {
  const { t, language } = useI18n();
  const [activeTab, setActiveTab] = useState<LabTabId>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const switchTab = (tab: LabTabId) => {
    audioEngine.stopAll();
    setActiveTab(tab);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            {t('lab.title')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {t('lab.subtitle')}
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[#FAF3E6] dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E] p-1">
          <button
            type="button"
            data-testid="lab-tab-rhythm"
            onClick={() => switchTab('rhythmLab')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'rhythmLab'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Drum className="w-4 h-4 text-[#B4691E] dark:text-[#F0B469]" aria-hidden="true" />
            <span>{RHYTHM_TAB_LABEL[language]}</span>
          </button>

          <button
            type="button"
            data-testid="lab-tab-sequencer"
            onClick={() => switchTab('sequencer')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'sequencer'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Grid3X3 className="w-4 h-4" aria-hidden="true" />
            <span>{t('lab.tabSequencer')}</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('metronome')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'metronome'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Timer className="w-4 h-4" aria-hidden="true" />
            <span>{t('lab.tabMetronome')}</span>
          </button>
          <button
            type="button"
            data-testid="lab-tab-audio"
            onClick={() => switchTab('audioLab')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'audioLab'
                ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <AudioWaveform className="w-4 h-4" aria-hidden="true" />
            <span>{t('lab.tabAudioLab')}</span>
          </button>
        </div>
      </header>

      {activeTab === 'rhythmLab' && <RhythmLabStudio />}
      {activeTab === 'sequencer' && <GridSequencer />}
      {activeTab === 'metronome' && <MetronomeTool />}
      {activeTab === 'audioLab' && <AudioTestLab />}
    </div>
  );
};
