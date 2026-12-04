import { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { formatFraction } from '../../math/problemGenerator';

export function FractionAreaLab() {
  const [subMode, setSubMode] = useState<'fracciones' | 'area'>('fracciones');

  // Fraction Explorer State
  const [numA, setNumA] = useState(3);
  const [denA, setDenA] = useState(4);
  const [numB, setNumB] = useState(6);
  const [denB, setDenB] = useState(8);

  // Area Model State
  const [factorA, setFactorA] = useState(6);
  const [factorB, setFactorB] = useState(14);

  const valA = numA / denA;
  const valB = numB / denB;
  const isEquivalent = Math.abs(valA - valB) < 1e-6;
  const comparisonText = isEquivalent
    ? 'Equivalentes (=)'
    : valA > valB
    ? 'Barra A es mayor (>)'
    : 'Barra B es mayor (<)';

  const sumNum = numA * denB + numB * denA;
  const sumDen = denA * denB;
  const sumDisplay = formatFraction(sumNum, sumDen);

  const tensPart = Math.floor(factorB / 10) * 10;
  const onesPart = factorB % 10;
  const areaLeft = factorA * tensPart;
  const areaRight = factorA * onesPart;
  const areaTotal = factorA * factorB;

  const handleDenAChange = (nextDen: number) => {
    setDenA(nextDen);
    if (numA > nextDen) setNumA(nextDen);
  };

  const handleDenBChange = (nextDen: number) => {
    setDenB(nextDen);
    if (numB > nextDen) setNumB(nextDen);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Stage (Left 7/12) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubMode('fracciones')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'fracciones'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Barras de fracciones
            </button>
            <button
              type="button"
              onClick={() => setSubMode('area')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'area'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Modelo de área (×)
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setNumA(3);
              setDenA(4);
              setNumB(6);
              setDenB(8);
              setFactorA(6);
              setFactorB(14);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        {subMode === 'fracciones' ? (
          <div className="pt-6 space-y-6">
            {/* Reference Whole 1 */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                <span>Unidad completa (1 entero)</span>
                <span className="font-mono tabular-nums">1.00 = 100%</span>
              </div>
              <div className="h-7 w-full rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-mono text-slate-600">
                1
              </div>
            </div>

            {/* Bar A */}
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="font-semibold text-slate-900">
                  Barra A · <span className="font-mono text-[#2563EB]">{numA}/{denA}</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {(valA * 100).toFixed(1)}% · decimal {valA.toFixed(2)}
                </span>
              </div>
              <svg
                viewBox="0 0 600 58"
                className="w-full h-auto"
                role="img"
                aria-label={`Barra de fracción A mostrando ${numA} de ${denA} partes`}
              >
                {Array.from({ length: denA }).map((_, idx) => {
                  const w = 600 / denA;
                  const filled = idx < numA;
                  return (
                    <g key={idx}>
                      <rect
                        x={idx * w + 1.5}
                        y={3}
                        width={Math.max(4, w - 3)}
                        height={52}
                        rx={6}
                        fill={filled ? '#2563EB' : '#F1F5F9'}
                        stroke={filled ? '#1D4ED8' : '#CBD5E1'}
                        strokeWidth={1.5}
                      />
                      <text
                        x={idx * w + w / 2}
                        y={34}
                        textAnchor="middle"
                        fontSize={denA > 10 ? 11 : 13}
                        fontFamily="IBM Plex Mono, monospace"
                        fill={filled ? '#FFFFFF' : '#64748B'}
                        fontWeight={600}
                      >
                        1/{denA}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bar B */}
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="font-semibold text-slate-900">
                  Barra B · <span className="font-mono text-[#059669]">{numB}/{denB}</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {(valB * 100).toFixed(1)}% · decimal {valB.toFixed(2)}
                </span>
              </div>
              <svg
                viewBox="0 0 600 58"
                className="w-full h-auto"
                role="img"
                aria-label={`Barra de fracción B mostrando ${numB} de ${denB} partes`}
              >
                {Array.from({ length: denB }).map((_, idx) => {
                  const w = 600 / denB;
                  const filled = idx < numB;
                  return (
                    <g key={idx}>
                      <rect
                        x={idx * w + 1.5}
                        y={3}
                        width={Math.max(4, w - 3)}
                        height={52}
                        rx={6}
                        fill={filled ? '#059669' : '#F1F5F9'}
                        stroke={filled ? '#047857' : '#CBD5E1'}
                        strokeWidth={1.5}
                      />
                      <text
                        x={idx * w + w / 2}
                        y={34}
                        textAnchor="middle"
                        fontSize={denB > 10 ? 10 : 13}
                        fontFamily="IBM Plex Mono, monospace"
                        fill={filled ? '#FFFFFF' : '#64748B'}
                        fontWeight={600}
                      >
                        1/{denB}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Alignment Status Banner */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border ${
                isEquivalent
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isEquivalent && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />}
                <span>Estado: {comparisonText}</span>
              </div>
              <div className="text-sm font-mono tabular-nums text-slate-700">
                Suma: {numA}/{denA} + {numB}/{denB} = <strong>{sumDisplay}</strong>
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm text-slate-600">
                Propiedad distributiva visual: separa las decenas y unidades para multiplicar de cabeza.
              </p>
              <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                {factorA} × {factorB} = {areaTotal}
              </span>
            </div>

            <div className="math-grid-bg rounded-xl border border-slate-200 p-5">
              <svg
                viewBox="0 0 560 240"
                className="w-full h-auto"
                role="img"
                aria-label={`Rectángulo de área ${factorA} por ${factorB} dividido en ${tensPart} y ${onesPart}`}
              >
                {/* Dimensions labels */}
                <text x={34} y={135} textAnchor="middle" fontSize={15} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#0F172A">
                  {factorA}
                </text>
                {tensPart > 0 && (
                  <text
                    x={70 + (450 * (tensPart / factorB)) / 2}
                    y={32}
                    textAnchor="middle"
                    fontSize={14}
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={600}
                    fill="#1D4ED8"
                  >
                    {tensPart}
                  </text>
                )}
                {onesPart > 0 && (
                  <text
                    x={70 + 450 * (tensPart / factorB) + (450 * (onesPart / factorB)) / 2}
                    y={32}
                    textAnchor="middle"
                    fontSize={14}
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight={600}
                    fill="#B45309"
                  >
                    {onesPart}
                  </text>
                )}

                {/* Left Tens Rect */}
                {tensPart > 0 && (
                  <g>
                    <rect
                      x={70}
                      y={46}
                      width={Math.max(0, 450 * (tensPart / factorB) - (onesPart > 0 ? 4 : 0))}
                      height={166}
                      rx={8}
                      fill="#DBEAFE"
                      stroke="#2563EB"
                      strokeWidth={2}
                    />
                    <text
                      x={70 + (450 * (tensPart / factorB)) / 2}
                      y={122}
                      textAnchor="middle"
                      fontSize={14}
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#1E40AF"
                    >
                      {factorA} × {tensPart}
                    </text>
                    <text
                      x={70 + (450 * (tensPart / factorB)) / 2}
                      y={148}
                      textAnchor="middle"
                      fontSize={22}
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={700}
                      fill="#1D4ED8"
                    >
                      {areaLeft}
                    </text>
                  </g>
                )}

                {/* Right Ones Rect */}
                {onesPart > 0 && (
                  <g>
                    <rect
                      x={70 + 450 * (tensPart / factorB) + (tensPart > 0 ? 4 : 0)}
                      y={46}
                      width={Math.max(40, 450 * (onesPart / factorB) - (tensPart > 0 ? 4 : 0))}
                      height={166}
                      rx={8}
                      fill="#FEF3C7"
                      stroke="#D97706"
                      strokeWidth={2}
                    />
                    <text
                      x={70 + 450 * (tensPart / factorB) + (450 * (onesPart / factorB)) / 2}
                      y={122}
                      textAnchor="middle"
                      fontSize={13}
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#92400E"
                    >
                      {factorA} × {onesPart}
                    </text>
                    <text
                      x={70 + 450 * (tensPart / factorB) + (450 * (onesPart / factorB)) / 2}
                      y={148}
                      textAnchor="middle"
                      fontSize={20}
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={700}
                      fill="#B45309"
                    >
                      {areaRight}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-800 tabular-nums">
              {factorA} × ({tensPart} + {onesPart}) = ({factorA} × {tensPart}) + ({factorA} × {onesPart}) = {areaLeft} + {areaRight} = <strong>{areaTotal}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Concept Deck (Right 5/12) */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {subMode === 'fracciones' ? 'Controles de fracciones' : 'Controles de multiplicación'}
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            {subMode === 'fracciones'
              ? 'Ajusta numeradores y denominadores para observar cuándo dos fracciones ocupan exactamente la misma longitud.'
              : 'Mueve los factores y comprueba cómo descomponer un producto grande en dos sumas sencillas.'}
          </p>
        </div>

        {subMode === 'fracciones' ? (
          <div className="space-y-5">
            <div className="space-y-3 pb-4 border-b border-slate-100">
              <div className="text-xs font-semibold text-[#2563EB]">Barra A ({numA}/{denA})</div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="lab-numA" className="text-slate-700 font-medium">Numerador A</label>
                  <span className="font-mono tabular-nums text-slate-900">{numA} partes</span>
                </div>
                <input
                  id="lab-numA"
                  type="range"
                  min={1}
                  max={denA}
                  value={numA}
                  onChange={(e) => setNumA(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="lab-denA" className="text-slate-700 font-medium">Denominador A</label>
                  <span className="font-mono tabular-nums text-slate-900">{denA} divisiones</span>
                </div>
                <input
                  id="lab-denA"
                  type="range"
                  min={2}
                  max={12}
                  value={denA}
                  onChange={(e) => handleDenAChange(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#059669]">Barra B ({numB}/{denB})</div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="lab-numB" className="text-slate-700 font-medium">Numerador B</label>
                  <span className="font-mono tabular-nums text-slate-900">{numB} partes</span>
                </div>
                <input
                  id="lab-numB"
                  type="range"
                  min={1}
                  max={denB}
                  value={numB}
                  onChange={(e) => setNumB(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="lab-denB" className="text-slate-700 font-medium">Denominador B</label>
                  <span className="font-mono tabular-nums text-slate-900">{denB} divisiones</span>
                </div>
                <input
                  id="lab-denB"
                  type="range"
                  min={2}
                  max={12}
                  value={denB}
                  onChange={(e) => handleDenBChange(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> Multiplicar numerador y denominador por el mismo número corta cada porción en trozos más finos sin cambiar la cantidad total.
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-factorA" className="text-slate-700 font-medium">Altura (primer factor)</label>
                <span className="font-mono tabular-nums text-slate-900">{factorA} filas</span>
              </div>
              <input
                id="lab-factorA"
                type="range"
                min={2}
                max={12}
                value={factorA}
                onChange={(e) => setFactorA(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-factorB" className="text-slate-700 font-medium">Base (segundo factor)</label>
                <span className="font-mono tabular-nums text-slate-900">{factorB} columnas</span>
              </div>
              <input
                id="lab-factorB"
                type="range"
                min={11}
                max={29}
                value={factorB}
                onChange={(e) => setFactorB(Number(e.target.value))}
                className="w-full accent-[#D97706]"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> Nadie calcula {factorA} × {factorB} de golpe; los expertos separan {factorB} en {tensPart} + {onesPart} y suman ambos rectángulos.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
