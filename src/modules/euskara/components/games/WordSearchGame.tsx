import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import { WORD_SEARCH_THEMES } from '../../data/c1AndWorldsContent';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import {
  findMatchingPlacement,
  generateWordSearchGrid,
  getStraightLineCells,
  type GridCoord,
} from '../../logic/wordSearchEngine';
import type { EuskaraProgress } from '../../types';
import { EuskaraCompanionAvatar } from '../EuskaraCompanionAvatar';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

interface WordSearchGameProps {
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

export const WordSearchGame: React.FC<WordSearchGameProps> = ({
  progress,
  onExit,
  onCompleteSession,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const initialThemeIdx =
    progress.selectedLevel === 'maisuak'
      ? 3
      : progress.selectedLevel === 'adituak' || progress.selectedLevel === 'bidelariak'
        ? 2
        : progress.selectedLevel === 'esploratzaileak'
          ? 1
          : 0;

  const [themeIdx, setThemeIdx] = useState(initialThemeIdx);
  const [board, setBoard] = useState(() =>
    generateWordSearchGrid(WORD_SEARCH_THEMES[initialThemeIdx], 9)
  );
  const [startCell, setStartCell] = useState<GridCoord | null>(null);
  const [hoverCell, setHoverCell] = useState<GridCoord | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [hintCell, setHintCell] = useState<GridCoord | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ xpEarned: number; stars: 0 | 1 | 2 | 3 } | null>(null);

  const activeTheme = WORD_SEARCH_THEMES[themeIdx];

  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    for (const p of board.placements) {
      if (foundWords.includes(p.word)) {
        for (const c of p.cells) set.add(`${c.r},${c.c}`);
      }
    }
    return set;
  }, [board.placements, foundWords]);

  const previewCellSet = useMemo(() => {
    const set = new Set<string>();
    if (!startCell) return set;
    set.add(`${startCell.r},${startCell.c}`);
    if (hoverCell) {
      const line = getStraightLineCells(startCell, hoverCell);
      if (line) {
        for (const c of line) set.add(`${c.r},${c.c}`);
      }
    }
    return set;
  }, [startCell, hoverCell]);

  const loadTheme = (idx: number) => {
    euskaraSfx.tap(soundOn);
    setThemeIdx(idx);
    setBoard(generateWordSearchGrid(WORD_SEARCH_THEMES[idx], 9));
    setStartCell(null);
    setHoverCell(null);
    setFoundWords([]);
    setHintCell(null);
    setHintsUsed(0);
    setFeedback(null);
    setSummary(null);
  };

  const handleCellClick = (r: number, c: number) => {
    if (summary) return;
    if (!startCell) {
      euskaraSfx.tap(soundOn);
      setStartCell({ r, c });
      setFeedback(null);
      return;
    }

    if (startCell.r === r && startCell.c === c) {
      setStartCell(null);
      return;
    }

    const line = getStraightLineCells(startCell, { r, c });
    if (!line) {
      // Shift start to newly clicked cell if not aligned horizontally/vertically
      euskaraSfx.tap(soundOn);
      setStartCell({ r, c });
      setFeedback(
        t(
          'Aukeratu lerro zuzen bat (horizontala edo bertikala).',
          'Selecciona el inicio y el final en línea horizontal o vertical.',
          'Tap start and end letters along a horizontal or vertical line.'
        )
      );
      return;
    }

    const match = findMatchingPlacement(line, board.placements, new Set(foundWords));
    if (match) {
      euskaraSfx.correct(soundOn);
      speakBasqueText(match.word.toLowerCase(), soundOn);
      const nextFound = [...foundWords, match.word];
      setFoundWords(nextFound);
      setStartCell(null);
      setHoverCell(null);
      setHintCell(null);
      setFeedback(`${match.word} = ${lang === 'en' ? match.en : match.es}`);

      if (nextFound.length === board.placements.length) {
        const stars: 1 | 2 | 3 = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
        const res = onCompleteSession({
          mode: 'baso-zopa',
          chapterId: 'baso-zopa',
          title: `Hitz-Zopa · ${activeTheme.titleEu}`,
          correct: board.placements.length,
          total: board.placements.length,
          overrideStars: stars,
          wordSearchAdded: 1,
          c1SolvedAdded: activeTheme.level === 'maisuak' ? 2 : 0,
        });
        euskaraSfx.victory(soundOn);
        setSummary({ xpEarned: res.xpEarned, stars: res.stars });
      }
    } else {
      euskaraSfx.retry(soundOn);
      setStartCell(null);
      setFeedback(
        t(
          'Hitz hori ez dago zerrendan. Saiatu berriro!',
          'Esa selección no coincide con una palabra oculta. ¡Inténtalo de nuevo!',
          'That line does not match a hidden word. Try again!'
        )
      );
    }
  };

  const handleHint = () => {
    const remaining = board.placements.find((p) => !foundWords.includes(p.word));
    if (!remaining) return;
    euskaraSfx.tap(soundOn);
    setHintCell(remaining.cells[0]);
    setHintsUsed((h) => h + 1);
    setFeedback(
      t(
        `Pista: «${remaining.word}» (${remaining.es}) nabarmendutako gelaxkan hasten da.`,
        `Pista: «${remaining.word}» (${remaining.es}) empieza en la casilla iluminada.`,
        `Hint: "${remaining.word}" (${remaining.en}) starts at the highlighted tile.`
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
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
              {t('Haritzeko Hitz-Zopa', 'Sopa de Letras del Robledal', 'Oak Grove Word Search')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('Sakatu lehen letra eta azken letra', 'Pulsa la primera letra y luego la última', 'Tap first letter, then last letter')} ·{' '}
              <strong className="tabular-nums text-emerald-700">
                {foundWords.length}/{board.placements.length}
              </strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={Boolean(summary)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {t('Pista', 'Pista', 'Hint')}
          </button>
          <button
            type="button"
            onClick={() => loadTheme(themeIdx)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t('Taula berria', 'Nuevo tablero', 'New board')}
          </button>
        </div>
      </div>

      {/* Theme switcher */}
      <div className="flex flex-wrap gap-2">
        {WORD_SEARCH_THEMES.map((theme, idx) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => loadTheme(idx)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
              idx === themeIdx
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
            }`}
          >
            {lang === 'eu' ? theme.titleEu : lang === 'en' ? theme.titleEn : theme.titleEs}
          </button>
        ))}
      </div>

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
            {t('Hitz guztiak aurkitu dituzu!', '¡Has encontrado todas las palabras!', 'You found every hidden word!')}
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            <strong className="tabular-nums text-emerald-700">+{summary.xpEarned} XP</strong>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => loadTheme((themeIdx + 1) % WORD_SEARCH_THEMES.length)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              {t('Hurrengo gaia', 'Siguiente tema', 'Next theme')}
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive 9x9 Letter Grid */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-sm">
            <div
              className="grid grid-cols-9 gap-1 sm:gap-1.5 select-none"
              onMouseLeave={() => setHoverCell(null)}
            >
              {board.grid.map((row, r) =>
                row.map((letter, c) => {
                  const key = `${r},${c}`;
                  const isFound = foundCellSet.has(key);
                  const isPreview = previewCellSet.has(key);
                  const isStart = startCell?.r === r && startCell?.c === c;
                  const isHint = hintCell?.r === r && hintCell?.c === c;

                  let cellClass =
                    'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50';
                  if (isStart) {
                    cellClass =
                      'border-emerald-700 bg-emerald-600 text-white shadow-sm scale-[1.03]';
                  } else if (isPreview) {
                    cellClass = 'border-emerald-500 bg-emerald-200 text-emerald-950';
                  } else if (isFound) {
                    cellClass = 'border-emerald-300 bg-emerald-100 text-emerald-900 font-black';
                  } else if (isHint) {
                    cellClass = 'border-amber-500 bg-amber-100 text-amber-950 ring-2 ring-amber-400/50';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      onMouseEnter={() => startCell && setHoverCell({ r, c })}
                      className={`aspect-square flex items-center justify-center rounded-xl border text-sm sm:text-base font-extrabold transition ${cellClass}`}
                    >
                      {letter}
                    </button>
                  );
                })
              )}
            </div>

            {feedback && (
              <p className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-900">
                {feedback}
              </p>
            )}
          </div>

          {/* Target Word List */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              {t('Bilatzeko 6 hitzak', '6 palabras ocultas', '6 hidden words')}
            </h3>
            <div className="space-y-2">
              {board.placements.map((item) => {
                const found = foundWords.includes(item.word);
                return (
                  <div
                    key={item.word}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 transition ${
                      found
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50/60 text-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        {found && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        <span
                          className={`text-sm font-extrabold tracking-wide ${
                            found ? 'line-through text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {item.word}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {lang === 'en' ? item.en : item.es}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakBasqueText(item.word.toLowerCase(), soundOn)}
                      aria-label={`${t('Entzun', 'Escuchar', 'Listen')} ${item.word}`}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
