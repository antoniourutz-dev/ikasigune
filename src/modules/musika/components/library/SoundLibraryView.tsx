import React, { useCallback, useEffect, useState } from 'react';
import {
  FolderCog,
  Headphones,
  Library,
  Music,
  Piano,
  Trees,
} from 'lucide-react';
import {
  listInstrumentManifests,
  listMediaAssets,
  type StoredInstrumentManifest,
  type StoredMediaAsset,
} from '../../library/mediaDb';
import { CLASSICAL_WORKS } from '../../library/classicalCatalog';
import { musikaAudioEngine } from '../../audio/audioEngine';
import { musikaMidiEngine } from '../../audio/MusikaMidiEngine';
import { InstrumentBankPanel } from './InstrumentBankPanel';
import { ClassicalLibraryPanel } from './ClassicalLibraryPanel';
import { ListeningLabPanel } from './ListeningLabPanel';
import { EnvironmentalSoundBankPanel } from './EnvironmentalSoundBankPanel';
import { MediaManagerPanel } from './MediaManagerPanel';
import { useI18n } from '../../i18n';
import { RepertoireImportPanel } from './RepertoireImportPanel';
import { SharedCatalogPanel } from './SharedCatalogPanel';
import { SharedAudioPanel } from './SharedAudioPanel';
import type { ReadingPractice } from '../../library/repertoirePractice';
import type { InteractivePianoSong } from '../../logic/interactivePianoLogic';
import type { RhythmLabPreset } from '../../logic/rhythmLabLogic';

type LibraryTabId = 'instruments' | 'classical' | 'listening' | 'environmental' | 'manager' | 'repertoire' | 'shared' | 'real-audio';
interface Props {
  onPiano: (song: InteractivePianoSong)=>void;
  onReading: (practice: ReadingPractice)=>void;
  onRhythm: (preset: RhythmLabPreset)=>void;
}

export const SoundLibraryView: React.FC<Props> = ({onPiano,onReading,onRhythm}) => {
  const { t, language } = useI18n();
  const [activeTab, setActiveTab] = useState<LibraryTabId>('shared');
  const [selectedWorkId, setSelectedWorkId] = useState<string>(CLASSICAL_WORKS[0].id);
  const [mediaAssets, setMediaAssets] = useState<StoredMediaAsset[]>([]);
  const [customManifests, setCustomManifests] = useState<StoredInstrumentManifest[]>([]);

  const refreshStorage = useCallback(async () => {
    const [assets, manifests] = await Promise.all([
      listMediaAssets(),
      listInstrumentManifests(),
    ]);
    setMediaAssets(assets);
    setCustomManifests(manifests);
  }, []);

  useEffect(() => {
    void refreshStorage();
    return () => {
      musikaMidiEngine.stop();
      musikaAudioEngine.stopAll();
    };
  }, [refreshStorage]);

  const switchTab = (next: LibraryTabId) => {
    musikaMidiEngine.stop();
    musikaAudioEngine.stopAll();
    setActiveTab(next);
  };

  const tabs: {
    id: LibraryTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'shared', label: language === 'eu' ? 'Liburutegi komuna' : language === 'en' ? 'Shared library' : 'Biblioteca común', icon: Library },
    { id: 'instruments', label: t('soundLibrary.tabs.instruments'), icon: Piano },
    { id: 'real-audio', label: language === 'eu' ? 'Benetako soinuak' : language === 'en' ? 'Real sounds' : 'Sonidos reales', icon: Headphones },
    { id: 'classical', label: t('soundLibrary.tabs.classical'), icon: Music },
    { id: 'listening', label: t('soundLibrary.tabs.listening'), icon: Headphones },
    { id: 'environmental', label: t('soundLibrary.tabs.environmental'), icon: Trees },
    { id: 'repertoire', label: language === 'eu' ? 'Nire fitxategiak' : language === 'en' ? 'My files' : 'Mis archivos', icon: Library },
    { id: 'manager', label: t('soundLibrary.tabs.manager'), icon: FolderCog },
  ];

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <header className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Library className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t('soundLibrary.title')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t('soundLibrary.subtitle')}
            </p>
          </div>
        </div>
      </header>

      {/* Primary Module Tabs */}
      <div
        role="tablist"
        aria-label={t('soundLibrary.title')}
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => switchTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Panel */}
      <div>
        {activeTab === 'shared' && <SharedCatalogPanel onPiano={onPiano} onReading={onReading} onRhythm={onRhythm} />}
        {activeTab === 'real-audio' && <SharedAudioPanel />}
        {activeTab === 'instruments' && (
          <InstrumentBankPanel
            customManifests={customManifests}
            onGoToManager={() => switchTab('manager')}
          />
        )}

        {activeTab === 'classical' && (
          <ClassicalLibraryPanel
            mediaAssets={mediaAssets}
            selectedWorkId={selectedWorkId}
            onSelectWorkId={setSelectedWorkId}
            onOpenInListeningLab={(workId) => {
              setSelectedWorkId(workId);
              switchTab('listening');
            }}
            onOpenMediaManager={() => switchTab('manager')}
          />
        )}

        {activeTab === 'listening' && (
          <ListeningLabPanel
            selectedWorkId={selectedWorkId}
            onSelectWorkId={setSelectedWorkId}
          />
        )}

        {activeTab === 'environmental' && (
          <EnvironmentalSoundBankPanel
            mediaAssets={mediaAssets}
            onGoToManager={() => switchTab('manager')}
          />
        )}

        {activeTab === 'repertoire' && <RepertoireImportPanel onPiano={onPiano} onReading={onReading} onRhythm={onRhythm} />}

        {activeTab === 'manager' && (
          <MediaManagerPanel
            mediaAssets={mediaAssets}
            customManifests={customManifests}
            onRefreshStorage={refreshStorage}
          />
        )}
      </div>
    </div>
  );
};
