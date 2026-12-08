import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, Volume2, XCircle } from 'lucide-react';
import type { ClefType, GameLaunchConfig } from '../../types/music';
import {
  formatNoteName,
  generateMelodyDetectiveRound,
  type MelodyDetectiveRound,
} from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useGameRecordActivity } from '../../store/progressContext';
import { useMusicArena,musicRng } from '../../games/musicSocial';

const TOTAL_ROUNDS = 6;

export const MelodyDetectiveGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const arena=useMusicArena();
  const recordActivity=useGameRecordActivity();

  const [clef, setClef] = useState<ClefType>(config.clef ?? 'treble');
  const [level, setLevel] = useState<1 | 2 | 3>(config.level ?? 1);
  const [roundIdx, setRoundIdx] = useState(0);
  const [puzzle, setPuzzle] = useState<MelodyDetectiveRound>(() =>
    generateMelodyDetectiveRound(config.clef ?? 'treble',config.level??1,arena?musicRng(arena.seed,0):Math.random)
  );
  const [playingStep, setPlayingStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [arenaHeard,setArenaHeard]=useState(false);
  const playbackRef=useRef(0),answeredRef=useRef(false),advancedRef=useRef(-1);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  useEffect(() => () => {playbackRef.current++;audioEngine.stopAll();}, []);

  useEffect(() => audioEngine.subscribe((snapshot) => {
    if (!snapshot.muted) return;
    playbackRef.current++;
    setIsPlaying(false);
    setPlayingStep(-1);
    setArenaHeard(false);
  }), []);

  const restart = useCallback((nextClef: ClefType, nextLevel: 1 | 2 | 3) => {
    playbackRef.current++;answeredRef.current=false;advancedRef.current=-1;setArenaHeard(false);
    audioEngine.stopAll();
    setIsPlaying(false);
    setPlayingStep(-1);
    setRoundIdx(0);
    setScore(0);
    setPickedIndex(null);
    setSummary(null);
    mistakesRef.current = [];
    practicedRef.current = [];
    setPuzzle(generateMelodyDetectiveRound(nextClef, nextLevel));
  }, []);

  const playMelody = (which: 'sabotaged' | 'written') => {
    setIsPlaying(true);
    const notes = which === 'sabotaged' ? puzzle.playedNotes : puzzle.writtenNotes;
    const ticket=++playbackRef.current;let scheduled=false;
    if(arena&&which==='sabotaged')setArenaHeard(false);
    void audioEngine.playSequence(notes, 560, 'piano', {
      duration: '4n',
      onStep: (idx) => setPlayingStep(idx),
      onDone: () => {
        if(ticket!==playbackRef.current)return;
        setPlayingStep(-1);setIsPlaying(false);
        const snap=audioEngine.getSnapshot();
        if(arena&&which==='sabotaged'&&scheduled&&!snap.muted&&snap.masterVolume>0&&snap.contextState==='running')setArenaHeard(true);
      },
    }).then(ok=>{scheduled=ok;if(!ok&&ticket===playbackRef.current){setIsPlaying(false);setPlayingStep(-1);}}).catch(()=>{if(ticket===playbackRef.current)setIsPlaying(false);});
  };

  const isAnswered = pickedIndex !== null;
  const isCorrect = pickedIndex === puzzle.sabotagedIndex;

  const handlePick = (idx: number) => {
    if (isAnswered || summary || answeredRef.current || (arena&&!arenaHeard)) return;
    if(arena){const snap=audioEngine.getSnapshot();if(snap.muted||snap.masterVolume<=0||snap.contextState!=='running'){setArenaHeard(false);return;}}
    answeredRef.current=true;setPickedIndex(idx);

    const concept = {
      conceptKey: `detective:${clef}:L${level}`,
      labelKey: `${t('games.catalog.melody-detective.title')} (${t(`games.level${level}`)})`,
    };
    practicedRef.current.push(concept);

    if (idx === puzzle.sabotagedIndex) {
      setScore((s) => s + 1);
      audioEngine.playFeedback(true);
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  };

  const handleNext = () => {
    if(!isAnswered||summary||advancedRef.current===roundIdx)return;
    advancedRef.current=roundIdx;answeredRef.current=false;
    arena?.event({kind:'round',index:roundIdx+1});
    playbackRef.current++;setArenaHeard(false);
    audioEngine.stopAll();
    setIsPlaying(false);
    setPlayingStep(-1);

    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const res = recordActivity({
        gameId: 'melody-detective',
        category: 'ear',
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
      setRoundIdx((i) => i + 1);
      setPickedIndex(null);
      setPuzzle(generateMelodyDetectiveRound(clef,level,arena?musicRng(arena.seed,roundIdx+1):Math.random));
    }
  };

  const noteColors = isAnswered
    ? puzzle.writtenNotes.map((_, i) =>
        i === puzzle.sabotagedIndex ? '#e11d48' : '#059669'
      )
    : undefined;

  return (
    <GameShell
      title={t('games.catalog.melody-detective.title')}
      subtitle={t('detective.subtitle')}
      skill="ear"
      currentStep={roundIdx}
      totalSteps={TOTAL_ROUNDS}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(clef, level)}
      summary={summary}
      controls={
        <>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
              {t('games.clefLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
              {(['treble', 'bass'] as ClefType[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setClef(c);
                    restart(c, level);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    clef === c
                      ? 'bg-[#B4691E] text-white shadow-xs'
                      : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
                  }`}
                >
                  {t(c === 'treble' ? 'games.clefTreble' : 'games.clefBass')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D]">
              {t('games.levelLabel')}:
            </span>
            <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
              {([1, 2, 3] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevel(lvl);
                    restart(clef, lvl);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    level === lvl
                      ? 'bg-[#B4691E] text-white shadow-xs'
                      : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
                  }`}
                >
                  {t(`games.level${lvl}`)}
                </button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <div className="music-question-layout">
        {/* Written Score + Audio Playback Controls */}
        <div className="p-6 rounded-xl bg-[#FAF1DF]/65 dark:bg-[#261B12] border border-[#E6D3B3] dark:border-[#4A3726] flex flex-col items-center gap-4">
          <div className="w-full max-w-md rounded-xl bg-[#FFFDF9] dark:bg-[#1A130D] p-2 border border-[#E6D3B3]/70 dark:border-[#3A2B1D]">
            <StaffScore
              clef={clef}
              timeSignature="4/4"
              notes={puzzle.writtenNotes}
              highlightIndex={playingStep}
              noteColors={noteColors}
              width={440}
              height={148}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={isPlaying}
              onClick={() => playMelody('sabotaged')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#B4691E] hover:bg-[#965414] text-white shadow-[0_3px_0_#7A420E] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{t('detective.playSabotaged')}</span>
            </button>

            {isAnswered && (
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => playMelody('written')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-[#E6D3B3] dark:border-[#4A3726] bg-[#FFFDF9] dark:bg-[#241A12] text-[#3B2616] dark:text-[#FDF6E9] hover:bg-[#FAF1DF] disabled:opacity-60 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{t('detective.playWritten')}</span>
              </button>
            )}
          </div>
        </div>

        {arena&&!arenaHeard&&!isAnswered&&<p role="status" className="text-center text-xs text-amber-700 dark:text-amber-300">{t('detective.playSabotaged')} · Escuchad la melodía completa antes de responder.</p>}
        {/* 4 Clickable Suspect Note Slots */}
        <div className="space-y-2.5">
          <p className="text-center text-sm font-semibold text-[#5B3C1C] dark:text-[#EAD8BC]">
            {t('detective.pickPrompt')}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {puzzle.writtenNotes.map((note, idx) => {
              const isPlayingNow = playingStep === idx;
              const isSel = pickedIndex === idx;
              const isCulprit = idx === puzzle.sabotagedIndex;

              let cls =
                'bg-[#FFFDF9] dark:bg-[#241A12] border-[#E6D3B3] dark:border-[#4A3726] text-[#3B2616] dark:text-[#FDF6E9] hover:border-[#B4691E]';
              if (isPlayingNow && !isAnswered) {
                cls =
                  'bg-[#FAF1DF] dark:bg-[#3A281A] border-[#B4691E] text-[#8A4F17] dark:text-[#F3C46B] scale-[1.02]';
              }
              if (isAnswered) {
                if (isCulprit) {
                  cls =
                    'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-100';
                } else if (isSel) {
                  cls =
                    'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-900 dark:text-amber-100';
                } else {
                  cls =
                    'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered||!!arena&&!arenaHeard}
                  onClick={() => handlePick(idx)}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="inline-flex items-center gap-1 text-xs font-mono opacity-75">
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    {t('detective.noteSlot', { n: idx + 1 })}
                  </span>
                  <span className="text-lg font-display font-bold">
                    {formatNoteName(note, notation, true)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Verdict Banner */}
        {isAnswered && (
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
              <span className="text-sm font-semibold">
                {t(isCorrect ? 'detective.caseSolved' : 'detective.caseMissed', {
                  n: puzzle.sabotagedIndex + 1,
                  written: formatNoteName(
                    puzzle.writtenNotes[puzzle.sabotagedIndex],
                    notation,
                    true
                  ),
                  played: formatNoteName(
                    puzzle.playedNotes[puzzle.sabotagedIndex],
                    notation,
                    true
                  ),
                  dir: t(
                    puzzle.direction === 'higher'
                      ? 'detective.dirHigher'
                      : 'detective.dirLower'
                  ),
                })}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#B4691E] hover:bg-[#965414] text-white cursor-pointer"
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
