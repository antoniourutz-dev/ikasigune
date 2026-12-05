import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { GameLaunchConfig, MusicalNote, PitchClass } from '../../types/music';
import {
  buildTriad,
  formatNoteName,
  formatPitchClass,
  INTERVALS,
  noteToMidi,
  PITCH_CLASSES,
  spellIntervalNote,
  transposeNoteBySemitones,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

type EarMode = 'pitch-compare' | 'note-id' | 'interval' | 'chord';

interface EarQuestion {
  mode: EarMode;
  notes: MusicalNote[];
  harmonic?: boolean;
  answerKey: string;
  conceptKey: string;
  meta?: {
    intervalNameKey?: string;
    semitones?: number;
    chordQuality?: 'major' | 'minor';
  };
}

const TOTAL_QUESTIONS = 6;
const C4: MusicalNote = { pitchClass: 'C', accidental: '', octave: 4 };

const NATURAL_SCALE_C4: MusicalNote[] = PITCH_CLASSES.map((pc) => ({
  pitchClass: pc,
  accidental: '',
  octave: 4,
}));

function generateEarQuestion(mode: EarMode, prevSignature?: string): EarQuestion {
  for (let attempt = 0; attempt < 8; attempt++) {
    let q: EarQuestion;

    if (mode === 'pitch-compare') {
      // Keep n1 in E4..B4 so down-transpositions stay cleanly on Treble staff (C4..E5)
      const safePool = NATURAL_SCALE_C4.slice(2); // E4..B4
      const n1 = safePool[Math.floor(Math.random() * safePool.length)];
      const roll = Math.random();
      let n2 = n1;
      if (roll < 0.42) {
        n2 = transposeNoteBySemitones(n1, 2 + Math.floor(Math.random() * 6));
      } else if (roll < 0.84) {
        const drop = 2 + Math.floor(Math.random() * Math.min(5, Math.max(2, noteToMidi(n1) - 60)));
        n2 = transposeNoteBySemitones(n1, -drop);
      }
      const m1 = noteToMidi(n1);
      const m2 = noteToMidi(n2);
      const answerKey = m2 > m1 ? 'higher' : m2 < m1 ? 'lower' : 'same';
      q = {
        mode,
        notes: [n1, n2],
        answerKey,
        conceptKey: `ear:pitch-compare:${answerKey}`,
      };
    } else if (mode === 'note-id') {
      const target = NATURAL_SCALE_C4[Math.floor(Math.random() * NATURAL_SCALE_C4.length)];
      q = {
        mode,
        notes: [C4, target],
        answerKey: target.pitchClass,
        conceptKey: `ear:note:${target.pitchClass}4`,
      };
    } else if (mode === 'interval') {
      const roots: MusicalNote[] = [
        { pitchClass: 'C', accidental: '', octave: 4 },
        { pitchClass: 'D', accidental: '', octave: 4 },
        { pitchClass: 'E', accidental: '', octave: 4 },
        { pitchClass: 'F', accidental: '', octave: 4 },
        { pitchClass: 'G', accidental: '', octave: 4 },
      ];
      const root = roots[Math.floor(Math.random() * roots.length)];
      const iv = INTERVALS[Math.floor(Math.random() * INTERVALS.length)];
      const top = spellIntervalNote(root, iv.diatonicSteps, iv.semitones);
      q = {
        mode,
        notes: [root, top],
        answerKey: iv.id,
        conceptKey: `ear:interval:${iv.id}`,
        meta: { intervalNameKey: iv.labelKey, semitones: iv.semitones },
      };
    } else {
      const roots: MusicalNote[] = [
        { pitchClass: 'C', accidental: '', octave: 4 },
        { pitchClass: 'D', accidental: '', octave: 4 },
        { pitchClass: 'E', accidental: '', octave: 4 },
        { pitchClass: 'F', accidental: '', octave: 4 },
        { pitchClass: 'G', accidental: '', octave: 4 },
        { pitchClass: 'A', accidental: '', octave: 4 },
      ];
      const root = roots[Math.floor(Math.random() * roots.length)];
      const quality: 'major' | 'minor' = Math.random() < 0.5 ? 'major' : 'minor';
      const triad = buildTriad(root, quality);
      q = {
        mode: 'chord',
        notes: triad,
        harmonic: true,
        answerKey: quality,
        conceptKey: `ear:chord:${quality}`,
        meta: { chordQuality: quality },
      };
    }

    const sig = `${q.answerKey}:${q.notes.map((n) => `${n.pitchClass}${n.accidental}${n.octave}`).join('-')}`;
    if (sig !== prevSignature) return q;
  }

  return generateEarQuestion(mode);
}

export const EarTrainingGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const { recordActivity } = useProgress();

  const [mode, setMode] = useState<EarMode>(config.earMode ?? 'pitch-compare');
  const [idx, setIdx] = useState(0);
  const [question, setQuestion] = useState<EarQuestion>(() =>
    generateEarQuestion(config.earMode ?? 'pitch-compare')
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  useEffect(() => () => audioEngine.stopAll(), []);

  const restart = useCallback((nextMode: EarMode) => {
    audioEngine.stopAll();
    setIdx(0);
    setScore(0);
    setSelected(null);
    setSummary(null);
    mistakesRef.current = [];
    practicedRef.current = [];
    setQuestion(generateEarQuestion(nextMode));
  }, []);

  const playQuestionAudio = useCallback(() => {
    if (question.mode === 'chord') {
      audioEngine.playChord(question.notes, '2n', 'piano');
    } else if (question.mode === 'interval') {
      audioEngine.playInterval(question.notes[0], question.notes[1], true);
    } else {
      audioEngine.playInterval(question.notes[0], question.notes[1], false);
    }
  }, [question]);

  const isAnswered = selected !== null;
  const isCorrect = selected === question.answerKey;

  const getLocalizedConceptLabel = (q: EarQuestion): string => {
    if (q.mode === 'interval' && q.meta?.intervalNameKey) {
      return t(q.meta.intervalNameKey);
    }
    if (q.mode === 'chord') {
      return q.meta?.chordQuality === 'major' ? t('ear.majorChord') : t('ear.minorChord');
    }
    if (q.mode === 'note-id') {
      return `${t('ear.modeNoteId')}: ${formatNoteName(q.notes[1], notation, false)}`;
    }
    return `${t('ear.modePitchCompare')}: ${t(`ear.${q.answerKey}`)}`;
  };

  const handleSelect = (key: string) => {
    if (isAnswered || summary) return;
    setSelected(key);
    const concept = {
      conceptKey: question.conceptKey,
      labelKey: getLocalizedConceptLabel(question),
    };
    practicedRef.current.push(concept);
    if (key === question.answerKey) {
      setScore((s) => s + 1);
      audioEngine.playFeedback(true);
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  };

  const handleNext = () => {
    audioEngine.stopAll();
    if (idx + 1 >= TOTAL_QUESTIONS) {
      const res = recordActivity({
        gameId: 'ear-training',
        category: 'ear',
        score,
        total: TOTAL_QUESTIONS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
      });
      setSummary({
        score,
        total: TOTAL_QUESTIONS,
        xpEarned: res.xpEarned,
        stars: res.stars,
      });
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
      const prevSig = `${question.answerKey}:${question.notes
        .map((n) => `${n.pitchClass}${n.accidental}${n.octave}`)
        .join('-')}`;
      setQuestion(generateEarQuestion(mode, prevSig));
    }
  };

  const options = (() => {
    if (mode === 'pitch-compare') {
      return [
        { key: 'higher', label: t('ear.higher') },
        { key: 'lower', label: t('ear.lower') },
        { key: 'same', label: t('ear.same') },
      ];
    }
    if (mode === 'note-id') {
      return PITCH_CLASSES.map((pc: PitchClass) => ({
        key: pc,
        label: formatPitchClass(pc, notation),
      }));
    }
    if (mode === 'interval') {
      return INTERVALS.map((iv) => ({
        key: iv.id,
        label: t(iv.labelKey),
      }));
    }
    return [
      { key: 'major', label: t('ear.majorChord') },
      { key: 'minor', label: t('ear.minorChord') },
    ];
  })();

  const promptText =
    mode === 'pitch-compare'
      ? t('ear.pitchPrompt')
      : mode === 'note-id'
        ? t('ear.notePrompt')
        : mode === 'interval'
          ? t('ear.intervalPrompt')
          : t('ear.chordPrompt');

  const explanationText = (() => {
    if (question.mode === 'pitch-compare' || question.mode === 'note-id') {
      return t('ear.explanationPitch', {
        n1: formatNoteName(question.notes[0], notation, true),
        n2: formatNoteName(question.notes[1], notation, true),
      });
    }
    if (question.mode === 'interval') {
      return t('ear.explanationInterval', {
        name: t(question.meta?.intervalNameKey ?? ''),
        n1: formatNoteName(question.notes[0], notation, true),
        n2: formatNoteName(question.notes[1], notation, true),
        semitones: question.meta?.semitones ?? 0,
      });
    }
    return t('ear.explanationChord', {
      quality:
        question.meta?.chordQuality === 'major'
          ? t('ear.majorChord')
          : t('ear.minorChord'),
      root: formatNoteName(question.notes[0], notation, true),
    });
  })();

  return (
    <GameShell
      title={t('games.catalog.ear-training.title')}
      subtitle={promptText}
      currentStep={idx}
      totalSteps={TOTAL_QUESTIONS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(mode)}
      summary={summary}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('ear.modeLabel')}:
          </span>
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
            {([
              { id: 'pitch-compare' as const, label: t('ear.modePitchCompare') },
              { id: 'note-id' as const, label: t('ear.modeNoteId') },
              { id: 'interval' as const, label: t('ear.modeInterval') },
              { id: 'chord' as const, label: t('ear.modeChord') },
            ]).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  restart(m.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  mode === m.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Audio playback stage */}
        <div className="p-8 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60 flex flex-col items-center gap-4 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100 max-w-lg">
            {promptText}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={playQuestionAudio}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>{t('ear.playPrompt')}</span>
            </button>

            {mode === 'note-id' && (
              <button
                type="button"
                onClick={() => audioEngine.playNote(C4, '2n', 'piano')}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>{t('ear.playReference')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Options */}
        <div
          className={`grid gap-3 ${
            options.length === 2
              ? 'grid-cols-2 max-w-md mx-auto'
              : options.length === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-7'
          }`}
        >
          {options.map((opt) => {
            const isSel = selected === opt.key;
            const isRight = opt.key === question.answerKey;
            let cls =
              'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-emerald-500';
            if (isAnswered) {
              if (isRight) {
                cls =
                  'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
              } else if (isSel) {
                cls =
                  'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
              } else {
                cls =
                  'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600';
              }
            }
            return (
              <button
                key={opt.key}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(opt.key)}
                className={`py-3.5 px-3 rounded-xl border-2 text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Explained Correction + Visual Notation Reveal */}
        {isAnswered && (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {isCorrect ? t('games.correctFeedback') : explanationText}
                  </p>
                  {isCorrect && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {explanationText}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 cursor-pointer"
              >
                <span>{t('games.nextQuestion')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-w-xs mx-auto pt-2 border-t border-slate-200 dark:border-slate-800">
              <StaffScore
                clef="treble"
                notes={question.notes}
                asChord={question.harmonic}
                width={260}
                height={128}
                compact
              />
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
};
