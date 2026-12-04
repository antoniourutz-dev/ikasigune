import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Eraser,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import {
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  SYMMETRY_PUZZLES,
  evaluateSymmetryBoard,
} from '../../game/expandedAdventureEngine';
import { gameSfx } from '../../game/soundFx';
import { mapPointerToCanvasCoords } from '../../utils/responsiveLayout';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';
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
  onComplete: (stars: 1 | 2 | 3, xpEarned: number, solvedCount: number) => void;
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
  const chapter = getAdventureChapterById('taller-simetrias');
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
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
    text: 'Toca las casillas oscuras del lado espejo para completar el mosaico simétrico.',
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

  const currentPuzzle = SYMMETRY_PUZZLES[puzzleIndex] ?? SYMMETRY_PUZZLES[SYMMETRY_PUZZLES.length - 1];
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
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const t = nowMs / 1000;
          const { puzzle, selected, hover } = stateRef.current;
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          // Artisan dark stained-glass workbench backdrop
          const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
          bg.addColorStop(0, '#0F172A');
          bg.addColorStop(1, '#1E293B');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Subtle header title on canvas
          ctx.fillStyle = '#E2E8F0';
          ctx.font = '700 15px "Bricolage Grotesque", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`Vidriera ${puzzle.puzzleNumber}/5 · ${puzzle.title}`, BOARD_X, 34);

          ctx.fillStyle = '#5EEAD4';
          ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText(
            puzzle.axis === 'vertical' ? 'Eje espejo vertical' : 'Eje espejo horizontal',
            BOARD_X + 206,
            34
          );

          // Wooden mosaic frame
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = '#64748B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(BOARD_X - 8, BOARD_Y - 8, BOARD_SIZE + 16, BOARD_SIZE + 16, 14);
          ctx.fill();
          ctx.stroke();

          const sourceSet = new Set(puzzle.sourceCells.map(([r, c]) => `${r},${c}`));

          // Draw 6×6 cells
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 6; c++) {
              const x = BOARD_X + c * CELL_PX;
              const y = BOARD_Y + r * CELL_PX;
              const key = `${r},${c}`;
              const isSourceSide = puzzle.axis === 'vertical' ? c < 3 : r < 3;
              const isSourceFilled = sourceSet.has(key);
              const isPlayerFilled = selected.has(key);
              const isHovered = hover && hover[0] === r && hover[1] === c && !isSourceSide;

              // Base cell background
              ctx.fillStyle = isSourceSide ? '#1E293B' : isHovered ? '#164E63' : '#0F172A';
              ctx.fillRect(x + 1, y + 1, CELL_PX - 2, CELL_PX - 2);

              // Draw stained-glass crystal tile
              if (isSourceFilled || isPlayerFilled) {
                const grad = ctx.createLinearGradient(x, y, x + CELL_PX, y + CELL_PX);
                grad.addColorStop(0, puzzle.colorHex);
                grad.addColorStop(1, puzzle.secondaryHex);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.roundRect(x + 4, y + 4, CELL_PX - 8, CELL_PX - 8, 8);
                ctx.fill();

                // Glossy inner diamond highlight
                ctx.fillStyle = 'rgba(255,255,255,0.28)';
                ctx.beginPath();
                ctx.roundRect(x + 8, y + 8, CELL_PX - 24, 10, 4);
                ctx.fill();

                ctx.strokeStyle = 'rgba(255,255,255,0.75)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(x + 4, y + 4, CELL_PX - 8, CELL_PX - 8, 8);
                ctx.stroke();
              } else if (!isSourceSide) {
                // Subtle dot indicating clickable mirror cell
                ctx.fillStyle = isHovered ? 'rgba(94,234,212,0.55)' : 'rgba(148,163,184,0.22)';
                ctx.beginPath();
                ctx.arc(x + CELL_PX / 2, y + CELL_PX / 2, isHovered ? 5 : 3, 0, Math.PI * 2);
                ctx.fill();
              }

              ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
              ctx.lineWidth = 1;
              ctx.strokeRect(x, y, CELL_PX, CELL_PX);
            }
          }

          // Glowing golden mirror axis line
          const glow = 0.72 + Math.sin(t * 4) * 0.28;
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${glow})`;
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

          // Side labels
          ctx.fillStyle = '#94A3B8';
          ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          if (puzzle.axis === 'vertical') {
            ctx.fillText('MODELO', BOARD_X + BOARD_SIZE * 0.25, BOARD_Y + BOARD_SIZE + 26);
            ctx.fillStyle = '#5EEAD4';
            ctx.fillText('TU ESPEJO', BOARD_X + BOARD_SIZE * 0.75, BOARD_Y + BOARD_SIZE + 26);
          } else {
            ctx.fillText('ARRIBA: MODELO · ABAJO: TU ESPEJO', BOARD_X + BOARD_SIZE / 2, BOARD_Y + BOARD_SIZE + 26);
          }

          // Kibo Mini cheering on the right pedestal
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.beginPath();
          ctx.roundRect(382, 236, 98, 140, 14);
          ctx.fill();
          drawKiboMini(ctx, 431, 344, 0.98, t, moodRef.current);

          // Progress mini-box above Kibo
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(382, 74, 98, 72, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#94A3B8';
          ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Cristales', 431, 98);
          ctx.fillStyle = '#5EEAD4';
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
        text: 'Ese lado es el modelo original. Pinta en el lado espejo para reflejar la figura.',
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
        [currentPuzzle.colorHex, '#FDE047', '#5EEAD4', '#FFFFFF'],
        28
      );
      spawnFloatingText(
        popupsRef.current,
        BOARD_X + BOARD_SIZE / 2,
        BOARD_Y + BOARD_SIZE / 2 - 20,
        '¡Simetría perfecta!',
        '#FDE047'
      );

      if (puzzleIndex + 1 >= SYMMETRY_PUZZLES.length) {
        gameSfx.victory(muted);
        setFinished(true);
        setFeedback({
          kind: 'ok',
          text: '¡Todas las vidrieras brillan con simetría perfecta! Eres un maestro del espejo.',
        });
        if (!completedReported) {
          setCompletedReported(true);
          onComplete(calculateAdventureStars(mistakes), chapter.xpReward, SYMMETRY_PUZZLES.length);
        }
      } else {
        setFeedback({
          kind: 'ok',
          text: `¡Mosaico «${currentPuzzle.title}» encendido! Preparando la siguiente vidriera...`,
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
    setShowHint(false);
    setFinished(false);
    setCompletedReported(false);
    moodRef.current = 'idle';
    particlesRef.current = [];
    popupsRef.current = [];
    setFeedback({
      kind: 'idle',
      text: '¡Nueva ronda de vidrieras! Pinta el lado espejo para igualar el modelo.',
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            backLabel="Mapa de la Isla"
            eyebrow="Capítulo 6 · Puzle de mosaicos 2D"
            eyebrowColorClass="text-[#0D9488]"
            title={chapter.title}
            borderClass="border-2 border-[#EEDFC8]"
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-slate-700">
                  Vidriera <strong>{Math.min(puzzleIndex + 1, SYMMETRY_PUZZLES.length)}/{SYMMETRY_PUZZLES.length}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-[#0D9488] font-bold">
                  {selectedCells.length}/{currentPuzzle.sourceCells.length}
                </span>
                <span className="hidden sm:inline text-slate-500">
                  Ajustes: {mistakes}
                </span>
              </>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 bg-slate-900 rounded-2xl overflow-hidden border-2 border-[#EEDFC8] shadow-sm">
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
                className="w-full h-auto block cursor-pointer select-none touch-none"
                aria-label="Tablero interactivo de mosaico simétrico 6 por 6"
              />
            </div>

            <div className="lg:col-span-5 bg-white border-2 border-[#EEDFC8] rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-semibold text-[#0D9488] inline-flex items-center gap-1.5">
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
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  Pista
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                Toca las casillas del lado espejo para colocar los{' '}
                <strong className="text-slate-900">{currentPuzzle.sourceCells.length} cristales</strong>{' '}
                a la misma distancia de la línea amarilla brillante.
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-600">Cristales colocados</span>
                <span className="text-base font-extrabold text-slate-900">
                  {selectedCells.length} / {evaluation.totalTarget}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedCells([])}
                  disabled={finished || selectedCells.length === 0}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors"
                >
                  <Eraser className="w-4 h-4" aria-hidden="true" />
                  Limpiar
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={handleCheckMosaic}
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-[#0D9488] hover:bg-[#0F766E] border-b-[3px] border-[#115E59] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Comprobar espejo
                </button>
              </div>

              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 leading-relaxed">
                  <strong>Pista de Kibo:</strong> {currentPuzzle.hint}
                </div>
              )}

              <div
                className={`rounded-xl p-3 text-xs leading-relaxed border ${
                  feedback.kind === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : feedback.kind === 'hint'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <strong>Kibo Mini:</strong> {feedback.text}
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={finished}
            eyebrow="¡Vidrieras iluminadas!"
            title={`¡${chapter.rewardTitle}!`}
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            accentHex="#0D9488"
            borderClass="border-teal-300"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
