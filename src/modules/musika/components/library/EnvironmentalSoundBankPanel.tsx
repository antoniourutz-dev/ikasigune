import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Headphones,
  Loader2,
  Play,
  RefreshCw,
  Sparkles,
  Upload,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ENVIRONMENTAL_SOUND_CATALOG,
  getEnvironmentalCategoryLabel,
  type EnvironmentalCategory,
  type EnvironmentalSoundEntry,
  type SoundQualityDimension,
} from '../../library/environmentalCatalog';
import { musikaAudioEngine } from '../../audio/audioEngine';
import type { StoredMediaAsset } from '../../library/mediaDb';
import { useI18n } from '../../i18n';

interface EnvironmentalSoundBankPanelProps {
  mediaAssets: StoredMediaAsset[];
  onGoToManager: () => void;
}

const CATEGORIES: ('all' | EnvironmentalCategory)[] = [
  'all',
  'natural',
  'animal',
  'urban',
  'body',
  'everyday',
  'educational',
];

const DIMENSIONS: SoundQualityDimension[] = ['pitch', 'duration', 'intensity', 'timbre'];

interface QualityQuestion {
  dimension: SoundQualityDimension;
  soundA: EnvironmentalSoundEntry;
  soundB: EnvironmentalSoundEntry;
  /** For pitch/duration/intensity: 'A' | 'B'; for timbre: soundA.id */
  correctAnswer: string;
  options: { id: string; label: string }[];
  velA: number;
  velB: number;
  durA: number;
  durB: number;
  midiA: number;
  midiB: number;
}

function buildQualityQuestion(
  dimension: SoundQualityDimension,
  seed: number,
  lang: 'es' | 'eu' | 'en',
  t: (k: string) => string
): QualityQuestion {
  const available = ENVIRONMENTAL_SOUND_CATALOG.filter((e) => e.availability === 'available');
  const pickA = available[seed % available.length];
  const pickB = available[(seed + 3) % available.length];

  if (dimension === 'pitch') {
    const lowSounds = available.filter((s) => s.qualities.pitchClass === 'low');
    const highSounds = available.filter((s) => s.qualities.pitchClass === 'high');
    const low = lowSounds[seed % lowSounds.length] ?? pickA;
    const high = highSounds[seed % highSounds.length] ?? pickB;
    const highIsA = seed % 2 === 0;
    const soundA = highIsA ? high : low;
    const soundB = highIsA ? low : high;
    return {
      dimension,
      soundA,
      soundB,
      correctAnswer: highIsA ? 'A' : 'B',
      options: [
        { id: 'A', label: t('soundLibrary.environmental.soundA') },
        { id: 'B', label: t('soundLibrary.environmental.soundB') },
      ],
      velA: 0.8,
      velB: 0.8,
      durA: 1.5,
      durB: 1.5,
      midiA: soundA.defaultMidi,
      midiB: soundB.defaultMidi,
    };
  }

  if (dimension === 'duration') {
    const shortSounds = available.filter((s) => s.qualities.durationClass === 'short');
    const longSounds = available.filter((s) => s.qualities.durationClass === 'long');
    const shortS = shortSounds[seed % shortSounds.length] ?? pickA;
    const longS = longSounds[seed % longSounds.length] ?? pickB;
    const longIsA = seed % 2 === 1;
    const soundA = longIsA ? longS : shortS;
    const soundB = longIsA ? shortS : longS;
    return {
      dimension,
      soundA,
      soundB,
      correctAnswer: longIsA ? 'A' : 'B',
      options: [
        { id: 'A', label: t('soundLibrary.environmental.soundA') },
        { id: 'B', label: t('soundLibrary.environmental.soundB') },
      ],
      velA: 0.8,
      velB: 0.8,
      durA: longIsA ? 2.4 : 0.4,
      durB: longIsA ? 0.4 : 2.4,
      midiA: soundA.defaultMidi,
      midiB: soundB.defaultMidi,
    };
  }

  if (dimension === 'intensity') {
    const loudIsA = seed % 2 === 0;
    return {
      dimension,
      soundA: pickA,
      soundB: pickA,
      correctAnswer: loudIsA ? 'A' : 'B',
      options: [
        { id: 'A', label: t('soundLibrary.environmental.soundA') },
        { id: 'B', label: t('soundLibrary.environmental.soundB') },
      ],
      velA: loudIsA ? 0.98 : 0.25,
      velB: loudIsA ? 0.25 : 0.98,
      durA: 1.4,
      durB: 1.4,
      midiA: pickA.defaultMidi,
      midiB: pickA.defaultMidi,
    };
  }

  // timbre: identify which environmental sound was played
  const distractors = available.filter((s) => s.id !== pickA.id).slice(0, 3);
  const pool = [pickA, ...distractors];
  const rotated = [...pool.slice(seed % pool.length), ...pool.slice(0, seed % pool.length)];
  return {
    dimension,
    soundA: pickA,
    soundB: pickB,
    correctAnswer: pickA.id,
    options: rotated.map((item) => ({ id: item.id, label: item.name[lang] })),
    velA: 0.85,
    velB: 0.85,
    durA: pickA.defaultDurationSec,
    durB: pickB.defaultDurationSec,
    midiA: pickA.defaultMidi,
    midiB: pickB.defaultMidi,
  };
}

