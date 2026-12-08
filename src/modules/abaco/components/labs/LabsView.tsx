import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  Lightbulb,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AGE_TRACKS, AgeTrackId, LABS, LabId, TOPICS, TopicId } from '../../math/curriculum';
import { MultiplicationTablesLab } from './MultiplicationTablesLab';
import { BaseTenAbacusLab } from './BaseTenAbacusLab';
import { FractionAreaLab } from './FractionAreaLab';
import { ClockAnglesLab } from './ClockAnglesLab';
import { TreasureGridLab } from './TreasureGridLab';
import { TangramSymmetryLab } from './TangramSymmetryLab';
import { Solids3DLab } from './Solids3DLab';
import { UnitStaircaseLab } from './UnitStaircaseLab';
import { MathFactoryLab } from './MathFactoryLab';
import { NumberLineRatioLab } from './NumberLineRatioLab';
import { FinanceOptimizationLab } from './FinanceOptimizationLab';
import { AlgebraScaleLab } from './AlgebraScaleLab';
import { PowersPolynomialsLab } from './PowersPolynomialsLab';
import { PythagorasGeoLab } from './PythagorasGeoLab';
import { FunctionGraphLab } from './FunctionGraphLab';
import { ProbabilityLab } from './ProbabilityLab';

type LabModality = 'exploracion' | 'guiado' | 'retos';

interface LabsViewProps {
  activeLabId: LabId;
  completedLabInquiries: string[];
  onSelectLab: (labId: LabId) => void;
  onLabExplored: (labId: LabId) => void;
  onLabInquiryCompleted: (labId: LabId) => void;
  onPracticeTopic: (topicId: TopicId) => void;
}

