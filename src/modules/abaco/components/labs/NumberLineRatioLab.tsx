import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

export function NumberLineRatioLab() {
  const [subMode, setSubMode] = useState<'recta' | 'proporcion'>('recta');

  // Number Line State
  const [start, setStart] = useState(-4);
  const [delta, setDelta] = useState(7);

  // Ratio Mixer State
  const [partBlue, setPartBlue] = useState(1);
  const [partNeutral, setPartNeutral] = useState(3);
  const [scaleMult, setScaleMult] = useState(2);

  const end = start + delta;
  const minAxis = -12;
  const maxAxis = 12;
  const toSvgX = (val: number) => 40 + ((val - minAxis) / (maxAxis - minAxis)) * 520;

  const clampedStart = Math.max(minAxis, Math.min(maxAxis, start));
  const clampedEnd = Math.max(minAxis, Math.min(maxAxis, end));
  const x1 = toSvgX(clampedStart);
  const x2 = toSvgX(clampedEnd);
  const midX = (x1 + x2) / 2;
  const arcHeight = Math.min(95, Math.max(38, Math.abs(delta) * 7.5));

  const totalParts = partBlue + partNeutral;
  const pctBlue = Math.round((partBlue / totalParts) * 1000) / 10;
  const pctNeutral = Math.round((100 - pctBlue) * 10) / 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubMode('recta')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'recta'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Recta de enteros
            </button>
            <button
              type="button"
              onClick={() => setSubMode('proporcion')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'proporcion'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mezclador proporcional
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setStart(-4);
              setDelta(7);
              setPartBlue(1);
              setPartNeutral(3);
              setScaleMult(2);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        {subMode === 'recta' ? (
          <div className="pt-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm text-slate-600">Desplazamiento sobre la recta real</span>
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                ({start}) {delta >= 0 ? `+ ${delta}` : `− ${Math.abs(delta)}`} ={' '}
                <span className={end >= 0 ? 'text-[#2563EB]' : 'text-[#DC2626]'}>{end}</span>
              </span>
            </div>

            <div className="math-grid-bg rounded-xl border border-slate-200 p-4">
              <svg
                viewBox="0 0 600 180"
                className="w-full h-auto"
                role="img"
                aria-label={`Recta numérica con salto desde ${start} hasta ${end}`}
              >
                {/* Main horizontal axis */}
                <line x1={24} y1={130} x2={576} y2={130} stroke="#334155" strokeWidth={2} />
                {/* Zero highlight */}
                <line x1={toSvgX(0)} y1={105} x2={toSvgX(0)} y2={150} stroke="#0F172A" strokeWidth={2.5} />

                {/* Ticks */}
                {Array.from({ length: maxAxis - minAxis + 1 }).map((_, idx) => {
                  const val = minAxis + idx;
                  const tx = toSvgX(val);
                  const isMajor = val % 2 === 0;
                  return (
                    <g key={val}>
                      <line
                        x1={tx}
                        y1={isMajor ? 122 : 126}
                        x2={tx}
                        y2={isMajor ? 138 : 134}
                        stroke={val === 0 ? '#0F172A' : '#64748B'}
                        strokeWidth={val === 0 ? 2 : 1.2}
                      />
                      {isMajor && (
                        <text
                          x={tx}
                          y={158}
                          textAnchor="middle"
                          fontSize={11}
                          fontFamily="IBM Plex Mono, monospace"
                          fill={val === 0 ? '#0F172A' : '#64748B'}
                          fontWeight={val === 0 ? 700 : 400}
                        >
                          {val}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Jump arc */}
                {delta !== 0 && (
                  <path
                    d={`M ${x1} 122 Q ${midX} ${122 - arcHeight} ${x2} 122`}
                    fill="none"
                    stroke={delta > 0 ? '#2563EB' : '#DC2626'}
                    strokeWidth={3}
                    strokeDasharray="6 4"
                  />
                )}

                {/* Jump label */}
                <rect
                  x={midX - 30}
                  y={Math.max(12, 110 - arcHeight * 0.65 - 14)}
                  width={60}
                  height={24}
                  rx={6}
                  fill={delta >= 0 ? '#DBEAFE' : '#FEE2E2'}
                />
                <text
                  x={midX}
                  y={Math.max(28, 110 - arcHeight * 0.65 + 2)}
                  textAnchor="middle"
                  fontSize={12}
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={700}
                  fill={delta >= 0 ? '#1D4ED8' : '#B91C1C'}
                >
                  {delta >= 0 ? `+${delta}` : `${delta}`}
                </text>

                {/* Start dot */}
                <circle cx={x1} cy={130} r={7} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2.5} />
                {/* End dot */}
                <circle
                  cx={x2}
                  cy={130}
                  r={8}
                  fill={end >= 0 ? '#2563EB' : '#DC2626'}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Valor absoluto |resultado|</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                  |{end}| = {Math.abs(end)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Dirección del salto</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {delta > 0 ? 'Derecha (+)' : delta < 0 ? 'Izquierda (−)' : 'Sin movimiento'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Distancia al cero</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {Math.abs(end)} u.
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-6 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm text-slate-600">
                Razón base <strong className="font-mono text-slate-900">{partBlue} : {partNeutral}</strong> escalada ×{scaleMult}
              </span>
              <span className="font-mono text-base font-semibold text-[#2563EB] tabular-nums">
                {pctBlue}% pigmento azul
              </span>
            </div>

            {/* Base Ratio Bar */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                  <span>Receta base ({totalParts} vasos)</span>
                  <span className="font-mono tabular-nums">{partBlue} azul · {partNeutral} neutro</span>
                </div>
                <div className="h-12 w-full rounded-xl overflow-hidden flex border border-slate-200">
                  <div
                    style={{ width: `${pctBlue}%` }}
                    className="bg-[#2563EB] text-white font-mono text-xs font-semibold flex items-center justify-center transition-all"
                  >
                    {pctBlue}%
                  </div>
                  <div
                    style={{ width: `${pctNeutral}%` }}
                    className="bg-slate-200 text-slate-700 font-mono text-xs font-semibold flex items-center justify-center transition-all"
                  >
                    {pctNeutral}%
                  </div>
                </div>
              </div>

              {/* Scaled Mixture */}
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                  <span>Mezcla escalada ×{scaleMult} ({totalParts * scaleMult} vasos)</span>
                  <span className="font-mono tabular-nums">
                    {partBlue * scaleMult} azul · {partNeutral * scaleMult} neutro
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  {Array.from({ length: partBlue * scaleMult }).map((_, i) => (
                    <div
                      key={`b-${i}`}
                      className="w-7 h-7 rounded-md bg-[#2563EB] text-white text-[10px] font-mono flex items-center justify-center"
                      aria-hidden="true"
                    >
                      A
                    </div>
                  ))}
                  {Array.from({ length: partNeutral * scaleMult }).map((_, i) => (
                    <div
                      key={`n-${i}`}
                      className="w-7 h-7 rounded-md bg-white border border-slate-300 text-slate-600 text-[10px] font-mono flex items-center justify-center"
                      aria-hidden="true"
                    >
                      N
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-800 tabular-nums">
              {partBlue} / {totalParts} = {partBlue * scaleMult} / {totalParts * scaleMult} ={' '}
              <strong>{pctBlue}%</strong>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {subMode === 'recta' ? 'Parámetros de la recta' : 'Parámetros de proporción'}
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            {subMode === 'recta'
              ? 'Comprueba por qué sumar un negativo retrocede hacia la izquierda y observa cómo cruzas el cero.'
              : 'Escala la receta por cualquier factor y nota que el porcentaje de pigmento nunca cambia.'}
          </p>
        </div>

        {subMode === 'recta' ? (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-start" className="text-slate-700 font-medium">Punto inicial</label>
                <span className="font-mono tabular-nums text-slate-900">{start}</span>
              </div>
              <input
                id="lab-start"
                type="range"
                min={-10}
                max={10}
                value={start}
                onChange={(e) => setStart(Number(e.target.value))}
                className="w-full accent-[#0F172A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-delta" className="text-slate-700 font-medium">Salto (desplazamiento)</label>
                <span className="font-mono tabular-nums text-slate-900">
                  {delta >= 0 ? `+${delta}` : delta}
                </span>
              </div>
              <input
                id="lab-delta"
                type="range"
                min={-10}
                max={10}
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> Un número negativo no es "menos que nada": indica dirección opuesta al sentido positivo, como temperaturas bajo 0 °C.
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-blue" className="text-slate-700 font-medium">Partes de pigmento azul</label>
                <span className="font-mono tabular-nums text-slate-900">{partBlue} partes</span>
              </div>
              <input
                id="lab-blue"
                type="range"
                min={1}
                max={6}
                value={partBlue}
                onChange={(e) => setPartBlue(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-neutral" className="text-slate-700 font-medium">Partes de base neutra</label>
                <span className="font-mono tabular-nums text-slate-900">{partNeutral} partes</span>
              </div>
              <input
                id="lab-neutral"
                type="range"
                min={1}
                max={8}
                value={partNeutral}
                onChange={(e) => setPartNeutral(Number(e.target.value))}
                className="w-full accent-slate-700"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-scale" className="text-slate-700 font-medium">Factor de escala</label>
                <span className="font-mono tabular-nums text-slate-900">×{scaleMult}</span>
              </div>
              <input
                id="lab-scale"
                type="range"
                min={1}
                max={4}
                value={scaleMult}
                onChange={(e) => setScaleMult(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> Dos razones son proporcionales cuando mantienen el mismo porcentaje al multiplicar ambas cantidades por el mismo factor.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
