import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, RotateCcw } from 'lucide-react';

type MagnitudeMode = 'longitud' | 'masa' | 'capacidad' | 'superficie' | 'velocidad-tiempo';

interface MetricConfig {
  label: string;
  steps: string[];
  stepFactor: number;
  defaultFrom: number;
  defaultTo: number;
  defaultValue: string;
  teacherNote: string;
}

const METRIC_CONFIGS: Record<Exclude<MagnitudeMode, 'velocidad-tiempo'>, MetricConfig> = {
  longitud: {
    label: 'Longitud',
    steps: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
    stepFactor: 10,
    defaultFrom: 0,
    defaultTo: 3,
    defaultValue: '2.5',
    teacherNote:
      'Cada peldaño hacia abajo multiplica por 10 (unidad más pequeña → necesitas más unidades). Cada peldaño hacia arriba divide entre 10.',
  },
  masa: {
    label: 'Masa',
    steps: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'],
    stepFactor: 10,
    defaultFrom: 0,
    defaultTo: 3,
    defaultValue: '1.5',
    teacherNote:
      'Un kilogramo equivale a 1 000 gramos (3 peldaños hacia abajo: ×10 ×10 ×10). Útil para recetas, laboratorio y envíos.',
  },
  capacidad: {
    label: 'Capacidad',
    steps: ['kL', 'hL', 'daL', 'L', 'dL', 'cL', 'mL'],
    stepFactor: 10,
    defaultFrom: 3,
    defaultTo: 6,
    defaultValue: '1.25',
    teacherNote:
      'Recuerda la conexión clave con el volumen: 1 litro (L) ocupa exactamente 1 decímetro cúbico (1 dm³), y 1 mL equivale a 1 cm³.',
  },
  superficie: {
    label: 'Superficie (×100)',
    steps: ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²'],
    stepFactor: 100,
    defaultFrom: 3,
    defaultTo: 5,
    defaultValue: '1',
    teacherNote:
      'En áreas medimos dos dimensiones (largo × ancho). Por eso cada peldaño vale 10 × 10 = 100: 1 m² = 100 dm² = 10 000 cm².',
  },
};

function formatResult(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (Math.abs(value) >= 1e9 || (Math.abs(value) > 0 && Math.abs(value) < 1e-6)) {
    return value.toExponential(3).replace('.', ',');
  }
  const fixed = Number(value.toPrecision(10));
  return fixed.toLocaleString('es-ES', { maximumFractionDigits: 6 });
}

