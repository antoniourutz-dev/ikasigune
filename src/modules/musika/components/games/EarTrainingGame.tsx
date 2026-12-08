import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Shuffle,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { GameLaunchConfig, Language, MusicalNote, PitchClass } from '../../types/music';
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
import { audioEngine, type AudioInstrumentId } from '../../audio/audioEngine';
import { ORCHESTRA_SEATS } from '../../logic/orkestraLogic';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useGameRecordActivity } from '../../store/progressContext';
import { useMusicArena,musicRng } from '../../games/musicSocial';

type EarMode =
  | 'pitch-compare'
  | 'note-id'
  | 'interval'
  | 'chord'
  | 'instrument'
  | 'melody';

interface MelodyPatternDef {
  id: string;
  label: Record<Language, string>;
  notes: MusicalNote[];
}

const MELODY_PATTERNS: MelodyPatternDef[] = [
  {
    id: 'asc-step',
    label: { es: 'Ascendente por grados (Do–Re–Mi)', eu: 'Goranzko urratsak (Do–Re–Mi)', en: 'Stepwise up (C–D–E)' },
    notes: [
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'D', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
    ],
  },
  {
    id: 'desc-step',
    label: { es: 'Descendente por grados (Sol–Fa–Mi)', eu: 'Beheranzko urratsak (Sol–Fa–Mi)', en: 'Stepwise down (G–F–E)' },
    notes: [
      { pitchClass: 'G', accidental: '', octave: 4 },
      { pitchClass: 'F', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
    ],
  },
  {
    id: 'major-arp',
    label: { es: 'Arpegio mayor (Do–Mi–Sol)', eu: 'Arpegio nagusia (Do–Mi–Sol)', en: 'Major arpeggio (C–E–G)' },
    notes: [
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
      { pitchClass: 'G', accidental: '', octave: 4 },
    ],
  },
  {
    id: 'arch-motif',
    label: { es: 'Arco melódico (Do–Sol–Mi)', eu: 'Arku melodikoa (Do–Sol–Mi)', en: 'Melodic arch (C–G–E)' },
    notes: [
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'G', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
    ],
  },
  {
    id: 'valley-motif',
    label: { es: 'Valle melódico (Sol–Do–Mi)', eu: 'Haran melodikoa (Sol–Do–Mi)', en: 'Melodic valley (G–C–E)' },
    notes: [
      { pitchClass: 'G', accidental: '', octave: 4 },
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'E', accidental: '', octave: 4 },
    ],
  },
];

const EXTRA_LABELS: Record<
  Language,
  {
    modeInstrument: string;
    modeMelody: string;
    instrumentPrompt: string;
    melodyPrompt: string;
    shuffleBtn: string;
    revealBtn: string;
    pianoHint: string;
    instrumentReveal: string;
  }
> = {
  es: {
    modeInstrument: 'Instrumentos',
    modeMelody: 'Secuencias melódicas',
    instrumentPrompt: 'Escucha el timbre real e identifica qué instrumento está sonando.',
    melodyPrompt: 'Escucha la secuencia melódica de 3 notas y elige el contorno correcto.',
    shuffleBtn: 'Nueva',
    revealBtn: 'Revelar',
    pianoHint: 'Teclado de apoyo interactivo (toca para comparar o responder notas):',
    instrumentReveal: 'Instrumento escuchado:',
  },
  eu: {
    modeInstrument: 'Instrumentuak',
    modeMelody: 'Sekuentzia melodikoak',
    instrumentPrompt: 'Entzun benetako tinbrea eta identifikatu zein instrumentu den.',
    melodyPrompt: 'Entzun 3 notako sekuentzia melodikoa eta aukeratu profil zuzena.',
    shuffleBtn: 'Berria',
    revealBtn: 'Erakutsi',
    pianoHint: 'Laguntzako piano interaktiboa (jo notak alderatzeko edo erantzuteko):',
    instrumentReveal: 'Entzundako instrumentua:',
  },
  en: {
    modeInstrument: 'Instruments',
    modeMelody: 'Melodic Sequences',
    instrumentPrompt: 'Listen to the real instrument timbre and identify which one is playing.',
    melodyPrompt: 'Listen to the 3-note melodic sequence and pick the matching contour.',
    shuffleBtn: 'Shuffle',
    revealBtn: 'Reveal',
    pianoHint: 'Interactive reference keyboard (click keys to compare or answer notes):',
    instrumentReveal: 'Instrument heard:',
  },
};

