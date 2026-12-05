import React, { useState } from 'react';
import { Play, Star } from 'lucide-react';
import { GUARDIANS, type GuardianId } from './guardianCatalog';
import { srcSetFor } from '../assets/images';

export interface ScenarioStationNode {
  id: string;
  order: number;
  title: string;
  subtitle?: string;
  cefrOrTag?: string;
  description: string;
  mapX: number;
  mapY: number;
  stars: number;
  maxStars?: number;
  locked?: boolean;
  /** Places the label pill above or below the anchor medallion so landmarks stay uncovered */
  labelPlacement?: 'top' | 'bottom';
}

interface WorldScenarioStageProps {
  imageSrc: string;
  imageAlt: string;
  regionTitle: string;
  regionTag: string;
  regionTagline?: string;
  guardianId: GuardianId;
  guardianGreeting: string;
  guardianName: string;
  guardianRole: string;
  /** Whether this region uses the new Phase-2 sculpted pilot lighting & ambient layer */
  isSculptedPilot?: boolean;
  /** Optional lighthouse beacon coordinates (% of stage) for subtle warm atmospheric pulse */
  lighthouseBeacon?: { x: number; y: number } | null;
  stations: ScenarioStationNode[];
  onSelectStation: (stationId: string) => void;
  actionLabel?: string;
  hintLabel?: string;
  accentHex?: string;
}

/**
 * Unified IkasiGune Interactive World Scenario Stage
 *
 * Establishes the global art direction for illustrated region maps:
 * - Clean sculpted 16:9 diorama framing with subtle living daylight & water atmosphere
 * - Curved flowing path connecting stations in pedagogical progression
 * - Refined matte-stone & world-accent numbered markers positioned on open plazas
 *   so key architectural and cultural landmarks remain unobstructed
 * - Natural guardian integration grounded in the scene
 */
