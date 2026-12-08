import React, { useCallback, useRef, useState } from 'react';
import { Music2 } from 'lucide-react';
import type { ClefType, GameLaunchConfig, MusicalNote } from '../../types/music';
import { formatNoteName, getNotePoolForClef, noteKeyId } from '../../music/theory';
import { audioEngine } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useGameRecordActivity } from '../../store/progressContext';
import { useMusicArena,musicRng,shuffleMusic } from '../../games/musicSocial';

interface MemoryCard {
  uid: string;
  pairId: string;
  kind: 'staff' | 'label';
  note: MusicalNote;
}

export function createDeck(clef: ClefType, pairCount: number,rng:()=>number=Math.random): MemoryCard[] {
  const pool = getNotePoolForClef(clef, 2).filter((n) => n.accidental === '');
  const shuffledPool = shuffleMusic(pool,rng).slice(0, pairCount);
  const cards: MemoryCard[] = [];

  shuffledPool.forEach((note) => {
    const pid = noteKeyId(note);
    cards.push({ uid: `${pid}-staff`, pairId: pid, kind: 'staff', note });
    cards.push({ uid: `${pid}-label`, pairId: pid, kind: 'label', note });
  });

  return shuffleMusic(cards,rng);
}

export const MusicalMemoryGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, notation } = useI18n();
  const arena=useMusicArena();
  const recordActivity=useGameRecordActivity();

  const [clef, setClef] = useState<ClefType>(config.clef ?? 'treble');
  const [pairCount, setPairCount] = useState<3 | 4 | 6>(arena?.pairCount??4);
  const [deck, setDeck] = useState<MemoryCard[]>(() => createDeck(config.clef ?? 'treble',arena?.pairCount??4,arena?musicRng(arena.seed):Math.random));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const lockRef = useRef(false);
  const attemptRef=useRef(0);
  const flippedRef=useRef<string[]>([]),matchedRef=useRef<string[]>([]);
  const mismatchTimerRef = useRef<number | null>(null);

  const clearMismatchTimer = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      clearMismatchTimer();
      audioEngine.stopAll();
    };
  }, [clearMismatchTimer]);

  const restart = useCallback(
    (nextClef: ClefType, nextPairs: 3 | 4 | 6) => {
      clearMismatchTimer();
      audioEngine.stopAll();
      lockRef.current = false;
      attemptRef.current=0;flippedRef.current=[];matchedRef.current=[];
      setDeck(createDeck(nextClef, nextPairs));
      setFlippedUids([]);
      setMatchedPairs([]);
      setMoves(0);
      setSummary(null);
    },
    [clearMismatchTimer]
  );

  const handleCardClick = (card: MemoryCard) => {
    if (lockRef.current || summary) return;
    if (flippedRef.current.includes(card.uid) || matchedRef.current.includes(card.pairId)) return;

    audioEngine.playNote(card.note, '4n', 'xylophone');
    const nextFlipped = [...flippedRef.current, card.uid];
    flippedRef.current=nextFlipped;setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      attemptRef.current+=1;setMoves(attemptRef.current);
      const first = deck.find((c) => c.uid === nextFlipped[0]);
      const second = card;
      if (first && first.pairId === second.pairId) {
        arena?.event({kind:'pair',index:attemptRef.current,success:true});
        const nextMatched = [...matchedRef.current, second.pairId];
        matchedRef.current=nextMatched;flippedRef.current=[];
        setMatchedPairs(nextMatched);
        setFlippedUids([]);
        audioEngine.playFeedback(true);

        if (nextMatched.length === pairCount) {
          lockRef.current=true;
          const finalMoves = attemptRef.current;
          const idealMoves = pairCount;
          const scoreOutOfTen = Math.max(
            4,
            Math.min(10, Math.round((idealMoves / Math.max(idealMoves, finalMoves)) * 10 + 2))
          );
          const res = recordActivity({
            gameId: 'musical-memory',
            category: 'theory',
            score: scoreOutOfTen,
            total: 10,
            isDailyChallenge: config.isDailyChallenge,
            sourceLessonId: config.sourceLessonId,
          });
          setSummary({
            score: scoreOutOfTen,
            total: 10,
            xpEarned: res.xpEarned,
            stars: res.stars,
          });
        }
      } else {
        lockRef.current = true;
        clearMismatchTimer();
        mismatchTimerRef.current = window.setTimeout(() => {
          flippedRef.current=[];setFlippedUids([]);
          arena?.event({kind:'pair',index:attemptRef.current,success:false});
          lockRef.current = false;
          mismatchTimerRef.current = null;
        }, 780);
      }
    }
  };

  return (
    <GameShell
      title={t('games.catalog.musical-memory.title')}
      subtitle={t('memory.instruction')}
      skill="theory"
      onExit={onExit}
      onRestart={() => restart(clef, pairCount)}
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
                    restart(c, pairCount);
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

          <div className="inline-flex rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
            {([
              { n: 3 as const, label: t('memory.sizeSmall') },
              { n: 4 as const, label: t('memory.sizeMedium') },
              { n: 6 as const, label: t('memory.sizeLarge') },
            ]).map((opt) => (
              <button
                key={opt.n}
                type="button"
                onClick={() => {
                  setPairCount(opt.n);
                  restart(clef, opt.n);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  pairCount === opt.n
                    ? 'bg-[#B4691E] text-white shadow-xs'
                    : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-4 text-xs font-medium text-[#6B543F] dark:text-[#C7AE8D] tabular-nums">
            <span>
              {t('memory.pairsFound')}: <strong className="text-[#2F1E12] dark:text-[#FDF6E9]">{matchedPairs.length}/{pairCount}</strong>
            </span>
            <span>
              {t('memory.moves')}: <strong className="text-[#2F1E12] dark:text-[#FDF6E9]">{moves}</strong>
            </span>
          </div>
        </>
      }
    >
      <div
        className={`grid gap-4 ${
          pairCount === 6
            ? 'grid-cols-3 sm:grid-cols-4'
            : pairCount === 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : 'grid-cols-2 sm:grid-cols-3'
        }`}
      >
        {deck.map((card, index) => {
          const isMatched = matchedPairs.includes(card.pairId);
          const isOpen = isMatched || flippedUids.includes(card.uid);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(card)}
              aria-label={
                isOpen
                  ? formatNoteName(card.note, notation, true)
                  : `#${index + 1}`
              }
              className={`min-h-[80px] sm:min-h-[110px] rounded-xl border-2 p-3 flex flex-col items-center justify-center transition-all cursor-pointer ${
                isMatched
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700'
                  : isOpen
                    ? 'bg-[#FFFDF9] dark:bg-[#241A12] border-[#B4691E] shadow-sm'
                    : 'bg-[#FAF1DF] dark:bg-[#2F2319] border-[#E6D3B3] dark:border-[#4A3726] hover:border-[#B4691E]'
              }`}
            >
              {isOpen ? (
                card.kind === 'staff' ? (
                  <div className="w-full max-w-[140px]">
                    <StaffScore
                      clef={clef}
                      notes={[card.note]}
                      width={150}
                      height={110}
                      compact
                    />
                  </div>
                ) : (
                  <span className="text-2xl font-display font-bold text-[#2F1E12] dark:text-[#FDF6E9]">
                    {formatNoteName(card.note, notation, true)}
                  </span>
                )
              ) : (
                <div className="flex flex-col items-center gap-1 text-[#9A7A58] dark:text-[#C7AE8D]">
                  <Music2 className="w-7 h-7" aria-hidden="true" />
                  <span className="text-xs font-mono">#{index + 1}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
};
