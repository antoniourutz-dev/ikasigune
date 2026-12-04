import { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, Sparkles, XCircle } from 'lucide-react';

interface PemdasStepOption {
  label: string;
  isCorrect: boolean;
  reason: string;
}

interface PemdasStage {
  expression: string;
  options: PemdasStepOption[];
  resultText: string;
}

interface PemdasPuzzle {
  id: string;
  title: string;
  stages: PemdasStage[];
  finalAnswer: string;
}

const PEMDAS_PUZZLES: PemdasPuzzle[] = [
  {
    id: 'p-1',
    title: 'La trampa clásica de Internet',
    finalAnswer: '19',
    stages: [
      {
        expression: '4 + 3 × 5',
        resultText: '4 + 15',
        options: [
          {
            label: '4 + 3',
            isCorrect: false,
            reason: '¡Trampa! La suma nunca adelanta a la multiplicación.',
          },
          {
            label: '3 × 5',
            isCorrect: true,
            reason: '¡Exacto! La multiplicación tiene pase VIP: 3 × 5 = 15.',
          },
        ],
      },
      {
        expression: '4 + 15',
        resultText: '19',
        options: [
          {
            label: '4 + 15',
            isCorrect: true,
            reason: '¡Remate perfecto! 4 + 15 = 19.',
          },
        ],
      },
    ],
  },
  {
    id: 'p-2',
    title: 'Sala VIP: Paréntesis en acción',
    finalAnswer: '6',
    stages: [
      {
        expression: '20 − 2 × (3 + 4)',
        resultText: '20 − 2 × 7',
        options: [
          {
            label: '20 − 2',
            isCorrect: false,
            reason: 'La resta siempre espera al final. Busca la sala VIP (paréntesis).',
          },
          {
            label: '(3 + 4)',
            isCorrect: true,
            reason: '¡Bien visto! Los paréntesis siempre se resuelven 1º: 3 + 4 = 7.',
          },
        ],
      },
      {
        expression: '20 − 2 × 7',
        resultText: '20 − 14',
        options: [
          {
            label: '20 − 2',
            isCorrect: false,
            reason: '¡Cuidado! Antes de restar debes resolver el producto 2 × 7.',
          },
          {
            label: '2 × 7',
            isCorrect: true,
            reason: '¡Genial! 2 × 7 = 14 y ahora queda una resta limpia.',
          },
        ],
      },
      {
        expression: '20 − 14',
        resultText: '6',
        options: [
          {
            label: '20 − 14',
            isCorrect: true,
            reason: '¡Misión completada! 20 − 14 = 6.',
          },
        ],
      },
    ],
  },
  {
    id: 'p-3',
    title: 'Potencia turbo antes que producto',
    finalAnswer: '38',
    stages: [
      {
        expression: '2 + 3² × 4',
        resultText: '2 + 9 × 4',
        options: [
          {
            label: '2 + 3',
            isCorrect: false,
            reason: 'No puedes sumar antes de calcular la potencia y la multiplicación.',
          },
          {
            label: '3²',
            isCorrect: true,
            reason: '¡Turbo activado! Las potencias van antes que × y +: 3² = 9.',
          },
          {
            label: '3 × 4',
            isCorrect: false,
            reason: 'Primero debes resolver el exponente 3² = 9 antes de multiplicar por 4.',
          },
        ],
      },
      {
        expression: '2 + 9 × 4',
        resultText: '2 + 36',
        options: [
          {
            label: '2 + 9',
            isCorrect: false,
            reason: 'Recuerda: la multiplicación 9 × 4 va antes que la suma.',
          },
          {
            label: '9 × 4',
            isCorrect: true,
            reason: '¡Exacto! 9 × 4 = 36.',
          },
        ],
      },
      {
        expression: '2 + 36',
        resultText: '38',
        options: [
          {
            label: '2 + 36',
            isCorrect: true,
            reason: '¡Impecable! 2 + 36 = 38.',
          },
        ],
      },
    ],
  },
  {
    id: 'p-4',
    title: 'Doble turno: paréntesis, división y producto',
    finalAnswer: '14',
    stages: [
      {
        expression: '(18 − 6) ÷ 3 + 5 × 2',
        resultText: '12 ÷ 3 + 5 × 2',
        options: [
          {
            label: '(18 − 6)',
            isCorrect: true,
            reason: '¡1º el paréntesis! 18 − 6 = 12.',
          },
          {
            label: '3 + 5',
            isCorrect: false,
            reason: 'El 3 está dividiendo y el 5 multiplicando: jamás se suman antes.',
          },
        ],
      },
      {
        expression: '12 ÷ 3 + 5 × 2',
        resultText: '4 + 5 × 2',
        options: [
          {
            label: '12 ÷ 3',
            isCorrect: true,
            reason: '¡Correcto! División y multiplicación van de izquierda a derecha: 12 ÷ 3 = 4.',
          },
          {
            label: '3 + 5',
            isCorrect: false,
            reason: 'La suma espera hasta que terminen la división y la multiplicación.',
          },
        ],
      },
      {
        expression: '4 + 5 × 2',
        resultText: '4 + 10',
        options: [
          {
            label: '4 + 5',
            isCorrect: false,
            reason: 'Aún queda una multiplicación VIP: 5 × 2.',
          },
          {
            label: '5 × 2',
            isCorrect: true,
            reason: '¡Perfecto! 5 × 2 = 10.',
          },
        ],
      },
      {
        expression: '4 + 10',
        resultText: '14',
        options: [
          {
            label: '4 + 10',
            isCorrect: true,
            reason: '¡Dominado! 4 + 10 = 14.',
          },
        ],
      },
    ],
  },
];

