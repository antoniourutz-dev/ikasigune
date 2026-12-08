import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import { AGE_TRACKS, AgeTrackId, LabId, TopicId, getTopicById, getTrackById } from '../math/curriculum';
import {
  CANONICAL_PATHS,
  COMPETENCY_NODES,
  CompetencyNode,
  KNOWLEDGE_AREAS,
  KnowledgeAreaId,
  getAreaMasterySummary,
  getCompetenciesByArea,
  getCompetencyById,
  getDependencyNeighborhood,
  getKnowledgeAreaById,
  getRecommendedNextNodes,
} from '../math/competencyMap';
import { StudentProgress } from '../math/progressStore';

interface KnowledgeMapViewProps {
  progress: StudentProgress;
  onStartTopic: (topicId: TopicId) => void;
  onOpenLab: (labId: LabId) => void;
}

export function KnowledgeMapView({
  progress,
  onStartTopic,
  onOpenLab,
}: KnowledgeMapViewProps) {
  const [selectedAreaId, setSelectedAreaId] = useState<'todas' | KnowledgeAreaId>('todas');
  const [stageFilter, setStageFilter] = useState<'todas' | AgeTrackId>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePathId, setActivePathId] = useState<string>(CANONICAL_PATHS[0].id);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(COMPETENCY_NODES[0].id);
  const [revealedHints, setRevealedHints] = useState<number>(0);

  const selectedNode: CompetencyNode =
    getCompetencyById(selectedNodeId) ?? COMPETENCY_NODES[0];
  const selectedTopic = getTopicById(selectedNode.topicId);
  const selectedArea = getKnowledgeAreaById(selectedNode.areaId);
  const selectedTrack = getTrackById(selectedNode.trackId);
  const neighborhood = useMemo(
    () => getDependencyNeighborhood(selectedNode.id),
    [selectedNode.id]
  );

  const visibleNodes = useMemo(() => {
    const byArea =
      selectedAreaId === 'todas'
        ? COMPETENCY_NODES
        : getCompetenciesByArea(selectedAreaId);
    const byStage =
      stageFilter === 'todas'
        ? byArea
        : byArea.filter((n) => n.trackId === stageFilter);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return byStage;
    return byStage.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.subarea.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.areaId.toLowerCase().includes(q)
    );
  }, [selectedAreaId, stageFilter, searchQuery]);

  const activePath =
    CANONICAL_PATHS.find((p) => p.id === activePathId) ?? CANONICAL_PATHS[0];
  const activePathNodes = useMemo(
    () =>
      activePath.nodeIds
        .map((id) => getCompetencyById(id))
        .filter((n): n is CompetencyNode => Boolean(n)),
    [activePath]
  );

  const recommendedNodes = useMemo(
    () => getRecommendedNextNodes(progress, 3),
    [progress]
  );

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setRevealedHints(0);
  };

  const handleSelectArea = (areaId: 'todas' | KnowledgeAreaId) => {
    setSelectedAreaId(areaId);
    if (areaId !== 'todas') {
      const areaNodes = getCompetenciesByArea(areaId);
      if (areaNodes.length > 0 && !areaNodes.some((n) => n.id === selectedNodeId)) {
        handleSelectNode(areaNodes[0].id);
      }
    }
  };

  const selectedMastery = progress.topics[selectedNode.topicId]?.mastery ?? 0;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-medium text-slate-500">
            Mapa curricular conectado · {KNOWLEDGE_AREAS.length} áreas obligatorias (M01–M18) · {COMPETENCY_NODES.length} competencias atómicas
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Mapa de Conocimiento y Rutas de Dependencias
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Explora cómo se conectan las 18 áreas matemáticas desde los 8 hasta los 16 años, sigue las cadenas de prerrequisitos e inspecciona la ficha pedagógica completa de cada competencia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartTopic(selectedNode.topicId)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          Practicar {selectedTopic.shortTitle}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Recommended Next Competencies Strip */}
      {recommendedNodes.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              <span>Próximas competencias desbloqueadas para tu etapa</span>
            </div>
            <span className="text-xs text-slate-500">Basado en prerrequisitos</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {recommendedNodes.map((node) => {
              const mastery = progress.topics[node.topicId]?.mastery ?? 0;
              return (
                <div
                  key={node.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id)}
                    className="text-left min-w-0 flex-1 group"
                  >
                    <div className="text-[11px] font-mono text-slate-600">
                      {node.areaId} · {node.indicativeLevel}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                      {node.name}
                    </div>
                    <div className="text-xs font-mono text-slate-600 tabular-nums mt-0.5">
                      Dominio {mastery}%
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartTopic(node.topicId)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Practicar
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 1. 18 Mandatory Knowledge Areas Grid (M01–M18) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              1. Las 18 áreas de conocimiento (M01–M18)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Pulsa un área para filtrar sus competencias e inspeccionar su progresión curricular.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSelectArea('todas')}
            aria-pressed={selectedAreaId === 'todas'}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              selectedAreaId === 'todas'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Ver todas ({COMPETENCY_NODES.length})
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {KNOWLEDGE_AREAS.map((area) => {
            const summary = getAreaMasterySummary(progress, area.id);
            const active = selectedAreaId === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => handleSelectArea(area.id)}
                aria-pressed={active}
                className={`text-left p-3 rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-blue-50/60 border-[#2563EB] shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold" style={{ color: area.accentHex }}>
                      {area.code}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {summary.count} {summary.count === 1 ? 'tema' : 'temas'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 leading-snug">
                    {area.shortName}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 tabular-nums">
                    <span>Dominio</span>
                    <span className="font-semibold text-slate-800">{summary.averageMastery}%</span>
                  </div>
                  <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${summary.averageMastery}%`,
                        backgroundColor: area.accentHex,
                      }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Area Pedagogical Overview */}
        {selectedAreaId !== 'todas' && (
          <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-[#2563EB]">
                {getKnowledgeAreaById(selectedAreaId).code} · {getKnowledgeAreaById(selectedAreaId).name}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {getKnowledgeAreaById(selectedAreaId).description}
              </p>
              <div className="text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Subáreas: </span>
                {getKnowledgeAreaById(selectedAreaId).subareas.join(' · ')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleSelectArea('todas')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap self-start md:self-center"
            >
              Mostrar todas
            </button>
          </div>
        )}
      </div>

      {/* 2. Canonical Prerequisite Dependency Chains */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                2. Cadenas de prerrequisitos y transferencia
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Cada competencia prepara el terreno para las siguientes. Pulsa cualquier nodo para abrir su ficha completa.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Cadenas curriculares recomendadas"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200/80"
        >
          {CANONICAL_PATHS.map((path, idx) => {
            const isActive = path.id === activePath.id;
            const shortTitles = [
              'Multiplicación → Modelización',
              'Cálculo → Álgebra → Funciones',
              'Geometría plana → 3D y Pitágoras',
              'Datos → Lógica → Probabilidad',
            ];
            return (
              <button
                key={path.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActivePathId(path.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {shortTitles[idx] ?? path.title}
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-sm font-bold text-slate-900">{activePath.title}</div>
            <p className="text-xs text-slate-600 mt-0.5">{activePath.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activePathNodes.map((node, index) => {
              const mastery = progress.topics[node.topicId]?.mastery ?? 0;
              const isSelected = node.id === selectedNode.id;
              return (
                <div key={node.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectNode(node.id)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-blue-50 border-[#2563EB] text-slate-900'
                        : 'bg-slate-50 hover:bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="text-[11px] font-mono text-slate-600">
                      {node.areaId} · {mastery}%
                    </div>
                    <div className="text-xs font-semibold leading-snug max-w-[180px]">
                      {node.name}
                    </div>
                  </button>
                  {index < activePathNodes.length - 1 && (
                    <ArrowRight
                      className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Explorer List + Full 22-Field Competency Ficha */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Filtered Competency Selector with Search + Stage Filter */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900">
              {selectedAreaId === 'todas'
                ? `Competencias (${visibleNodes.length})`
                : `${selectedAreaId} · ${getKnowledgeAreaById(selectedAreaId).shortName}`}
            </h3>
            <span className="text-[11px] font-mono text-slate-500 tabular-nums">
              {visibleNodes.length} nodos
            </span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar tema, área o concepto..."
              aria-label="Buscar competencias matemáticas"
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB]"
            />
          </div>

          {/* Compact single-row stage filter */}
          <div
            role="group"
            aria-label="Filtrar competencias por etapa"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setStageFilter('todas')}
              aria-pressed={stageFilter === 'todas'}
              className={`px-1.5 py-1.5 text-[11px] font-medium rounded-md transition-colors text-center truncate ${
                stageFilter === 'todas'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas
            </button>
            {AGE_TRACKS.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => setStageFilter(tr.id)}
                aria-pressed={stageFilter === tr.id}
                aria-label={`${tr.name} (${tr.ageRange})`}
                title={`${tr.name} · ${tr.ageRange}`}
                className={`px-1.5 py-1.5 text-[11px] font-medium rounded-md transition-colors text-center truncate ${
                  stageFilter === tr.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tr.ageRange.replace(' años', '')}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
            {visibleNodes.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                No hay competencias con ese filtro.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStageFilter('todas');
                    setSelectedAreaId('todas');
                  }}
                  className="text-[#2563EB] font-semibold hover:underline"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              visibleNodes.map((node) => {
                const mastery = progress.topics[node.topicId]?.mastery ?? 0;
                const isSelected = node.id === selectedNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelectNode(node.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 border-[#2563EB] text-slate-900'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                      <span>
                        {node.id} · {node.areaId}
                      </span>
                      <span className="tabular-nums font-semibold text-slate-700">{mastery}%</span>
                    </div>
                    <div className="text-sm font-semibold mt-0.5 leading-snug">{node.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{node.indicativeLevel}</div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Complete 22-Field Competency Ficha */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6">
          {/* Header Metadata */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500">
                <span className="font-bold text-[#2563EB]">{selectedNode.id}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedArea.code} {selectedArea.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedNode.subarea}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedNode.indicativeLevel}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {selectedNode.name}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{selectedNode.description}</p>
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onStartTopic(selectedNode.topicId)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap"
              >
                Practicar competencia
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenLab(selectedTopic.labId)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
              >
                <FlaskConical className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                Abrir laboratorio
              </button>
            </div>
          </div>

          {/* Mastery + Pedagogical Goal */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="text-xs font-semibold text-slate-900">Objetivo pedagógico</div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedNode.pedagogicalGoal}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Dominio ({selectedTrack.name})</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {selectedMastery}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  style={{ width: `${selectedMastery}%` }}
                  className={`h-full rounded-full ${
                    selectedMastery >= 80 ? 'bg-[#047857]' : 'bg-[#2563EB]'
                  }`}
                />
              </div>
              <div className="text-[11px] text-slate-600 leading-snug">
                {selectedNode.masteryCriteria}
              </div>
            </div>
          </div>

          {/* Dependency Graph Connections: Prerequisites, Related, Next */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-900">Prerrequisitos</div>
              {neighborhood.prerequisites.length === 0 ? (
                <p className="text-xs text-slate-500">Competencia base (punto de entrada).</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {neighborhood.prerequisites.map((pre) => (
                    <button
                      key={pre.id}
                      type="button"
                      onClick={() => handleSelectNode(pre.id)}
                      className="text-left text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      ← {pre.areaId} · {pre.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-900">Competencias relacionadas</div>
              {neighborhood.related.length === 0 ? (
                <p className="text-xs text-slate-500">Conexión transversal en la etapa.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {neighborhood.related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => handleSelectNode(rel.id)}
                      className="text-left text-xs font-medium text-slate-700 hover:text-[#2563EB] hover:underline"
                    >
                      ↔ {rel.areaId} · {rel.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-900">Competencias siguientes</div>
              {neighborhood.next.length === 0 ? (
                <p className="text-xs text-slate-500">Competencia integradora de cierre.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {neighborhood.next.map((nxt) => (
                    <button
                      key={nxt.id}
                      type="button"
                      onClick={() => handleSelectNode(nxt.id)}
                      className="text-left text-xs font-medium text-[#047857] hover:underline"
                    >
                      → {nxt.areaId} · {nxt.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Conceptual Explanation + Visual Representations */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BookOpen className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              <span>Explicación conceptual y representaciones visuales</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{selectedNode.explanation}</p>
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Representaciones recomendadas: </span>
              {selectedNode.visualRepresentations.join(' · ')}
            </div>
          </div>

          {/* Worked Example */}
          <div className="p-4 rounded-xl bg-blue-50/40 border border-blue-100 space-y-2.5">
            <div className="text-xs font-bold text-[#1D4ED8]">Ejemplo resuelto paso a paso</div>
            <p className="text-sm font-semibold text-slate-900">
              {selectedNode.workedExample.problem}
            </p>
            <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-700">
              {selectedNode.workedExample.steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
            <div className="text-xs font-mono font-bold text-[#1D4ED8] pt-1">
              Resultado: {selectedNode.workedExample.answer}
            </div>
          </div>

          {/* 3 Transfer Prompts: Guided, Autonomous, Real-World Application */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Ejercicio guiado</div>
              <p className="text-slate-700 leading-relaxed">{selectedNode.guidedExercisePrompt}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Ejercicio autónomo</div>
              <p className="text-slate-700 leading-relaxed">
                {selectedNode.autonomousExercisePrompt}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="font-semibold text-slate-900">Problema de aplicación</div>
              <p className="text-slate-700 leading-relaxed">{selectedNode.applicationProblem}</p>
            </div>
          </div>

          {/* Common Errors + Misconceptions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/70 space-y-1.5">
              <div className="font-semibold text-amber-950">Errores frecuentes</div>
              <ul className="list-disc list-inside space-y-1 text-amber-950/90">
                {selectedNode.commonErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-red-50/40 border border-red-200/70 space-y-1.5">
              <div className="font-semibold text-red-950">Concepciones erróneas a desmontar</div>
              <ul className="list-disc list-inside space-y-1 text-red-950/90">
                {selectedNode.misconceptions.map((mis, i) => (
                  <li key={i}>{mis}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3 Progressive Hints Disclosure */}
          <div className="p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <HelpCircle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                <span>Pistas progresivas (3 niveles de ayuda socrática)</span>
              </div>
              <button
                type="button"
                disabled={revealedHints >= 3}
                onClick={() => setRevealedHints((h) => Math.min(3, h + 1))}
                className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 disabled:opacity-45 border border-amber-200 rounded-lg transition-colors"
              >
                {revealedHints < 3
                  ? `Mostrar pista ${revealedHints + 1} de 3`
                  : '3 pistas visibles'}
              </button>
            </div>

            {revealedHints === 0 ? (
              <p className="text-xs text-slate-500">
                Pulsa el botón para desplegar las 3 pistas escalonadas sin revelar directamente la solución.
              </p>
            ) : (
              <div className="space-y-1.5 text-xs text-slate-700">
                {selectedNode.progressiveHints.slice(0, revealedHints).map((hint, idx) => (
                  <p key={idx}>
                    <strong className="text-slate-900">Pista {idx + 1}:</strong> {hint}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Evaluation, Recovery, Extension & Curriculum References */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>Criterios de evaluación</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                {selectedNode.evaluationCriteria.map((crit, i) => (
                  <li key={i}>{crit}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-1.5 font-semibold text-slate-900 mb-1">
                  <Compass className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  <span>Recuperación y ampliación</span>
                </div>
                <p className="text-slate-600">
                  <strong className="text-slate-800">Refuerzo:</strong>{' '}
                  {selectedNode.recoveryActivities.join(' · ')}
                </p>
                <p className="text-slate-600 mt-1">
                  <strong className="text-slate-800">Ampliación:</strong>{' '}
                  {selectedNode.extensionActivities.join(' · ')}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900 mb-0.5">
                  <Layers className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>Referencias curriculares</span>
                </div>
                <p className="text-slate-500">{selectedNode.curriculumReferences.join(' · ')}</p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