export const EnvironmentalSoundBankPanel: React.FC<EnvironmentalSoundBankPanelProps> = ({
  mediaAssets,
  onGoToManager,
}) => {
  const { t, language } = useI18n();
  const [category, setCategory] = useState<'all' | EnvironmentalCategory>('all');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Qualities of Sound interactive lab state
  const [dimension, setDimension] = useState<SoundQualityDimension>('pitch');
  const [seed, setSeed] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);

  const uploadedEnvAssets = useMemo(
    () =>
      mediaAssets.filter(
        (a) => a.published && a.kind === 'audio' && a.category === 'environmental'
      ),
    [mediaAssets]
  );

  const filteredCatalog = useMemo(() => {
    if (category === 'all') return ENVIRONMENTAL_SOUND_CATALOG;
    return ENVIRONMENTAL_SOUND_CATALOG.filter((item) => item.category === category);
  }, [category]);

  const question = useMemo(
    () => buildQualityQuestion(dimension, seed, language, t),
    [dimension, seed, language, t]
  );

  const handlePlayCatalogEntry = async (entry: EnvironmentalSoundEntry) => {
    setErrorMsg(null);
    const linkedAsset = mediaAssets.find(
      (a) => a.published && a.kind === 'audio' && a.linkedTargetId === entry.id
    );
    setLoadingId(entry.id);
    try {
      if (linkedAsset) {
        await musikaAudioEngine.playAudioBlob(linkedAsset.bytes);
      } else if (entry.availability === 'available' && entry.smplrSoundfontName) {
        await musikaAudioEngine.playSmplrSoundEffect(entry.smplrSoundfontName, {
          midi: entry.defaultMidi,
          durationSec: entry.defaultDurationSec,
          velocity: 108,
        });
      }
    } catch {
      setErrorMsg(t('soundLibrary.environmental.playbackError'));
    } finally {
      setLoadingId(null);
    }
  };

  const handlePlayUploadedAsset = async (asset: StoredMediaAsset) => {
    setErrorMsg(null);
    setLoadingId(asset.id);
    try {
      await musikaAudioEngine.playAudioBlob(asset.bytes);
    } catch {
      setErrorMsg(t('soundLibrary.environmental.playbackError'));
    } finally {
      setLoadingId(null);
    }
  };

  const playQuestionSound = async (which: 'A' | 'B') => {
    setErrorMsg(null);
    const entry = which === 'A' ? question.soundA : question.soundB;
    if (!entry.smplrSoundfontName) return;
    const midi = which === 'A' ? question.midiA : question.midiB;
    const dur = which === 'A' ? question.durA : question.durB;
    const vel = which === 'A' ? question.velA : question.velB;
    setLoadingId(`q-${which}`);
    try {
      await musikaAudioEngine.playSmplrSoundEffect(entry.smplrSoundfontName, {
        midi,
        durationSec: dur,
        velocity: Math.round(vel * 120),
      });
    } catch {
      setErrorMsg(t('soundLibrary.environmental.playbackError'));
    } finally {
      setLoadingId(null);
    }
  };

  const handleAnswer = (optId: string) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(optId);
    setAttemptCount((c) => c + 1);
    if (optId === question.correctAnswer) {
      setCorrectCount((c) => c + 1);
    }
  };

  const nextQuestion = (nextDim?: SoundQualityDimension) => {
    if (nextDim) setDimension(nextDim);
    setSelectedAnswer(null);
    setSeed((s) => s + 1);
  };

  const isCorrect = selectedAnswer !== null && selectedAnswer === question.correctAnswer;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            {t('soundLibrary.environmental.title')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('soundLibrary.environmental.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToManager}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-400 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('soundLibrary.environmental.uploadCc0Btn')}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Interactive Qualities of Sound Activity */}
      <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {t('soundLibrary.environmental.qualitiesTitle')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('soundLibrary.environmental.qualitiesSubtitle')}
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            {t('soundLibrary.environmental.scoreLabel')}: {correctCount}/{attemptCount}
          </div>
        </div>

        {/* 4 Qualities Tabs */}
        <div className="flex flex-wrap gap-2">
          {DIMENSIONS.map((dim) => (
            <button
              key={dim}
              type="button"
              onClick={() => nextQuestion(dim)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                dimension === dim
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t(`soundLibrary.environmental.dim.${dim}`)}
            </button>
          ))}
        </div>

        {/* Prompt + Playback Buttons */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-4">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t(`soundLibrary.environmental.prompt.${dimension}`)}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => playQuestionSound('A')}
              disabled={loadingId === 'q-A'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {loadingId === 'q-A' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {dimension === 'timbre'
                  ? t('soundLibrary.environmental.playMysterySound')
                  : t('soundLibrary.environmental.playSoundA')}
              </span>
            </button>

            {dimension !== 'timbre' && (
              <button
                type="button"
                onClick={() => playQuestionSound('B')}
                disabled={loadingId === 'q-B'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingId === 'q-B' ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{t('soundLibrary.environmental.playSoundB')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => nextQuestion()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ml-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('soundLibrary.listening.newChallenge')}</span>
            </button>
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {question.options.map((opt) => {
              const chosen = selectedAnswer === opt.id;
              const right = opt.id === question.correctAnswer;
              let btnClass =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-violet-400';
              if (selectedAnswer !== null) {
                if (right) {
                  btnClass =
                    'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                } else if (chosen) {
                  btnClass =
                    'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAnswer(opt.id)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${btnClass}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {selectedAnswer !== null && (
            <div
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium ${
                isCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isCorrect
                  ? t('soundLibrary.feedbackCorrect')
                  : t('soundLibrary.feedbackTryAgain')}{' '}
                — A:{' '}
                {question.soundA.name[language]}
                {dimension !== 'timbre' ? ` · B: ${question.soundB.name[language]}` : ''}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              category === cat
                ? 'bg-violet-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400'
            }`}
          >
            {cat === 'all'
              ? t('soundLibrary.families.all')
              : getEnvironmentalCategoryLabel(cat, language)}
          </button>
        ))}
      </div>

      {/* Sound Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCatalog.map((entry) => {
          const linkedUpload = mediaAssets.find(
            (a) => a.published && a.kind === 'audio' && a.linkedTargetId === entry.id
          );
          const isPlayable = entry.availability === 'available' || Boolean(linkedUpload);

          return (
            <article
              key={entry.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-400">
                      {getEnvironmentalCategoryLabel(entry.category, language)}
                    </span>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      {entry.name[language]}
                    </h3>
                  </div>

                  {linkedUpload ? (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 shrink-0">
                      {t('soundLibrary.originRealRecording')}
                    </span>
                  ) : entry.availability === 'available' ? (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 shrink-0">
                      {t('soundLibrary.environmental.sampledBadge')}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 shrink-0">
                      {t('soundLibrary.environmental.pendingCc0Badge')}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {entry.description[language]}
                </p>

                {/* Acoustic Profile */}
                <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                    {t('soundLibrary.environmental.dim.pitch')}:{' '}
                    <strong>{t(`soundLibrary.environmental.val.${entry.qualities.pitchClass}`)}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                    {t('soundLibrary.environmental.dim.duration')}:{' '}
                    <strong>{t(`soundLibrary.environmental.val.${entry.qualities.durationClass}`)}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                    {t('soundLibrary.environmental.dim.intensity')}:{' '}
                    <strong>{t(`soundLibrary.environmental.val.${entry.qualities.typicalDynamic}`)}</strong>
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={linkedUpload ? linkedUpload.sourceUrl || '#' : entry.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400"
                >
                  <span>
                    {linkedUpload ? linkedUpload.license : `${entry.sourceName} · ${entry.license}`}
                  </span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>

                {isPlayable ? (
                  <button
                    type="button"
                    onClick={() => handlePlayCatalogEntry(entry)}
                    disabled={loadingId === entry.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loadingId === entry.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{t('lab.play')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToManager}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('soundLibrary.environmental.attachInManager')}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Additional Published Environmental Audio Uploaded via Media Manager */}
      {uploadedEnvAssets.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Headphones className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>{t('soundLibrary.environmental.customUploadsHeading')}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {uploadedEnvAssets.map((asset) => (
              <div
                key={asset.id}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {asset.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {asset.author} · {asset.license} · {asset.format.toUpperCase()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handlePlayUploadedAsset(asset)}
                  disabled={loadingId === asset.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  {loadingId === asset.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{t('lab.play')}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
