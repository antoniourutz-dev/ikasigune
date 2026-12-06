import { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';

export function PythagorasGeoLab() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [showSquares, setShowSquares] = useState(true);

  const cSquared = a * a + b * b;
  const c = Math.sqrt(cSquared);
  const isIntegerTriple = Math.abs(c - Math.round(c)) < 1e-6;
  const area = (a * b) / 2;
  const perimeter = a + b + c;
  const angleAlpha = (Math.atan2(a, b) * 180) / Math.PI;
  const angleBeta = 90 - angleAlpha;

  // Geometry transform to fit cleanly in 560x360 viewBox
  const scale = 20;
  const ox = 200; // right-angle vertex X
  const oy = 220; // right-angle vertex Y
  const pxA = a * scale; // vertical leg upwards
  const pxB = b * scale; // horizontal leg rightwards

  // Vertices: O(ox, oy), Top(ox, oy - pxA), Right(ox + pxB, oy)
  const topX = ox;
  const topY = oy - pxA;
  const rightX = ox + pxB;
  const rightY = oy;

  // Outward perpendicular vector for hypotenuse (from Top to Right: dx = pxB, dy = pxA)
  // Outward normal pointing up-right: (pxA, -pxB)
  const hypSqP1 = `${topX},${topY}`;
  const hypSqP2 = `${rightX},${rightY}`;
  const hypSqP3 = `${rightX + pxA},${rightY - pxB}`;
  const hypSqP4 = `${topX + pxA},${topY - pxB}`;
  const hypCenterX = (topX + rightX + rightX + pxA + topX + pxA) / 4;
  const hypCenterY = (topY + rightY + rightY - pxB + topY - pxB) / 4;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs text-slate-500">Relación de áreas cuadradas</span>
            <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-0.5">
              {a}² + {b}² = {a * a} + {b * b} = <span className="text-[#2563EB]">{cSquared}</span>
              <span className="text-slate-500 dark:text-slate-400 mx-2">⇒</span>
              c = {isIntegerTriple ? Math.round(c) : c.toFixed(2)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSquares((v) => !v)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {showSquares ? 'Ocultar cuadrados' : 'Mostrar cuadrados'}
            </button>
            <button
              type="button"
              onClick={() => {
                setA(3);
                setB(4);
                setShowSquares(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              3-4-5
            </button>
          </div>
        </div>

        <div className="math-grid-bg rounded-xl border border-slate-200 p-2 overflow-hidden">
          <svg
            viewBox="0 0 560 390"
            className="w-full h-auto"
            role="img"
            aria-label={`Triángulo rectángulo con catetos a=${a}, b=${b} e hipotenusa c=${c.toFixed(2)}`}
          >
            {showSquares && (
              <>
                {/* Square on a (left) */}
                <rect
                  x={ox - pxA}
                  y={oy - pxA}
                  width={pxA}
                  height={pxA}
                  fill="#DBEAFE"
                  fillOpacity={0.75}
                  stroke="#2563EB"
                  strokeWidth={1.8}
                />
                <text
                  x={ox - pxA / 2}
                  y={oy - pxA / 2 + 5}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#1D4ED8"
                >
                  a²={a * a}
                </text>

                {/* Square on b (bottom) */}
                <rect
                  x={ox}
                  y={oy}
                  width={pxB}
                  height={pxB}
                  fill="#D1FAE5"
                  fillOpacity={0.75}
                  stroke="#059669"
                  strokeWidth={1.8}
                />
                <text
                  x={ox + pxB / 2}
                  y={oy + pxB / 2 + 5}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#047857"
                >
                  b²={b * b}
                </text>

                {/* Square on hypotenuse c */}
                <polygon
                  points={`${hypSqP1} ${hypSqP2} ${hypSqP3} ${hypSqP4}`}
                  fill="#FEF3C7"
                  fillOpacity={0.75}
                  stroke="#D97706"
                  strokeWidth={1.8}
                />
                <text
                  x={hypCenterX}
                  y={hypCenterY + 5}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill="#B45309"
                >
                  c²={cSquared}
                </text>
              </>
            )}

            {/* Right Triangle */}
            <polygon
              points={`${ox},${oy} ${topX},${topY} ${rightX},${rightY}`}
              fill="#FFFFFF"
              fillOpacity={0.95}
              stroke="#0F172A"
              strokeWidth={2.5}
            />

            {/* Right angle square mark */}
            <polyline
              points={`${ox + 14},${oy} ${ox + 14},${oy - 14} ${ox},${oy - 14}`}
              fill="none"
              stroke="#0F172A"
              strokeWidth={1.8}
            />

            {/* Edge labels */}
            <text x={ox + 8} y={oy - pxA / 2} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
              a={a}
            </text>
            <text x={ox + pxB / 2} y={oy - 6} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#047857">
              b={b}
            </text>
            <text
              x={(topX + rightX) / 2 + 12}
              y={(topY + rightY) / 2 - 4}
              fontSize={12}
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={700}
              fill="#B45309"
            >
              c={isIntegerTriple ? Math.round(c) : c.toFixed(2)}
            </text>
          </svg>
        </div>

        {isIntegerTriple && (
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>
              ¡Terna pitagórica exacta descubierta! ({a}, {b}, {Math.round(c)}) forma una hipotenusa entera.
            </span>
          </div>
        )}
      </div>

      {/* Controls & Trigonometry Readout */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Catetos y trigonometría</h3>
          <p className="text-sm text-slate-600 mt-1">
            Modifica los catetos <span className="font-mono">a</span> y <span className="font-mono">b</span> para explorar geometría de áreas y razones trigonométricas.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <label htmlFor="lab-catA" className="text-slate-700 font-medium">Cateto vertical (a)</label>
              <span className="font-mono tabular-nums text-[#1D4ED8] font-semibold">{a} cm</span>
            </div>
            <input
              id="lab-catA"
              type="range"
              min={1}
              max={7}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <label htmlFor="lab-catB" className="text-slate-700 font-medium">Cateto horizontal (b)</label>
              <span className="font-mono tabular-nums text-[#047857] font-semibold">{b} cm</span>
            </div>
            <input
              id="lab-catB"
              type="range"
              min={1}
              max={8}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full accent-[#059669]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-sm">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Área del triángulo</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{area.toFixed(1)} cm²</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Perímetro</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{perimeter.toFixed(2)} cm</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Ángulo α (opuesto a)</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{angleAlpha.toFixed(1)}°</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Ángulo β (opuesto b)</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">{angleBeta.toFixed(1)}°</div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="text-xs font-medium text-slate-500">Razones trigonométricas respecto a α</div>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-500">sin(α) = a/c</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{(a / c).toFixed(3)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-500">cos(α) = b/c</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{(b / c).toFixed(3)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-slate-500">tan(α) = a/b</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{(a / b).toFixed(3)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
