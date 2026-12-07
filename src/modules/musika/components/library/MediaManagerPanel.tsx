import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  Eye,
  EyeOff,
  FileAudio,
  FileCode2,
  FileMusic,
  HardDrive,
  Play,
  Plus,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  deleteInstrumentManifest,
  deleteMediaAsset,
  findDuplicateByHash,
  formatBytesHuman,
  saveInstrumentManifest,
  saveMediaAsset,
  type AssociatedActivity,
  type MediaCategory,
  type MediaFragmentMarker,
  type StoredInstrumentManifest,
  type StoredMediaAsset,
} from '../../library/mediaDb';
import {
  computeContentHash,
  isSafeHttpsUrl,
  parseMusicXmlSummary,
  validateInstrumentManifestJson,
  validateMediaFile,
} from '../../library/mediaValidators';
import { CLASSICAL_WORKS } from '../../library/classicalCatalog';
import { ENVIRONMENTAL_SOUND_CATALOG } from '../../library/environmentalCatalog';
import { musikaAudioEngine, type AudioEngineSnapshot } from '../../audio/audioEngine';
import { musikaMidiEngine } from '../../audio/MusikaMidiEngine';
import { StereoAudioPlayer } from './StereoAudioPlayer';
import { StaffScore } from '../notation/StaffScore';
import { useI18n } from '../../i18n';

interface MediaManagerPanelProps {
  mediaAssets: StoredMediaAsset[];
  customManifests: StoredInstrumentManifest[];
  onRefreshStorage: () => Promise<void>;
}

const CATEGORIES: MediaCategory[] = [
  'classical_recording',
  'classical_midi',
  'classical_score',
  'environmental',
  'instrument_sample',
  'educational',
];

const ACTIVITIES: AssociatedActivity[] = [
  'instrument_bank',
  'classical_library',
  'listening_lab',
  'environmental_bank',
  'ear_training',
];

const SAMPLE_MANIFEST_JSON = JSON.stringify(
  {
    id: 'txistu_cc0_custom',
    name: 'Txistu Tradicional (Banco CC0)',
    family: 'traditional',
    author: 'Euskal Herriko Musika Eskola (Plantilla CC0)',
    sourceUrl: 'https://freepats.zenvoid.org/',
    license: 'CC0 1.0',
    samples: {
      F5: 'https://freepats.zenvoid.org/example-txistu-F5.ogg',
      G5: 'https://freepats.zenvoid.org/example-txistu-G5.ogg',
      A5: 'https://freepats.zenvoid.org/example-txistu-A5.ogg',
    },
  },
  null,
  2
);

