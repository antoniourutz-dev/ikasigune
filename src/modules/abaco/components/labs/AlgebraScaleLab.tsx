import { useState } from 'react';
import { CheckCircle2, RefreshCw, RotateCcw } from 'lucide-react';

interface EquationPuzzle {
  a: number;
  b: number;
  xSolution: number;
}

const PUZZLES: EquationPuzzle[] = [
  { a: 2, b: 4, xSolution: 5 },
  { a: 3, b: 3, xSolution: 4 },
  { a: 2, b: 6, xSolution: 3 },
  { a: 4, b: 2, xSolution: 3 },
  { a: 3, b: 6, xSolution: 5 },
];

export function AlgebraScaleLab() {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = PUZZLES[puzzleIdx];

  const [leftX, setLeftX] = useState(puzzle.a);
  const [leftUnits, setLeftUnits] = useState(puzzle.b);
  const [rightUnits, setRightUnits] = useState(puzzle.a * puzzle.xSolution + puzzle.b);
  const [history, setHistory] = useState<string[]>([
    `${puzzle.a}x + ${puzzle.b} = ${puzzle.a * puzzle.xSolution + puzzle.b}`,
  ]);

  const loadPuzzle = (idx: number) => {
    const p = PUZZLES[idx];
    const rhs = p.a * p.xSolution + p.b;
    setPuzzleIdx(idx);
    setLeftX(p.a);
    setLeftUnits(p.b);
    setRightUnits(rhs);
    setHistory([`${p.a}x + ${p.b} = ${rhs}`]);
  };

  const isSolved = leftX === 1 && leftUnits === 0 && rightUnits === puzzle.xSolution;

  const formatEq = (lx: number, lu: number, ru: number) => {
    const xPart = lx === 1 ? 'x' : `${lx}x`;
    const uPart = lu > 0 ? ` + ${lu}` : lu < 0 ? ` − ${Math.abs(lu)}` : '';
    return `${xPart}${uPart} = ${ru}`;
  };

  const subtractUnits = (amount: number) => {
    if (isSolved) return;
    if (leftUnits - amount < 0 || rightUnits - amount < 0) return;
    const nextLu = leftUnits - amount;
    const nextRu = rightUnits - amount;
    setLeftUnits(nextLu);
    setRightUnits(nextRu);
    setHistory((prev) => [...prev, `Restar ${amount} en ambos platos  ⇒  ${formatEq(leftX, nextLu, nextRu)}`]);
  };

  const addUnits = (amount: number) => {
    if (isSolved) return;
    if (leftUnits + amount > 12 || rightUnits + amount > 30) return;
    const nextLu = leftUnits + amount;
    const nextRu = rightUnits + amount;
    setLeftUnits(nextLu);
    setRightUnits(nextRu);
    setHistory((prev) => [...prev, `Sumar ${amount} en ambos platos  ⇒  ${formatEq(leftX, nextLu, nextRu)}`]);
  };

  const divideBothSides = () => {
    if (isSolved || leftX <= 1 || leftUnits !== 0) return;
    if (rightUnits % leftX !== 0) return;
    const divisor = leftX;
    const nextRu = rightUnits / divisor;
    setLeftX(1);
    setRightUnits(nextRu);
    setHistory((prev) => [...prev, `Dividir entre ${divisor} en ambos platos  ⇒  x = ${nextRu}`]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Interactive Scale Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs text-slate-500">Ecuación actual en equilibrio</span>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {formatEq(leftX, leftUnits, rightUnits)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadPuzzle(puzzleIdx)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reiniciar
            </button>
            <button
              type="button"
              onClick={() => loadPuzzle((puzzleIdx + 1) % PUZZLES.length)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Otra ecuación
            </button>
          </div>
        </div>

        {/* SVG Balance Scale */}
        <div className="math-grid-bg rounded-xl border border-slate-200 p-4">
          <svg
            viewBox="0 0 600 280"
            className="w-full h-auto"
            role="img"
            aria-label={`Balanza equilibrada mostrando ${formatEq(leftX, leftUnits, rightUnits)}`}
          >
            {/* Base and pillar */}
            <rect x={230} y={248} width={140} height={16} rx={6} fill="#334155" />
            <rect x={292} y={76} width={16} height={172} rx={4} fill="#475569" />
            <circle cx={300} cy={78} r={12} fill="#0F172A" />

            {/* Horizontal Beam (balanced because operations apply symmetrically) */}
            <rect x={90} y={72} width={420} height={10} rx={5} fill="#0F172A" />

            {/* Left pan cords */}
            <line x1={150} y1={82} x2={86} y2={180} stroke="#94A3B8" strokeWidth={1.8} />
            <line x1={150} y1={82} x2={214} y2={180} stroke="#94A3B8" strokeWidth={1.8} />
            {/* Left pan */}
            <path d="M 80 180 Q 150 204 220 180 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth={2} />

            {/* Right pan cords */}
            <line x1={450} y1={82} x2={386} y2={180} stroke="#94A3B8" strokeWidth={1.8} />
            <line x1={450} y1={82} x2={514} y2={180} stroke="#94A3B8" strokeWidth={1.8} />
            {/* Right pan */}
            <path d="M 380 180 Q 450 204 520 180 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth={2} />

            {/* Left X boxes */}
            {Array.from({ length: leftX }).map((_, idx) => {
              const boxW = 30;
              const gap = 6;
              const startX = 150 - (leftX * (boxW + gap) - gap) / 2;
              const bx = startX + idx * (boxW + gap);
              return (
                <g key={`x-${idx}`}>
                  <rect
                    x={bx}
                    y={142}
                    width={boxW}
                    height={36}
                    rx={6}
                    fill={isSolved ? '#059669' : '#2563EB'}
                    stroke={isSolved ? '#047857' : '#1D4ED8'}
                    strokeWidth={1.5}
                  />
                  <text
                    x={bx + boxW / 2}
                    y={165}
                    textAnchor="middle"
                    fontSize={15}
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={700}
                    fill="#FFFFFF"
                  >
                    x
                  </text>
                </g>
              );
            })}

            {/* Left unit weights centered neatly above */}
            {Array.from({ length: leftUnits }).map((_, idx) => {
              const cols = Math.min(leftUnits, 5);
              const col = idx % 5;
              const row = Math.floor(idx / 5);
              const rowStartX = 150 - (cols * 17 - 2) / 2;
              const bx = rowStartX + col * 17;
              const by = 122 - row * 17;
              return (
                <g key={`lu-${idx}`}>
                  <rect x={bx} y={by} width={15} height={15} rx={3} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.2} />
                  <text x={bx + 7.5} y={by + 11} textAnchor="middle" fontSize={9} fontFamily="IBM Plex Mono, monospace" fill="#92400E" fontWeight={600}>
                    1
                  </text>
                </g>
              );
            })}

            {/* Right unit weights centered neatly inside pan */}
            {Array.from({ length: Math.min(rightUnits, 24) }).map((_, idx) => {
              const col = idx % 6;
              const row = Math.floor(idx / 6);
              const bx = 400 + col * 17;
              const by = 162 - row * 17;
              return (
                <g key={`ru-${idx}`}>
                  <rect x={bx} y={by} width={15} height={15} rx={3} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.2} />
                  <text x={bx + 7.5} y={by + 11} textAnchor="middle" fontSize={9} fontFamily="IBM Plex Mono, monospace" fill="#92400E" fontWeight={600}>
                    1
                  </text>
                </g>
              );
            })}

            {/* Pan total labels */}
            <text x={150} y={222} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#334155">
              {leftX === 1 ? 'x' : `${leftX}x`}{leftUnits > 0 ? ` + ${leftUnits}` : ''}
            </text>
            <text x={450} y={222} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#334155">
              {rightUnits} unidades
            </text>
          </svg>
        </div>

        {isSolved && (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>¡Incógnita despejada! Descubriste que x = {puzzle.xSolution}.</span>
            </div>
            <button
              type="button"
              onClick={() => loadPuzzle((puzzleIdx + 1) % PUZZLES.length)}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
            >
              Siguiente reto
            </button>
          </div>
        )}
      </div>

      {/* Operation Controls & Step Log */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Operaciones simétricas</h3>
          <p className="text-sm text-slate-600 mt-1">
            Aplica exactamente la misma acción a ambos platos hasta dejar una sola caja <strong className="font-mono">x</strong> aislada.
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-medium text-slate-500">1. Retirar o añadir pesas unitarias</div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isSolved || leftUnits < 1 || rightUnits < 1}
              onClick={() => subtractUnits(1)}
              className="px-3.5 py-2.5 text-sm font-mono font-semibold rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 transition-colors"
            >
              − 1 en ambos lados
            </button>
            <button
              type="button"
              disabled={isSolved || leftUnits < 2 || rightUnits < 2}
              onClick={() => subtractUnits(2)}
              className="px-3.5 py-2.5 text-sm font-mono font-semibold rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 transition-colors"
            >
              − 2 en ambos lados
            </button>
            {leftUnits > 0 && (
              <button
                type="button"
                disabled={isSolved || rightUnits < leftUnits}
                onClick={() => subtractUnits(leftUnits)}
                className="col-span-2 px-3.5 py-2.5 text-sm font-mono font-semibold rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-white transition-colors"
              >
                − {leftUnits} en ambos lados (quitar todas las pesas)
              </button>
            )}
            <button
              type="button"
              disabled={isSolved}
              onClick={() => addUnits(1)}
              className="col-span-2 px-3.5 py-2 text-xs font-mono font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              + 1 en ambos lados
            </button>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="text-xs font-medium text-slate-500">2. Repartir en grupos iguales</div>
          <button
            type="button"
            disabled={isSolved || leftX <= 1 || leftUnits !== 0}
            onClick={divideBothSides}
            className="w-full px-4 py-2.5 text-sm font-mono font-semibold rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-100 disabled:text-slate-400 text-white transition-colors"
          >
            ÷ {leftX} en ambos lados {leftUnits !== 0 ? '(quita primero las pesas)' : ''}
          </button>
        </div>

        {/* Step-by-step algebra tape */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="text-xs font-medium text-slate-500">Registro algebraico paso a paso</div>
          <ol className="space-y-1.5 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-40 overflow-y-auto">
            {history.map((step, i) => (
              <li key={i} className="leading-relaxed">
                <span className="text-slate-500 dark:text-slate-400 mr-2">{i + 1}.</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