interface MysteryRule {
  id: string;
  label: string;
  apply: (n: number) => number;
  choices: string[];
  explanation: string;
}

const MYSTERY_RULES: MysteryRule[] = [
  {
    id: 'r-1',
    label: '× 2 + 3',
    apply: (n) => n * 2 + 3,
    choices: ['× 2 + 3', '× 3 + 1', '× 2 + 5', '+ 4'],
    explanation: 'Cada vez que la entrada sube 1, la salida sube 2 (eso delata el ×2). Con n = 1 da 5 → 2(1) + 3 = 5.',
  },
  {
    id: 'r-2',
    label: '× 3 − 1',
    apply: (n) => n * 3 - 1,
    choices: ['× 2 + 2', '× 3 − 1', '× 3 + 1', '× 4 − 2'],
    explanation: 'La salida salta de 3 en 3 (×3). Al probar n = 1 sale 2, y 3(1) − 1 = 2.',
  },
  {
    id: 'r-3',
    label: '× 4 − 2',
    apply: (n) => n * 4 - 2,
    choices: ['× 4 − 2', '× 2 + 4', '× 3 + 1', '× 5 − 3'],
    explanation: 'La salida crece de 4 en 4 (×4). Para n = 1 sale 2 → 4(1) − 2 = 2.',
  },
  {
    id: 'r-4',
    label: 'n² + 1',
    apply: (n) => n * n + 1,
    choices: ['× 2 + 1', '× 3 − 1', 'n² + 1', 'n² − 1'],
    explanation: 'Los saltos crecen cada vez más (2, 5, 10, 17...): es el cuadrado del número más 1 (n² + 1).',
  },
];

