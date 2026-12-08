import { useBiraArena,biraRng } from '../../logic/biraSocial';
import React, { useMemo,useRef,useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Volume2,
} from 'lucide-react';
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
import { WORD_SEARCH_THEMES } from '../../data/c1AndWorldsContent';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import {
  findMatchingPlacement,
  generateWordSearchGrid,
  getStraightLineCells,
  type GridCoord,
} from '../../logic/wordSearchEngine';
import type { EuskaraProgress } from '../../types';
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
  const arena=useBiraArena();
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
    generateWordSearchGrid(WORD_SEARCH_THEMES[initialThemeIdx],9,arena?biraRng(arena.seed,'search'):Math.random)
  );
  const attemptRef=useRef(0),startRef=useRef<GridCoord|null>(null),foundRef=useRef<string[]>([]),finishedRef=useRef(false);
  const [startCell, setStartCell] = useState<GridCoord | null>(null);
  const [hoverCell, setHoverCell] = useState<GridCoord | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [hintCell, setHintCell] = useState<GridCoord | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'retry'; text: string } | null>(null);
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
    if(arena)return;
    startRef.current=null;foundRef.current=[];finishedRef.current=false;attemptRef.current=0;
    euskaraSfx.tap(soundOn);
    setThemeIdx(idx);
    setBoard(generateWordSearchGrid(WORD_SEARCH_THEMES[idx], 9));
    startRef.current=null;setStartCell(null);
    setHoverCell(null);
    setFoundWords([]);
    setHintCell(null);
    setHintsUsed(0);
    setFeedback(null);
    setSummary(null);
  };

  const handleCellClick = (r: number, c: number) => {
    if (summary || finishedRef.current) return;
    const startCell=startRef.current;
    if (!startCell) {
      euskaraSfx.tap(soundOn);
      startRef.current={r,c};setStartCell({ r, c });
      setFeedback(null);
      return;
    }

    if (startCell.r === r && startCell.c === c) {
      startRef.current=null;setStartCell(null);
      return;
    }

    const line = getStraightLineCells(startCell, { r, c });
    if (!line) {
      euskaraSfx.tap(soundOn);
      startRef.current={r,c};setStartCell({ r, c });
      setFeedback({
        kind: 'info',
        text: t(
          'Aukeratu lerro zuzen bat (horizontala edo bertikala).',
          'Selecciona el inicio y el final en línea horizontal o vertical.',
          'Tap start and end letters along a horizontal or vertical line.'
        ),
      });
      return;
    }

    const match = findMatchingPlacement(line, board.placements, new Set(foundRef.current));
    arena?.event({kind:'attempt',index:++attemptRef.current,success:!!match});
    if (match) {
      euskaraSfx.correct(soundOn);
      speakBasqueText(match.word.toLowerCase(), soundOn);
      const nextFound = [...foundRef.current, match.word];
      foundRef.current=nextFound;setFoundWords(nextFound);
      startRef.current=null;setStartCell(null);
      setHoverCell(null);
      setHintCell(null);
      setFeedback({
        kind: 'success',
        text: `${match.word} = ${lang === 'en' ? match.en : match.es}`,
      });

      if (nextFound.length === board.placements.length) {
        finishedRef.current=true;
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
      startRef.current=null;setStartCell(null);
      setFeedback({
        kind: 'retry',
        text: t(
          'Hitz hori ez dago zerrendan. Saiatu berriro!',
          'Esa selección no coincide con una palabra oculta. ¡Inténtalo de nuevo!',
          'That line does not match a hidden word. Try again!'
        ),
      });
    }
  };

  const handleHint = () => {
    if(arena)return;
    const remaining = board.placements.find((p) => !foundWords.includes(p.word));
    if (!remaining) return;
    euskaraSfx.tap(soundOn);
    setHintCell(remaining.cells[0]);
    setHintsUsed((h) => h + 1);
    setFeedback({
      kind: 'info',
      text: t(
        `Pista: «${remaining.word}» (${remaining.es}) nabarmendutako gelaxkan hasten da.`,
        `Pista: «${remaining.word}» (${remaining.es}) empieza en la casilla iluminada.`,
        `Hint: "${remaining.word}" (${remaining.en}) starts at the highlighted tile.`
      ),
    });
  };

  const title = t('Haritzeko Hitz-Zopa', 'Sopa de Letras del Robledal', 'Oak Grove Word Search');

  return (
    <GameShell guardian="bira">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="bira"
            regionName="Harana eta Basoa · Hariztia"
            activityTitle={title}
            sceneSrc={UNIFIED_WORLD_SCENES.biraForestMap}
          />

          <GameHUD
            guardian="bira"
            backLabel={t('Mapara', 'Al mapa', 'To map')}
            eyebrow="Harana eta Basoa · Hitz-Zopa"
            title={title}
            onBack={onExit}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <span className="text-slate-700">
                <strong className="text-[#0B666D]">{foundWords.length}/{board.placements.length}</strong>{' '}
                {t('hitz', 'palabras', 'words')}
              </span>
            }
          />

          <GameProgress
            guardian="bira"
            current={foundWords.length}
            total={board.placements.length}
            label={t('Aurkitutako hitzak', 'Palabras descubiertas', 'Words discovered')}
          />

          {/* Theme Switcher & Action Bar */}
          {!arena&&<div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-2">
              {WORD_SEARCH_THEMES.map((theme, idx) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => loadTheme(idx)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    idx === themeIdx
                      ? 'bg-[#0F7E86] text-white shadow-xs'
                      : 'border border-[#CFE7E6] bg-[#FFFDF9] text-slate-700 hover:border-[#0F7E86]'
                  }`}
                >
                  {lang === 'eu' ? theme.titleEu : lang === 'en' ? theme.titleEn : theme.titleEs}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleHint}
                disabled={Boolean(summary)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {t('Pista', 'Pista', 'Hint')}
              </button>
              <button
                type="button"
                onClick={() => loadTheme(themeIdx)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#D8EEEC] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t('Taula berria', 'Nuevo tablero', 'New board')}
              </button>
            </div>
          </div>}

          {!summary && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Interactive 9x9 Letter Grid */}
              <div className="lg:col-span-7 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-3.5 sm:p-5 shadow-2xs space-y-3">
                <div
                  className="mx-auto w-full max-w-[min(100%,55svh)] grid grid-cols-9 gap-1 sm:gap-1.5 select-none"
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
                        'border-[#DCEAE9] bg-[#F7FBFA] text-slate-800 hover:border-[#0F7E86] hover:bg-[#E9F5F4]';
                      if (isStart) {
                        cellClass =
                          'border-[#0B666D] bg-[#0F7E86] text-white shadow-sm scale-[1.03]';
                      } else if (isPreview) {
                        cellClass = 'border-[#0F7E86] bg-[#C8ECEA] text-[#094A4F]';
                      } else if (isFound) {
                        cellClass = 'border-[#7CCFD1] bg-[#DFF3F2] text-[#0A4F54] font-black';
                      } else if (isHint) {
                        cellClass = 'border-amber-500 bg-amber-100 text-amber-950 ring-2 ring-amber-400/50';
                      }

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleCellClick(r, c)}
                          onMouseEnter={() => startCell && setHoverCell({ r, c })}
                          className={`aspect-square flex items-center justify-center rounded-xl border text-sm sm:text-base font-extrabold transition cursor-pointer ${cellClass}`}
                        >
                          {letter}
                        </button>
                      );
                    })
                  )}
                </div>

                {feedback && (
                  <GameFeedback
                    guardian="bira"
                    kind={feedback.kind}
                    text={feedback.text}
                  />
                )}
              </div>

              {/* Target Word List */}
              <div className="lg:col-span-5 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 shadow-2xs space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B666D]">
                  {t('Bilatzeko 6 hitzak', '6 palabras ocultas', '6 hidden words')}
                </h3>
                <div className="space-y-2">
                  {board.placements.map((item) => {
                    const found = foundWords.includes(item.word);
                    return (
                      <div
                        key={item.word}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition ${
                          found
                            ? 'border-[#7CCFD1] bg-[#E9F5F4] text-[#0A4F54]'
                            : 'border-stone-200 bg-stone-50/60 text-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            {found && <CheckCircle2 className="h-4 w-4 text-[#0F7E86]" />}
                            <span
                              className={`text-sm font-extrabold tracking-wide ${
                                found ? 'line-through text-[#0B666D]' : 'text-slate-900'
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
                          className="rounded-lg border border-[#CFE7E6] bg-white p-1.5 text-[#0B666D] hover:bg-[#E9F5F4] cursor-pointer"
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

          <GameResults
            guardian="bira"
            open={!arena&&Boolean(summary)}
            eyebrow="Harana eta Basoa · Hariztia"
            title={t('Hitz guztiak aurkitu dituzu!', '¡Has encontrado todas las palabras!', 'You found every hidden word!')}
            stars={summary?.stars ?? 0}
            xpEarned={summary?.xpEarned ?? 0}
            guardianMessage={
              summary
                ? getContextualGuardianFeedback({
                    guardian: 'bira',
                    skill: 'vocabulary',
                    outcome: summary.stars >= 2 ? 'success' : 'partial',
                    usedHint: hintsUsed > 0,
                    language: lang,
                  })
                : undefined
            }
            onRestart={() => loadTheme((themeIdx + 1) % WORD_SEARCH_THEMES.length)}
            onBack={onExit}
            restartLabel={t('Hurrengo gaia', 'Siguiente tema', 'Next theme')}
            backLabel={t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
          />
        </>
      )}
    </GameShell>
  );
};
