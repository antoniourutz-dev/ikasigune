import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Check,
  Eraser,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { calculateAdventureStars } from '../../game/adventureEngine';
import {
  SYMMETRY_PUZZLES,
  evaluateSymmetryBoard,
} from '../../game/expandedAdventureEngine';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import { gameSfx } from '../../game/soundFx';
import { mapPointerToCanvasCoords } from '../../utils/responsiveLayout';
import {
  GameFeedback,
  GameProgress,
  HintPanel,
} from '../../../../guardians/game-ui/IkasiGameKit';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';
import {
  FloatingPopup,
  SparkParticle,
  drawKiboMini,
  spawnBurst,
  spawnFloatingText,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
} from './kiboCanvasSprite';

interface SymmetryMosaicGameProps {
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  onBackToMap: () => void;
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    solvedCount: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
}

const CANVAS_W = 500;
const CANVAS_H = 420;
const BOARD_SIZE = 324; // 6 cells × 54px
const CELL_PX = BOARD_SIZE / 6;
const BOARD_X = 34;
const BOARD_Y = 58;

export function SymmetryMosaicGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
}: SymmetryMosaicGameProps) {
  const meta = getCanonicalAdventureMeta('taller-simetrias');
  const chapter = meta.chapter;
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const muted = soundEnabled !== undefined ? !soundEnabled : localMuted;
  const handleToggleMute = useCallback(() => {
    if (onToggleSound) {
      onToggleSound(muted);
    } else {
      setLocalMuted((m) => !m);
    }
  }, [onToggleSound, muted]);
  const [finished, setFinished] = useState(false);
  const [completedReported, setCompletedReported] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'hint'; text: string }>({
    kind: 'idle',
    text: 'Toca las casillas de piedra del lado espejo para engastar los cristales en simetría.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const moodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');
  const stateRef = useRef({
    puzzle: SYMMETRY_PUZZLES[0],
    selected: new Set<string>(),
    hover: null as [number, number] | null,
    showHint: false,
  });

  const currentPuzzle =
    SYMMETRY_PUZZLES[puzzleIndex] ?? SYMMETRY_PUZZLES[SYMMETRY_PUZZLES.length - 1];
  const selectedSet = new Set(selectedCells);
  const evaluation = evaluateSymmetryBoard(currentPuzzle, selectedSet);

  useEffect(() => {
    stateRef.current = {
      puzzle: currentPuzzle,
      selected: new Set(selectedCells),
      hover: hoverCell,
      showHint,
    };
  }, [currentPuzzle, selectedCells, hoverCell, showHint]);

  const isEditableCell = (row: number, col: number): boolean => {
    if (currentPuzzle.axis === 'vertical') return col >= 3;
    return row >= 3;
  };

  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
        if (ctx) {
          const t = nowMs / 1000;
          const { puzzle, selected, hover } = stateRef.current;
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          // Ku 2.5D sculpted mineral limestone & violet-slate atelier backdrop
          const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
          bg.addColorStop(0, '#F6F3FA');
          bg.addColorStop(0.55, '#ECE7F6');
          bg.addColorStop(1, '#E2DBEE');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Subtle header title carved on limestone top band
          ctx.fillStyle = '#2F2A45';
          ctx.font = '700 15px "Bricolage Grotesque", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`Mosaico ${puzzle.puzzleNumber}/5 · ${puzzle.title}`, BOARD_X, 34);

          ctx.fillStyle = '#58527A';
          ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(
            puzzle.axis === 'vertical' ? 'Eje espejo vertical' : 'Eje espejo horizontal',
            478,
            34
          );
          ctx.textAlign = 'left';

          // Sculpted stone & brushed brass mosaic tray frame
          ctx.save();
          ctx.shadowColor = 'rgba(55, 50, 80, 0.18)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 5;
          const frameGrad = ctx.createLinearGradient(
            BOARD_X - 10,
            BOARD_Y - 10,
            BOARD_X + BOARD_SIZE + 10,
            BOARD_Y + BOARD_SIZE + 10
          );
          frameGrad.addColorStop(0, '#D7D1E7');
          frameGrad.addColorStop(1, '#B3ABC9');
          ctx.fillStyle = frameGrad;
          ctx.strokeStyle = '#6E678E';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(BOARD_X - 9, BOARD_Y - 9, BOARD_SIZE + 18, BOARD_SIZE + 18, 16);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          const sourceSet = new Set(puzzle.sourceCells.map(([r, c]) => `${r},${c}`));

          // Draw 6×6 carved mineral cells
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 6; c++) {
              const x = BOARD_X + c * CELL_PX;
              const y = BOARD_Y + r * CELL_PX;
              const key = `${r},${c}`;
              const isSourceSide = puzzle.axis === 'vertical' ? c < 3 : r < 3;
              const isSourceFilled = sourceSet.has(key);
              const isPlayerFilled = selected.has(key);
              const isHovered = hover && hover[0] === r && hover[1] === c && !isSourceSide;

              // Carved slate recessed stone cell
              ctx.fillStyle = isSourceSide
                ? '#36314E'
                : isHovered
                  ? '#4E4773'
                  : '#2A253F';
              ctx.fillRect(x + 1, y + 1, CELL_PX - 2, CELL_PX - 2);

              // Draw faceted mineral crystal tile
              if (isSourceFilled || isPlayerFilled) {
                const grad = ctx.createLinearGradient(x, y, x + CELL_PX, y + CELL_PX);
                grad.addColorStop(0, puzzle.colorHex);
                grad.addColorStop(1, puzzle.secondaryHex);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.roundRect(x + 4, y + 4, CELL_PX - 8, CELL_PX - 8, 9);
                ctx.fill();

                // Quartz crystal bevel highlight
                ctx.fillStyle = 'rgba(255,255,255,0.34)';
                ctx.beginPath();
                ctx.roundRect(x + 8, y + 8, CELL_PX - 24, 9, 4);
                ctx.fill();

                ctx.strokeStyle = 'rgba(255,253,249,0.82)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(x + 4, y + 4, CELL_PX - 8, CELL_PX - 8, 9);
                ctx.stroke();
              } else if (!isSourceSide) {
                ctx.fillStyle = isHovered
                  ? 'rgba(234, 179, 8, 0.72)'
                  : 'rgba(220, 217, 234, 0.28)';
                ctx.beginPath();
                ctx.arc(x + CELL_PX / 2, y + CELL_PX / 2, isHovered ? 5 : 3, 0, Math.PI * 2);
                ctx.fill();
              }

              ctx.strokeStyle = 'rgba(220, 217, 234, 0.24)';
              ctx.lineWidth = 1;
              ctx.strokeRect(x, y, CELL_PX, CELL_PX);
            }
          }

          // Warm brushed-brass mirror axis rod
          const glow = 0.78 + Math.sin(t * 3.4) * 0.2;
          ctx.save();
          ctx.strokeStyle = `rgba(234, 179, 8, ${glow})`;
          ctx.lineWidth = 5;
          ctx.setLineDash([10, 6]);
          ctx.beginPath();
          if (puzzle.axis === 'vertical') {
            const mx = BOARD_X + BOARD_SIZE / 2;
            ctx.moveTo(mx, BOARD_Y - 12);
            ctx.lineTo(mx, BOARD_Y + BOARD_SIZE + 12);
          } else {
            const my = BOARD_Y + BOARD_SIZE / 2;
            ctx.moveTo(BOARD_X - 12, my);
            ctx.lineTo(BOARD_X + BOARD_SIZE + 12, my);
          }
          ctx.stroke();
          ctx.restore();

          // Side labels on limestone base
          ctx.fillStyle = '#58527A';
          ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          if (puzzle.axis === 'vertical') {
            ctx.fillText('MODELO', BOARD_X + BOARD_SIZE * 0.25, BOARD_Y + BOARD_SIZE + 26);
            ctx.fillStyle = '#373250';
            ctx.fillText('TU ESPEJO', BOARD_X + BOARD_SIZE * 0.75, BOARD_Y + BOARD_SIZE + 26);
          } else {
            ctx.fillText(
              'ARRIBA: MODELO · ABAJO: TU ESPEJO',
              BOARD_X + BOARD_SIZE / 2,
              BOARD_Y + BOARD_SIZE + 26
            );
          }

          // Sculpted stone pedestal for Ku on the right
          ctx.fillStyle = 'rgba(255, 253, 249, 0.78)';
          ctx.strokeStyle = '#DCD9EA';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(382, 236, 98, 140, 16);
          ctx.fill();
          ctx.stroke();
          drawKiboMini(ctx, 431, 344, 0.98, t, moodRef.current);

          // Limestone & violet crystal counter above Ku
          ctx.fillStyle = '#FFFDF9';
          ctx.strokeStyle = '#C9C3DF';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(382, 74, 98, 72, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#58527A';
          ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Cristales', 431, 98);
          ctx.fillStyle = '#373250';
          ctx.font = '800 20px "IBM Plex Mono", monospace';
          ctx.fillText(`${selected.size}/${puzzle.sourceCells.length}`, 431, 126);

          updateAndDrawParticles(ctx, particlesRef.current);
          updateAndDrawFloatingTexts(ctx, popupsRef.current);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getCellFromPointer = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const coords = mapPointerToCanvasCoords(
      e.clientX,
      e.clientY,
      canvas.getBoundingClientRect(),
      CANVAS_W,
      CANVAS_H
    );
    if (!coords) return null;
    const col = Math.floor((coords.x - BOARD_X) / CELL_PX);
    const row = Math.floor((coords.y - BOARD_Y) / CELL_PX);
    if (row < 0 || row >= 6 || col < 0 || col >= 6) return null;
    return [row, col];
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (finished) return;
    const cell = getCellFromPointer(e);
    if (!cell) return;
    const [row, col] = cell;
    if (!isEditableCell(row, col)) {
      setFeedback({
        kind: 'hint',
        text: 'Ese lado es el modelo original. Coloca los cristales en el lado espejo para reflejar la figura.',
      });
      return;
    }

    const key = `${row},${col}`;
    gameSfx.step(muted);
    setSelectedCells((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
    moodRef.current = 'happy';
  };

  const handleCheckMosaic = () => {
    if (finished) return;
    const res = evaluateSymmetryBoard(currentPuzzle, new Set(selectedCells));
    if (res.isComplete) {
      gameSfx.success(muted);
      moodRef.current = 'cheer';
      spawnBurst(
        particlesRef.current,
        BOARD_X + BOARD_SIZE / 2,
        BOARD_Y + BOARD_SIZE / 2,
        [currentPuzzle.colorHex, '#EAB308', '#DDD6FE', '#FFFDF9'],
        28
      );
      spawnFloatingText(
        popupsRef.current,
        BOARD_X + BOARD_SIZE / 2,
        BOARD_Y + BOARD_SIZE / 2 - 20,
        '¡Simetría perfecta!',
        '#EAB308'
      );

      if (puzzleIndex + 1 >= SYMMETRY_PUZZLES.length) {
        gameSfx.victory(muted);
        setFinished(true);
        setFeedback({
          kind: 'ok',
          text: '¡Todos los mosaicos minerales brillan con simetría perfecta!',
        });
        if (!completedReported) {
          setCompletedReported(true);
          const stars = calculateAdventureStars(mistakes);
          const summary = buildAdventureMetricsSummary({
            chapterId: 'taller-simetrias',
            challengesCompleted: SYMMETRY_PUZZLES.length,
            totalChallenges: SYMMETRY_PUZZLES.length,
            mistakes,
            hintsUsed,
            stars,
          });
          onComplete(stars, chapter.xpReward, SYMMETRY_PUZZLES.length, summary.metrics);
        }
      } else {
        setFeedback({
          kind: 'ok',
          text: `¡Mosaico «${currentPuzzle.title}» completado! Preparando el siguiente cristal...`,
        });
        window.setTimeout(() => {
          setPuzzleIndex((i) => i + 1);
          setSelectedCells([]);
          setShowHint(false);
          moodRef.current = 'idle';
        }, 720);
      }
    } else {
      gameSfx.gentleRetry(muted);
      moodRef.current = 'oops';
      setMistakes((m) => m + 1);
      setShowHint(true);
      const parts: string[] = [];
      if (res.missing > 0) parts.push(`te faltan ${res.missing} cristales por colocar`);
      if (res.extra > 0) parts.push(`hay ${res.extra} que sobran o están movidos`);
      setFeedback({
        kind: 'hint',
        text: `¡Casi! Llevas ${res.matched} bien puestos, pero ${parts.join(' y ')}.`,
      });
    }
  };

  const handleRestart = () => {
    setPuzzleIndex(0);
    setSelectedCells([]);
    setMistakes(0);
    setHintsUsed(0);
    setShowHint(false);
    setFinished(false);
    setCompletedReported(false);
    moodRef.current = 'idle';
    particlesRef.current = [];
    popupsRef.current = [];
    setFeedback({
      kind: 'idle',
      text: '¡Nueva ronda en el taller mineral! Coloca los cristales del lado espejo.',
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="taller-simetrias"
            title={chapter.title}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            onRestart={handleRestart}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-slate-700">
                  Mosaico{' '}
                  <strong>
                    {Math.min(puzzleIndex + 1, SYMMETRY_PUZZLES.length)}/{SYMMETRY_PUZZLES.length}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-[#58527A] font-bold">
                  {selectedCells.length}/{currentPuzzle.sourceCells.length}
                </span>
                <span className="hidden sm:inline text-slate-500">Ajustes: {mistakes}</span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={finished ? SYMMETRY_PUZZLES.length : puzzleIndex}
            total={SYMMETRY_PUZZLES.length}
            label="Mosaicos completados"
            rightText={`${Math.min(puzzleIndex + 1, SYMMETRY_PUZZLES.length)}/${SYMMETRY_PUZZLES.length}`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 bg-[#EFEBF7] rounded-2xl overflow-hidden border border-[#DCD9EA] shadow-xs">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={(e) => {
                  if (e.pointerType !== 'touch') {
                    setHoverCell(getCellFromPointer(e));
                  }
                }}
                onPointerLeave={() => setHoverCell(null)}
                className="mx-auto w-full max-w-[65svh] h-auto block cursor-pointer select-none touch-none"
                aria-label="Tablero interactivo de mosaico mineral simétrico 6 por 6"
              />
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedCells([])}
                  disabled={finished || selectedCells.length === 0}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 disabled:opacity-40 rounded-xl transition-colors cursor-pointer"
                >
                  <Eraser className="w-4 h-4" aria-hidden="true" />
                  Limpiar
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={handleCheckMosaic}
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-[#58527A] hover:bg-[#484266] border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Comprobar espejo
                </button>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-bold text-[#58527A] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {currentPuzzle.axis === 'vertical'
                      ? 'Espejo vertical (Izq ↔ Der)'
                      : 'Espejo horizontal (Arriba ↔ Abajo)'}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    {currentPuzzle.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowHint((h) => {
                      if (!h) setHintsUsed((c) => c + 1);
                      return !h;
                    });
                  }}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  Pista
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                Toca las casillas del lado espejo para engastar los{' '}
                <strong className="text-slate-900">
                  {currentPuzzle.sourceCells.length} cristales
                </strong>{' '}
                a la misma distancia del eje de latón dorado.
              </p>

              <div className="bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl p-3 flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-600">Cristales colocados</span>
                <span className="text-base font-extrabold text-[#373250]">
                  {selectedCells.length} / {evaluation.totalTarget}
                </span>
              </div>



              <HintPanel guardian="ku" open={showHint} hint={currentPuzzle.hint} />

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'hint' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameVictoryModal
            chapterId="taller-simetrias"
            open={finished}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title={`¡${chapter.rewardTitle}!`}
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={SYMMETRY_PUZZLES.length}
            totalChallenges={SYMMETRY_PUZZLES.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
