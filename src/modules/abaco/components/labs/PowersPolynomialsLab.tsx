import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { primeFactors } from '../../math/problemGenerator';

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

function getAllDivisors(n: number): number[] {
  const divs: number[] = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      divs.push(d);
      if (d !== n / d) divs.push(n / d);
    }
  }
  return divs.sort((a, b) => a - b);
}

export function PowersPolynomialsLab() {
  const [subMode, setSubMode] = useState<'identidad' | 'factores'>('identidad');

  // Identity (a + b)^2 state
  const [valA, setValA] = useState(5);
  const [valB, setValB] = useState(3);

  // Prime factorization state
  const [targetNum, setTargetNum] = useState(72);

  // Identity derived values
  const side = valA + valB;
  const areaA2 = valA * valA;
  const areaAB = valA * valB;
  const areaB2 = valB * valB;
  const areaTotal = side * side;
  const commonMistake = areaA2 + areaB2;

  // SVG proportional square sizes
  const totalPx = 236;
  const pxA = Math.max(44, Math.min(totalPx - 44, (valA / side) * totalPx));
  const pxB = totalPx - pxA;

  // Prime factorization derived values
  const factors = primeFactors(targetNum);
  const counts = new Map<number, number>();
  for (const f of factors) {
    counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  const canonicalExpr = Array.from(counts.entries())
    .map(([prime, exp]) => (exp === 1 ? `${prime}` : `${prime}${toSuperscript(exp)}`))
    .join(' × ');

  const ladderRows: { quotient: number; divisor: number }[] = [];
  let running = targetNum;
  for (const f of factors) {
    ladderRows.push({ quotient: running, divisor: f });
    running = Math.round(running / f);
  }

  const divisors = getAllDivisors(targetNum);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Stage (Left 7/12) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubMode('identidad')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'identidad'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Identidad (a + b)²
            </button>
            <button
              type="button"
              onClick={() => setSubMode('factores')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'factores'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Factorización prima
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setValA(5);
              setValB(3);
              setTargetNum(72);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        {subMode === 'identidad' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm text-slate-600">
                Demostración visual de la identidad notable: el cuadrado de lado (a + b) se divide en 4 regiones.
              </p>
              <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                ({valA} + {valB})² = {areaTotal}
              </span>
            </div>

            <div className="math-grid-bg rounded-xl border border-slate-200 p-4 flex justify-center">
              <svg
                viewBox="0 0 340 310"
                className="w-full max-w-sm h-auto"
                role="img"
                aria-label={`Demostración geométrica de (${valA} + ${valB}) al cuadrado igual a ${areaA2} más ${2 * areaAB} más ${areaB2}`}
              >
                {/* Top dimension labels */}
                <text
                  x={64 + pxA / 2}
                  y={28}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#1D4ED8"
                >
                  a = {valA}
                </text>
                <text
                  x={64 + pxA + pxB / 2}
                  y={28}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#047857"
                >
                  b = {valB}
                </text>

                {/* Left dimension labels */}
                <text
                  x={32}
                  y={42 + pxA / 2 + 4}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#1D4ED8"
                >
                  {valA}
                </text>
                <text
                  x={32}
                  y={42 + pxA + pxB / 2 + 4}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#047857"
                >
                  {valB}
                </text>

                {/* Quadrant a² (Top-Left) */}
                <rect
                  x={64}
                  y={42}
                  width={pxA - 2}
                  height={pxA - 2}
                  rx={6}
                  fill="#DBEAFE"
                  stroke="#2563EB"
                  strokeWidth={2}
                />
                <text
                  x={64 + (pxA - 2) / 2}
                  y={42 + (pxA - 2) / 2 - 4}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#1E40AF"
                >
                  a²
                </text>
                <text
                  x={64 + (pxA - 2) / 2}
                  y={42 + (pxA - 2) / 2 + 15}
                  textAnchor="middle"
                  fontSize={15}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#1D4ED8"
                >
                  {areaA2}
                </text>

                {/* Quadrant a·b (Top-Right) */}
                <rect
                  x={64 + pxA + 2}
                  y={42}
                  width={pxB - 2}
                  height={pxA - 2}
                  rx={6}
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth={2}
                />
                <text
                  x={64 + pxA + 2 + (pxB - 2) / 2}
                  y={42 + (pxA - 2) / 2 - 3}
                  textAnchor="middle"
                  fontSize={12}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#92400E"
                >
                  a·b
                </text>
                <text
                  x={64 + pxA + 2 + (pxB - 2) / 2}
                  y={42 + (pxA - 2) / 2 + 14}
                  textAnchor="middle"
                  fontSize={14}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#B45309"
                >
                  {areaAB}
                </text>

                {/* Quadrant a·b (Bottom-Left) */}
                <rect
                  x={64}
                  y={42 + pxA + 2}
                  width={pxA - 2}
                  height={pxB - 2}
                  rx={6}
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth={2}
                />
                <text
                  x={64 + (pxA - 2) / 2}
                  y={42 + pxA + 2 + (pxB - 2) / 2 - 3}
                  textAnchor="middle"
                  fontSize={12}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#92400E"
                >
                  a·b
                </text>
                <text
                  x={64 + (pxA - 2) / 2}
                  y={42 + pxA + 2 + (pxB - 2) / 2 + 14}
                  textAnchor="middle"
                  fontSize={14}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#B45309"
                >
                  {areaAB}
                </text>

                {/* Quadrant b² (Bottom-Right) */}
                <rect
                  x={64 + pxA + 2}
                  y={42 + pxA + 2}
                  width={pxB - 2}
                  height={pxB - 2}
                  rx={6}
                  fill="#D1FAE5"
                  stroke="#059669"
                  strokeWidth={2}
                />
                <text
                  x={64 + pxA + 2 + (pxB - 2) / 2}
                  y={42 + pxA + 2 + (pxB - 2) / 2 - 3}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#065F46"
                >
                  b²
                </text>
                <text
                  x={64 + pxA + 2 + (pxB - 2) / 2}
                  y={42 + pxA + 2 + (pxB - 2) / 2 + 13}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#047857"
                >
                  {areaB2}
                </text>

                {/* Bottom total side label */}
                <text
                  x={64 + totalPx / 2}
                  y={300}
                  textAnchor="middle"
                  fontSize={12}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={600}
                  fill="#334155"
                >
                  Lado total = a + b = {side} · Área = {side}² = {areaTotal}
                </text>
              </svg>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 font-mono text-sm tabular-nums text-slate-800">
              <div>
                (a + b)² = a² + 2ab + b² ={' '}
                <span className="text-[#1D4ED8] font-semibold">{areaA2}</span> +{' '}
                <span className="text-[#B45309] font-semibold">{2 * areaAB}</span> +{' '}
                <span className="text-[#047857] font-semibold">{areaB2}</span> ={' '}
                <strong className="text-slate-900">{areaTotal}</strong>
              </div>
              <div className="text-xs text-slate-500">
                Error clásico a evitar: a² + b² solo suma {commonMistake} (faltan los {2 * areaAB} de las dos piezas ámbar 2ab).
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Factorización canónica en potencias primas</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {targetNum} = <span className="text-[#2563EB]">{canonicalExpr}</span>
                </div>
              </div>
              <div className="text-right text-xs font-mono text-slate-600 tabular-nums">
                <div>{factors.length} factores primos</div>
                <div>{divisors.length} divisores exactos</div>
              </div>
            </div>

            {/* Division Ladder Table */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  Escalera de divisiones sucesivas
                </div>
                <div className="font-mono text-sm tabular-nums divide-y divide-slate-100">
                  {ladderRows.map((row, i) => (
                    <div key={`${row.quotient}-${i}`} className="grid grid-cols-2 py-1.5">
                      <span className="text-right pr-3 border-r-2 border-slate-300 font-semibold text-slate-900">
                        {row.quotient}
                      </span>
                      <span className="pl-3 font-bold text-[#2563EB]">{row.divisor}</span>
                    </div>
                  ))}
                  <div className="grid grid-cols-2 py-1.5">
                    <span className="text-right pr-3 border-r-2 border-slate-300 font-bold text-[#047857]">
                      1
                    </span>
                    <span className="pl-3 text-xs text-slate-500 dark:text-slate-400">fin</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="text-xs font-semibold text-slate-500">
                  Todos los divisores positivos de {targetNum}
                </div>
                <div className="flex flex-wrap gap-2 font-mono text-sm tabular-nums">
                  {divisors.map((d) => (
                    <span
                      key={d}
                      className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-800 font-semibold"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed pt-1">
                  Número total de divisores:{' '}
                  <span className="font-mono text-slate-800">
                    {Array.from(counts.values())
                      .map((e) => `(${e}+1)`)
                      .join(' × ')}{' '}
                    = {divisors.length}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Concept Deck (Right 5/12) */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {subMode === 'identidad' ? 'Dimensiones del cuadrado' : 'Selecciona un número natural'}
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            {subMode === 'identidad'
              ? 'Modifica los segmentos a y b para comprobar cómo cambian las cuatro áreas del cuadrado.'
              : 'Explora cómo cualquier número compuesto se construye multiplicando ladrillos primos indivisibles.'}
          </p>
        </div>

        {subMode === 'identidad' ? (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-ident-a" className="text-slate-700 font-medium">
                  Segmento a
                </label>
                <span className="font-mono tabular-nums text-[#1D4ED8] font-semibold">a = {valA}</span>
              </div>
              <input
                id="lab-ident-a"
                type="range"
                min={1}
                max={9}
                value={valA}
                onChange={(e) => setValA(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-ident-b" className="text-slate-700 font-medium">
                  Segmento b
                </label>
                <span className="font-mono tabular-nums text-[#047857] font-semibold">b = {valB}</span>
              </div>
              <input
                id="lab-ident-b"
                type="range"
                min={1}
                max={7}
                value={valB}
                onChange={(e) => setValB(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> Pensar en áreas evita el error más frecuente de Secundaria. Al alargar ambos lados de un cuadrado en b unidades, siempre aparecen dos rectángulos laterales de área a·b.
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-prime-n" className="text-slate-700 font-medium">
                  Número a factorizar
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">{targetNum}</span>
              </div>
              <input
                id="lab-prime-n"
                type="range"
                min={12}
                max={180}
                value={targetNum}
                onChange={(e) => setTargetNum(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-500">Números de estudio recomendados</span>
              <div className="flex flex-wrap gap-1.5">
                {[24, 36, 48, 60, 72, 96, 120, 144, 180].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setTargetNum(n)}
                    className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors ${
                      targetNum === n
                        ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> El Teorema Fundamental de la Aritmética garantiza que cada número tiene una única receta de factores primos. Gracias a ella podemos calcular M.C.D. y m.c.m. en segundos.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