export const WorldScenarioStage: React.FC<WorldScenarioStageProps> = ({
  imageSrc,
  imageAlt,
  regionTitle,
  regionTag,
  regionTagline,
  guardianId,
  guardianGreeting,
  guardianName,
  guardianRole,
  isSculptedPilot = false,
  lighthouseBeacon = null,
  stations,
  onSelectStation,
  actionLabel = 'Explorar',
  hintLabel,
  accentHex = '#0F7E86',
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const guardian = GUARDIANS[guardianId];
  const hoveredStation = stations.find((s) => s.id === hoveredId) ?? null;

  // Route trail smoothly along the scenic shoreline from bridge -> harbor -> plaza without crossing boats
  const trailStations =
    isSculptedPilot && stations.length === 3
      ? [stations[1], stations[0], stations[2]]
      : stations;

  const pathPoints = trailStations.map((s) => ({
    x: s.mapX * 10,
    y: s.mapY * 5.625,
  }));

  let trailD = '';
  if (pathPoints.length >= 2) {
    trailD = `M ${pathPoints[0].x} ${pathPoints[0].y}`;
    for (let i = 1; i < pathPoints.length; i += 1) {
      const prev = pathPoints[i - 1];
      const curr = pathPoints[i];
      const cx = (prev.x + curr.x) / 2 + (i === 2 ? 42 : 0);
      const cy = (prev.y + curr.y) / 2 - (i === 1 ? 26 : -14);
      trailD += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
  }

  return (
    <div
      data-testid="world-scenario-stage"
      className="overflow-hidden rounded-3xl border border-[#CCE6E7] bg-[#F7FBF9] shadow-[0_12px_36px_-18px_rgba(11,99,106,0.22)]"
    >
      {/* Integrated Architectural Region Header Bar (keeps 100% of sky & lighthouse unobstructed) */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D5EAEB] bg-[#F4EFE1]/75 px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#14282A]">
            {regionTitle}
          </h2>
          <span className="text-xs font-bold text-[#0B6870]">{regionTag}</span>
        </div>
        {regionTagline && (
          <p className="hidden lg:block text-xs font-medium text-[#3C585B] truncate max-w-md">
            {regionTagline}
          </p>
        )}
      </div>

      {/* 16:9 Sculpted Diorama Viewport */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#D8F0EF] via-[#B4E0E0] to-[#74BFC2] select-none">
        {!imgFailed ? (
          <img
            src={imageSrc}
            srcSet={srcSetFor(imageSrc)}
            sizes="(min-width: 1024px) 66vw, 100vw"
            alt={imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DDF3F2] to-[#9ED4D6] p-6 text-center">
            <p className="text-lg font-bold text-[#0B5A60]">{regionTitle}</p>
          </div>
        )}

        {/* Measured subtle atmospheric edge grading (keeps sculpted daylight luminous & clear) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isSculptedPilot
              ? 'bg-gradient-to-t from-[#0A3035]/42 via-transparent to-[#0A3035]/14'
              : 'bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/20'
          }`}
        />

        {/* Subtle lighthouse warm beacon pulse (pilot coastal atmosphere, compositor-only) */}
        {lighthouseBeacon && (
          <div
            aria-hidden="true"
            style={{ left: `${lighthouseBeacon.x}%`, top: `${lighthouseBeacon.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          >
            <span className="block h-14 w-14 rounded-full bg-amber-300/35 blur-md motion-safe:animate-pulse" />
          </div>
        )}

        {/* Flowing organic water-trail connecting pedagogical stations */}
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
              stroke="rgba(244, 239, 225, 0.72)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="10 12"
            />
            <path
              d={trailD}
              fill="none"
              stroke={accentHex}
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="10 12"
            />
          </svg>
        )}

        {/* Natural Guardian Presence grounded in the lower-left foreground water ribbon */}
        {isSculptedPilot && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-5 z-10 hidden sm:flex flex-col items-center"
          >
            <div className="relative flex flex-col items-center">
              <img
                src={guardian.image}
                alt=""
                referrerPolicy="no-referrer"
                className="h-24 w-24 md:h-28 md:w-28 lg:h-32 lg:w-32 object-contain drop-shadow-[0_10px_14px_rgba(9,64,70,0.32)] transition-transform duration-300"
              />
              {/* Soft elliptical contact ripple grounding Bira in the sculpted water */}
              <div className="-mt-3 h-3 w-20 rounded-full bg-[#09484F]/30 blur-[3px]" />
            </div>
          </div>
        )}

        {/* Interactive Activity Markers positioned on open scenic plazas */}
        {stations.map((station) => {
          const maxStars = station.maxStars ?? 3;
          const isHovered = hoveredId === station.id;
          const isCompleted = station.stars >= maxStars;
          const labelTop = station.labelPlacement === 'top';

          return (
            <button
              key={station.id}
              type="button"
              data-testid={`scenario-pin-${station.id}`}
              onClick={() => onSelectStation(station.id)}
              onMouseEnter={() => setHoveredId(station.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === station.id ? null : prev))}
              onFocus={() => setHoveredId(station.id)}
              onBlur={() => setHoveredId((prev) => (prev === station.id ? null : prev))}
              style={{ left: `${station.mapX}%`, top: `${station.mapY}%` }}
              className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none ${
                labelTop ? 'flex-col-reverse' : 'flex-col'
              }`}
              aria-label={`${station.order}. ${station.title} (${station.stars}/${maxStars} estrellas)`}
            >
              {/* Sculpted Matte-Limestone & Teal Medallion */}
              <div
                className={`relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-[2.5px] border-[#F4EFE1] text-sm font-black text-white shadow-[0_8px_18px_rgba(10,58,64,0.34)] transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-[#F4EFE1] ${
                  isCompleted ? 'bg-[#0B636A]' : 'bg-[#0F7E86]'
                }`}
              >
                <span className="tabular-nums">{station.order}</span>
                {isHovered && (
                  <span
                    aria-hidden="true"
                    className="absolute -inset-1.5 rounded-full border-2 border-[#F4EFE1]/85"
                  />
                )}
              </div>

              {/* Clean Compact Architectural Label Plate + Star Dots */}
              <div
                className={`${labelTop ? 'mb-1.5' : 'mt-1.5'} flex flex-col items-center rounded-xl border border-[#F4EFE1]/75 bg-[#113135]/86 px-2.5 py-1 text-center text-[#F7F4EA] shadow-md backdrop-blur-md transition-transform duration-200 group-hover:scale-105`}
              >
                <span className="hidden sm:block text-[11px] font-bold leading-tight whitespace-nowrap">
                  {station.title}
                </span>
                <div className="mt-0.5 flex items-center gap-0.5">
                  {Array.from({ length: maxStars }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-2.5 w-2.5 ${
                        idx + 1 <= station.stars
                          ? 'fill-amber-300 text-amber-300'
                          : 'text-[#8AB5B8]/55'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Narrative Guide Ribbon — Bira speaks naturally about the region or the hovered station */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#CCE6E7] bg-[#F2F9F8] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#CBE4E5] bg-[#F4EFE1] p-1">
            <img
              src={guardian.image}
              alt={guardianName}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0B6870]">
              {hoveredStation
                ? `${hoveredStation.order}. ${hoveredStation.title}${hoveredStation.cefrOrTag ? ` · ${hoveredStation.cefrOrTag}` : ''}`
                : `${guardianName} · ${guardianRole}`}
            </p>
            <p className="text-sm font-medium text-[#1D3234] leading-snug">
              {hoveredStation ? hoveredStation.description : guardianGreeting}
            </p>
          </div>
        </div>

        {hoveredStation ? (
          <button
            type="button"
            onClick={() => onSelectStation(hoveredStation.id)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0F7E86] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0B636A] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
        ) : (
          hintLabel && (
            <span className="text-xs font-semibold text-[#0B6870] whitespace-nowrap shrink-0">
              {hintLabel}
            </span>
          )
        )}
      </div>
    </div>
  );
};