export function LabsView({
  activeLabId,
  completedLabInquiries,
  onSelectLab,
  onLabExplored,
  onLabInquiryCompleted,
  onPracticeTopic,
}: LabsViewProps) {
  const [stageFilter, setStageFilter] = useState<'todos' | AgeTrackId>('todos');
  const [modality, setModality] = useState<LabModality>('exploracion');
  const [hypothesisChoice, setHypothesisChoice] = useState<number | null>(null);
  const [hypothesisChecked, setHypothesisChecked] = useState(false);
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});

  const visibleLabs =
    stageFilter === 'todos'
      ? LABS
      : LABS.filter((lab) => lab.recommendedTracks.includes(stageFilter));

  const activeLab = LABS.find((l) => l.id === activeLabId) ?? visibleLabs[0] ?? LABS[0];
  const relatedTopics = TOPICS.filter((t) => t.labId === activeLab.id);
  const inquiryAlreadyDone = completedLabInquiries.includes(activeLab.id);

  useEffect(() => {
    setHypothesisChoice(null);
    setHypothesisChecked(false);
  }, [activeLab.id]);

  const handleLabInteraction = () => {
    onLabExplored(activeLab.id);
  };

  const handleStageFilterChange = (nextFilter: 'todos' | AgeTrackId) => {
    setStageFilter(nextFilter);
    const nextList =
      nextFilter === 'todos'
        ? LABS
        : LABS.filter((lab) => lab.recommendedTracks.includes(nextFilter));
    if (nextList.length > 0 && !nextList.some((l) => l.id === activeLab.id)) {
      onSelectLab(nextList[0].id);
    }
  };

  const handleVerifyHypothesis = () => {
    if (hypothesisChoice === null) return;
    setHypothesisChecked(true);
    onLabExplored(activeLab.id);
    if (hypothesisChoice === activeLab.guidedInquiry.correctHypothesisIndex) {
      onLabInquiryCompleted(activeLab.id);
    }
  };

  return (
    <section className="max-w-subject mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-slate-500">
            {LABS.length} laboratorios interactivos · 3 modalidades: Exploración libre · Descubrimiento guiado · Retos
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Manipula las matemáticas para descubrir por qué funcionan
          </h1>
        </div>
        {relatedTopics.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeTopic(relatedTopics[0].id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Practicar {relatedTopics[0].shortTitle}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Age-stage filter + 3-Modality Controller */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filtrar laboratorios por etapa de edad"
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap max-w-full items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageFilter === 'todos'}
            onClick={() => handleStageFilterChange('todos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              stageFilter === 'todos'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todos ({LABS.length})
          </button>
          {AGE_TRACKS.map((track) => {
            const count = LABS.filter((l) => l.recommendedTracks.includes(track.id)).length;
            const active = stageFilter === track.id;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleStageFilterChange(track.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {track.name} {track.ageRange} ({count})
              </button>
            );
          })}
        </div>

        {/* 3 Modalities Selector */}
        <div
          role="tablist"
          aria-label="Modalidad del laboratorio"
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap max-w-full items-center gap-1 p-1 bg-blue-50/70 rounded-xl border border-blue-200/80"
        >
          {(
            [
              ['exploracion', 'Exploración libre'],
              ['guiado', 'Descubrimiento guiado'],
              ['retos', 'Retos y problemas'],
            ] as const
          ).map(([id, label]) => {
            const active = modality === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setModality(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-xs font-semibold'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lab Selector Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Seleccionar laboratorio matemático"
        className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200/80"
      >
        {visibleLabs.map((lab) => {
          const isActive = lab.id === activeLab.id;
          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLab(lab.id)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lab.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Active Lab Context Strip */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-1">
        <div className="space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {activeLab.title}
          </h2>
          <p className="text-sm text-slate-600">{activeLab.summary}</p>
          <div className="text-xs text-slate-500 pt-0.5">
            <span className="font-semibold text-slate-700">Herramientas: </span>
            {activeLab.coveredTools.join(' · ')}
          </div>
        </div>
        <div className="text-xs text-slate-500 whitespace-nowrap shrink-0">
          <span>{activeLab.branch}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>Recomendado {activeLab.recommendedAges}</span>
        </div>
      </div>

      {/* Modality Panel 2: Descubrimiento guiado (Predice → Manipula → Comprueba → Conclusión) */}
      {modality === 'guiado' && (
        <div className="bg-white border-2 border-[#2563EB]/30 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">
                Descubrimiento guiado: Predice → Manipula → Concluye
              </h3>
            </div>
            {inquiryAlreadyDone && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857]">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Descubrimiento completado (+25 XP)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-[#1D4ED8]">
                Paso 1 · Haz tu predicción antes de comprobar
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {activeLab.guidedInquiry.hypothesisQuestion}
              </p>
              <div className="space-y-2">
                {activeLab.guidedInquiry.hypothesisOptions.map((opt, idx) => {
                  const picked = hypothesisChoice === idx;
                  const isCorrect = idx === activeLab.guidedInquiry.correctHypothesisIndex;
                  let style = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white';
                  if (hypothesisChecked) {
                    if (isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                    else if (picked) style = 'bg-red-50 border-red-400 text-red-950';
                  } else if (picked) {
                    style = 'bg-blue-50 border-[#2563EB] text-slate-900 font-semibold';
                  }
                  const hypothesisSolved =
                    hypothesisChecked &&
                    hypothesisChoice === activeLab.guidedInquiry.correctHypothesisIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={hypothesisSolved}
                      onClick={() => {
                        setHypothesisChoice(idx);
                        setHypothesisChecked(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm transition-colors disabled:cursor-default ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <FlaskConical className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                <span>Paso 2 · Experimenta abajo en el laboratorio</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeLab.guidedInquiry.experimentStep}
              </p>
              <button
                type="button"
                disabled={hypothesisChoice === null}
                onClick={handleVerifyHypothesis}
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-500 rounded-xl transition-colors"
              >
                Paso 3 · Comprobar mi hipótesis
              </button>

              {hypothesisChecked && (
                <div
                  role="status"
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    hypothesisChoice === activeLab.guidedInquiry.correctHypothesisIndex
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {hypothesisChoice === activeLab.guidedInquiry.correctHypothesisIndex ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                        <span>¡Hipótesis confirmada!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                        <span>Revisa el experimento abajo y vuelve a probar</span>
                      </>
                    )}
                  </div>
                  <p className="leading-relaxed">{activeLab.guidedInquiry.conclusion}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modality Panel 3: Retos y problemas Checklist (featured above stage when active) */}
      {modality === 'retos' && (
        <div className="bg-white border-2 border-slate-900/15 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">
                Retos prácticos para resolver manipulando el laboratorio
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {activeLab.missions.filter((m) => completedMissions[m.id]).length}/{activeLab.missions.length} marcados
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLab.missions.map((mission, idx) => {
              const done = Boolean(completedMissions[mission.id]);
              return (
                <div
                  key={mission.id}
                  className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                    done
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">Reto {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCompletedMissions((prev) => ({
                          ...prev,
                          [mission.id]: !prev[mission.id],
                        }))
                      }
                      aria-pressed={done}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                        done
                          ? 'bg-emerald-700 text-white border-emerald-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {done ? 'Conseguido' : 'Marcar resuelto'}
                    </button>
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    {mission.prompt}
                  </p>
                  <div className="flex items-start gap-1.5 text-xs text-slate-600 pt-1">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{mission.goalHint}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Lab Stage (All 16 Labs) */}
      <div onPointerDown={handleLabInteraction} onKeyDown={handleLabInteraction}>
        {activeLab.id === 'tablas-multiplicar' && <MultiplicationTablesLab />}
        {activeLab.id === 'base-diez-abaco' && <BaseTenAbacusLab />}
        {activeLab.id === 'fracciones-areas' && <FractionAreaLab />}
        {activeLab.id === 'reloj-angulos' && <ClockAnglesLab />}
        {activeLab.id === 'mapa-coordenadas' && <TreasureGridLab />}
        {activeLab.id === 'tangram-simetrias' && <TangramSymmetryLab />}
        {activeLab.id === 'cuerpos-3d-volumen' && <Solids3DLab />}
        {activeLab.id === 'escalera-unidades' && <UnitStaircaseLab />}
        {activeLab.id === 'maquina-operaciones' && <MathFactoryLab />}
        {activeLab.id === 'recta-proporciones' && <NumberLineRatioLab />}
        {activeLab.id === 'finanzas-optimizacion' && <FinanceOptimizationLab />}
        {activeLab.id === 'balanza-algebra' && <AlgebraScaleLab />}
        {activeLab.id === 'potencias-polinomios' && <PowersPolynomialsLab />}
        {activeLab.id === 'pitagoras-geoplano' && <PythagorasGeoLab />}
        {activeLab.id === 'graficador-funciones' && <FunctionGraphLab />}
        {activeLab.id === 'simulador-probabilidad' && <ProbabilityLab />}
      </div>

      {/* Discovery Missions Reference (shown below stage in Exploración & Guiado) */}
      {modality !== 'retos' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">
                Misiones de descubrimiento en este laboratorio
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setModality('guiado')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Probar descubrimiento guiado →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLab.missions.map((mission, idx) => (
              <div
                key={mission.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
              >
                <div className="text-xs font-semibold text-slate-500">Misión {idx + 1}</div>
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {mission.prompt}
                </p>
                <div className="flex items-start gap-1.5 text-xs text-slate-600 pt-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{mission.goalHint}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
