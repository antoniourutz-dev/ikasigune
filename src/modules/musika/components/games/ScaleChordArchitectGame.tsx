import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Trash2, Volume2, XCircle } from 'lucide-react';
import type { GameLaunchConfig, MusicalNote, PitchClass } from '../../types/music';
import {
  buildScale,
  buildTriad,
  formatNoteName,
  formatPitchClass,
  KEY_SIGNATURES,
  noteKeyId,
  noteToMidi,
  SCALE_DEFINITIONS,
  type KeySignatureDef,
  type ScaleType,
  type TriadQuality,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

type ArchitectMode = 'chord' | 'scale' | 'key-signature';

const TOTAL_ROUNDS = 6;

interface MiniKey {
  note: MusicalNote;
  midi: number;
  isBlack: boolean;
  whiteIndex: number;
}

function buildMiniKeyboard(): { whites: MiniKey[]; blacks: MiniKey[] } {
  const whiteOrder: PitchClass[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const blackAfter = new Set<PitchClass>(['C', 'D', 'F', 'G', 'A']);
  const whites: MiniKey[] = [];
  const blacks: MiniKey[] = [];
  let wIdx = 0;

  // C4 to G5 (12 white keys — covers every triad & 1-octave scale cleanly)
  for (let oct = 4; oct <= 5; oct++) {
    for (const pc of whiteOrder) {
      if (oct === 5 && (pc === 'A' || pc === 'B')) continue;
      const n: MusicalNote = { pitchClass: pc, accidental: '', octave: oct };
      whites.push({ note: n, midi: noteToMidi(n), isBlack: false, whiteIndex: wIdx });

      if (blackAfter.has(pc) && !(oct === 5 && pc === 'G')) {
        // Use flat spelling for Bb/Eb, sharp for F#/C#/G#
        const accNote: MusicalNote =
          pc === 'A'
            ? { pitchClass: 'B', accidental: 'b', octave: oct }
            : pc === 'D'
              ? { pitchClass: 'E', accidental: 'b', octave: oct }
              : { pitchClass: pc, accidental: '#', octave: oct };
        blacks.push({ note: accNote, midi: noteToMidi(accNote), isBlack: true, whiteIndex: wIdx });
      }
      wIdx++;
    }
  }
  return { whites, blacks };
}

interface ArchitectChallenge {
  mode: ArchitectMode;
  root?: MusicalNote;
  chordQuality?: TriadQuality;
  scaleType?: ScaleType;
  keySig?: KeySignatureDef;
  expectedNotes: MusicalNote[];
  expectedMidis: number[];
}

function generateChallenge(mode: ArchitectMode, prevKey?: string): ArchitectChallenge {
  for (let attempt = 0; attempt < 8; attempt++) {
    let ch: ArchitectChallenge;

    if (mode === 'chord') {
      const roots: MusicalNote[] = [
        { pitchClass: 'C', accidental: '', octave: 4 },
        { pitchClass: 'D', accidental: '', octave: 4 },
        { pitchClass: 'E', accidental: '', octave: 4 },
        { pitchClass: 'F', accidental: '', octave: 4 },
        { pitchClass: 'G', accidental: '', octave: 4 },
        { pitchClass: 'A', accidental: '', octave: 4 },
      ];
      const qualities: TriadQuality[] = ['major', 'minor', 'diminished', 'augmented'];
      const root = roots[Math.floor(Math.random() * roots.length)];
      const q = qualities[Math.floor(Math.random() * qualities.length)];
      const triad = buildTriad(root, q);
      ch = {
        mode: 'chord',
        root,
        chordQuality: q,
        expectedNotes: triad,
        expectedMidis: triad.map(noteToMidi).sort((a, b) => a - b),
      };
    } else if (mode === 'scale') {
      const roots: MusicalNote[] = [
        { pitchClass: 'C', accidental: '', octave: 4 },
        { pitchClass: 'D', accidental: '', octave: 4 },
        { pitchClass: 'F', accidental: '', octave: 4 },
        { pitchClass: 'G', accidental: '', octave: 4 },
      ];
      const types: ScaleType[] = ['major', 'natural-minor', 'pentatonic-major'];
      const root = roots[Math.floor(Math.random() * roots.length)];
      const scaleType = types[Math.floor(Math.random() * types.length)];
      const scale = buildScale(root, scaleType);
      ch = {
        mode: 'scale',
        root,
        scaleType,
        expectedNotes: scale,
        expectedMidis: scale.map(noteToMidi).sort((a, b) => a - b),
      };
    } else {
      const ks = KEY_SIGNATURES[Math.floor(Math.random() * KEY_SIGNATURES.length)];
      const root: MusicalNote = {
        pitchClass: ks.majorRoot.pitchClass,
        accidental: ks.majorRoot.accidental,
        octave: 4,
      };
      ch = {
        mode: 'key-signature',
        keySig: ks,
        root,
        expectedNotes: [root],
        expectedMidis: [noteToMidi(root)],
      };
    }

    const sig = `${ch.mode}:${ch.root ? noteKeyId(ch.root) : ''}:${ch.chordQuality ?? ch.scaleType ?? ch.keySig?.vexKey}`;
    if (sig !== prevKey) return ch;
  }

  return generateChallenge(mode);
}

export const ScaleChordArchitectGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const { recordActivity } = useProgress();

  const [mode, setMode] = useState<ArchitectMode>(config.architectMode ?? 'chord');
  const [round, setRound] = useState(0);
  const [challenge, setChallenge] = useState<ArchitectChallenge>(() =>
    generateChallenge(config.architectMode ?? 'chord')
  );
  const [selectedMidis, setSelectedMidis] = useState<number[]>(() =>
    challenge.mode !== 'key-signature' && challenge.root
      ? [noteToMidi(challenge.root)]
      : []
  );
  const [selectedKeySig, setSelectedKeySig] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  const keyboard = useMemo(() => buildMiniKeyboard(), []);
  const midiToNoteMap = useMemo(() => {
    const map = new Map<number, MusicalNote>();
    [...keyboard.whites, ...keyboard.blacks].forEach((k) => map.set(k.midi, k.note));
    return map;
  }, [keyboard]);

  useEffect(() => () => audioEngine.stopAll(), []);

  const seedForChallenge = (ch: ArchitectChallenge) => {
    setSelectedKeySig(null);
    setSelectedMidis(
      ch.mode !== 'key-signature' && ch.root ? [noteToMidi(ch.root)] : []
    );
  };

  const restart = useCallback((nextMode: ArchitectMode) => {
    audioEngine.stopAll();
    const nextCh = generateChallenge(nextMode);
    setRound(0);
    setScore(0);
    setChecked(false);
    setSummary(null);
    mistakesRef.current = [];
    practicedRef.current = [];
    setChallenge(nextCh);
    seedForChallenge(nextCh);
  }, []);

  const toggleKey = (key: MiniKey) => {
    if (checked || mode === 'key-signature') return;
    audioEngine.playNote(key.note, '8n', 'piano');
    setSelectedMidis((prev) => {
      if (prev.includes(key.midi)) {
        return prev.filter((m) => m !== key.midi);
      }
      return [...prev, key.midi].sort((a, b) => a - b);
    });
  };

  // Convert selected MIDI pitches to displayable MusicalNotes (using accurate spelling from challenge when matching)
  const selectedNotes = useMemo(() => {
    const expectedByMidi = new Map<number, MusicalNote>();
    challenge.expectedNotes.forEach((n) => expectedByMidi.set(noteToMidi(n), n));
    return selectedMidis
      .map((m) => expectedByMidi.get(m) ?? midiToNoteMap.get(m))
      .filter((n): n is MusicalNote => Boolean(n));
  }, [selectedMidis, challenge.expectedNotes, midiToNoteMap]);

  const isCorrect = useMemo(() => {
    if (mode === 'key-signature') {
      return selectedKeySig === challenge.keySig?.vexKey;
    }
    if (selectedMidis.length !== challenge.expectedMidis.length) return false;
    return selectedMidis.every((m, idx) => m === challenge.expectedMidis[idx]);
  }, [mode, selectedKeySig, challenge.keySig, selectedMidis, challenge.expectedMidis]);

  const playBuilt = () => {
    if (selectedNotes.length === 0) return;
    if (mode === 'chord') {
      audioEngine.playChord(selectedNotes, '2n', 'piano');
    } else {
      audioEngine.playSequence(selectedNotes, 280, 'piano');
    }
  };

  const handleCheckBuild = () => {
    if (checked || selectedNotes.length === 0) return;
    setChecked(true);

    const concept = {
      conceptKey: `architect:${mode}:${challenge.chordQuality ?? challenge.scaleType ?? 'ks'}`,
      labelKey: promptTitle,
    };
    practicedRef.current.push(concept);

    if (isCorrect) {
      setScore((s) => s + 1);
      if (mode === 'chord') {
        audioEngine.playChord(challenge.expectedNotes, '2n', 'piano');
      } else {
        audioEngine.playSequence(challenge.expectedNotes, 240, 'piano');
      }
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  };

  const handleSelectKeySig = (vexKey: string) => {
    if (checked) return;
    setSelectedKeySig(vexKey);
    setChecked(true);
    const ok = vexKey === challenge.keySig?.vexKey;
    const concept = {
      conceptKey: `architect:keysig:${challenge.keySig?.vexKey}`,
      labelKey: `${t('architect.modeKeySig')}: ${formatPitchClass(
        challenge.keySig!.majorRoot.pitchClass,
        notation,
        challenge.keySig!.majorRoot.accidental
      )}`,
    };
    practicedRef.current.push(concept);
    if (ok) {
      setScore((s) => s + 1);
      audioEngine.playChord(buildTriad(challenge.expectedNotes[0], 'major'), '2n', 'piano');
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  };

  const handleNext = () => {
    audioEngine.stopAll();
    if (round + 1 >= TOTAL_ROUNDS) {
      const res = recordActivity({
        gameId: 'chord-scale-lab',
        category: 'theory',
        score,
        total: TOTAL_ROUNDS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
      });
      setSummary({
        score,
        total: TOTAL_ROUNDS,
        xpEarned: res.xpEarned,
        stars: res.stars,
      });
    } else {
      const prevSig = `${challenge.mode}:${challenge.root ? noteKeyId(challenge.root) : ''}:${challenge.chordQuality ?? challenge.scaleType ?? challenge.keySig?.vexKey}`;
      const nextCh = generateChallenge(mode, prevSig);
      setRound((r) => r + 1);
      setChecked(false);
      setChallenge(nextCh);
      seedForChallenge(nextCh);
    }
  };

  const qualityLabel = (q?: TriadQuality) => {
    if (q === 'minor') return t('architect.qualityMinor');
    if (q === 'diminished') return t('architect.qualityDiminished');
    if (q === 'augmented') return t('architect.qualityAugmented');
    return t('architect.qualityMajor');
  };

  const promptTitle = (() => {
    if (mode === 'chord' && challenge.root) {
      return t('architect.buildChordPrompt', {
        root: formatNoteName(challenge.root, notation, false),
        quality: qualityLabel(challenge.chordQuality),
      });
    }
    if (mode === 'scale' && challenge.root && challenge.scaleType) {
      return t('architect.buildScalePrompt', {
        root: formatNoteName(challenge.root, notation, false),
        scale: t(SCALE_DEFINITIONS[challenge.scaleType].labelKey),
      });
    }
    return t('architect.keySigPrompt');
  })();

  const whiteWidthPct = 100 / keyboard.whites.length;

  return (
    <GameShell
      title={t('games.catalog.chord-scale-lab.title')}
      subtitle={promptTitle}
      currentStep={round}
      totalSteps={TOTAL_ROUNDS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(mode)}
      summary={summary}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('architect.modeLabel')}:
          </span>
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
            {([
              { id: 'chord' as const, label: t('architect.modeChord') },
              { id: 'scale' as const, label: t('architect.modeScale') },
              { id: 'key-signature' as const, label: t('architect.modeKeySig') },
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
        {/* Prompt Header */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {promptTitle}
          </h2>
          {mode === 'scale' && challenge.scaleType && (
            <p className="text-xs font-mono text-violet-700 dark:text-violet-300">
              {t('architect.formulaLabel')}: {SCALE_DEFINITIONS[challenge.scaleType].formula}
            </p>
          )}
          {mode !== 'key-signature' && (
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {t('architect.selectedCount', {
                count: selectedMidis.length,
                expected: challenge.expectedMidis.length,
              })}
            </p>
          )}
        </div>

        {/* Live VexFlow Notation Stage */}
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-3">
          <div className="w-full max-w-lg">
            {mode === 'key-signature' && challenge.keySig ? (
              <StaffScore
                clef="treble"
                keySignature={challenge.keySig.vexKey}
                notes={checked ? challenge.expectedNotes : undefined}
                width={380}
                height={145}
              />
            ) : (
              <StaffScore
                clef="treble"
                notes={checked ? challenge.expectedNotes : selectedNotes}
                asChord={mode === 'chord'}
                width={460}
                height={145}
              />
            )}
          </div>

          {mode !== 'key-signature' && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={selectedNotes.length === 0}
                onClick={playBuilt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                <span>{t('architect.playBuilt')}</span>
              </button>
              {!checked && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedMidis(challenge.root ? [noteToMidi(challenge.root)] : [])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('architect.clearSelection')}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Interactive Construction Keyboard OR Key Signature Picker */}
        {mode === 'key-signature' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {KEY_SIGNATURES.map((ks) => {
              const label = `${formatPitchClass(
                ks.majorRoot.pitchClass,
                notation,
                ks.majorRoot.accidental
              )} ${t('architect.qualityMajor')}`;
              const isSel = selectedKeySig === ks.vexKey;
              const isRight = ks.vexKey === challenge.keySig?.vexKey;
              let cls =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-violet-500';
              if (checked) {
                if (isRight) {
                  cls =
                    'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                } else if (isSel) {
                  cls =
                    'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                } else {
                  cls =
                    'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400';
                }
              }
              return (
                <button
                  key={ks.vexKey}
                  type="button"
                  disabled={checked}
                  onClick={() => handleSelectKeySig(ks.vexKey)}
                  className={`py-3.5 px-2 rounded-xl border-2 text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto pb-1">
              <div className="relative h-40 min-w-[540px] select-none rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 p-1">
                <div className="relative flex h-full w-full">
                  {keyboard.whites.map((wk) => {
                    const isSel = selectedMidis.includes(wk.midi);
                    const isExpected = challenge.expectedMidis.includes(wk.midi);
                    let cls =
                      'bg-white dark:bg-slate-100 hover:bg-slate-50 text-slate-800';
                    if (checked) {
                      if (isExpected && isSel) cls = 'bg-emerald-500 text-white';
                      else if (isExpected) cls = 'bg-emerald-100 text-emerald-900';
                      else if (isSel) cls = 'bg-rose-500 text-white';
                    } else if (isSel) {
                      cls = 'bg-violet-600 text-white';
                    }
                    return (
                      <button
                        key={wk.midi}
                        type="button"
                        disabled={checked}
                        aria-pressed={isSel}
                        aria-label={formatNoteName(wk.note, notation, true)}
                        onClick={() => toggleKey(wk)}
                        style={{ width: `${whiteWidthPct}%` }}
                        className={`relative h-full border-r last:border-r-0 border-slate-300 rounded-b-lg flex flex-col justify-end items-center pb-2 text-xs font-bold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{formatNoteName(wk.note, notation, false)}</span>
                      </button>
                    );
                  })}

                  {keyboard.blacks.map((bk) => {
                    const isSel = selectedMidis.includes(bk.midi);
                    const isExpected = challenge.expectedMidis.includes(bk.midi);
                    const leftPct =
                      (bk.whiteIndex + 1) * whiteWidthPct - whiteWidthPct * 0.34;
                    let cls = 'bg-slate-900 hover:bg-slate-800 text-slate-200';
                    if (checked) {
                      if (isExpected && isSel) cls = 'bg-emerald-700 text-white';
                      else if (isExpected) cls = 'bg-emerald-400 text-slate-950';
                      else if (isSel) cls = 'bg-rose-600 text-white';
                    } else if (isSel) {
                      cls = 'bg-violet-500 text-white';
                    }
                    return (
                      <button
                        key={bk.midi}
                        type="button"
                        disabled={checked}
                        aria-pressed={isSel}
                        aria-label={formatNoteName(bk.note, notation, true)}
                        onClick={() => toggleKey(bk)}
                        style={{
                          left: `${leftPct}%`,
                          width: `${whiteWidthPct * 0.68}%`,
                        }}
                        className={`absolute top-0 h-[58%] z-10 rounded-b-md flex flex-col justify-end items-center pb-1.5 text-[10px] font-bold shadow-md transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{isSel || checked ? formatNoteName(bk.note, notation, false) : ''}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {!checked && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={selectedMidis.length === 0}
                  onClick={handleCheckBuild}
                  className="px-6 py-3 text-sm font-semibold rounded-xl bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {t('games.checkAnswer')}
                </button>
              </div>
            )}
          </>
        )}

        {/* Feedback Banner */}
        {checked && (
          <div
            className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="text-sm font-bold">
                  {isCorrect
                    ? t('games.correctFeedback')
                    : t('games.incorrectFeedback', {
                        answer: challenge.expectedNotes
                          .map((n) => formatNoteName(n, notation, false))
                          .join(' – '),
                      })}
                </p>
                {mode === 'key-signature' && challenge.keySig && (
                  <p className="text-xs opacity-80">
                    {challenge.keySig.accidentalsCount === 0
                      ? t('architect.keySigNatural')
                      : t('architect.keySigHint', {
                          count: challenge.keySig.accidentalsCount,
                          notes: challenge.keySig.alteredPitchClasses.join(', '),
                        })}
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
        )}
      </div>
    </GameShell>
  );
};
