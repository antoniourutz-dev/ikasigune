import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

type SubTab = 'base10' | 'abaco' | 'reparto';

export function BaseTenAbacusLab() {
  const [tab, setTab] = useState<SubTab>('base10');

  // Base 10 state (supports >9 before regrouping so students feel base-10 carry!)
  const [hundreds, setHundreds] = useState(2);
  const [tens, setTens] = useState(4);
  const [ones, setOnes] = useState(7);

  // Abacus state (0-9 per column)
  const [abacus, setAbacus] = useState<[number, number, number, number]>([1, 3, 5, 2]);

  // Division sharing state
  const [dividend, setDividend] = useState(29);
  const [divisor, setDivisor] = useState(4);

  const base10Total = hundreds * 100 + tens * 10 + ones;
  const needsRegroup = ones >= 10 || tens >= 10;

  const handleRegroup = () => {
    const extraTens = Math.floor(ones / 10);
    const remOnes = ones % 10;
    const totalTens = tens + extraTens;
    const extraHundreds = Math.floor(totalTens / 10);
    const remTens = totalTens % 10;
    setOnes(remOnes);
    setTens(remTens);
    setHundreds((h) => Math.min(9, h + extraHundreds));
  };

  const abacusValue = abacus[0] * 1000 + abacus[1] * 100 + abacus[2] * 10 + abacus[3];
  const quotient = Math.floor(dividend / divisor);
  const remainder = dividend % divisor;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      {/* Sub-mode tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Herramientas de sentido numérico"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          {(
            [
              ['base10', 'Bloques Base Diez'],
              ['abaco', 'Ábaco Posicional'],
              ['reparto', 'Reparto y División'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 ${
                tab === id
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setHundreds(2);
            setTens(4);
            setOnes(7);
            setAbacus([1, 3, 5, 2]);
            setDividend(29);
            setDivisor(4);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reiniciar
        </button>
      </div>

      {/* TAB 1: BLOQUES BASE DIEZ */}
      {tab === 'base10' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-5 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-xs text-slate-500">Número construido</div>
                <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {base10Total}
                </div>
              </div>
              <div className="font-mono text-xs sm:text-sm text-[#2563EB] bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg tabular-nums">
                {hundreds * 100} + {tens * 10} + {ones} = {base10Total}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Centenas */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Centenas (100)</span>
                  <span className="font-mono text-[#2563EB] tabular-nums">{hundreds}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[76px] content-start">
                  {Array.from({ length: hundreds }).map((_, i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      className="w-9 h-9 rounded-sm bg-[#2563EB]/15 border border-[#2563EB] grid grid-cols-3 grid-rows-3 p-0.5 gap-px"
                    >
                      {Array.from({ length: 9 }).map((__, k) => (
                        <span key={k} className="bg-[#2563EB]/50 rounded-[1px]" />
                      ))}
                    </div>
                  ))}
                  {hundreds === 0 && <span className="text-xs text-slate-500 dark:text-slate-400">0 placas</span>}
                </div>
              </div>

              {/* Decenas */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Decenas (10)</span>
                  <span
                    className={`font-mono tabular-nums ${
                      tens >= 10 ? 'text-amber-700 font-bold' : 'text-[#047857]'
                    }`}
                  >
                    {tens}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[76px] content-start">
                  {Array.from({ length: tens }).map((_, i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      className={`w-2.5 h-9 rounded-xs border ${
                        i >= 10
                          ? 'bg-amber-200 border-amber-600'
                          : 'bg-emerald-100 border-[#059669]'
                      }`}
                    />
                  ))}
                  {tens === 0 && <span className="text-xs text-slate-500 dark:text-slate-400">0 barras</span>}
                </div>
              </div>

              {/* Unidades */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Unidades (1)</span>
                  <span
                    className={`font-mono tabular-nums ${
                      ones >= 10 ? 'text-amber-700 font-bold' : 'text-amber-700'
                    }`}
                  >
                    {ones}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[76px] content-start">
                  {Array.from({ length: ones }).map((_, i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 rounded-xs border ${
                        i >= 10
                          ? 'bg-red-200 border-red-600'
                          : 'bg-amber-100 border-amber-600'
                      }`}
                    />
                  ))}
                  {ones === 0 && <span className="text-xs text-slate-500 dark:text-slate-400">0 cubos</span>}
                </div>
              </div>
            </div>

            {needsRegroup && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-amber-950">
                  <strong>¡Hay 10 o más bloques en una columna!</strong> En base diez puedes canjear cada 10 piezas por 1 bloque del orden superior.
                </p>
                <button
                  type="button"
                  onClick={handleRegroup}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg whitespace-nowrap"
                >
                  Reagrupar automáticamente
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="text-sm font-bold text-slate-900">Añade o quita bloques</div>

              {(
                [
                  ['Centenas (×100)', hundreds, setHundreds, 9],
                  ['Decenas (×10)', tens, setTens, 15],
                  ['Unidades (×1)', ones, setOnes, 15],
                ] as const
              ).map(([label, val, setter, max]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-700">{label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Quitar ${label}`}
                      onClick={() => setter((v) => Math.max(0, v - 1))}
                      className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-mono font-bold text-slate-800"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {val}
                    </span>
                    <button
                      type="button"
                      aria-label={`Añadir ${label}`}
                      onClick={() => setter((v) => Math.min(max, v + 1))}
                      className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-mono font-bold text-slate-800"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-2 text-xs text-slate-700">
              <div className="font-semibold text-[#1D4ED8]">Descomposición polinómica</div>
              <p className="font-mono text-sm text-slate-900 tabular-nums">
                {base10Total} = {hundreds}×10² + {tens}×10¹ + {ones}×10⁰
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Formar 347', h: 3, t: 4, o: 7 },
                  { label: 'Probar canje (12 D)', h: 1, t: 12, o: 4 },
                  { label: 'Formar 508', h: 5, t: 0, o: 8 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setHundreds(preset.h);
                      setTens(preset.t);
                      setOnes(preset.o);
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium bg-white border border-blue-200 hover:border-[#2563EB] rounded-lg text-slate-800"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ÁBACO POSICIONAL */}
      {tab === 'abaco' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 math-grid-bg rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Valor representado en el ábaco</div>
                <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {abacusValue.toLocaleString('es-ES')}
                </div>
              </div>
              <div className="text-xs text-slate-600 font-mono tabular-nums">
                {abacus[0]} UM · {abacus[1]} C · {abacus[2]} D · {abacus[3]} U
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              {(
                [
                  { idx: 0, label: 'Millares (UM)', mult: 1000, color: 'bg-[#7C3AED]' },
                  { idx: 1, label: 'Centenas (C)', mult: 100, color: 'bg-[#2563EB]' },
                  { idx: 2, label: 'Decenas (D)', mult: 10, color: 'bg-[#047857]' },
                  { idx: 3, label: 'Unidades (U)', mult: 1, color: 'bg-[#D97706]' },
                ] as const
              ).map((row) => {
                const count = abacus[row.idx];
                return (
                  <div key={row.label} className="grid grid-cols-12 items-center gap-3">
                    <div className="col-span-4 sm:col-span-3 text-xs font-semibold text-slate-700">
                      {row.label}
                    </div>
                    <div className="col-span-6 sm:col-span-7 relative h-8 flex items-center">
                      <div className="absolute inset-x-0 h-1 bg-slate-300 rounded-full" aria-hidden="true" />
                      <div className="relative z-10 flex items-center gap-1.5">
                        {Array.from({ length: 9 }).map((_, beadIdx) => {
                          const active = beadIdx < count;
                          return (
                            <button
                              key={beadIdx}
                              type="button"
                              aria-label={`Fijar ${row.label} en ${active && beadIdx === count - 1 ? beadIdx : beadIdx + 1}`}
                              onClick={() => {
                                const nextVal = active && beadIdx === count - 1 ? beadIdx : beadIdx + 1;
                                setAbacus((prev) => {
                                  const copy = [...prev] as [number, number, number, number];
                                  copy[row.idx] = nextVal;
                                  return copy;
                                });
                              }}
                              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 ${
                                active
                                  ? `${row.color} border-white shadow-xs`
                                  : 'bg-slate-100 border-slate-300 hover:border-slate-500'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <div className="col-span-2 text-right font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {count * row.mult}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs text-slate-700">
            <div className="text-sm font-bold text-slate-900">¿Por qué funciona el ábaco?</div>
            <p className="leading-relaxed">
              Pulsa cualquier cuenta en las varillas para deslizarla. Observa cómo una misma cifra (por ejemplo <strong>3</strong>) vale <strong>3 000</strong> en la varilla de millares pero solo <strong>30</strong> en la de decenas.
            </p>
            <div className="pt-2 border-t border-slate-200 font-mono text-xs text-slate-800 tabular-nums">
              {abacus[0] * 1000} + {abacus[1] * 100} + {abacus[2] * 10} + {abacus[3]} = {abacusValue}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REPARTO Y DIVISIÓN */}
      {tab === 'reparto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                {dividend} ÷ {divisor} = <span className="text-[#2563EB]">{quotient}</span>
                {remainder > 0 && (
                  <span className="text-amber-700"> (resto {remainder})</span>
                )}
              </div>
              <div className="text-xs font-semibold text-emerald-700">
                {remainder === 0 ? 'División exacta (r = 0)' : 'División entera (r < d)'}
              </div>
            </div>

            {/* Equal groups visual */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: divisor }).map((_, boxIdx) => (
                <div
                  key={boxIdx}
                  className="bg-white rounded-xl border border-slate-200 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>Grupo {boxIdx + 1}</span>
                    <span className="font-mono text-[#2563EB] tabular-nums">{quotient}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 min-h-[36px] content-start">
                    {Array.from({ length: quotient }).map((__, dotIdx) => (
                      <span
                        key={dotIdx}
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full bg-[#2563EB]"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Remainder tray */}
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold text-amber-950">
                Resto sin poder repartir por igual: <span className="font-mono">{remainder}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {remainder === 0 ? (
                  <span className="text-xs text-emerald-700 font-medium">¡Ninguna sobra!</span>
                ) : (
                  Array.from({ length: remainder }).map((_, idx) => (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-amber-700"
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="div-dividend"
                  className="flex items-center justify-between text-xs font-semibold text-slate-700"
                >
                  <span>Dividendo (fichas totales)</span>
                  <span className="font-mono text-slate-900 tabular-nums">{dividend} fichas</span>
                </label>
                <input
                  id="div-dividend"
                  type="range"
                  min={8}
                  max={48}
                  value={dividend}
                  onChange={(e) => setDividend(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="div-divisor"
                  className="flex items-center justify-between text-xs font-semibold text-slate-700"
                >
                  <span>Divisor (número de grupos)</span>
                  <span className="font-mono text-slate-900 tabular-nums">{divisor} grupos</span>
                </label>
                <input
                  id="div-divisor"
                  type="range"
                  min={2}
                  max={8}
                  value={divisor}
                  onChange={(e) => setDivisor(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-2 text-xs text-slate-700">
              <div className="font-semibold text-[#1D4ED8]">Prueba de la división</div>
              <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                {dividend} = {divisor} × {quotient} + {remainder}
              </p>
              <p className="leading-relaxed">
                Comprueba siempre que el resto ({remainder}) es estrictamente menor que el divisor ({divisor}). Si fuera igual o mayor, ¡aún podrías dar una ficha más a cada grupo!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