interface EarQuestion {
  mode: EarMode;
  notes: MusicalNote[];
  harmonic?: boolean;
  instrumentId?: AudioInstrumentId;
  instrumentOptions?: string[];
  answerKey: string;
  conceptKey: string;
  meta?: {
    intervalNameKey?: string;
    semitones?: number;
    chordQuality?: 'major' | 'minor';
    melodyId?: string;
    seatId?: string;
  };
}

const TOTAL_QUESTIONS = 6;
const C4: MusicalNote = { pitchClass: 'C', accidental: '', octave: 4 };

const NATURAL_SCALE_C4: MusicalNote[] = PITCH_CLASSES.map((pc) => ({
  pitchClass: pc,
  accidental: '',
  octave: 4,
}));

const EAR_INSTRUMENT_SEATS = ORCHESTRA_SEATS.filter((s) =>
  ['violin', 'cello', 'harp', 'flute', 'clarinet', 'trumpet', 'french_horn', 'xylophone'].includes(
    s.id
  )
);

function generateEarQuestion(mode: EarMode, prevSignature?: string,rng:()=>number=Math.random): EarQuestion {
  for (let attempt = 0; attempt < 8; attempt++) {
    let q: EarQuestion;

    if (mode === 'pitch-compare') {
      const safePool = NATURAL_SCALE_C4.slice(2);
      const n1 = safePool[Math.floor(rng() * safePool.length)];
      const roll = rng();
      let n2 = n1;
      if (roll < 0.42) {
        n2 = transposeNoteBySemitones(n1, 2 + Math.floor(rng() * 6));
      } else if (roll < 0.84) {
        const drop = 2 + Math.floor(rng() * Math.min(5, Math.max(2, noteToMidi(n1) - 60)));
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
      const target = NATURAL_SCALE_C4[Math.floor(rng() * NATURAL_SCALE_C4.length)];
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
      const root = roots[Math.floor(rng() * roots.length)];
      const iv = INTERVALS[Math.floor(rng() * INTERVALS.length)];
      const top = spellIntervalNote(root, iv.diatonicSteps, iv.semitones);
      q = {
        mode,
        notes: [root, top],
        answerKey: iv.id,
        conceptKey: `ear:interval:${iv.id}`,
        meta: { intervalNameKey: iv.labelKey, semitones: iv.semitones },
      };
    } else if (mode === 'instrument') {
      const target =
        EAR_INSTRUMENT_SEATS[Math.floor(rng() * EAR_INSTRUMENT_SEATS.length)];
      const distractors = EAR_INSTRUMENT_SEATS.filter((s) => s.id !== target.id)
        .sort(() => rng() - 0.5)
        .slice(0, 3)
        .map((s) => s.id);
      const opts = [target.id, ...distractors].sort(() => rng() - 0.5);
      q = {
        mode: 'instrument',
        notes: [
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'E', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
        ],
        instrumentId: target.instrumentId,
        instrumentOptions: opts,
        answerKey: target.id,
        conceptKey: `ear:instrument:${target.id}`,
        meta: { seatId: target.id },
      };
    } else if (mode === 'melody') {
      const pick = MELODY_PATTERNS[Math.floor(rng() * MELODY_PATTERNS.length)];
      q = {
        mode: 'melody',
        notes: pick.notes,
        answerKey: pick.id,
        conceptKey: `ear:melody:${pick.id}`,
        meta: { melodyId: pick.id },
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
      const root = roots[Math.floor(rng() * roots.length)];
      const quality: 'major' | 'minor' = rng() < 0.5 ? 'major' : 'minor';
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

  return generateEarQuestion(mode,undefined,rng);
}

export const EarTrainingGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, language, notation } = useI18n();
  const arena=useMusicArena();
  const recordActivity=useGameRecordActivity();
  const extra = EXTRA_LABELS[language];

  const [mode, setMode] = useState<EarMode>(config.earMode ?? 'pitch-compare');
  const [idx, setIdx] = useState(0);
  const [question, setQuestion] = useState<EarQuestion>(() =>
    generateEarQuestion(config.earMode??'pitch-compare',undefined,arena?musicRng(arena.seed,0):Math.random)
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const audibleCount=useRef(0);
  const audioEvidence=useRef<{question:EarQuestion;readyAt:number}|null>(null);
  const audioTicket=useRef(0);
  const [arenaAudioReady,setArenaAudioReady]=useState(false);
  const readyTimer=useRef<number|null>(null),answeredRef=useRef(false),advancedRef=useRef(-1);

  useEffect(() => () => {audioTicket.current++;if(readyTimer.current!==null)window.clearTimeout(readyTimer.current);audioEngine.stopAll();}, []);

  useEffect(() => audioEngine.subscribe((snapshot) => {
    if (!snapshot.muted) return;
    audioTicket.current++;
    audioEvidence.current = null;
    if (readyTimer.current !== null) window.clearTimeout(readyTimer.current);
    readyTimer.current = null;
    setArenaAudioReady(false);
  }), []);

  const restart = useCallback((nextMode: EarMode) => {
    audioEngine.stopAll();
    setIdx(0);
    setScore(0);
    setSelected(null);
    setRevealed(false);
    setSummary(null);
    mistakesRef.current = [];
    practicedRef.current = [];
    audibleCount.current=0;audioEvidence.current=null;audioTicket.current++;
    answeredRef.current=false;advancedRef.current=-1;setArenaAudioReady(false);
    setQuestion(generateEarQuestion(nextMode));
  }, []);

  const playQuestionAudio = useCallback(async () => {
    const ticket=++audioTicket.current;
    audioEvidence.current=null;
    if(arena){setArenaAudioReady(false);if(readyTimer.current!==null)window.clearTimeout(readyTimer.current);audioEngine.stopAll();}
    if(audioEngine.getMuted())return;
    try{
      let ok=false,wait=1200;
      if (question.mode === 'chord') {
        ok=await audioEngine.playChord(question.notes,'2n','piano');wait=arena?1600:350;
      } else if (question.mode === 'interval') {
        ok=await audioEngine.playInterval(question.notes[0],question.notes[1],true);if(arena)wait=2300;
      } else if (question.mode === 'instrument' && question.instrumentId) {
        const seat=EAR_INSTRUMENT_SEATS.find(s=>s.id===question.meta?.seatId);
        const seq=seat?seat.previewNotes:['C4','E4','G4'];
        ok=await audioEngine.playSequence(seq,320,question.instrumentId);wait=seq.length*320;
      } else if (question.mode === 'melody') {
        ok=await audioEngine.playSequence(question.notes,420,'piano');wait=question.notes.length*420;
      } else {
        ok=await audioEngine.playInterval(question.notes[0],question.notes[1],false);
      }
      const snap=audioEngine.getSnapshot();
      if(ok&&ticket===audioTicket.current&&!snap.muted&&snap.masterVolume>0&&snap.contextState==='running'){
       audioEvidence.current={question,readyAt:performance.now()+wait};
       if(arena)readyTimer.current=window.setTimeout(()=>{if(ticket===audioTicket.current)setArenaAudioReady(true);},wait);
      }
    }catch{/* Playback failure leaves the question unqualified for tutor evidence. */}
  }, [question,arena]);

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
    if (q.mode === 'instrument') {
      const seat = EAR_INSTRUMENT_SEATS.find((s) => s.id === q.meta?.seatId);
      return `${extra.modeInstrument}: ${seat?.name[language] ?? q.answerKey}`;
    }
    if (q.mode === 'melody') {
      const pat = MELODY_PATTERNS.find((m) => m.id === q.meta?.melodyId);
      return `${extra.modeMelody}: ${pat?.label[language] ?? q.answerKey}`;
    }
    return `${t('ear.modePitchCompare')}: ${t(`ear.${q.answerKey}`)}`;
  };

  const handleSelect = (key: string) => {
    if (isAnswered || summary || answeredRef.current) return;
    if(arena){const ev=audioEvidence.current,snap=audioEngine.getSnapshot();if(!arenaAudioReady||ev?.question!==question||performance.now()<ev.readyAt||snap.muted||snap.masterVolume<=0||snap.contextState!=='running'){setArenaAudioReady(false);return;}}
    answeredRef.current=true;setSelected(key);
    setRevealed(true);
    const playback=audioEvidence.current,snap=audioEngine.getSnapshot();
    if(playback?.question===question&&performance.now()>=playback.readyAt&&!snap.muted&&snap.masterVolume>0&&snap.contextState==='running')audibleCount.current++;
    audioTicket.current++;
    const concept = {
      conceptKey: question.conceptKey,
      labelKey: getLocalizedConceptLabel(question),
    };
    practicedRef.current.push(concept);
    if (key === question.answerKey) {
      setScore((s) => s + 1);
      void audioEngine.playFeedback(true);
    } else {
      mistakesRef.current.push(concept);
      void audioEngine.playFeedback(false);
    }
  };

  const handleShuffle = () => {
    if(arena||isAnswered||summary)return;
    audioEngine.stopAll();
    setSelected(null);
    setRevealed(false);
    const prevSig = `${question.answerKey}:${question.notes
      .map((n) => `${n.pitchClass}${n.accidental}${n.octave}`)
      .join('-')}`;
    audioEvidence.current=null;audioTicket.current++;
    setQuestion(generateEarQuestion(mode, prevSig));
  };

  const handleNext = () => {
    if(!isAnswered||summary||advancedRef.current===idx)return;
    advancedRef.current=idx;answeredRef.current=false;
    setArenaAudioReady(false);if(readyTimer.current!==null)window.clearTimeout(readyTimer.current);
    audioEngine.stopAll();
    if (idx + 1 >= TOTAL_QUESTIONS) {
      const res = recordActivity({
        gameId: 'ear-training',
        category: 'ear',
        score,
        total: TOTAL_QUESTIONS,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        doinuCapture:{audioQuestions:audibleCount.current},
        arenaAudioQuestions:audibleCount.current,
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
      setRevealed(false);
      const prevSig = `${question.answerKey}:${question.notes
        .map((n) => `${n.pitchClass}${n.accidental}${n.octave}`)
        .join('-')}`;
      audioEvidence.current=null;audioTicket.current++;
    setQuestion(generateEarQuestion(mode,prevSig,arena?musicRng(arena.seed,idx+1):Math.random));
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
    if (mode === 'instrument') {
      const ids = question.instrumentOptions ?? EAR_INSTRUMENT_SEATS.slice(0, 4).map((s) => s.id);
      return ids.map((id) => ({
        key: id,
        label: EAR_INSTRUMENT_SEATS.find((s) => s.id === id)?.name[language] ?? id,
      }));
    }
    if (mode === 'melody') {
      return MELODY_PATTERNS.map((pat) => ({
        key: pat.id,
        label: pat.label[language],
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
          : mode === 'instrument'
            ? extra.instrumentPrompt
            : mode === 'melody'
              ? extra.melodyPrompt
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
    if (question.mode === 'instrument') {
      const seat = EAR_INSTRUMENT_SEATS.find((s) => s.id === question.meta?.seatId);
      return `${extra.instrumentReveal} ${seat?.name[language] ?? question.answerKey}`;
    }
    if (question.mode === 'melody') {
      const pat = MELODY_PATTERNS.find((m) => m.id === question.meta?.melodyId);
      return pat ? pat.label[language] : '';
    }
    return t('ear.explanationChord', {
      quality:
        question.meta?.chordQuality === 'major'
          ? t('ear.majorChord')
          : t('ear.minorChord'),
      root: formatNoteName(question.notes[0], notation, true),
    });
  })();

  const revealedNotePitchClasses = revealed
    ? new Set(question.notes.map((n) => n.pitchClass))
    : new Set<PitchClass>();

  return (
    <GameShell
      title={t('games.catalog.ear-training.title')}
      subtitle={promptText}
      skill="ear"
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
          <div className="inline-flex flex-wrap rounded-lg bg-[#FAF3E6] dark:bg-[#241C13] p-0.5 border border-[#EBDCB8]/70 dark:border-[#3B2E1E]">
            {([
              { id: 'instrument' as const, label: extra.modeInstrument },
              { id: 'note-id' as const, label: t('ear.modeNoteId') },
              { id: 'interval' as const, label: t('ear.modeInterval') },
              { id: 'chord' as const, label: t('ear.modeChord') },
              { id: 'melody' as const, label: extra.modeMelody },
              { id: 'pitch-compare' as const, label: t('ear.modePitchCompare') },
            ]).map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`ear-mode-${m.id}`}
                onClick={() => {
                  setMode(m.id);
                  restart(m.id);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  mode === m.id
                    ? 'bg-white dark:bg-[#181410] text-slate-900 dark:text-slate-100 shadow-xs'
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
      <div className="music-question-layout">
        {/* Audio playback + Staff Stage (Shuffle / Listen / Reveal) */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF3E6]/65 dark:bg-[#1E1812] border border-[#EBDCB8] dark:border-[#3B2E1E] flex flex-col items-center gap-2.5 text-center">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 max-w-lg">
            {promptText}
          </p>

          {/* Staff Preview (Revealed on Reveal or Answer) */}
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-[#14100C] border border-[#EBDCB8]/80 dark:border-[#2E251B] px-3 py-1 min-h-[86px] flex items-center justify-center">
            {revealed && mode !== 'instrument' ? (
              <StaffScore
                clef="treble"
                notes={question.notes}
                asChord={question.harmonic}
                width={300}
                height={92}
                compact
              />
            ) : (
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {revealed && mode === 'instrument'
                  ? explanationText
                  : '𝄞 · ? ? ?'}
              </p>
            )}
          </div>

          {/* Action Row: Shuffle / Listen / Reveal */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={isAnswered||!!arena}
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E] bg-white dark:bg-[#181410] text-slate-800 dark:text-slate-100 hover:border-[#A25E18] cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#A25E18] dark:text-[#F0B469]" aria-hidden="true" />
              <span>{extra.shuffleBtn}</span>
            </button>

            <button
              type="button"
              data-testid="ear-listen-btn"
              onClick={playQuestionAudio}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#A25E18] hover:bg-[#945414] text-white transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{t('ear.playPrompt')}</span>
            </button>

            <button
              type="button"
              disabled={!!arena}
              onClick={() => {if(!arena)setRevealed(true);}}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{extra.revealBtn}</span>
            </button>

            {mode === 'note-id' && (
              <button
                type="button"
                onClick={() => void audioEngine.playNote(C4, '2n', 'piano')}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>{t('ear.playReference')}</span>
              </button>
            )}
          </div>
        </div>

        {arena&&!arenaAudioReady&&!isAnswered&&<p role="status" className="text-center text-xs text-amber-700 dark:text-amber-300">{t('ear.playPrompt')} · Escuchad el audio antes de responder.</p>}
        {/* Options */}
        <div
          className={`grid gap-2 ${
            options.length === 2
              ? 'grid-cols-2 max-w-md mx-auto'
              : options.length === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : options.length <= 5
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-7'
          }`}
        >
          {options.map((opt) => {
            const isSel = selected === opt.key;
            const isRight = opt.key === question.answerKey;
            let cls =
              'bg-white dark:bg-[#181410] border-slate-200 dark:border-[#3B2E1E] text-slate-900 dark:text-slate-100 hover:border-[#A25E18]';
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
                disabled={isAnswered||!!arena&&!arenaAudioReady}
                onClick={() => handleSelect(opt.key)}
                className={`py-2.5 px-3 rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Reference Mini-Piano Keyboard */}
        <div data-testid="ear-mini-piano" className="space-y-1">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {extra.pianoHint}
          </p>
          <div className="grid grid-cols-7 gap-1 p-1.5 rounded-xl bg-[#2B1E14] border border-[#5A3E28]">
            {NATURAL_SCALE_C4.map((n) => {
              const isHighlighted = revealedNotePitchClasses.has(n.pitchClass);
              return (
                <button
                  key={n.pitchClass}
                  type="button"
                  onClick={() => {
                    void audioEngine.playNote(n, '4n', 'piano');
                    if (mode === 'note-id' && !isAnswered) {
                      handleSelect(n.pitchClass);
                    }
                  }}
                  className={`h-12 rounded-b-lg border text-xs font-bold flex items-end justify-center pb-1.5 transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-amber-300 border-amber-500 text-slate-950'
                      : 'bg-[#FFFEFB] border-slate-300 text-slate-700 hover:bg-[#FAF3E6]'
                  }`}
                >
                  {formatPitchClass(n.pitchClass, notation)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Explained Correction */}
        {isAnswered && (
          <div className="p-3.5 rounded-xl bg-[#FAF3E6]/70 dark:bg-[#241C13] border border-[#EBDCB8] dark:border-[#3B2E1E]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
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
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#A25E18] hover:bg-[#965414] text-white cursor-pointer"
              >
                <span>{t('games.nextQuestion')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
};