export const MediaManagerPanel: React.FC<MediaManagerPanelProps> = ({
  mediaAssets,
  customManifests,
  onRefreshStorage,
}) => {
  const { t, language } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Audio engine performance snapshot
  const [audioSnap, setAudioSnap] = useState<AudioEngineSnapshot>(() =>
    musikaAudioEngine.getSnapshot()
  );

  // Upload form state
  const [pendingFile, setPendingFile] = useState<{
    fileName: string;
    bytes: Uint8Array;
    kind: 'audio' | 'midi' | 'musicxml';
    format: 'wav' | 'mp3' | 'ogg' | 'midi' | 'musicxml';
    contentHash: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [duplicateAsset, setDuplicateAsset] = useState<StoredMediaAsset | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MediaCategory>('classical_recording');
  const [tagsText, setTagsText] = useState('');
  const [author, setAuthor] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [license, setLicense] = useState('CC0 1.0');
  const [linkedTargetId, setLinkedTargetId] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<AssociatedActivity[]>([
    'classical_library',
  ]);
  const [publishedOnSave, setPublishedOnSave] = useState(true);

  // JSON Instrument Manifest importer state
  const [manifestJson, setManifestJson] = useState('');
  const [manifestErrors, setManifestErrors] = useState<string[]>([]);
  const [manifestSuccess, setManifestSuccess] = useState<string | null>(null);

  // Preview & fragment editor state
  const [previewAssetId, setPreviewAssetId] = useState<string | null>(null);
  const [fragLabel, setFragLabel] = useState('');
  const [fragStart, setFragStart] = useState('0');
  const [fragEnd, setFragEnd] = useState('10');
  const [midiPreviewPlaying, setMidiPreviewPlaying] = useState(false);

  useEffect(() => {
    const unsub = musikaAudioEngine.subscribe(setAudioSnap);
    return unsub;
  }, []);

  const totalStorageBytes = useMemo(
    () => mediaAssets.reduce((sum, a) => sum + a.sizeBytes, 0),
    [mediaAssets]
  );

  const previewAsset = useMemo(
    () => mediaAssets.find((a) => a.id === previewAssetId) ?? null,
    [mediaAssets, previewAssetId]
  );

  const parsedXmlPreview = useMemo(() => {
    if (!previewAsset || previewAsset.kind !== 'musicxml') return null;
    const text = new TextDecoder('utf-8', { fatal: false }).decode(previewAsset.bytes);
    return parseMusicXmlSummary(text);
  }, [previewAsset]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    setDuplicateAsset(null);
    setPendingFile(null);

    const file = e.target.files?.[0];
    if (!file) return;

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const validation = validateMediaFile(file.name, bytes);

    if (!validation.valid || !validation.kind || !validation.format) {
      setUploadError(validation.error ?? t('soundLibrary.manager.invalidFile'));
      return;
    }

    const contentHash = computeContentHash(bytes);
    const existing = await findDuplicateByHash(contentHash);
    if (existing) {
      setDuplicateAsset(existing);
      setUploadError(
        `${t('soundLibrary.manager.duplicateDetected')}: "${existing.title}" (${existing.fileName})`
      );
      return;
    }

    setPendingFile({
      fileName: file.name,
      bytes,
      kind: validation.kind,
      format: validation.format,
      contentHash,
    });
    setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    if (validation.kind === 'midi') {
      setCategory('classical_midi');
      setSelectedActivities(['classical_library', 'listening_lab']);
    } else if (validation.kind === 'musicxml') {
      setCategory('classical_score');
      setSelectedActivities(['classical_library']);
    } else {
      setCategory('classical_recording');
      setSelectedActivities(['classical_library', 'listening_lab']);
    }
  };

  const toggleActivity = (act: AssociatedActivity) => {
    setSelectedActivities((prev) =>
      prev.includes(act) ? prev.filter((a) => a !== act) : [...prev, act]
    );
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFile) return;

    const trimmedSourceUrl = sourceUrl.trim();
    if (trimmedSourceUrl && !isSafeHttpsUrl(trimmedSourceUrl)) {
      setUploadError('La URL de origen debe comenzar por https:// (p. ej. https://commons.wikimedia.org/...).');
      return;
    }

    const cleanTitle = title.trim() || pendingFile.fileName;
    const cleanLicense = license.trim() || 'CC0 1.0';
    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const asset: StoredMediaAsset = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fileName: pendingFile.fileName,
      title: cleanTitle,
      kind: pendingFile.kind,
      format: pendingFile.format,
      sizeBytes: pendingFile.bytes.byteLength,
      contentHash: pendingFile.contentHash,
      category,
      tags,
      author: author.trim() || 'Desconocido',
      sourceUrl: trimmedSourceUrl,
      license: cleanLicense,
      linkedTargetId: linkedTargetId || undefined,
      activities: selectedActivities,
      fragments: [],
      published: publishedOnSave,
      createdAt: Date.now(),
      bytes: pendingFile.bytes.buffer.slice(
        pendingFile.bytes.byteOffset,
        pendingFile.bytes.byteOffset + pendingFile.bytes.byteLength
      ) as ArrayBuffer,
    };

    await saveMediaAsset(asset);
    await onRefreshStorage();

    setPendingFile(null);
    setTitle('');
    setTagsText('');
    setAuthor('');
    setSourceUrl('');
    setLinkedTargetId('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setUploadSuccess(t('soundLibrary.manager.savedSuccess'));
    setPreviewAssetId(asset.id);
  };

  const handleImportManifest = async () => {
    setManifestErrors([]);
    setManifestSuccess(null);
    const res = validateInstrumentManifestJson(manifestJson);
    if (!res.valid || !res.manifest) {
      setManifestErrors(res.errors);
      return;
    }

    const entry: StoredInstrumentManifest = {
      id: `manifest-${res.manifest.id}-${Date.now()}`,
      manifest: res.manifest,
      published: true,
      createdAt: Date.now(),
    };

    await saveInstrumentManifest(entry);
    await onRefreshStorage();
    setManifestJson('');
    setManifestSuccess(t('soundLibrary.manager.manifestSaved'));
  };

  const handleTogglePublishAsset = async (asset: StoredMediaAsset) => {
    await saveMediaAsset({ ...asset, published: !asset.published });
    await onRefreshStorage();
  };

  const handleDeleteAsset = async (id: string) => {
    if (previewAssetId === id) {
      musikaMidiEngine.stop();
      setMidiPreviewPlaying(false);
      setPreviewAssetId(null);
    }
    await deleteMediaAsset(id);
    await onRefreshStorage();
  };

  const handleAddFragment = async () => {
    if (!previewAsset) return;
    const s = Math.max(0, Number(fragStart) || 0);
    const e = Math.max(s + 1, Number(fragEnd) || s + 5);
    const marker: MediaFragmentMarker = {
      id: `frag-${Date.now()}`,
      label: fragLabel.trim() || `${s}s – ${e}s`,
      startSec: s,
      endSec: e,
    };
    await saveMediaAsset({
      ...previewAsset,
      fragments: [...previewAsset.fragments, marker],
    });
    await onRefreshStorage();
    setFragLabel('');
  };

  const handleRemoveFragment = async (fragId: string) => {
    if (!previewAsset) return;
    await saveMediaAsset({
      ...previewAsset,
      fragments: previewAsset.fragments.filter((f) => f.id !== fragId),
    });
    await onRefreshStorage();
  };

  const handlePreviewMidiToggle = async (asset: StoredMediaAsset) => {
    if (midiPreviewPlaying) {
      musikaMidiEngine.stop();
      setMidiPreviewPlaying(false);
      return;
    }
    try {
      musikaMidiEngine.loadMidiBytes(new Uint8Array(asset.bytes), { title: asset.title });
      await musikaMidiEngine.play();
      setMidiPreviewPlaying(true);
    } catch {
      setMidiPreviewPlaying(false);
    }
  };

  const handleTogglePublishManifest = async (item: StoredInstrumentManifest) => {
    await saveInstrumentManifest({ ...item, published: !item.published });
    await onRefreshStorage();
  };

  const handleDeleteManifest = async (id: string) => {
    await deleteInstrumentManifest(id);
    await onRefreshStorage();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          {t('soundLibrary.manager.title')}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t('soundLibrary.manager.subtitle')}
        </p>
      </div>

      {/* Performance, Cache & Polyphony Monitor */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {t('soundLibrary.manager.performanceTitle')}
            </h3>
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t('soundLibrary.manager.storageArchitectureNote')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('soundLibrary.manager.ramInstrumentsLabel')}</span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {audioSnap.loadedInstrumentCount}
              </span>
              <button
                type="button"
                onClick={() => musikaAudioEngine.clearSampleCache()}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
              >
                {t('soundLibrary.manager.clearCacheBtn')}
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>{t('soundLibrary.manager.polyphonyLabel')}</span>
              <span className="tabular-nums font-bold text-sky-700 dark:text-sky-400">
                {audioSnap.maxPolyphony}
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              step={4}
              value={audioSnap.maxPolyphony}
              onChange={(e) => musikaAudioEngine.setMaxPolyphony(Number(e.target.value))}
              aria-label={t('soundLibrary.manager.polyphonyLabel')}
              className="mt-2.5 w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('soundLibrary.manager.indexedDbLabel')}</span>
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {mediaAssets.length} · {formatBytesHuman(totalStorageBytes)}
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Intake: File Upload + JSON Manifest Importer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload WAV / MP3 / OGG / MIDI / MusicXML */}
        <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {t('soundLibrary.manager.uploadHeading')}
            </h3>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t('soundLibrary.manager.uploadFormatsHint')}
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".wav,.mp3,.ogg,.oga,.mid,.midi,.musicxml,.xml"
            onChange={handleFileChange}
            className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-600 file:text-white hover:file:bg-sky-700 file:cursor-pointer"
          />

          {uploadError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div>{uploadError}</div>
                {duplicateAsset && (
                  <button
                    type="button"
                    onClick={() => setPreviewAssetId(duplicateAsset.id)}
                    className="mt-1 underline font-semibold cursor-pointer"
                  >
                    {t('soundLibrary.manager.inspectExisting')}
                  </button>
                )}
              </div>
            </div>
          )}

          {uploadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {pendingFile && (
            <form onSubmit={handleSaveAsset} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200">
                <span className="font-semibold">
                  {pendingFile.fileName} ({pendingFile.format.toUpperCase()} ·{' '}
                  {formatBytesHuman(pendingFile.bytes.byteLength)})
                </span>
                <span className="font-mono text-[10px]">#{pendingFile.contentHash.slice(0, 10)}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {t('soundLibrary.manager.fieldTitle')}
                  </span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {t('soundLibrary.manager.fieldCategory')}
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MediaCategory)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t(`soundLibrary.manager.cat.${c}`)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {t('soundLibrary.manager.fieldAuthor')}
                  </span>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Intérprete / Autor"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {t('soundLibrary.manager.fieldLicense')}
                  </span>
                  <input
                    type="text"
                    required
                    value={license}
                    onChange={(e) => setLicense(e.target.value)}
                    placeholder="CC0 1.0, CC-BY 4.0, Public Domain"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {t('soundLibrary.manager.fieldTags')}
                  </span>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="barroco, piano, 3/4"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {t('soundLibrary.manager.fieldLinkTarget')}
                  </span>
                  <select
                    value={linkedTargetId}
                    onChange={(e) => setLinkedTargetId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    <option value="">{t('soundLibrary.manager.noLinkTarget')}</option>
                    <optgroup label={t('soundLibrary.tabs.classical')}>
                      {CLASSICAL_WORKS.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.title[language]} — {w.composer}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={t('soundLibrary.tabs.environmental')}>
                      {ENVIRONMENTAL_SOUND_CATALOG.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.name[language]}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {t('soundLibrary.manager.fieldSourceUrl')}
                </span>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://commons.wikimedia.org/..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </label>

              {/* Associated Activities */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('soundLibrary.manager.fieldActivities')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ACTIVITIES.map((act) => {
                    const active = selectedActivities.includes(act);
                    return (
                      <button
                        key={act}
                        type="button"
                        onClick={() => toggleActivity(act)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-sky-700 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {t(`soundLibrary.manager.act.${act}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishedOnSave}
                    onChange={(e) => setPublishedOnSave(e.target.checked)}
                    className="rounded accent-sky-600"
                  />
                  <span>{t('soundLibrary.manager.publishImmediately')}</span>
                </label>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {t('soundLibrary.manager.saveAssetBtn')}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* JSON Instrument Bank Manifest Importer */}
        <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {t('soundLibrary.manager.manifestHeading')}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setManifestJson(SAMPLE_MANIFEST_JSON);
                setManifestErrors([]);
                setManifestSuccess(null);
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:border-indigo-400 cursor-pointer"
            >
              {t('soundLibrary.manager.loadTemplateBtn')}
            </button>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t('soundLibrary.manager.manifestHint')}
          </p>

          <textarea
            rows={7}
            value={manifestJson}
            onChange={(e) => setManifestJson(e.target.value)}
            placeholder='{"id":"...", "name":"...", "family":"traditional", "author":"...", "sourceUrl":"https://...", "license":"CC0 1.0", "samples":{"C4":"https://..."}}'
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-slate-200"
          />

          {manifestErrors.length > 0 && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 space-y-1">
              {manifestErrors.map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
            </div>
          )}

          {manifestSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{manifestSuccess}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleImportManifest}
            className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            {t('soundLibrary.manager.importManifestBtn')}
          </button>

          {customManifests.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t('soundLibrary.instruments.customManifestsHeading')} ({customManifests.length})
              </h4>
              {customManifests.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.manifest.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.manifest.family} · {item.manifest.license} ·{' '}
                      {Object.keys(item.manifest.samples).length} samples
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePublishManifest(item)}
                      title={
                        item.published
                          ? t('soundLibrary.manager.unpublish')
                          : t('soundLibrary.manager.publish')
                      }
                      className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                        item.published
                          ? 'border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {item.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteManifest(item.id)}
                      aria-label="Delete manifest"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Stored Media Inventory & Preview */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          {t('soundLibrary.manager.inventoryHeading')} ({mediaAssets.length})
        </h3>

        {mediaAssets.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            {t('soundLibrary.manager.inventoryEmpty')}
          </p>
        ) : (
          <div className="space-y-2.5">
            {mediaAssets.map((asset) => {
              const Icon =
                asset.kind === 'audio'
                  ? FileAudio
                  : asset.kind === 'midi'
                    ? FileMusic
                    : FileCode2;
              const isSelected = previewAssetId === asset.id;

              return (
                <div
                  key={asset.id}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-sky-400 bg-sky-50/40 dark:bg-sky-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {asset.title}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {asset.format}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              asset.published
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {asset.published
                              ? t('soundLibrary.manager.statusPublished')
                              : t('soundLibrary.manager.statusDraft')}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {formatBytesHuman(asset.sizeBytes)} · {asset.author} · {asset.license}
                          {asset.tags.length > 0 ? ` · #${asset.tags.join(' #')}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          musikaMidiEngine.stop();
                          setMidiPreviewPlaying(false);
                          setPreviewAssetId(isSelected ? null : asset.id);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                      >
                        {t('soundLibrary.manager.previewBtn')}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePublishAsset(asset)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400 cursor-pointer"
                        title={
                          asset.published
                            ? t('soundLibrary.manager.unpublish')
                            : t('soundLibrary.manager.publish')
                        }
                      >
                        {asset.published ? (
                          <Eye className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAsset(asset.id)}
                        aria-label="Delete asset"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Preview + Fragment Editor */}
                  {isSelected && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                      {asset.kind === 'audio' && (
                        <>
                          <StereoAudioPlayer asset={asset} />
                          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              {t('soundLibrary.manager.fragmentsHeading')}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={fragLabel}
                                onChange={(e) => setFragLabel(e.target.value)}
                                placeholder={t('soundLibrary.manager.fragmentLabelPlaceholder')}
                                className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                              />
                              <input
                                type="number"
                                min={0}
                                step={1}
                                value={fragStart}
                                onChange={(e) => setFragStart(e.target.value)}
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums"
                                aria-label="Start seconds"
                              />
                              <span className="text-xs text-slate-500 dark:text-slate-400">–</span>
                              <input
                                type="number"
                                min={1}
                                step={1}
                                value={fragEnd}
                                onChange={(e) => setFragEnd(e.target.value)}
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs tabular-nums"
                                aria-label="End seconds"
                              />
                              <button
                                type="button"
                                onClick={handleAddFragment}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{t('soundLibrary.manager.addFragmentBtn')}</span>
                              </button>
                            </div>
                            {asset.fragments.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {asset.fragments.map((f) => (
                                  <span
                                    key={f.id}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
                                  >
                                    <span>
                                      {f.label} ({f.startSec}s–{f.endSec}s)
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveFragment(f.id)}
                                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                      aria-label="Remove fragment"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </>
                      )}

                      {asset.kind === 'midi' && (
                        <div className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {t('soundLibrary.originMidiPerformance')} · {asset.fileName}
                          </span>
                          <button
                            type="button"
                            onClick={() => handlePreviewMidiToggle(asset)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
                          >
                            {midiPreviewPlaying ? (
                              <>
                                <Square className="w-3.5 h-3.5" />
                                <span>{t('lab.stop')}</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" />
                                <span>{t('lab.play')}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {asset.kind === 'musicxml' && parsedXmlPreview && (
                        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                          <div className="text-xs text-slate-700 dark:text-slate-300">
                            <strong>{parsedXmlPreview.title}</strong> · {parsedXmlPreview.composer} ·{' '}
                            {parsedXmlPreview.timeSignature} · {parsedXmlPreview.noteCount} notas
                          </div>
                          {parsedXmlPreview.notes.length > 0 && (
                            <StaffScore
                              clef={parsedXmlPreview.clef}
                              notes={parsedXmlPreview.notes}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
