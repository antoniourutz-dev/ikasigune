import { useState } from 'react';

type SubMode = 'presupuesto' | 'escalas' | 'optimizacion';

interface StoreItem {
  id: string;
  name: string;
  packPrice: number;
  unitsInPack: number;
  unitLabel: string;
}

const ITEMS: StoreItem[] = [
  { id: 'cuaderno', name: 'Pack 4 cuadernos', packPrice: 6.0, unitsInPack: 4, unitLabel: 'ud' },
  { id: 'fruta', name: 'Bolsa 2 kg manzanas', packPrice: 3.6, unitsInPack: 2, unitLabel: 'kg' },
  { id: 'botella', name: 'Cantimplora térmica', packPrice: 9.5, unitsInPack: 1, unitLabel: 'ud' },
  { id: 'pinturas', name: 'Caja 12 lápices color', packPrice: 4.8, unitsInPack: 12, unitLabel: 'lápiz' },
];

export function FinanceOptimizationLab() {
  const [mode, setMode] = useState<SubMode>('presupuesto');

  // Budget state
  const [budget, setBudget] = useState(30);
  const [discountPct, setDiscountPct] = useState(10);
  const [qty, setQty] = useState<Record<string, number>>({
    cuaderno: 1,
    fruta: 2,
    botella: 1,
    pinturas: 1,
  });

  // Map scale state
  const [scaleDen, setScaleDen] = useState(25000);
  const [mapCm, setMapCm] = useState(6);

  // Optimization state (fixed perimeter P, choose width b)
  const [perimeter, setPerimeter] = useState(24);
  const [width, setWidth] = useState(4);

  const subtotal = ITEMS.reduce((sum, item) => sum + item.packPrice * (qty[item.id] ?? 0), 0);
  const discountEur = (subtotal * discountPct) / 100;
  const finalTotal = subtotal - discountEur;
  const savings = budget - finalTotal;
  const savingsPct = budget > 0 ? Math.round((savings / budget) * 100) : 0;

  // Map real distance
  const realCm = mapCm * scaleDen;
  const realM = realCm / 100;
  const realKm = realM / 1000;

  // Optimization math
  const halfP = perimeter / 2;
  const safeWidth = Math.min(Math.max(1, width), halfP - 1);
  const height = halfP - safeWidth;
  const area = safeWidth * height;
  const optimalSide = halfP / 2;
  const maxArea = optimalSide * optimalSide;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      <div
        role="tablist"
        aria-label="Herramientas de finanzas, escalas y optimización"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
      >
        {(
          [
            ['presupuesto', 'Presupuestos y Compras'],
            ['escalas', 'Escalas y Mapas (1:N)'],
            ['optimizacion', 'Optimización de Área'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap ${
              mode === id
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRESUPUESTOS Y COMPRAS */}
      {mode === 'presupuesto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-sm font-bold text-slate-900">
              Cesta inteligente con precio por unidad
            </div>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {ITEMS.map((item) => {
                const count = qty[item.id] ?? 0;
                const unitPrice = item.packPrice / item.unitsInPack;
                return (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {item.packPrice.toFixed(2)} €/pack ·{' '}
                        <span className="text-[#2563EB] font-semibold">
                          {unitPrice.toFixed(2)} €/{item.unitLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Quitar ${item.name}`}
                        onClick={() =>
                          setQty((prev) => ({ ...prev, [item.id]: Math.max(0, (prev[item.id] ?? 0) - 1) }))
                        }
                        className="w-8 h-8 rounded-lg border border-slate-300 hover:bg-slate-100 font-mono font-bold"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-mono text-sm font-bold tabular-nums">
                        {count}
                      </span>
                      <button
                        type="button"
                        aria-label={`Añadir ${item.name}`}
                        onClick={() =>
                          setQty((prev) => ({ ...prev, [item.id]: Math.min(6, (prev[item.id] ?? 0) + 1) }))
                        }
                        className="w-8 h-8 rounded-lg border border-slate-300 hover:bg-slate-100 font-mono font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="space-y-1">
                <label htmlFor="fin-budget" className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Presupuesto disponible</span>
                  <span className="font-mono tabular-nums">{budget} €</span>
                </label>
                <input
                  id="fin-budget"
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="fin-disc" className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Cupón de descuento</span>
                  <span className="font-mono tabular-nums">{discountPct}%</span>
                </label>
                <input
                  id="fin-disc"
                  type="range"
                  min={0}
                  max={30}
                  step={5}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal cesta</span>
                <span className="font-mono tabular-nums">{subtotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Descuento ({discountPct}%)</span>
                <span className="font-mono tabular-nums">−{discountEur.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Total a pagar</span>
                <span className="font-mono tabular-nums">{finalTotal.toFixed(2)} €</span>
              </div>
              <div
                className={`p-3 rounded-lg font-mono font-semibold text-xs ${
                  savings >= 0
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-red-50 text-red-900 border border-red-200'
                }`}
              >
                {savings >= 0
                  ? `Ahorro restante: ${savings.toFixed(2)} € (${savingsPct}% del presupuesto)`
                  : `¡Te pasas por ${Math.abs(savings).toFixed(2)} €! Reduce algún artículo.`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ESCALAS Y MAPAS */}
      {mode === 'escalas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-5 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                Regla cartográfica · Escala 1 : {scaleDen.toLocaleString('es-ES')}
              </span>
              <span className="font-mono text-[#2563EB] font-bold">
                1 cm mapa = {(scaleDen / 100).toLocaleString('es-ES')} m reales
              </span>
            </div>

            <svg viewBox="0 0 360 110" className="w-full h-auto">
              <line x1="25" y1="55" x2="335" y2="55" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
              <line
                x1="25"
                y1="55"
                x2={25 + (mapCm / 15) * 310}
                y2="55"
                stroke="#2563EB"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="25" cy="55" r="7" fill="#059669" />
              <circle cx={25 + (mapCm / 15) * 310} cy="55" r="7" fill="#DC2626" />
              <text x="25" y="34" fontSize="11" fill="#065F46" fontWeight="700">Ciudad A</text>
              <text
                x={25 + (mapCm / 15) * 310}
                y="34"
                textAnchor="middle"
                fontSize="11"
                fill="#991B1B"
                fontWeight="700"
              >
                Ciudad B ({mapCm} cm)
              </text>
              <text x="180" y="90" textAnchor="middle" fontSize="13" fill="#1E293B" fontWeight="700">
                Distancia real = {realM >= 1000 ? `${realKm.toFixed(2)} km` : `${realM.toFixed(1)} m`}
              </text>
            </svg>

            <div className="grid grid-cols-3 gap-3 font-mono text-center text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-slate-500">En centímetros</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                  {realCm.toLocaleString('es-ES')} cm
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-slate-500">En metros (÷100)</div>
                <div className="text-sm font-bold text-[#2563EB] mt-0.5 tabular-nums">
                  {realM.toLocaleString('es-ES')} m
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200">
                <div className="text-slate-500">En kilómetros</div>
                <div className="text-sm font-bold text-[#059669] mt-0.5 tabular-nums">
                  {realKm.toFixed(2)} km
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Elige la escala del plano o mapa</div>
              <div className="grid grid-cols-2 gap-2">
                {[100, 1000, 25000, 50000, 100000].map((den) => (
                  <button
                    key={den}
                    type="button"
                    onClick={() => setScaleDen(den)}
                    aria-pressed={scaleDen === den}
                    className={`py-2 px-3 text-xs font-mono font-semibold rounded-lg border ${
                      scaleDen === den
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    1 : {den.toLocaleString('es-ES')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="map-cm" className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Distancia medida en el mapa</span>
                <span className="font-mono tabular-nums">{mapCm} cm</span>
              </label>
              <input
                id="map-cm"
                type="range"
                min={1}
                max={15}
                value={mapCm}
                onChange={(e) => setMapCm(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: OPTIMIZACIÓN MATEMÁTICA */}
      {mode === 'optimizacion' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800">
                Huerto rectangular con perímetro fijo P = {perimeter} m
              </span>
              <span className="font-mono font-bold text-[#059669]">
                Área actual: {area} m² {area === maxArea ? '★ ¡ÓPTIMO!' : `(máximo posible: ${maxArea} m²)`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* Visual Rectangle */}
              <svg viewBox="0 0 200 170" className="w-full h-auto bg-white rounded-xl border border-slate-200 p-2">
                {(() => {
                  const scale = 120 / halfP;
                  const rw = safeWidth * scale;
                  const rh = height * scale;
                  const x = (200 - rw) / 2;
                  const y = (150 - rh) / 2;
                  return (
                    <g>
                      <rect
                        x={x}
                        y={y}
                        width={rw}
                        height={rh}
                        fill={area === maxArea ? '#D1FAE5' : '#DBEAFE'}
                        stroke={area === maxArea ? '#059669' : '#2563EB'}
                        strokeWidth="2.4"
                      />
                      <text x="100" y={y + rh / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
                        {area} m²
                      </text>
                      <text x="100" y={y + rh + 14} textAnchor="middle" fontSize="11" fill="#475569">
                        base = {safeWidth} m
                      </text>
                      <text x={x - 6} y={y + rh / 2 + 3} textAnchor="end" fontSize="11" fill="#475569">
                        {height} m
                      </text>
                    </g>
                  );
                })()}
              </svg>

              {/* Parabolic area curve */}
              <svg viewBox="0 0 200 170" className="w-full h-auto bg-white rounded-xl border border-slate-200 p-2">
                <line x1="24" y1="142" x2="186" y2="142" stroke="#94A3B8" strokeWidth="1.2" />
                <line x1="24" y1="20" x2="24" y2="142" stroke="#94A3B8" strokeWidth="1.2" />
                <polyline
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.2"
                  points={Array.from({ length: halfP - 1 })
                    .map((_, idx) => {
                      const b = idx + 1;
                      const a = b * (halfP - b);
                      const px = 24 + (b / halfP) * 160;
                      const py = 142 - (a / maxArea) * 112;
                      return `${px.toFixed(1)},${py.toFixed(1)}`;
                    })
                    .join(' ')}
                />
                {/* Current point */}
                <circle
                  cx={24 + (safeWidth / halfP) * 160}
                  cy={142 - (area / maxArea) * 112}
                  r="5.5"
                  fill={area === maxArea ? '#059669' : '#DC2626'}
                />
                <text x="105" y="160" textAnchor="middle" fontSize="10" fill="#475569">
                  Ancho b (m) → Área A(b)
                </text>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="space-y-1">
              <label htmlFor="opt-p" className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Perímetro total de valla (P)</span>
                <span className="font-mono tabular-nums">{perimeter} m</span>
              </label>
              <input
                id="opt-p"
                type="range"
                min={16}
                max={48}
                step={4}
                value={perimeter}
                onChange={(e) => {
                  const nextP = Number(e.target.value);
                  setPerimeter(nextP);
                  setWidth((w) => Math.min(w, nextP / 2 - 1));
                }}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="opt-b" className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Elige el ancho b (alto h = {halfP} − b)</span>
                <span className="font-mono tabular-nums">
                  {safeWidth} m × {height} m
                </span>
              </label>
              <input
                id="opt-b"
                type="range"
                min={1}
                max={halfP - 1}
                value={safeWidth}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 space-y-1">
              <div className="font-semibold text-slate-900">Conclusión de optimización</div>
              <p className="leading-relaxed">
                La función del área es la parábola <strong className="font-mono">A(b) = b · ({halfP} − b)</strong>. Su vértice máximo siempre ocurre cuando ambos lados son iguales ({optimalSide} m × {optimalSide} m = {maxArea} m²).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
