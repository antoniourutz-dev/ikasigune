import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Play,
  RefreshCw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildClassicalMidiBytes,
  CLASSICAL_WORKS,
  getEraLabel,
  type ClassicalWork,
  type MusicalEra,
} from '../../library/classicalCatalog';
import {
  getAvailableMelodicInstruments,
  musikaAudioEngine,
  type AudioInstrumentId,
} from '../../audio/audioEngine';
import {
  midiNumberToMusicalNote,
  musikaMidiEngine,
  type MidiEngineSnapshot,
} from '../../audio/MusikaMidiEngine';
import { StaffScore } from '../notation/StaffScore';
import { formatNoteName } from '../../music/theory';
import { useI18n } from '../../i18n';

export type ListeningActivityId =
  | 'instrument_recognition'
  | 'composition_id'
  | 'style_recognition'
  | 'melodic_dictation'
  | 'rhythmic_dictation'
  | 'motif_id'
  | 'tempo_change'
  | 'dynamics_recognition'
  | 'performance_comparison'
  | 'musicogram'
  | 'accompaniment';

interface ListeningLabPanelProps {
  selectedWorkId: string;
  onSelectWorkId: (id: string) => void;
}

const ACTIVITIES: ListeningActivityId[] = [
  'musicogram',
  'accompaniment',
  'instrument_recognition',
  'composition_id',
  'style_recognition',
  'melodic_dictation',
  'rhythmic_dictation',
  'motif_id',
  'tempo_change',
  'dynamics_recognition',
  'performance_comparison',
];

