import { useBiraArena,biraRng } from '../../logic/biraSocial';
import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  GameFeedback,
  GameHUD,
  GameProgress,
  GameResults,
  GameShell,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import { getContextualGuardianFeedback } from '../../../../guardians/guardianFeedback';
import { UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
import { buildMemoryDeck, type MemoryCard } from '../../logic/memoryAndArcadeEngine';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import type { EuskaraLevelId, EuskaraProgress } from '../../types';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

interface MemoryPairsGameProps {
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

const PAIR_COUNT = 6;

export const MemoryPairsGame: React.FC<MemoryPairsGameProps> = ({
  progress,
  onExit,
  onCompleteSession,
}) => {
  const arena=useBiraArena();
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [levelScope, setLevelScope] = useState<EuskaraLevelId | 'all'>(progress.selectedLevel);
  const [deck, setDeck] = useState<MemoryCard[]>(() =>
    buildMemoryDeck(progress.selectedLevel,lang,PAIR_COUNT,arena?biraRng(arena.seed,'memory'):Math.random,!!arena)
  );
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lastMatchToast, setLastMatchToast] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ xpEarned: number; stars: 0 | 1 | 2 | 3; moves: number } | null>(null);
  const timerRef = useRef<number | null>(null);
  const flippedRef=useRef<string[]>([]),matchedRef=useRef<string[]>([]),lockedRef=useRef(false),movesRef=useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const startFresh = (nextLevel: EuskaraLevelId | 'all' = levelScope) => {
    if(arena)return;
    flippedRef.current=[];matchedRef.current=[];lockedRef.current=false;movesRef.current=0;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    euskaraSfx.tap(soundOn);
    setLevelScope(nextLevel);
    setDeck(buildMemoryDeck(nextLevel, lang, PAIR_COUNT));
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setLocked(false);
    setLastMatchToast(null);
    setSummary(null);
  };

  const handleCardClick = (card: MemoryCard) => {
    if (locked || lockedRef.current || summary) return;
    if (matchedRef.current.includes(card.pairId)) return;
    if (flippedRef.current.includes(card.cardId)) return;

    euskaraSfx.tap(soundOn);
    if (card.side === 'eu') {
      speakBasqueText(card.speakEu, soundOn);
    }

    const nextFlipped = [...flippedRef.current, card.cardId];
    flippedRef.current=nextFlipped;setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = ++movesRef.current;
      setMoves(nextMoves);
      const [firstId, secondId] = nextFlipped;
      const firstCard = deck.find((c) => c.cardId === firstId);
      const secondCard = deck.find((c) => c.cardId === secondId);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        euskaraSfx.correct(soundOn);
        speakBasqueText(firstCard.speakEu, soundOn);
        arena?.event({kind:'attempt',index:nextMoves,success:true});
        const nextMatched = [...matchedRef.current, firstCard.pairId];
        matchedRef.current=nextMatched;flippedRef.current=[];
        setMatchedPairIds(nextMatched);
        setFlippedIds([]);
        setLastMatchToast(`${firstCard.speakEu} — ${firstCard.side === 'target' ? firstCard.text : secondCard.text}`);

        if (nextMatched.length === PAIR_COUNT) {
          lockedRef.current=true;
          const stars: 1 | 2 | 3 = nextMoves <= 8 ? 3 : nextMoves <= 11 ? 2 : 1;
          const res = onCompleteSession({
            mode: 'azoka-bikoteak',
            chapterId: 'azoka-bikoteak',
            title: 'Azokako Bikoteak',
            correct: PAIR_COUNT,
            total: PAIR_COUNT,
            overrideStars: stars,
            masteredVocabIds: nextMatched,
            memoryAdded: 1,
          });
          euskaraSfx.victory(soundOn);
          setSummary({ xpEarned: res.xpEarned, stars: res.stars, moves: nextMoves });
        }
      } else {
        lockedRef.current=true;setLocked(true);
        euskaraSfx.retry(soundOn);
        timerRef.current = window.setTimeout(() => {
          arena?.event({kind:'attempt',index:nextMoves,success:false});
          flippedRef.current=[];lockedRef.current=false;
          setFlippedIds([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const title = t('Azokako Bikoteak · Memoria', 'Parejas del Mercado · Memoria', 'Market Memory Pairs');

  return (
    <GameShell guardian="bira">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="bira"
            regionName="Itsasaldeko Herria · Azoka"
            activityTitle={title}
            sceneSrc={UNIFIED_WORLD_SCENES.biraCoastMap}
          />

          <GameHUD
            guardian="bira"
            backLabel={t('Mapara', 'Al mapa', 'To map')}
            eyebrow="Itsasaldeko Herria · Memoria"
            title={title}
            onBack={onExit}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-700">
                  {t('Bikoteak', 'Parejas', 'Pairs')}:{' '}
                  <strong className="text-[#0B666D]">{matchedPairIds.length}/{PAIR_COUNT}</strong>
                </span>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <span className="text-slate-600">
                  {t('Jokaldiak', 'Jugadas', 'Moves')}: <strong>{moves}</strong>
                </span>
              </div>
            }
          />

          <GameProgress
            guardian="bira"
            current={matchedPairIds.length}
            total={PAIR_COUNT}
            label={t('Bikote osatuak', 'Parejas encontradas', 'Matched pairs')}
          />

          {/* Compact Filter & Shuffle Bar */}
          {!arena&&<div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] px-4 py-2.5">
            <select
              aria-label={t('Maila', 'Nivel', 'Level')}
              value={levelScope}
              onChange={(e) => startFresh(e.target.value as EuskaraLevelId | 'all')}
              className="rounded-xl border border-[#CFE7E6] bg-[#F2F9F8] px-3 py-1.5 text-xs font-bold text-[#0B666D] cursor-pointer"
            >
              <option value="all">{t('Maila guztiak (A1–C1)', 'Todos (A1–C1)', 'All levels (A1–C1)')}</option>
              <option value="hasiberriak">A1 · Hasiberriak</option>
              <option value="esploratzaileak">A2 · Esploratzaileak</option>
              <option value="bidelariak">B1 · Bidelariak</option>
              <option value="adituak">B2 · Adituak</option>
              <option value="maisuak">C1 · Maisuak</option>
            </select>

            <button
              type="button"
              onClick={() => startFresh(levelScope)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#D8EEEC] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('Nahastu', 'Barajar', 'Shuffle')}
            </button>
          </div>}

          {lastMatchToast && !summary && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">
                <GameFeedback
                  guardian="bira"
                  kind="success"
                  title={t('Bikotea osatuta!', '¡Pareja encontrada!', 'Pair matched!')}
                  text={lastMatchToast}
                />
              </div>
              <button
                type="button"
                onClick={() => speakBasqueText(lastMatchToast.split(' — ')[0], soundOn)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#FFFDF9] px-3 py-2 text-xs font-bold text-[#0B666D] border border-[#CFE7E6] hover:bg-[#E9F5F4] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                EU
              </button>
            </div>
          )}

          {!summary && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {deck.map((card, idx) => {
                const isMatched = matchedPairIds.includes(card.pairId);
                const isFlipped = isMatched || flippedIds.includes(card.cardId);

                return (
                  <button
                    key={card.cardId}
                    type="button"
                    onClick={() => handleCardClick(card)}
                    disabled={isMatched}
                    aria-label={isFlipped ? card.text : `${t('Karta', 'Carta', 'Card')} ${idx + 1}`}
                    className={`group relative flex min-h-[104px] sm:min-h-[120px] flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition-all duration-200 cursor-pointer ${
                      isMatched
                        ? 'border-[#0F7E86]/50 bg-[#E9F5F4] text-[#0A4F54] shadow-none cursor-default'
                        : isFlipped
                          ? card.side === 'eu'
                            ? 'border-[#0F7E86] bg-[#FFFDF9] text-[#0A4F54] shadow-md -translate-y-0.5'
                            : 'border-[#C66E4E] bg-[#FDF6EE] text-slate-900 shadow-md -translate-y-0.5'
                          : 'border-[#0B666D]/30 bg-gradient-to-br from-[#0F7E86] to-[#0B666D] text-white shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                    }`}
                  >
                    {isFlipped ? (
                      <>
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            card.side === 'eu' ? 'text-[#0B666D]' : 'text-[#A65336]'
                          }`}
                        >
                          {card.side === 'eu' ? 'Euskara' : lang === 'en' ? 'English' : 'Significado'}
                        </span>
                        <span className="mt-1.5 text-sm sm:text-base font-extrabold leading-tight">
                          {card.text}
                        </span>
                        {isMatched && (
                          <CheckCircle2 className="mt-1.5 h-4 w-4 text-[#0F7E86]" />
                        )}
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1 opacity-95">
                        <Sparkles className="h-5 w-5 text-[#B4E8EA]" />
                        <span className="text-xs font-bold tracking-wide text-[#DFF6F6] tabular-nums">
                          #{idx + 1}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <GameResults
            guardian="bira"
            open={!arena&&Boolean(summary)}
            eyebrow="Itsasaldeko Herria · Azoka"
            title={t('Azoka osatuta!', '¡Tablero completado!', 'Board cleared!')}
            subtitle={
              summary
                ? `${t('6 bikote lortu dituzu', 'Completaste las 6 parejas en', 'Matched all 6 pairs in')} ${summary.moves} ${t('jokalditan', 'jugadas', 'moves')}`
                : undefined
            }
            stars={summary?.stars ?? 0}
            xpEarned={summary?.xpEarned ?? 0}
            guardianMessage={
              summary
                ? getContextualGuardianFeedback({
                    guardian: 'bira',
                    skill: 'vocabulary',
                    outcome: summary.stars >= 2 ? 'success' : 'partial',
                    language: lang,
                  })
                : undefined
            }
            onRestart={() => startFresh(levelScope)}
            onBack={onExit}
            restartLabel={t('Beste karta batzuk', 'Nueva partida', 'New deck')}
            backLabel={t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
          />
        </>
      )}
    </GameShell>
  );
};
