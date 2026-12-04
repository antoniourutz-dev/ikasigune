import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

export function FunctionGraphLab() {
  const [fnType, setFnType] = useState<'lineal' | 'cuadratica'>('lineal');

  // Linear y = m*x + b
  const [m, setM] = useState(1.5);
  const [bLin, setBLin] = useState(1);

  // Quadratic y = a*x^2 + b*x + c
  const [aQuad, setAQuad] = useState(1);
  const [bQuad, setBQuad] = useState(0);
  const [cQuad, setCQuad] = useState(-4);

  const width = 500;
  const height = 310;
  const range = 6; // -6 to +6
  const cx = width / 2;
  const cy = height / 2;
  const unitX = width / (range * 2);
  const unitY = height / (range * 2);

  const toSvgX = (x: number) => cx + x * unitX;
  const toSvgY = (y: number) => cy - y * unitY;

  const evalFn = (x: number) =>
    fnType === 'lineal' ? m * x + bLin : aQuad * x * x + bQuad * x + cQuad;

  // Build smooth SVG polyline points
  const curvePoints: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const x = -range + (i / 140) * (range * 2);
    const y = evalFn(x);
    if (y >= -range - 4 && y <= range + 4) {
      curvePoints.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
    }
  }

  // Key analytical features
  const yIntercept = fnType === 'lineal' ? bLin : cQuad;
  const roots: number[] = [];
  if (fnType === 'lineal') {
    if (Math.abs(m) > 1e-6) {
      roots.push(-bLin / m);
    }
  } else {
    if (Math.abs(aQuad) > 1e-6) {
      const disc = bQuad * bQuad - 4 * aQuad * cQuad;
      if (disc > 1e-6) {
        roots.push((-bQuad - Math.sqrt(disc)) / (2 * aQuad));
        roots.push((-bQuad + Math.sqrt(disc)) / (2 * aQuad));
      } else if (Math.abs(disc) <= 1e-6) {
        roots.push(-bQuad / (2 * aQuad));
      }
    }
  }

  const vertexX = fnType === 'cuadratica' && Math.abs(aQuad) > 1e-6 ? -bQuad / (2 * aQuad) : null;
  const vertexY = vertexX !== null ? evalFn(vertexX) : null;

  const formatSigned = (n: number, suffix: string) => {
    if (Math.abs(n) < 1e-6) return '';
    return n > 0 ? ` + ${n}${suffix}` : ` − ${Math.abs(n)}${suffix}`;
  };

  const formulaText =
    fnType === 'lineal'
      ? `y = ${m}x${formatSigned(bLin, '')}`
      : `y = ${aQuad}x²${formatSigned(bQuad, 'x')}${formatSigned(cQuad, '')}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFnType('lineal')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                fnType === 'lineal'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lineal (mx + b)
            </button>
            <button
              type="button"
              onClick={() => setFnType('cuadratica')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                fnType === 'cuadratica'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cuadrática (ax² + bx + c)
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setM(1.5);
              setBLin(1);
              setAQuad(1);
              setBQuad(0);
              setCQuad(-4);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-xl font-bold text-[#2563EB] tabular-nums">{formulaText}</span>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Corte eje Y: (0, {yIntercept.toFixed(1)})
          </span>
        </div>

        {/* Cartesian Plane SVG */}
        <div className="rounded-xl border border-slate-200 bg-[#FAFCFF] overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full max-h-[320px] h-auto"
            role="img"
            aria-label={`Plano cartesiano graficando ${formulaText}`}
          >
            {/* Grid lines */}
            {Array.from({ length: range * 2 + 1 }).map((_, idx) => {
              const v = -range + idx;
              const gx = toSvgX(v);
              const gy = toSvgY(v);
              return (
                <g key={v}>
                  <line x1={gx} y1={0} x2={gx} y2={height} stroke={v === 0 ? '#334155' : '#E2E8F0'} strokeWidth={v === 0 ? 1.8 : 1} />
                  <line x1={0} y1={gy} x2={width} y2={gy} stroke={v === 0 ? '#334155' : '#E2E8F0'} strokeWidth={v === 0 ? 1.8 : 1} />
                  {v !== 0 && v % 2 === 0 && (
                    <>
                      <text x={gx} y={cy + 14} textAnchor="middle" fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                        {v}
                      </text>
                      <text x={cx - 10} y={gy + 3} textAnchor="end" fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                        {v}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Axis labels */}
            <text x={width - 14} y={cy - 8} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">x</text>
            <text x={cx + 10} y={16} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">y</text>

            {/* Slope triangle for linear mode */}
            {fnType === 'lineal' && Math.abs(m) > 0 && Math.abs(bLin) <= 5 && (
              <g>
                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(bLin)}
                  x2={toSvgX(1)}
                  y2={toSvgY(bLin)}
                  stroke="#D97706"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />
                <line
                  x1={toSvgX(1)}
                  y1={toSvgY(bLin)}
                  x2={toSvgX(1)}
                  y2={toSvgY(bLin + m)}
                  stroke="#D97706"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />
                <text
                  x={toSvgX(1) + 6}
                  y={(toSvgY(bLin) + toSvgY(bLin + m)) / 2 + 4}
                  fontSize={11}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#B45309"
                >
                  m={m}
                </text>
              </g>
            )}

            {/* Axis of symmetry for quadratic */}
            {vertexX !== null && Math.abs(vertexX) <= range && (
              <line
                x1={toSvgX(vertexX)}
                y1={0}
                x2={toSvgX(vertexX)}
                y2={height}
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="5 5"
              />
            )}

            {/* Plotted curve */}
            {curvePoints.length > 1 && (
              <polyline
                points={curvePoints.join(' ')}
                fill="none"
                stroke="#2563EB"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Y-Intercept dot */}
            {Math.abs(yIntercept) <= range && (
              <circle cx={toSvgX(0)} cy={toSvgY(yIntercept)} r={5.5} fill="#059669" stroke="#FFFFFF" strokeWidth={2} />
            )}

            {/* Roots dots */}
            {roots
              .filter((r) => Math.abs(r) <= range)
              .map((r, idx) => (
                <circle
                  key={idx}
                  cx={toSvgX(r)}
                  cy={toSvgY(0)}
                  r={5.5}
                  fill="#DC2626"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              ))}

            {/* Vertex dot */}
            {vertexX !== null && vertexY !== null && Math.abs(vertexX) <= range && Math.abs(vertexY) <= range && (
              <circle cx={toSvgX(vertexX)} cy={toSvgY(vertexY)} r={6} fill="#D97706" stroke="#FFFFFF" strokeWidth={2} />
            )}
          </svg>
        </div>

        {/* Analytical Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
          <span>
            <strong className="text-[#059669]">Verde:</strong> Corte eje Y
          </span>
          <span>
            <strong className="text-[#DC2626]">Rojo:</strong> Raíces (y = 0)
          </span>
          {fnType === 'cuadratica' && (
            <span>
              <strong className="text-[#D97706]">Ámbar:</strong> Vértice
            </span>
          )}
        </div>
      </div>

      {/* Controls & Analysis */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Coeficientes en vivo</h3>
          <p className="text-sm text-slate-600 mt-1">
            {fnType === 'lineal'
              ? 'Observa cómo m controla la inclinación y b desplaza la recta verticalmente.'
              : 'Ajusta a, b y c para controlar la abertura, el vértice y las raíces de la parábola.'}
          </p>
        </div>

        {fnType === 'lineal' ? (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-m" className="text-slate-700 font-medium">Pendiente (m)</label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">{m}</span>
              </div>
              <input
                id="lab-m"
                type="range"
                min={-4}
                max={4}
                step={0.5}
                value={m}
                onChange={(e) => setM(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-bLin" className="text-slate-700 font-medium">Ordenada al origen (b)</label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">{bLin}</span>
              </div>
              <input
                id="lab-bLin"
                type="range"
                min={-5}
                max={5}
                step={0.5}
                value={bLin}
                onChange={(e) => setBLin(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-aQuad" className="text-slate-700 font-medium">Abertura (a)</label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">{aQuad}</span>
              </div>
              <input
                id="lab-aQuad"
                type="range"
                min={-2}
                max={2}
                step={0.5}
                value={aQuad}
                onChange={(e) => setAQuad(Number(e.target.value) === 0 ? 0.5 : Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-bQuad" className="text-slate-700 font-medium">Término lineal (b)</label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">{bQuad}</span>
              </div>
              <input
                id="lab-bQuad"
                type="range"
                min={-4}
                max={4}
                step={1}
                value={bQuad}
                onChange={(e) => setBQuad(Number(e.target.value))}
                className="w-full accent-[#D97706]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-cQuad" className="text-slate-700 font-medium">Término independiente (c)</label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">{cQuad}</span>
              </div>
              <input
                id="lab-cQuad"
                type="range"
                min={-5}
                max={5}
                step={1}
                value={cQuad}
                onChange={(e) => setCQuad(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
          <div className="flex justify-between py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Comportamiento</span>
            <span className="font-medium text-slate-900">
              {fnType === 'lineal'
                ? m > 0
                  ? 'Creciente'
                  : m < 0
                  ? 'Decreciente'
                  : 'Constante (horizontal)'
                : aQuad > 0
                ? 'Cóncava hacia arriba (mínimo)'
                : 'Cóncava hacia abajo (máximo)'}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-slate-100">
            <span className="text-slate-500">Raíces reales (y = 0)</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {roots.length === 0
                ? 'Sin cortes reales'
                : roots.map((r) => `x=${r.toFixed(2)}`).join(', ')}
            </span>
          </div>
          {vertexX !== null && vertexY !== null && (
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Vértice V(x, y)</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                ({vertexX.toFixed(2)}, {vertexY.toFixed(2)})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