export const ListeningLabPanel: React.FC<ListeningLabPanelProps> = ({
  selectedWorkId,
  onSelectWorkId,
}) => {
  const { t, language, notation } = useI18n();
  const [activity, setActivity] = useState<ListeningActivityId>('musicogram');
  const [midiSnap, setMidiSnap] = useState<MidiEngineSnapshot>(() =>
    musikaMidiEngine.getSnapshot()
  );
  const [answerState, setAnswerState] = useState<{
    picked: string | null;
    correct: boolean | null;
  }>({ picked: null, correct: null });
  const [roundSeed, setRoundSeed] = useState(0);

  const work: ClassicalWork =
    CLASSICAL_WORKS.find((w) => w.id === selectedWorkId) ?? CLASSICAL_WORKS[0];

  useEffect(() => {
    const unsub = musikaMidiEngine.subscribe(setMidiSnap);
    return () => {
      unsub();
      musikaMidiEngine.stop();
      musikaAudioEngine.stopAll();
    };
  }, []);

  // Load work into MIDI engine whenever work or activity changes
  useEffect(() => {
    const bytes = buildClassicalMidiBytes(work);
    if (!bytes) return;
    musikaMidiEngine.loadMidiBytes(bytes, {
      title: work.title[language],
      overrideInstruments: work.trackBlueprints?.map((b) => b.defaultInstrument),
    });
    if (activity === 'accompaniment') {
      // Automatically mute lead track (index 0) so student plays along with accompaniment!
      musikaMidiEngine.toggleTrackMute(0);
    }
    setAnswerState({ picked: null, correct: null });
  }, [work, activity, language]);

  // Extract 4-note opening melodic motif directly from the selected work!
  const workOpeningNotes = useMemo(() => {
    const bp = work.trackBlueprints?.[0];
    if (!bp) return [];
    return bp.notes.slice(0, 4).map((n) => midiNumberToMusicalNote(n.midi));
  }, [work]);

  // Quiz targets derived deterministically from roundSeed + selected work
  const quizData = useMemo(() => {
    const melodic = getAvailableMelodicInstruments().filter((i) =>
      ['piano', 'harpsichord', 'violin', 'cello', 'flute', 'oboe', 'clarinet', 'trumpet', 'french_horn', 'marimba', 'harp', 'guitar'].includes(i.id)
    );
    const targetInst = melodic[(roundSeed + work.id.length) % melodic.length];
    const instOptions = [
      targetInst,
      ...melodic.filter((m) => m.id !== targetInst.id).slice(0, 3),
    ].sort((a, b) => a.id.localeCompare(b.id));

    const targetWork = CLASSICAL_WORKS[(roundSeed + 1) % CLASSICAL_WORKS.length];
    const tempoChoices = ['slow', 'original', 'fast'] as const;
    const targetTempo = tempoChoices[roundSeed % 3];
    const dynChoices = ['pp', 'mf', 'ff'] as const;
    const targetDyn = dynChoices[roundSeed % 3];
    const targetMotifIdx = roundSeed % Math.max(1, work.fragments.length);

    return {
      targetInst,
      instOptions,
      targetWork,
      targetTempo,
      targetDyn,
      targetMotifIdx,
    };
  }, [roundSeed, work]);

  const stopAll = () => {
    musikaMidiEngine.stop();
    musikaAudioEngine.stopAll();
  };

  const playQuizAudio = async () => {
    stopAll();
    if (activity === 'instrument_recognition') {
      const notes =
        workOpeningNotes.length > 0
          ? workOpeningNotes
          : [
              midiNumberToMusicalNote(60),
              midiNumberToMusicalNote(64),
              midiNumberToMusicalNote(67),
              midiNumberToMusicalNote(72),
            ];
      await musikaAudioEngine.playSequence(notes, 380, quizData.targetInst.id);
      return;
    }

    if (activity === 'composition_id' || activity === 'style_recognition') {
      const target = quizData.targetWork;
      const bytes = buildClassicalMidiBytes(target);
      if (bytes) {
        musikaMidiEngine.loadMidiBytes(bytes, {
          title: target.title[language],
          overrideInstruments: target.trackBlueprints?.map((b) => b.defaultInstrument),
        });
        musikaMidiEngine.setLoopRange(1, Math.min(2, target.totalMeasures), false);
        await musikaMidiEngine.play();
      }
      return;
    }

    if (activity === 'melodic_dictation') {
      const leadInst: AudioInstrumentId =
        work.trackBlueprints?.[0]?.defaultInstrument ?? 'piano';
      await musikaAudioEngine.playSequence(workOpeningNotes, 460, leadInst);
      return;
    }

    if (activity === 'rhythmic_dictation') {
      const bp = work.trackBlueprints?.[0];
      if (!bp) return;
      const slice = bp.notes.slice(0, 5);
      const secPerBeat = 60 / work.defaultBpm;
      const ctx = await musikaAudioEngine.ensureStarted();
      await musikaAudioEngine.preloadInstrument('woodblock');
      const base = ctx.currentTime + 0.05;
      for (const n of slice) {
        musikaAudioEngine.scheduleMidiNote('woodblock', 67, {
          time: base + n.startBeat * secPerBeat,
          durationSec: 0.18,
          velocity: 100,
        });
      }
      return;
    }

    if (activity === 'motif_id') {
      const frag = work.fragments[quizData.targetMotifIdx] ?? work.fragments[0];
      if (frag) {
        musikaMidiEngine.setLoopRange(frag.startMeasure, frag.endMeasure, false);
        musikaMidiEngine.seekToMeasure(frag.startMeasure);
        await musikaMidiEngine.play();
      }
      return;
    }

    if (activity === 'tempo_change') {
      const factor =
        quizData.targetTempo === 'slow'
          ? 0.68
          : quizData.targetTempo === 'fast'
            ? 1.38
            : 1;
      musikaMidiEngine.setBpm(Math.round(work.defaultBpm * factor));
      musikaMidiEngine.setLoopRange(1, Math.min(2, work.totalMeasures), false);
      await musikaMidiEngine.play();
      return;
    }

    if (activity === 'dynamics_recognition') {
      const vel =
        quizData.targetDyn === 'pp' ? 34 : quizData.targetDyn === 'mf' ? 84 : 124;
      await musikaAudioEngine.playSequence(workOpeningNotes, 400, 'piano', {
        velocity: vel,
      });
    }
  };

  const playComparisonVersion = async (variant: 'original' | 'piano_slow') => {
    stopAll();
    const bytes = buildClassicalMidiBytes(work);
    if (!bytes) return;
    musikaMidiEngine.loadMidiBytes(bytes, {
      title: work.title[language],
      overrideInstruments:
        variant === 'original'
          ? work.trackBlueprints?.map((b) => b.defaultInstrument)
          : work.trackBlueprints?.map(() => 'piano' as AudioInstrumentId),
    });
    musikaMidiEngine.setBpm(
      variant === 'original' ? work.defaultBpm : Math.round(work.defaultBpm * 0.78)
    );
    musikaMidiEngine.setLoopRange(1, Math.min(2, work.totalMeasures), false);
    await musikaMidiEngine.play();
  };

  const submitAnswer = (picked: string, expected: string) => {
    const isOk = picked === expected;
    setAnswerState({ picked, correct: isOk });
    void musikaAudioEngine.playFeedback(isOk);
  };

  const nextQuestion = () => {
    stopAll();
    setAnswerState({ picked: null, correct: null });
    setRoundSeed((s) => s + 1);
  };

  return (
    <div className="space-y-6" data-testid="listening-lab-panel">
      {/* Work Selector + 11 Reusable Activities */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {t('soundLibrary.listening.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              {t('soundLibrary.listening.subtitle')}
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>{t('soundLibrary.listening.activeWorkLabel')}:</span>
            <select
              value={work.id}
              onChange={(e) => onSelectWorkId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {CLASSICAL_WORKS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title[language]} — {w.composer}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 11 Activity Buttons */}
        <div className="flex flex-wrap gap-2">
          {ACTIVITIES.map((actId) => (
            <button
              key={actId}
              type="button"
              data-testid={`listening-act-${actId}`}
              onClick={() => {
                stopAll();
                setActivity(actId);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                activity === actId
                  ? 'border-violet-500 bg-violet-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {t(`soundLibrary.listening.activities.${actId}`)}
            </button>
          ))}
        </div>
      </section>

      {/* Active Listening Activity Stage */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t(`soundLibrary.listening.activities.${activity}`)}
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {work.title[language]} · {work.keySignature}
          </span>
        </div>

        {/* 10. SYNCHRONIZED MUSICOGRAM */}
        {activity === 'musicogram' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  midiSnap.isPlaying ? musikaMidiEngine.pause() : void musikaMidiEngine.play()
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 text-white cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{midiSnap.isPlaying ? t('falling.pause') : t('soundLibrary.listening.playMusicogram')}</span>
              </button>
              <button
                type="button"
                onClick={() => musikaMidiEngine.stop()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>{t('lab.stop')}</span>
              </button>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 ml-auto">
                {t('soundLibrary.midi.measureLabel')}: {midiSnap.currentMeasure} / {midiSnap.totalMeasures}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {work.musicogram.map((sec) => {
                const isActive =
                  midiSnap.currentMeasure >= sec.startMeasure &&
                  midiSnap.currentMeasure <= sec.endMeasure;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      musikaMidiEngine.setLoopRange(sec.startMeasure, sec.endMeasure, true);
                      void musikaMidiEngine.play();
                    }}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-3 ${
                      isActive
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/50 ring-2 ring-violet-500/40'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-white bg-slate-800 dark:bg-slate-700">
                        {sec.label}
                      </span>
                      <span className="font-mono font-bold text-violet-700 dark:text-violet-400">
                        {sec.dynamics} · cc. {sec.startMeasure}–{sec.endMeasure}
                      </span>
                    </div>

                    {/* Visual melodic contour bars */}
                    <div className="flex items-end gap-1 h-14 pt-2" aria-hidden="true">
                      {sec.contour.map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-t ${sec.colorClass} ${
                            isActive ? 'opacity-100' : 'opacity-55'
                          }`}
                          style={{ height: `${h * 20}%` }}
                        />
                      ))}
                    </div>

                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {sec.title[language]}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {sec.instrumentationNote[language]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 11. INSTRUMENTAL ACCOMPANIMENT (Minus-One Mode) */}
        {activity === 'accompaniment' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t('soundLibrary.listening.accompanimentDesc')}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  midiSnap.isPlaying ? musikaMidiEngine.pause() : void musikaMidiEngine.play()
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{midiSnap.isPlaying ? t('falling.pause') : t('soundLibrary.listening.startAccompaniment')}</span>
              </button>
              <button
                type="button"
                onClick={() => musikaMidiEngine.stop()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                <span>{t('lab.stop')}</span>
              </button>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span>Tempo: {midiSnap.bpm} BPM</span>
                <input
                  type="range"
                  min={56}
                  max={148}
                  value={midiSnap.bpm}
                  onChange={(e) => musikaMidiEngine.setBpm(Number(e.target.value))}
                  className="w-28 accent-emerald-600"
                />
              </label>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <StaffScore
                clef="treble"
                notes={midiSnap.syncScoreNotes}
                highlightIndex={midiSnap.syncHighlightIndex}
                width={520}
                height={130}
                compact
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {midiSnap.tracks.map((tr) => (
                <button
                  key={tr.index}
                  type="button"
                  onClick={() => musikaMidiEngine.toggleTrackMute(tr.index)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    tr.muted
                      ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                      : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {tr.name}: {tr.muted ? 'MUTE (Tu parte)' : 'ACTIVA'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 9. PERFORMANCE COMPARISON */}
        {activity === 'performance_comparison' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t('soundLibrary.listening.comparisonDesc')}
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t('soundLibrary.listening.versionA')}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {work.instrumentation[language]} · {work.defaultBpm} BPM
                </p>
                <button
                  type="button"
                  onClick={() => void playComparisonVersion('original')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 text-white cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{t('soundLibrary.listening.listenVersionA')}</span>
                </button>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t('soundLibrary.listening.versionB')}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Piano Steinway · {Math.round(work.defaultBpm * 0.78)} BPM (Adagio/Andante)
                </p>
                <button
                  type="button"
                  onClick={() => void playComparisonVersion('piano_slow')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{t('soundLibrary.listening.listenVersionB')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INTERACTIVE QUIZ ACTIVITIES (1-8) */}
        {activity !== 'musicogram' &&
          activity !== 'accompaniment' &&
          activity !== 'performance_comparison' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void playQuizAudio()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-violet-700 hover:bg-violet-800 text-white cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t('soundLibrary.listening.playExcerpt')}</span>
                </button>
                <button
                  type="button"
                  onClick={stopAll}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>{t('lab.stop')}</span>
                </button>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer ml-auto"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t('soundLibrary.listening.newChallenge')}</span>
                </button>
              </div>

              {/* Activity-specific options */}
              {activity === 'instrument_recognition' && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {quizData.instOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => submitAnswer(opt.id, quizData.targetInst.id)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-semibold cursor-pointer ${
                        answerState.picked === opt.id
                          ? answerState.correct
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {opt.name[language]}
                    </button>
                  ))}
                </div>
              )}

              {activity === 'composition_id' && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {CLASSICAL_WORKS.slice(0, 4).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => submitAnswer(w.id, quizData.targetWork.id)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                        answerState.picked === w.id
                          ? answerState.correct
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-400'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {w.title[language]}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{w.composer}</p>
                    </button>
                  ))}
                </div>
              )}

              {activity === 'style_recognition' && (
                <div className="grid sm:grid-cols-3 gap-3">
                  {(['baroque', 'classical', 'romantic'] as MusicalEra[]).map((era) => (
                    <button
                      key={era}
                      type="button"
                      onClick={() => submitAnswer(era, quizData.targetWork.era)}
                      className={`p-4 rounded-xl border text-center text-sm font-bold cursor-pointer ${
                        answerState.picked === era
                          ? answerState.correct
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {getEraLabel(era, language)}
                    </button>
                  ))}
                </div>
              )}

              {activity === 'melodic_dictation' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {t('soundLibrary.listening.melodicDictationPrompt')}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: 'correct',
                        label: workOpeningNotes
                          .map((n) => formatNoteName(n, notation, false))
                          .join(' – '),
                      },
                      {
                        id: 'reversed',
                        label: [...workOpeningNotes]
                          .reverse()
                          .map((n) => formatNoteName(n, notation, false))
                          .join(' – '),
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => submitAnswer(opt.id, 'correct')}
                        className={`p-4 rounded-xl border font-bold text-sm cursor-pointer ${
                          answerState.picked === opt.id
                            ? answerState.correct
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                              : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                            : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {answerState.picked && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <StaffScore clef="treble" notes={workOpeningNotes} width={380} height={120} compact />
                    </div>
                  )}
                </div>
              )}

              {activity === 'rhythmic_dictation' && (
                <div className="grid sm:grid-cols-3 gap-3">
                  {['2/4', '3/4', '4/4', '6/8'].map((ts) => {
                    const expected = `${work.timeSignature.numerator}/${work.timeSignature.denominator}`;
                    return (
                      <button
                        key={ts}
                        type="button"
                        onClick={() => submitAnswer(ts, expected)}
                        className={`p-4 rounded-xl border font-mono font-bold text-base cursor-pointer ${
                          answerState.picked === ts
                            ? answerState.correct
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                              : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                            : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {ts}
                      </button>
                    );
                  })}
                </div>
              )}

              {activity === 'motif_id' && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {work.fragments.map((frag, idx) => (
                    <button
                      key={frag.id}
                      type="button"
                      onClick={() =>
                        submitAnswer(String(idx), String(quizData.targetMotifIdx))
                      }
                      className={`p-4 rounded-xl border text-left cursor-pointer ${
                        answerState.picked === String(idx)
                          ? answerState.correct
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-400'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {frag.title[language]}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {frag.focusConcept[language]}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {activity === 'tempo_change' && (
                <div className="grid sm:grid-cols-3 gap-3">
                  {([
                    { id: 'slow', label: t('soundLibrary.listening.tempoSlow') },
                    { id: 'original', label: t('soundLibrary.listening.tempoOriginal') },
                    { id: 'fast', label: t('soundLibrary.listening.tempoFast') },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => submitAnswer(opt.id, quizData.targetTempo)}
                      className={`p-4 rounded-xl border text-sm font-bold cursor-pointer ${
                        answerState.picked === opt.id
                          ? answerState.correct
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {activity === 'dynamics_recognition' && (
                <div className="grid sm:grid-cols-3 gap-3">
                  {([
                    { id: 'pp', label: 'pp (Pianissimo)' },
                    { id: 'mf', label: 'mf (Mezzoforte)' },
                    { id: 'ff', label: 'ff (Fortissimo)' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => submitAnswer(opt.id, quizData.targetDyn)}
                      className={`p-4 rounded-xl border font-mono text-sm font-bold cursor-pointer ${
                        answerState.picked === opt.id
                          ? answerState.correct
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                            : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Feedback banner */}
              {answerState.correct !== null && (
                <div
                  className={`flex items-center gap-2 p-3.5 rounded-xl text-sm font-semibold ${
                    answerState.correct
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {answerState.correct ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {answerState.correct
                      ? t('soundLibrary.feedbackCorrect')
                      : t('soundLibrary.feedbackTryAgain')}
                  </span>
                </div>
              )}
            </div>
          )}
      </section>
    </div>
  );
};
