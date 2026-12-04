import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { buildMemoryDeck, type MemoryCard } from '../../logic/memoryAndArcadeEngine';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import type { EuskaraLevelId, EuskaraProgress } from '../../types';
import { EuskaraCompanionAvatar } from '../EuskaraCompanionAvatar';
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
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [levelScope, setLevelScope] = useState<EuskaraLevelId | 'all'>(progress.selectedLevel);
  const [deck, setDeck] = useState<MemoryCard[]>(() =>
    buildMemoryDeck(progress.selectedLevel, lang, PAIR_COUNT)
  );
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lastMatchToast, setLastMatchToast] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ xpEarned: number; stars: 0 | 1 | 2 | 3; moves: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const startFresh = (nextLevel: EuskaraLevelId | 'all' = levelScope) => {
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
    if (locked || summary) return;
    if (matchedPairIds.includes(card.pairId)) return;
    if (flippedIds.includes(card.cardId)) return;

    euskaraSfx.tap(soundOn);
    if (card.side === 'eu') {
      speakBasqueText(card.speakEu, soundOn);
    }

    const nextFlipped = [...flippedIds, card.cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstId, secondId] = nextFlipped;
      const firstCard = deck.find((c) => c.cardId === firstId);
      const secondCard = deck.find((c) => c.cardId === secondId);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        euskaraSfx.correct(soundOn);
        speakBasqueText(firstCard.speakEu, soundOn);
        const nextMatched = [...matchedPairIds, firstCard.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedIds([]);
        setLastMatchToast(`${firstCard.speakEu} — ${firstCard.side === 'target' ? firstCard.text : secondCard.text}`);

        if (nextMatched.length === PAIR_COUNT) {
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
        setLocked(true);
        euskaraSfx.retry(soundOn);
        timerRef.current = window.setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t('Mapara', 'Al mapa', 'To map')}
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {t('Azokako Bikoteak · Memoria', 'Parejas del Mercado · Memoria', 'Market Memory Pairs')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('Bikoteak', 'Parejas', 'Pairs')}:{' '}
              <strong className="tabular-nums text-emerald-700">
                {matchedPairIds.length}/{PAIR_COUNT}
              </strong>{' '}
              · {t('Jokaldiak', 'Jugadas', 'Moves')}:{' '}
              <strong className="tabular-nums text-slate-800">{moves}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t('Maila', 'Nivel', 'Level')}
            value={levelScope}
            onChange={(e) => startFresh(e.target.value as EuskaraLevelId | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700"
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
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t('Nahastu', 'Barajar', 'Shuffle')}
          </button>
        </div>
      </div>

      {lastMatchToast && !summary && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {t('Bikotea osatuta:', '¡Pareja encontrada!', 'Pair matched:')} <strong>{lastMatchToast}</strong>
          </span>
          <button
            type="button"
            onClick={() => speakBasqueText(lastMatchToast.split(' — ')[0], soundOn)}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200"
          >
            <Volume2 className="h-3.5 w-3.5" />
            EU
          </button>
        </div>
      )}

      {summary ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <EuskaraCompanionAvatar
              companionId={progress.selectedCompanion}
              mood="celebrate"
              accessory={progress.equippedAccessory}
              size="lg"
              animated
            />
          </div>
          <div className="mx-auto mb-3 flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-9 w-9 ${
                  n <= summary.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">
            {t('Azoka osatuta!', '¡Tablero completado!', 'Board cleared!')}
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            {t('6 bikote lortu dituzu', 'Completaste las 6 parejas en', 'Matched all 6 pairs in')}{' '}
            <strong className="tabular-nums text-slate-900">{summary.moves}</strong>{' '}
            {t('jokalditan', 'jugadas', 'moves')} ·{' '}
            <strong className="tabular-nums text-emerald-700">+{summary.xpEarned} XP</strong>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startFresh(levelScope)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" />
              {t('Beste karta batzuk', 'Nueva partida', 'New deck')}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
            </button>
          </div>
        </div>
      ) : (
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
                className={`group relative flex min-h-[104px] sm:min-h-[120px] flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition-all duration-200 ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950 shadow-none'
                    : isFlipped
                      ? card.side === 'eu'
                        ? 'border-emerald-600 bg-white text-emerald-900 shadow-md -translate-y-0.5'
                        : 'border-amber-500 bg-amber-50/40 text-slate-900 shadow-md -translate-y-0.5'
                      : 'border-emerald-700/20 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                {isFlipped ? (
                  <>
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider ${
                        card.side === 'eu' ? 'text-emerald-600' : 'text-amber-700'
                      }`}
                    >
                      {card.side === 'eu' ? 'Euskara' : lang === 'en' ? 'English' : 'Significado'}
                    </span>
                    <span className="mt-1.5 text-sm sm:text-base font-extrabold leading-tight">
                      {card.text}
                    </span>
                    {isMatched && (
                      <CheckCircle2 className="mt-1.5 h-4 w-4 text-emerald-600" />
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-1 opacity-90">
                    <Sparkles className="h-5 w-5 text-emerald-200" />
                    <span className="text-xs font-bold tracking-wide text-emerald-100 tabular-nums">
                      #{idx + 1}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
