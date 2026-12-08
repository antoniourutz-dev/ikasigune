import { useMemo, useState } from 'react';
import { CheckCircle2, Flame, FlipHorizontal2, Lightbulb, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { TABLE_SECRETS, getTableTrickExplanation } from '../../math/labHelpers';

type DojoTab = 'mapa' | 'saltos' | 'ninja';
type NinjaFilter = 'dificiles' | 'todas' | number;

interface NinjaQuestion {
  a: number;
  b: number;
  product: number;
  choices: number[];
}

function makeNinjaQuestion(filter: NinjaFilter): NinjaQuestion {
  const poolA =
    filter === 'dificiles'
      ? [6, 7, 8, 9]
      : filter === 'todas'
      ? [2, 3, 4, 5, 6, 7, 8, 9, 10]
      : [filter];
  const a = poolA[Math.floor(Math.random() * poolA.length)];
  const b = Math.floor(Math.random() * 9) + 2; // 2..10
  const product = a * b;
  const set = new Set<number>([product]);
  const distractors = [
    product + a,
    Math.max(2, product - a),
    product + b,
    Math.max(2, product - b),
    product + 2,
    Math.max(2, product - 2),
  ];
  for (const d of distractors) {
    if (set.size >= 4) break;
    if (d > 0 && d !== product) set.add(d);
  }
  let bump = 1;
  while (set.size < 4) {
    set.add(product + bump);
    bump += 1;
  }
  const choices = Array.from(set).sort(() => Math.random() - 0.5);
  return { a, b, product, choices };
}

export function MultiplicationTablesLab() {
  const [tab, setTab] = useState<DojoTab>('mapa');

  // Tab 1: Pythagorean map state
  const [selectedA, setSelectedA] = useState(7);
  const [selectedB, setSelectedB] = useState(8);
  const [showMirror, setShowMirror] = useState(true);
  const [showFiveSplit, setShowFiveSplit] = useState(true);

  // Tab 2: Hopper jumps state
  const [jumps, setJumps] = useState(4);
  const [stepSize, setStepSize] = useState(6);

  // Tab 3: Ninja challenge state
  const [ninjaFilter, setNinjaFilter] = useState<NinjaFilter>('dificiles');
  const [question, setQuestion] = useState<NinjaQuestion>(() => makeNinjaQuestion('dificiles'));
  const [ninjaScore, setNinjaScore] = useState(0);
  const [ninjaStreak, setNinjaStreak] = useState(0);
  const [ninjaBest, setNinjaBest] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<null | { ok: boolean; text: string }>(null);

  const product = selectedA * selectedB;
  const secret = TABLE_SECRETS[selectedA];
  const trickText = useMemo(() => getTableTrickExplanation(selectedA, selectedB), [selectedA, selectedB]);

  const handleSelectFilter = (nextFilter: NinjaFilter) => {
    setNinjaFilter(nextFilter);
    setQuestion(makeNinjaQuestion(nextFilter));
    setFeedback(null);
    setShowHint(false);
  };

  const handleNinjaChoice = (val: number) => {
    if (val === question.product) {
      const nextStreak = ninjaStreak + 1;
      setNinjaStreak(nextStreak);
      setNinjaBest((b) => Math.max(b, nextStreak));
      setNinjaScore((s) => s + 10 + Math.min(nextStreak * 2, 10));
      setFeedback({
        ok: true,
        text: `¡Exacto! ${question.a} × ${question.b} = ${question.product}.`,
      });
      setShowHint(false);
      setQuestion(makeNinjaQuestion(ninjaFilter));
    } else {
      setNinjaStreak(0);
      setFeedback({
        ok: false,
        text: `Casi: ${question.a} × ${question.b} = ${question.product}. ${getTableTrickExplanation(question.a, question.b)}`,
      });
      setShowHint(true);
    }
  };

  const jumpTotal = jumps * stepSize;
  const maxLine = Math.max(jumpTotal, 10);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div
          role="tablist"
          aria-label="Modos del Dojo de Tablas"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mapa'}
            onClick={() => setTab('mapa')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === 'mapa' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mapa Pitagórico y Trucos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'saltos'}
            onClick={() => setTab('saltos')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === 'saltos' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Aventura de Saltos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ninja'}
            onClick={() => setTab('ninja')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === 'ninja' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Reto Ninja de Tablas
          </button>
        </div>

        <div className="text-xs font-mono text-slate-500 tabular-nums">
          {tab === 'mapa' && `${selectedA} × ${selectedB} = ${product} · Espejo: ${selectedB} × ${selectedA} = ${product}`}
          {tab === 'saltos' && `${jumps} saltos de ${stepSize} = ${jumpTotal}`}
          {tab === 'ninja' && `Puntaje: ${ninjaScore} · Racha: ${ninjaStreak} (Récord ${ninjaBest})`}
        </div>
      </div>

      {/* TAB 1: Interactive Pythagorean 10x10 Grid + Visual Array + Secret Tricks */}
      {tab === 'mapa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage: Interactive 10x10 Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-900">
                Toca cualquier casilla para iluminar su rectángulo y su espejo
              </div>
              <button
                type="button"
                onClick={() => setShowMirror((v) => !v)}
                aria-pressed={showMirror}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  showMirror
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" aria-hidden="true" />
                Espejo {selectedB}×{selectedA}
              </button>
            </div>

            <div className="overflow-x-auto pb-1">
              <div
                className="grid grid-cols-11 gap-1 min-w-[420px]"
                role="group"
                aria-label="Tabla pitagórica interactiva del 1 al 10"
              >
                {/* Corner header */}
                <div className="h-9 rounded-md bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center">
                  ×
                </div>
                {Array.from({ length: 10 }, (_, idx) => idx + 1).map((col) => (
                  <button
                    key={`hcol-${col}`}
                    type="button"
                    onClick={() => setSelectedB(col)}
                    className={`h-9 rounded-md font-mono text-xs font-bold transition-colors ${
                      col === selectedB
                        ? 'bg-[#047857] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {col}
                  </button>
                ))}

                {Array.from({ length: 10 }, (_, rIdx) => rIdx + 1).map((row) => (
                  <div key={`row-wrap-${row}`} className="contents">
                    <button
                      type="button"
                      onClick={() => setSelectedA(row)}
                      className={`h-9 rounded-md font-mono text-xs font-bold transition-colors ${
                        row === selectedA
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {row}
                    </button>
                    {Array.from({ length: 10 }, (_, cIdx) => cIdx + 1).map((col) => {
                      const val = row * col;
                      const isTarget = row === selectedA && col === selectedB;
                      const isMirror =
                        showMirror &&
                        row === selectedB &&
                        col === selectedA &&
                        !(row === selectedA && col === selectedB);
                      const inRect = row <= selectedA && col <= selectedB;
                      const isSquare = row === col;

                      return (
                        <button
                          key={`cell-${row}-${col}`}
                          type="button"
                          onClick={() => {
                            setSelectedA(row);
                            setSelectedB(col);
                          }}
                          aria-label={`${row} por ${col} igual a ${val}`}
                          aria-pressed={isTarget}
                          className={`h-9 rounded-md font-mono text-xs tabular-nums transition-colors ${
                            isTarget
                              ? 'bg-[#2563EB] text-white font-bold ring-2 ring-blue-300'
                              : isMirror
                              ? 'bg-[#047857] text-white font-bold ring-2 ring-emerald-200'
                              : inRect
                              ? showFiveSplit && selectedA > 5 && row > 5
                                ? 'bg-amber-100 text-amber-900 font-semibold'
                                : 'bg-blue-50 text-blue-900 font-semibold'
                              : isSquare
                              ? 'bg-slate-100/80 text-slate-800 hover:bg-slate-200'
                              : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Área iluminada: <strong className="font-mono text-slate-900">{selectedA} × {selectedB} = {product}</strong> casillas
              </span>
              {selectedA > 5 && (
                <button
                  type="button"
                  onClick={() => setShowFiveSplit((v) => !v)}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
                >
                  {showFiveSplit ? 'Ocultar corte 5 + resto' : 'Ver corte 5 + resto'}
                </button>
              )}
            </div>
          </div>

          {/* Right Concept & Secret Trick Deck */}
          <div className="lg:col-span-5 space-y-4">
            {/* Big Result & Visual Split */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {selectedA} × {selectedB} = <span className="text-[#2563EB]">{product}</span>
                </div>
                <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
                  {selectedB} × {selectedA} = {product}
                </span>
              </div>

              <div className="text-xs font-mono text-slate-600 leading-relaxed">
                {selectedA} veces {selectedB}: {Array.from({ length: selectedA }, () => selectedB).join(' + ')} = {product}
              </div>

              {selectedA > 5 && showFiveSplit && (
                <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-slate-900">Descomposición rápida (5 + {selectedA - 5}):</div>
                  <div className="font-mono tabular-nums">
                    <span className="text-[#1D4ED8] font-semibold">(5 × {selectedB} = {5 * selectedB})</span>
                    {' + '}
                    <span className="text-amber-700 font-semibold">({selectedA - 5} × {selectedB} = {(selectedA - 5) * selectedB})</span>
                    {' = '}
                    <strong>{product}</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Table Secret Card */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 space-y-2.5">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <div className="text-sm font-bold text-slate-900">
                  Tabla del {selectedA}: {secret.nickname}
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{secret.rule}</p>
              <div className="text-xs font-mono text-amber-900 bg-white/80 border border-amber-200/80 rounded-lg px-3 py-2">
                {trickText}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Truco curioso:</strong> {secret.kidTip}
              </p>
            </div>

            {/* Quick Table Row Picker */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">Explorar el secreto de otra tabla</div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => (
                  <button
                    key={`pick-t-${t}`}
                    type="button"
                    onClick={() => setSelectedA(t)}
                    className={`py-2 text-xs font-mono font-bold rounded-lg border transition-colors ${
                      selectedA === t
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    ×{t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Hopper Jumps Number Line + Array */}
      {tab === 'saltos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-4">
              <div className="text-sm font-semibold text-slate-900">
                La rana da <span className="text-[#2563EB] font-mono">{jumps}</span> saltos iguales de tamaño{' '}
                <span className="text-[#047857] font-mono">{stepSize}</span> y aterriza en{' '}
                <span className="font-mono font-bold text-slate-900">{jumpTotal}</span>
              </div>

              {/* SVG Hopper Arcs */}
              <svg
                viewBox="0 0 600 160"
                className="w-full h-auto"
                role="img"
                aria-label={`${jumps} saltos de ${stepSize} unidades sobre la recta numérica hasta ${jumpTotal}`}
              >
                <line x1={30} y1={115} x2={570} y2={115} stroke="#334155" strokeWidth={2.5} />
                {Array.from({ length: jumps }).map((_, i) => {
                  const x1 = 30 + ((i * stepSize) / maxLine) * 540;
                  const x2 = 30 + (((i + 1) * stepSize) / maxLine) * 540;
                  const mid = (x1 + x2) / 2;
                  const peak = Math.max(24, 115 - Math.min(72, (x2 - x1) * 0.65));
                  return (
                    <g key={i}>
                      <path
                        d={`M ${x1} 112 Q ${mid} ${peak} ${x2} 112`}
                        fill="none"
                        stroke={i % 2 === 0 ? '#2563EB' : '#059669'}
                        strokeWidth={2.6}
                      />
                      <text
                        x={mid}
                        y={peak + 14}
                        textAnchor="middle"
                        fontSize={11}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={700}
                        fill={i % 2 === 0 ? '#1D4ED8' : '#047857'}
                      >
                        +{stepSize}
                      </text>
                      <circle cx={x2} cy={115} r={5} fill="#0F172A" />
                      <text
                        x={x2}
                        y={138}
                        textAnchor="middle"
                        fontSize={11}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={700}
                        fill="#0F172A"
                      >
                        {(i + 1) * stepSize}
                      </text>
                    </g>
                  );
                })}
                <circle cx={30} cy={115} r={5} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2.5} />
                <text x={30} y={138} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#475569">
                  0
                </text>
              </svg>

              {/* Step-by-step sequence */}
              <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                <span className="text-slate-500">Conteo de {stepSize} en {stepSize}:</span>
                {Array.from({ length: jumps }, (_, i) => (i + 1) * stepSize).map((val, idx) => (
                  <span key={val} className="text-slate-800 font-semibold">
                    {val}
                    {idx < jumps - 1 && <span className="text-slate-500 dark:text-slate-400 ml-1.5">→</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5 bg-slate-50 border border-slate-200 rounded-xl p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <label htmlFor="slider-jumps" className="text-slate-700">
                  Número de saltos (a)
                </label>
                <span className="font-mono font-bold text-[#2563EB] tabular-nums">{jumps} saltos</span>
              </div>
              <input
                id="slider-jumps"
                type="range"
                min={1}
                max={10}
                value={jumps}
                onChange={(e) => setJumps(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <label htmlFor="slider-step-size" className="text-slate-700">
                  Tamaño de cada salto (b)
                </label>
                <span className="font-mono font-bold text-[#047857] tabular-nums">+{stepSize} unidades</span>
              </div>
              <input
                id="slider-step-size"
                type="range"
                min={1}
                max={10}
                value={stepSize}
                onChange={(e) => setStepSize(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {jumps} × {stepSize} = {jumpTotal}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {getTableTrickExplanation(jumps, stepSize)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Ninja Table Challenge Mini-Game */}
      {tab === 'ninja' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                  <Trophy className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  {ninjaScore} pts
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                  <Flame className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  Racha {ninjaStreak}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNinjaScore(0);
                  setNinjaStreak(0);
                  setFeedback(null);
                  setShowHint(false);
                  setQuestion(makeNinjaQuestion(ninjaFilter));
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reiniciar marcador
              </button>
            </div>

            <div className="py-4 text-center space-y-3">
              <div className="text-xs text-slate-500">Responde rápido o usa un truco mental</div>
              <div className="font-mono text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums">
                {question.a} × {question.b} = <span className="text-[#2563EB]">?</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              {question.choices.map((choice) => (
                <button
                  key={`${question.a}-${question.b}-${choice}`}
                  type="button"
                  onClick={() => handleNinjaChoice(choice)}
                  className="min-h-[56px] rounded-xl border-2 border-slate-200 bg-white hover:border-[#2563EB] hover:bg-blue-50/40 font-mono text-2xl font-bold text-slate-900 tabular-nums transition-colors"
                >
                  {choice}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900"
              >
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                {showHint ? 'Ocultar truco mental' : 'Ver truco mental para esta multiplicación'}
              </button>
            </div>

            {showHint && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 leading-relaxed">
                {getTableTrickExplanation(question.a, question.b)}
              </div>
            )}

            {feedback && (
              <div
                className={`rounded-xl p-3.5 text-xs flex items-start gap-2 leading-relaxed ${
                  feedback.ok
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                {feedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>

          {/* Right: Filter Deck */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Elige qué tablas entrenar</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectFilter('dificiles')}
                  aria-pressed={ninjaFilter === 'dificiles'}
                  className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                    ninjaFilter === 'dificiles'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Difíciles (6, 7, 8, 9)
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectFilter('todas')}
                  aria-pressed={ninjaFilter === 'todas'}
                  className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                    ninjaFilter === 'todas'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Todas (2 a 10)
                </button>
              </div>

              <div className="pt-2 space-y-1.5">
                <div className="text-xs text-slate-500">O entrena una sola tabla:</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <button
                      key={`nf-${n}`}
                      type="button"
                      onClick={() => handleSelectFilter(n)}
                      aria-pressed={ninjaFilter === n}
                      className={`py-2 text-xs font-mono font-bold rounded-lg border transition-colors ${
                        ninjaFilter === n
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Tabla ×{n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-1.5">
              <div className="font-semibold text-slate-900">Consejo de entrenador</div>
              <p className="leading-relaxed">
                Domina primero las 4 tablas «famosas» (6, 7, 8 y 9) usando el truco de partir en 5 + resto o hacer ×10 menos el número. ¡Una vez superas esas, ya sabes todo el tablero!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
