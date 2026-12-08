import React, { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Calculator,
  Check,
  Clock,
  Cog,
  Compass,
  Drum,
  Footprints,
  Gem,
  Headphones,
  Home,
  Landmark,
  Languages,
  Lock,
  Mic2,
  Mountain,
  Music2,
  Piano,
  Play,
  Sparkles,
  Star,
  Store,
  Telescope,
  Timer,
  Trees,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { GUARDIANS, type GuardianId } from './guardianCatalog';
import {
  WORLD_STAGE_PALETTES,
  buildSmoothTrailPath,
  clampMapCoordinate,
  pickRecommendedStationId,
  resolveStationStatus,
  summarizeScenarioCompletion,
  type ScenarioStationKind,
  type ScenarioWorldTheme,
} from './worldScenarioLogic';
import { srcSetFor } from '../assets/images';

export interface ScenarioStationNode {
  id: string;
  order: number;
  title: string;
  subtitle?: string;
  /** Semantic landmark/activity icon rendered inside the sculpted marker */
  kind?: ScenarioStationKind;
  /** Difficulty, age range, or CEFR badge displayed in the preview drawer */
  cefrOrTag?: string;
  /** Concise learning objective ("Qué aprenderás") */
  learningGoal?: string;
  /** Optional reliable approximate duration (e.g. "~4 min") */
  durationLabel?: string;
  /** Short contextual description */
  description: string;
  mapX: number;
  mapY: number;
  stars: number;
  /** Set to 0 for world-gateway nodes that show custom progressText instead of stars */
  maxStars?: number;
  /** Optional custom progress string (e.g. "Nivel 2 · 240 XP") for gateway stations */
  progressText?: string;
  locked?: boolean;
  lockedReason?: string;
  /** Places the compact label above or below the marker so nearby landmarks stay clear */
  labelPlacement?: 'top' | 'bottom';
  /** Optional custom CTA text override for this specific station */
  actionLabel?: string;
}

export interface AmbientSparkPoint {
  x: number;
  y: number;
  kind: 'beacon' | 'crystal' | 'ripple' | 'mote' | 'shimmer';
}

interface WorldScenarioStageProps {
  worldTheme: ScenarioWorldTheme;
  imageSrc: string;
  imageAlt: string;
  regionTitle: string;
  regionTag: string;
  regionTagline?: string;
  guardianId: GuardianId;
  guardianGreeting: string;
  guardianCelebration?: string;
  guardianName: string;
  guardianRole: string;
  /** Optional explicit order of station IDs for the subtle connecting path; pass false to hide trail */
  trailStationIds?: string[] | false;
  /** Optional subtle living-world ambience anchors (compositor-only, prefers-reduced-motion safe) */
  ambientPoints?: AmbientSparkPoint[];
  /** Show discreet step numbers alongside the activity icon */
  showOrderBadge?: boolean;
  /** Optional quick action rendered in the header bar */
  headerRightSlot?: React.ReactNode;
  stations: ScenarioStationNode[];
  onLaunchStation: (stationId: string) => void;
  actionLabel?: string;
  hintLabel?: string;
  accentHex?: string;
  /** Localized labels for the contextual preview panel */
  panelLabels?: {
    whatYouLearn?: string;
    recommended?: string;
    completed?: string;
    locked?: string;
    close?: string;
  };
}

function getStationIcon(kind?: ScenarioStationKind) {
  switch (kind) {
    case 'harbor':
      return Anchor;
    case 'bridge':
      return Footprints;
    case 'market':
      return Store;
    case 'forest':
      return Trees;
    case 'river':
      return Waves;
    case 'house':
      return Home;
    case 'stage':
      return Mic2;
    case 'maze':
      return Compass;
    case 'clock':
      return Timer;
    case 'book':
      return BookOpen;
    case 'tower':
      return Landmark;
    case 'summit':
      return Mountain;
    case 'crystal':
      return Gem;
    case 'citadel':
      return Landmark;
    case 'courtyard':
      return Compass;
    case 'conduit':
      return Zap;
    case 'observatory':
      return Telescope;
    case 'gears':
      return Cog;
    case 'amphitheater':
      return Drum;
    case 'cavern':
      return Headphones;
    case 'workshop':
      return Piano;
    case 'chime':
      return Music2;
    case 'world-math':
      return Calculator;
    case 'world-music':
      return Music2;
    case 'world-euskara':
      return Languages;
    default:
      return Compass;
  }
}

/**
 * Unified IkasiGune Interactive World Scenario Stage
 *
 * Shared 3D artisanal diorama viewport across all 4 guardian worlds:
 * - Sculpted 16:9 architectural diorama with lightweight living-world ambience
 * - Compact activity-typed iconic markers positioned on open plazas/terraces
 *   with explicit states (recommended, available, completed, locked) and >=44px targets
 * - Integrated contextual activity drawer (activity name, learning goal, difficulty,
 *   duration, stars/progress, Start CTA) when a location is selected
 * - Natural presence of the official guardian inside the world
 */
export const WorldScenarioStage: React.FC<WorldScenarioStageProps> = ({
  worldTheme,
  imageSrc,
  imageAlt,
  regionTitle,
  regionTag,
  regionTagline,
  guardianId,
  guardianGreeting,
  guardianCelebration,
  guardianName,
  guardianRole,
  trailStationIds,
  ambientPoints = [],
  showOrderBadge = false,
  headerRightSlot,
  stations,
  onLaunchStation,
  actionLabel = 'Comenzar',
  hintLabel = 'Selecciona un lugar en el mapa',
  accentHex,
  panelLabels,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Reset broken-image fallback and stale selection when switching region maps
  useEffect(() => {
    setImgFailed(false);
    setSelectedId(null);
    setHoveredId(null);
  }, [imageSrc]);

  // Dismiss selected station panel with Escape key
  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const palette = WORLD_STAGE_PALETTES[worldTheme];
  const activeAccent = accentHex ?? palette.accentHex;
  const guardian = GUARDIANS[guardianId];

  const recommendedId = useMemo(() => pickRecommendedStationId(stations), [stations]);
  const completion = useMemo(() => summarizeScenarioCompletion(stations), [stations]);

  const selectedStation = stations.find((s) => s.id === selectedId) ?? null;
  const hoveredStation = stations.find((s) => s.id === hoveredId) ?? null;
  const recommendedStation = stations.find((s) => s.id === recommendedId) ?? null;

  const trailD = useMemo(() => {
    if (trailStationIds === false) return '';
    if (Array.isArray(trailStationIds) && trailStationIds.length >= 2) {
      const ordered = trailStationIds
        .map((id) => stations.find((s) => s.id === id))
        .filter((s): s is ScenarioStationNode => Boolean(s));
      return buildSmoothTrailPath(ordered);
    }
    return buildSmoothTrailPath(stations);
  }, [stations, trailStationIds]);

  const labels = {
    whatYouLearn: panelLabels?.whatYouLearn ?? 'Qué aprenderás',
    recommended: panelLabels?.recommended ?? 'Siguiente paso',
    completed: panelLabels?.completed ?? 'Completado',
    locked: panelLabels?.locked ?? 'Bloqueado',
    close: panelLabels?.close ?? 'Cerrar detalle',
  };

  const handlePinClick = (station: ScenarioStationNode) => {
    if (selectedId === station.id && !station.locked) {
      onLaunchStation(station.id);
      return;
    }
    setSelectedId(station.id);
  };

  return (
    <section
      data-testid={`world-scenario-stage-${worldTheme}`}
      aria-label={`${regionTitle} — ${regionTag}`}
      className={`overflow-hidden rounded-3xl border ${palette.frameBorder} ${palette.frameBg}`}
      style={{ boxShadow: `0 14px 36px -20px ${palette.shadowTint}` }}
    >
      {/* Clean Architectural Region Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b ${palette.headerBorder} ${palette.headerBg} px-4 py-2.5 sm:px-5`}
      >
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
          <h2 className={`font-display text-base sm:text-lg font-bold tracking-tight ${palette.titleText}`}>
            {regionTitle}
          </h2>
          <span className={`text-xs font-semibold ${palette.tagText}`}>{regionTag}</span>
          {regionTagline && (
            <span className="hidden xl:inline text-xs text-slate-600 dark:text-slate-300 truncate max-w-md">
              · {regionTagline}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {completion.totalCount > 0 && (
            <span
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums"
              aria-label={`${completion.earnedStars} de ${completion.maxStars} estrellas`}
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              {completion.earnedStars}/{completion.maxStars}
            </span>
          )}
          {headerRightSlot}
        </div>
      </div>

      {/* Relative Wrapper: 16:9 Sculpted 3D Diorama + Floating Contextual Preview Card */}
      <div className="relative">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-200 select-none">
        {!imgFailed ? (
          <img
            src={imageSrc}
            srcSet={srcSetFor(imageSrc)}
            sizes="(min-width: 1280px) 1200px, 100vw"
            alt={imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-stone-200 to-stone-300 p-6 text-center">
            <p className={`font-display text-lg font-bold ${palette.titleText}`}>{regionTitle}</p>
          </div>
        )}

        {/* Measured bottom atmospheric vignette (preserves daylight clarity across the diorama) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${palette.vignetteFrom} via-transparent to-black/10`}
        />

        {/* Living-World Lightweight Ambient Layer (compositor-only, prefers-reduced-motion safe) */}
        {ambientPoints.map((pt, idx) => {
          const left = `${pt.x}%`;
          const top = `${pt.y}%`;
          if (pt.kind === 'beacon') {
            return (
              <div
                key={`amb-${idx}`}
                aria-hidden="true"
                style={{ left, top }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span className="block h-14 w-14 rounded-full bg-amber-300/35 blur-md motion-safe:animate-pulse" />
              </div>
            );
          }
          if (pt.kind === 'crystal') {
            return (
              <div
                key={`amb-${idx}`}
                aria-hidden="true"
                style={{ left, top }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span className="block h-10 w-10 rounded-full bg-violet-100/45 blur-md motion-safe:animate-pulse" />
              </div>
            );
          }
          if (pt.kind === 'ripple') {
            return (
              <div
                key={`amb-${idx}`}
                aria-hidden="true"
                style={{ left, top }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              >
                <span className="block h-16 w-16 rounded-full border border-amber-200/55 motion-safe:animate-ping [animation-duration:4.5s]" />
              </div>
            );
          }
          if (pt.kind === 'shimmer') {
            return (
              <div
                key={`amb-${idx}`}
                aria-hidden="true"
                style={{ left, top }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span className="block h-4 w-14 rounded-full bg-cyan-100/35 blur-sm motion-safe:animate-pulse [animation-duration:3.5s]" />
              </div>
            );
          }
          // 'mote' (Kimu forest sunlight)
          return (
            <div
              key={`amb-${idx}`}
              aria-hidden="true"
              style={{ left, top }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              <span className="block h-12 w-12 rounded-full bg-amber-100/30 blur-lg motion-safe:animate-pulse [animation-duration:4s]" />
            </div>
          );
        })}

        {/* Subtle Flowing Path connecting open plazas */}
        {trailD && (
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 562.5"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d={trailD}
              fill="none"
              stroke={palette.trailStroke}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="8 12"
            />
            <path
              d={trailD}
              fill="none"
              stroke={activeAccent}
              strokeOpacity="0.4"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="8 12"
            />
          </svg>
        )}

        {/* Official Guardian Grounded Naturally in the Foreground */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2.5 sm:bottom-3.5 sm:left-4 z-10 flex flex-col items-center"
        >
          <div className="relative flex flex-col items-center">
            <img
              src={guardian.image}
              alt=""
              referrerPolicy="no-referrer"
              className="h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24 lg:h-28 lg:w-28 object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.34)]"
            />
            <div className="-mt-2 h-2 w-12 sm:w-16 rounded-full bg-slate-950/28 blur-[3px]" />
          </div>
        </div>

        {/* Compact Activity-Typed Iconic Station Markers (Tablet & Desktop >= 640px) */}
        {stations.map((station) => {
          const maxStars = station.maxStars ?? 3;
          const status = resolveStationStatus(station, recommendedId);
          const isSelected = selectedId === station.id;
          const isHovered = hoveredId === station.id;
          const isActive = isSelected || isHovered;
          const labelTop = station.labelPlacement === 'top';
          const Icon = status === 'locked' ? Lock : getStationIcon(station.kind);
          const safeX = clampMapCoordinate(station.mapX, 'x');
          const safeY = clampMapCoordinate(station.mapY, 'y');

          const markerBg =
            status === 'locked'
              ? '#64748B'
              : status === 'completed'
                ? palette.completedHex
                : activeAccent;

          return (
            <button
              key={station.id}
              type="button"
              data-testid={`scenario-pin-${station.id}`}
              data-status={status}
              aria-pressed={isSelected}
              onClick={() => handlePinClick(station)}
              onMouseEnter={() => setHoveredId(station.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === station.id ? null : prev))}
              onFocus={() => setHoveredId(station.id)}
              onBlur={() => setHoveredId((prev) => (prev === station.id ? null : prev))}
              style={{ left: `${safeX}%`, top: `${safeY}%` }}
              className={`group hidden sm:flex absolute -translate-x-1/2 -translate-y-1/2 items-center cursor-pointer focus:outline-none ${
                isActive ? 'z-30' : 'z-20'
              } ${labelTop ? 'flex-col-reverse' : 'flex-col'}`}
              aria-label={
                maxStars > 0
                  ? `${station.title} (${station.stars}/${maxStars} estrellas)`
                  : station.title
              }
            >
              {/* >=44px Sculpted Iconic Medallion */}
              <span className="relative flex h-11 w-11 items-center justify-center">
                {/* Gentle breathing ring for the next recommended station */}
                {status === 'recommended' && !isSelected && (
                  <span
                    aria-hidden="true"
                    style={{ borderColor: '#F7F4EA' }}
                    className="absolute inset-0 rounded-full border-2 opacity-80 motion-safe:animate-ping [animation-duration:2.8s]"
                  />
                )}

                {/* Crisp selection halo */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1 rounded-full border-2 border-[#FFFDF8] shadow-[0_0_0_3px_rgba(15,23,42,0.22)]"
                  />
                )}

                <span
                  style={{ backgroundColor: markerBg }}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F7F4EA] text-[#FFFDF8] shadow-[0_8px_18px_rgba(15,23,42,0.34)] transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-[#FFFDF8] ${
                    isSelected ? 'scale-110' : ''
                  } ${status === 'locked' ? 'opacity-80' : ''}`}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />

                  {/* Compact corner indicator: gold check when mastered, discreet step index otherwise */}
                  {status === 'completed' ? (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#FFFDF8] bg-amber-400 text-slate-950 shadow-xs"
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  ) : (
                    showOrderBadge &&
                    status !== 'locked' && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-[#FFFDF8] bg-slate-900/90 px-1 text-[9px] font-bold text-[#FFFDF8] tabular-nums"
                      >
                        {station.order}
                      </span>
                    )
                  )}
                </span>
              </span>

              {/* Integrated Micro-Stars + Compact Contextual Label */}
              <span
                className={`${labelTop ? 'mb-1' : 'mt-1'} flex flex-col items-center gap-0.5`}
              >
                <span
                  className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold leading-tight whitespace-nowrap shadow-sm backdrop-blur-md transition-all duration-150 ${
                    isActive
                      ? 'border-[#FFFDF8]/90 bg-slate-950/92 text-white scale-[1.03]'
                      : 'border-[#FFFDF8]/55 bg-slate-950/76 text-[#F7F4EA]'
                  }`}
                >
                  {station.title}
                </span>

                {maxStars > 0 && status !== 'locked' && (
                  <span
                    aria-hidden="true"
                    className="flex items-center gap-0.5 rounded-full bg-slate-950/65 px-1.5 py-0.5 backdrop-blur-xs"
                  >
                    {Array.from({ length: maxStars }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-2.5 w-2.5 ${
                          idx + 1 <= station.stars
                            ? 'fill-amber-300 text-amber-300'
                            : 'text-white/35'
                        }`}
                      />
                    ))}
                  </span>
                )}
              </span>
            </button>
          );
        })}
        </div>

        {/* Synchronized Touch-Friendly Mobile Enclave Selector (< 640px, Zero Overlap) */}
        <div
          data-testid={`mobile-enclave-list-${worldTheme}`}
          className={`sm:hidden border-t ${palette.dockBorder} ${palette.headerBg} p-3 space-y-2`}
        >
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${palette.tagText}`}>
              {hintLabel}
            </span>
            <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
              {stations.length} lugares
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {stations.map((station) => {
              const maxStars = station.maxStars ?? 3;
              const status = resolveStationStatus(station, recommendedId);
              const isSelected = selectedId === station.id;
              const Icon = status === 'locked' ? Lock : getStationIcon(station.kind);
              const markerBg =
                status === 'locked'
                  ? '#64748B'
                  : status === 'completed'
                    ? palette.completedHex
                    : activeAccent;

              return (
                <button
                  key={`mobile-${station.id}`}
                  type="button"
                  data-testid={`mobile-station-${station.id}`}
                  data-status={status}
                  aria-pressed={isSelected}
                  onClick={() => handlePinClick(station)}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-2.5 rounded-2xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 dark:border-slate-200 bg-white dark:bg-[#1E2A20] shadow-xs'
                      : 'border-stone-200/90 dark:border-slate-700 bg-white/85 dark:bg-[#162018]/90 hover:bg-white dark:hover:bg-[#1C281E]'
                  } ${status === 'locked' ? 'opacity-75' : ''}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      style={{ backgroundColor: markerBg }}
                      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {showOrderBadge && status !== 'locked' && (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-slate-900 px-1 text-[9px] font-bold text-white tabular-nums"
                        >
                          {station.order}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{station.title}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                        {status === 'recommended'
                          ? `${labels.recommended}${station.subtitle ? ` · ${station.subtitle}` : ''}`
                          : station.subtitle ?? station.cefrOrTag ?? station.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {maxStars > 0 && status !== 'locked' ? (
                      <span
                        className="inline-flex items-center gap-0.5 tabular-nums"
                        aria-label={`${station.stars} de ${maxStars} estrellas`}
                      >
                        {Array.from({ length: maxStars }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx + 1 <= station.stars
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    ) : station.progressText ? (
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        {station.progressText}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Contextual Activity Preview Card: Floating Bottom-Right on Desktop, In-Flow on Mobile */}
        {selectedStation && (
          <div
            data-testid="scenario-activity-panel"
            className={`border-t ${palette.dockBorder} bg-[#FFFDF8]/96 dark:bg-[#141C16]/96 px-4 py-3.5 backdrop-blur-md md:absolute md:bottom-3.5 md:right-3.5 md:z-30 md:w-[min(430px,calc(100%-156px))] md:rounded-2xl md:border md:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.42)]`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  style={{ backgroundColor: selectedStation.locked ? '#64748B' : activeAccent }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                >
                  {(() => {
                    const SelectedIcon = selectedStation.locked
                      ? Lock
                      : getStationIcon(selectedStation.kind);
                    return <SelectedIcon className="h-5 w-5" aria-hidden="true" />;
                  })()}
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className={`font-display text-sm sm:text-base font-bold ${palette.titleText}`}>
                      {selectedStation.title}
                    </h3>
                    {selectedStation.cefrOrTag && (
                      <span className={`text-[11px] font-bold ${palette.tagText}`}>
                        · {selectedStation.cefrOrTag}
                      </span>
                    )}
                    {selectedStation.durationLabel && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {selectedStation.durationLabel}
                      </span>
                    )}
                  </div>
                  {selectedStation.subtitle && (
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {selectedStation.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={labels.close}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-300/80 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug">
              {selectedStation.locked && selectedStation.lockedReason ? (
                selectedStation.lockedReason
              ) : selectedStation.learningGoal ? (
                <>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{labels.whatYouLearn}: </span>
                  {selectedStation.learningGoal}
                </>
              ) : (
                selectedStation.description
              )}
            </p>

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                {(selectedStation.maxStars ?? 3) > 0 ? (
                  <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                    {Array.from({ length: selectedStation.maxStars ?? 3 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i + 1 <= selectedStation.stars
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="ml-0.5">
                      {selectedStation.stars}/{selectedStation.maxStars ?? 3}
                    </span>
                  </span>
                ) : (
                  selectedStation.progressText && (
                    <span className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                      {selectedStation.progressText}
                    </span>
                  )
                )}

                {resolveStationStatus(selectedStation, recommendedId) === 'completed' && (
                  <span className={`font-semibold ${palette.tagText}`}>· {labels.completed}</span>
                )}
                {resolveStationStatus(selectedStation, recommendedId) === 'recommended' && (
                  <span className={`font-semibold ${palette.tagText}`}>· {labels.recommended}</span>
                )}
              </div>

              <button
                type="button"
                data-testid="scenario-panel-launch"
                disabled={Boolean(selectedStation.locked)}
                onClick={() => onLaunchStation(selectedStation.id)}
                style={{
                  backgroundColor: selectedStation.locked ? '#94A3B8' : activeAccent,
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-95 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{selectedStation.actionLabel ?? actionLabel}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Compact Single-Row Guardian Caption Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t ${palette.dockBorder} ${palette.dockBg} px-4 py-2.5 sm:px-5`}
      >
        <p className="min-w-0 flex-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug truncate">
          <span className={`font-bold ${palette.tagText}`}>
            {hoveredStation
              ? `${hoveredStation.title}${hoveredStation.cefrOrTag ? ` · ${hoveredStation.cefrOrTag}` : ''}`
              : `${guardianName} · ${guardianRole}`}
            :{' '}
          </span>
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {hoveredStation
              ? hoveredStation.learningGoal ?? hoveredStation.description
              : completion.allCompleted && guardianCelebration
                ? guardianCelebration
                : guardianGreeting}
          </span>
        </p>

        {recommendedStation && !selectedStation && !hoveredStation ? (
          <button
            type="button"
            onClick={() => setSelectedId(recommendedStation.id)}
            style={{ backgroundColor: activeAccent }}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{recommendedStation.title}</span>
          </button>
        ) : (
          <span className={`text-xs font-semibold ${palette.tagText} whitespace-nowrap shrink-0`}>
            {hintLabel}
          </span>
        )}
      </div>
    </section>
  );
};