export function MathFactoryLab() {
  const [subMode, setSubMode] = useState<'pemdas' | 'maquina'>('pemdas');

  // PEMDAS state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [pemdasMsg, setPemdasMsg] = useState<null | { ok: boolean; text: string }>(null);
  const [puzzlesSolved, setPuzzlesSolved] = useState(0);

  // Mystery Machine state
  const [ruleIdx, setRuleIdx] = useState(0);
  const [inputVal, setInputVal] = useState<number>(2);
  const [samples, setSamples] = useState<{ input: number; output: number }[]>([
    { input: 1, output: MYSTERY_RULES[0].apply(1) },
  ]);
  const [lastBounce, setLastBounce] = useState<{ input: number; output: number }>({
    input: 1,
    output: MYSTERY_RULES[0].apply(1),
  });
  const [guessResult, setGuessResult] = useState<null | { ok: boolean; text: string }>(null);
  const [rulesCracked, setRulesCracked] = useState(0);

  const puzzle = PEMDAS_PUZZLES[puzzleIdx % PEMDAS_PUZZLES.length];
  const isPuzzleDone = stageIdx >= puzzle.stages.length;
  const currentStage = !isPuzzleDone ? puzzle.stages[stageIdx] : null;

  const activeRule = MYSTERY_RULES[ruleIdx % MYSTERY_RULES.length];

  const handleSelectPemdasOption = (opt: PemdasStepOption) => {
    if (!currentStage) return;
    if (opt.isCorrect) {
      const nextHistory = [...history, `${currentStage.expression}  →  ${currentStage.resultText}`];
      setHistory(nextHistory);
      const nextStage = stageIdx + 1;
      setStageIdx(nextStage);
      setPemdasMsg({ ok: true, text: opt.reason });
      if (nextStage >= puzzle.stages.length) {
        setPuzzlesSolved((c) => c + 1);
      }
    } else {
      setPemdasMsg({ ok: false, text: opt.reason });
    }
  };

  const handleSelectPuzzle = (idx: number) => {
    setPuzzleIdx(idx);
    setStageIdx(0);
    setHistory([]);
    setPemdasMsg(null);
  };

  const handleFeedMachine = (val: number) => {
    const clean = Math.max(0, Math.min(25, Math.round(val)));
    const out = activeRule.apply(clean);
    setInputVal(clean);
    setLastBounce({ input: clean, output: out });
    setSamples((prev) => {
      if (prev.some((s) => s.input === clean)) return prev;
      return [...prev.slice(-5), { input: clean, output: out }];
    });
  };

  const handleGuessRule = (choice: string) => {
    if (choice === activeRule.label) {
      setRulesCracked((c) => c + 1);
      setGuessResult({
        ok: true,
        text: `¡Regla descifrada (${activeRule.label})! ${activeRule.explanation}`,
      });
    } else {
      setGuessResult({
        ok: false,
        text: `La regla "${choice}" no coincide con tus pruebas de la tabla. Prueba meter el 1, 2 y 3 para comparar.`,
      });
    }
  };

  const handleNextRule = () => {
    const nextIdx = (ruleIdx + 1) % MYSTERY_RULES.length;
    setRuleIdx(nextIdx);
    const firstOut = MYSTERY_RULES[nextIdx].apply(1);
    setSamples([{ input: 1, output: firstOut }]);
    setLastBounce({ input: 1, output: firstOut });
    setGuessResult(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Stage (Left 7/12) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubMode('pemdas')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'pemdas'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Detective PEMDAS
            </button>
            <button
              type="button"
              onClick={() => setSubMode('maquina')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'maquina'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Máquina misteriosa
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (subMode === 'pemdas') {
                handleSelectPuzzle(puzzleIdx);
              } else {
                const firstOut = activeRule.apply(1);
                setSamples([{ input: 1, output: firstOut }]);
                setLastBounce({ input: 1, output: firstOut });
                setGuessResult(null);
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        {subMode === 'pemdas' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Reto {puzzleIdx + 1} de {PEMDAS_PUZZLES.length} · {puzzle.title}</span>
              <span className="font-mono tabular-nums text-slate-700 font-semibold">
                Resueltos: {puzzlesSolved}
              </span>
            </div>

            {/* Whiteboard Reduction Trail */}
            <div className="math-grid-bg rounded-xl border border-slate-200 p-6 space-y-4 text-center">
              {history.length > 0 && (
                <div className="space-y-1.5 pb-3 border-b border-slate-200/80">
                  {history.map((line, i) => (
                    <div key={i} className="font-mono text-sm text-slate-500 tabular-nums">
                      Paso {i + 1}: {line}
                    </div>
                  ))}
                </div>
              )}

              {currentStage ? (
                <div className="space-y-4">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                    {currentStage.expression}
                  </div>
                  <div className="text-xs font-medium text-slate-600">
                    Haz clic en la operación que tiene pase VIP y debe resolverse PRIMERO:
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    {currentStage.options.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => handleSelectPemdasOption(opt)}
                        className="px-5 py-3 font-mono text-base font-bold text-slate-900 bg-white hover:bg-blue-50 hover:border-[#2563EB] border-2 border-slate-300 rounded-xl transition-colors"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 py-2">
                  <div className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>¡Expresión desmontada sin caer en ninguna trampa!</span>
                  </div>
                  <div className="font-mono text-4xl font-bold text-[#059669] tabular-nums">
                    = {puzzle.finalAnswer}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectPuzzle((puzzleIdx + 1) % PEMDAS_PUZZLES.length)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
                  >
                    Siguiente expresión trampa
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {pemdasMsg && (
              <div
                className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${
                  pemdasMsg.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-red-50 border-red-200 text-red-950'
                }`}
              >
                {pemdasMsg.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{pemdasMsg.text}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Máquina #{ruleIdx + 1} · Introduce números y descubre su fórmula secreta</span>
              <span className="font-mono tabular-nums text-slate-700 font-semibold">
                Descifradas: {rulesCracked}
              </span>
            </div>

            {/* Visual Mystery Function Machine SVG */}
            <div className="math-grid-bg rounded-xl border border-slate-200 p-4">
              <svg
                viewBox="0 0 540 164"
                className="w-full h-auto"
                role="img"
                aria-label={`Máquina misteriosa: entra ${lastBounce.input} y sale ${lastBounce.output}`}
              >
                {/* Input box */}
                <rect x={24} y={48} width={104} height={68} rx={12} fill="#FFFFFF" stroke="#2563EB" strokeWidth={2.2} />
                <text x={76} y={70} textAnchor="middle" fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={600} fill="#64748B">
                  Entrada (n)
                </text>
                <text x={76} y={102} textAnchor="middle" fontSize={24} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
                  {lastBounce.input}
                </text>

                {/* Arrow 1 */}
                <line x1={128} y1={82} x2={176} y2={82} stroke="#475569" strokeWidth={2.5} />
                <polygon points="176,75 188,82 176,89" fill="#475569" />

                {/* Secret Machine Box */}
                <rect x={190} y={26} width={160} height={112} rx={16} fill="#0F172A" stroke="#334155" strokeWidth={2.5} />
                <text x={270} y={62} textAnchor="middle" fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={600} fill="#94A3B8">
                  MÁQUINA SECRETA
                </text>
                <text x={270} y={104} textAnchor="middle" fontSize={26} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#FBBF24">
                  {guessResult?.ok ? activeRule.label : '? ? ?'}
                </text>

                {/* Arrow 2 */}
                <line x1={350} y1={82} x2={398} y2={82} stroke="#475569" strokeWidth={2.5} />
                <polygon points="398,75 410,82 398,89" fill="#475569" />

                {/* Output box */}
                <rect x={412} y={48} width={104} height={68} rx={12} fill="#ECFDF5" stroke="#059669" strokeWidth={2.2} />
                <text x={464} y={70} textAnchor="middle" fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={600} fill="#047857">
                  Salida
                </text>
                <text x={464} y={102} textAnchor="middle" fontSize={24} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#059669">
                  {lastBounce.output}
                </text>
              </svg>
            </div>

            {/* Detective Sample Table */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-600">
                Registro de pruebas del detective ({samples.length})
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono text-xs tabular-nums">
                {samples.map((s) => (
                  <div
                    key={s.input}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-center"
                  >
                    <div className="text-slate-500">n = {s.input}</div>
                    <div className="font-bold text-[#059669] text-sm">→ {s.output}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Puzzle Selector (Right 5/12) */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        {subMode === 'pemdas' ? (
          <>
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-slate-900">Orden VIP de operaciones</h3>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-700">
                <li className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span><strong>1º Paréntesis</strong> — Sala VIP</span>
                  <span className="font-mono font-bold text-[#2563EB]">( )</span>
                </li>
                <li className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span><strong>2º Potencias y raíces</strong> — Turbo</span>
                  <span className="font-mono font-bold text-[#2563EB]">a² · √</span>
                </li>
                <li className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span><strong>3º Multiplicación y división</strong></span>
                  <span className="font-mono font-bold text-[#059669]">× · ÷</span>
                </li>
                <li className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span><strong>4º Sumas y restas</strong> — El postre</span>
                  <span className="font-mono font-bold text-[#D97706]">+ · −</span>
                </li>
              </ol>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="block text-xs font-semibold text-slate-500">Elige otro reto PEMDAS</span>
              <div className="grid grid-cols-2 gap-2">
                {PEMDAS_PUZZLES.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPuzzle(idx)}
                    className={`p-2.5 text-left text-xs font-mono rounded-lg border transition-colors ${
                      puzzleIdx === idx
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {p.stages[0].expression}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">1. Mete números en la máquina</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Prueba valores seguidos (1, 2, 3, 4) para detectar el patrón al instante.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleFeedMachine(n)}
                    className="px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-[#2563EB] text-slate-800 transition-colors"
                  >
                    Probar {n}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="mystery-input" className="sr-only">Número de entrada personalizado</label>
                <input
                  id="mystery-input"
                  type="number"
                  min={0}
                  max={25}
                  value={inputVal}
                  onChange={(e) => setInputVal(Number(e.target.value))}
                  className="w-24 px-3 py-2 font-mono text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => handleFeedMachine(inputVal)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Lanzar número
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  2. ¿Cuál es la regla secreta?
                </h4>
                <button
                  type="button"
                  onClick={handleNextRule}
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  Nueva máquina
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {activeRule.choices.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => handleGuessRule(ch)}
                    className="py-2.5 px-3 font-mono text-sm font-bold rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-white hover:border-[#2563EB] text-slate-900 transition-colors"
                  >
                    n {ch}
                  </button>
                ))}
              </div>

              {guessResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                    guessResult.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {guessResult.text}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