export function UnitStaircaseLab() {
  const [mode, setMode] = useState<MagnitudeMode>('longitud');
  const [fromIdx, setFromIdx] = useState<number>(0);
  const [toIdx, setToIdx] = useState<number>(3);
  const [rawValue, setRawValue] = useState<string>('2.5');

  // Velocity & time state
  const [kmh, setKmh] = useState<number>(72);
  const [hours, setHours] = useState<number>(2);
  const [extraMinutes, setExtraMinutes] = useState<number>(30);

  const handleModeChange = (nextMode: MagnitudeMode) => {
    setMode(nextMode);
    if (nextMode !== 'velocidad-tiempo') {
      const cfg = METRIC_CONFIGS[nextMode];
      setFromIdx(cfg.defaultFrom);
      setToIdx(cfg.defaultTo);
      setRawValue(cfg.defaultValue);
    }
  };

  const handleReset = () => {
    if (mode === 'velocidad-tiempo') {
      setKmh(72);
      setHours(2);
      setExtraMinutes(30);
    } else {
      const cfg = METRIC_CONFIGS[mode];
      setFromIdx(cfg.defaultFrom);
      setToIdx(cfg.defaultTo);
      setRawValue(cfg.defaultValue);
    }
  };

  const parsedInput = Number(rawValue.replace(',', '.'));
  const numericValue = Number.isFinite(parsedInput) ? parsedInput : 0;

  const isMetric = mode !== 'velocidad-tiempo';
  const metricCfg = isMetric ? METRIC_CONFIGS[mode] : METRIC_CONFIGS.longitud;
  const steps = metricCfg.steps;
  const stepDiff = toIdx - fromIdx; // > 0 means going down (multiply)
  const absSteps = Math.abs(stepDiff);
  const factorPower = Math.pow(metricCfg.stepFactor, absSteps);
  const convertedValue =
    stepDiff === 0
      ? numericValue
      : stepDiff > 0
      ? numericValue * factorPower
      : numericValue / factorPower;

  const totalMinutes = hours * 60 + extraMinutes;
  const totalSeconds = totalMinutes * 60;
  const msValue = kmh / 3.6;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Stage (Left 7/12) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['longitud', 'Longitud'],
                ['masa', 'Masa'],
                ['capacidad', 'Capacidad'],
                ['superficie', 'Superficie (m²)'],
                ['velocidad-tiempo', 'Velocidad y tiempo'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleModeChange(id)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        {isMetric ? (
          <div className="space-y-5">
            {/* Live Equation Readout */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                {stepDiff >= 0 ? (
                  <ArrowDownRight className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowUpRight className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                )}
                <span>
                  {stepDiff === 0
                    ? 'Misma unidad (sin saltos)'
                    : stepDiff > 0
                    ? `Bajas ${absSteps} ${absSteps === 1 ? 'peldaño' : 'peldaños'} → multiplicas por ${factorPower.toLocaleString('es-ES')}`
                    : `Subes ${absSteps} ${absSteps === 1 ? 'peldaño' : 'peldaños'} → divides entre ${factorPower.toLocaleString('es-ES')}`}
                </span>
              </div>
              <div className="font-mono text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                {formatResult(numericValue)} {steps[fromIdx]} ={' '}
                <span className="text-[#047857]">
                  {formatResult(convertedValue)} {steps[toIdx]}
                </span>
              </div>
            </div>

            {/* Interactive SVG Staircase */}
            <div className="math-grid-bg rounded-xl border border-slate-200 p-4">
              <svg
                viewBox="0 0 600 310"
                className="w-full h-auto"
                role="img"
                aria-label={`Escalera de unidades de ${metricCfg.label} convirtiendo de ${steps[fromIdx]} a ${steps[toIdx]}`}
              >
                {/* Direction guide labels */}
                <text x={390} y={32} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
                  Bajar = ×{metricCfg.stepFactor} por peldaño
                </text>
                <text x={24} y={288} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
                  Subir = ÷{metricCfg.stepFactor} por peldaño
                </text>

                {/* Steps */}
                {steps.map((unit, idx) => {
                  const total = steps.length;
                  const stepW = 74;
                  const stepH = 34;
                  const startX = 24 + idx * ((540 - stepW) / (total - 1));
                  const startY = 30 + idx * ((236 - stepH) / (total - 1));
                  const isFrom = idx === fromIdx;
                  const isTo = idx === toIdx;
                  const minRange = Math.min(fromIdx, toIdx);
                  const maxRange = Math.max(fromIdx, toIdx);
                  const isBetween = idx > minRange && idx < maxRange;

                  const fill = isFrom
                    ? '#2563EB'
                    : isTo
                    ? '#059669'
                    : isBetween
                    ? '#DBEAFE'
                    : '#FFFFFF';
                  const stroke = isFrom
                    ? '#1D4ED8'
                    : isTo
                    ? '#047857'
                    : isBetween
                    ? '#60A5FA'
                    : '#CBD5E1';
                  const textColor = isFrom || isTo ? '#FFFFFF' : '#0F172A';

                  return (
                    <g
                      key={unit}
                      onClick={() => setToIdx(idx)}
                      className="cursor-pointer"
                    >
                      {/* Connector arrow to next step if in active path */}
                      {idx < total - 1 && idx >= minRange && idx < maxRange && (
                        <g>
                          <line
                            x1={startX + stepW / 2 + 12}
                            y1={startY + stepH / 2}
                            x2={24 + (idx + 1) * ((540 - stepW) / (total - 1)) + stepW / 2}
                            y2={30 + (idx + 1) * ((236 - stepH) / (total - 1)) - 4}
                            stroke={stepDiff > 0 ? '#2563EB' : '#D97706'}
                            strokeWidth={2.2}
                            strokeDasharray="4 3"
                          />
                          <text
                            x={startX + stepW + 10}
                            y={startY + 14}
                            fontSize={11}
                            fontFamily="IBM Plex Mono, monospace"
                            fontWeight={700}
                            fill={stepDiff > 0 ? '#1D4ED8' : '#B45309'}
                          >
                            {stepDiff > 0 ? `×${metricCfg.stepFactor}` : `÷${metricCfg.stepFactor}`}
                          </text>
                        </g>
                      )}

                      <rect
                        x={startX}
                        y={startY}
                        width={stepW}
                        height={stepH}
                        rx={8}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isFrom || isTo ? 2.2 : 1.5}
                      />
                      <text
                        x={startX + stepW / 2}
                        y={startY + 21}
                        textAnchor="middle"
                        fontSize={14}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={700}
                        fill={textColor}
                      >
                        {unit}
                      </text>
                      {isFrom && (
                        <text
                          x={startX + stepW / 2}
                          y={startY - 7}
                          textAnchor="middle"
                          fontSize={10}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          fontWeight={700}
                          fill="#1D4ED8"
                        >
                          Origen
                        </text>
                      )}
                      {isTo && !isFrom && (
                        <text
                          x={startX + stepW / 2}
                          y={startY + stepH + 14}
                          textAnchor="middle"
                          fontSize={10}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          fontWeight={700}
                          fill="#047857"
                        >
                          Destino
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="text-xs text-slate-500">
              Consejo: haz clic sobre cualquier peldaño de la escalera para fijarlo como unidad destino al instante.
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Speed converter */}
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-base font-bold text-slate-900">
                  Conversor de velocidad (km/h ↔ m/s)
                </h4>
                <span className="font-mono text-xs text-slate-500">
                  1 000 m / 3 600 s ⇒ ÷ 3,6
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <div className="text-xs text-slate-500">Velocidad en carretera</div>
                  <div className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums mt-1">
                    {kmh} km/h
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <div className="text-xs text-slate-500">Sistema Internacional (SI)</div>
                  <div className="font-mono text-2xl font-bold text-[#047857] tabular-nums mt-1">
                    {formatResult(msValue)} m/s
                  </div>
                </div>
              </div>

              <div className="font-mono text-xs text-slate-600">
                Fórmula paso a paso: {kmh} × 1 000 ÷ 3 600 = {kmh} ÷ 3,6 ={' '}
                <strong className="text-slate-900">{formatResult(msValue)} m/s</strong>
              </div>
            </div>

            {/* Time sexagesimal converter */}
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-base font-bold text-slate-900">
                  Sistema sexagesimal del tiempo (base 60)
                </h4>
                <span className="font-mono text-xs text-slate-500">
                  1 h = 60 min · 1 min = 60 s
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <div className="text-xs text-slate-500">Formato reloj</div>
                  <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-1">
                    {hours} h {extraMinutes} min
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <div className="text-xs text-slate-500">En minutos</div>
                  <div className="font-mono text-lg font-bold text-[#2563EB] tabular-nums mt-1">
                    {totalMinutes} min
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <div className="text-xs text-slate-500">En segundos</div>
                  <div className="font-mono text-lg font-bold text-[#047857] tabular-nums mt-1">
                    {totalSeconds.toLocaleString('es-ES')} s
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Concept Deck (Right 5/12) */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {isMetric ? `Controles de ${metricCfg.label.toLowerCase()}` : 'Controles de velocidad y tiempo'}
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            {isMetric
              ? 'Elige un valor inicial, la unidad de origen y la unidad destino para comprobar el factor exacto.'
              : 'Mueve los deslizadores para ver cómo se relacionan km/h con m/s y el reloj en base 60.'}
          </p>
        </div>

        {isMetric ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="unit-value-input" className="block text-sm font-medium text-slate-700">
                Valor inicial
              </label>
              <input
                id="unit-value-input"
                type="text"
                inputMode="decimal"
                value={rawValue}
                onChange={(e) => setRawValue(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono text-base font-semibold text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#2563EB]"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['1', '2.5', '12', '350', '4500'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRawValue(preset)}
                    className="px-2.5 py-1 text-xs font-mono text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-700">Unidad origen</span>
              <div className="flex flex-wrap gap-1.5">
                {steps.map((u, idx) => (
                  <button
                    key={`from-${u}`}
                    type="button"
                    onClick={() => setFromIdx(idx)}
                    aria-pressed={fromIdx === idx}
                    className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors ${
                      fromIdx === idx
                        ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-700">Unidad destino</span>
              <div className="flex flex-wrap gap-1.5">
                {steps.map((u, idx) => (
                  <button
                    key={`to-${u}`}
                    type="button"
                    onClick={() => setToIdx(idx)}
                    aria-pressed={toIdx === idx}
                    className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors ${
                      toIdx === idx
                        ? 'bg-[#047857] text-white border-[#047857]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> {metricCfg.teacherNote}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor="lab-kmh" className="text-slate-700 font-medium">
                  Velocidad (km/h)
                </label>
                <span className="font-mono tabular-nums text-slate-900">{kmh} km/h</span>
              </div>
              <input
                id="lab-kmh"
                type="range"
                min={18}
                max={180}
                step={9}
                value={kmh}
                onChange={(e) => setKmh(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="lab-hours" className="text-slate-700 font-medium">
                    Horas
                  </label>
                  <span className="font-mono tabular-nums text-slate-900">{hours} h</span>
                </div>
                <input
                  id="lab-hours"
                  type="range"
                  min={0}
                  max={6}
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="lab-mins" className="text-slate-700 font-medium">
                    Minutos adicionales
                  </label>
                  <span className="font-mono tabular-nums text-slate-900">{extraMinutes} min</span>
                </div>
                <input
                  id="lab-mins"
                  type="range"
                  min={0}
                  max={55}
                  step={5}
                  value={extraMinutes}
                  onChange={(e) => setExtraMinutes(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Idea clave del profesor:</strong> 36 km/h son exactamente 10 m/s. El tiempo nunca usa base 10: 1,5 horas son 1 h 30 min (no 1 h 50 min).
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
