import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Gamepad2,
  Mountain,
  Orbit,
  Play,
  Star,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  WorldScenarioStage,
  type AmbientSparkPoint,
} from '../../../../guardians/WorldScenarioStage';
import type { ScenarioStationKind } from '../../../../guardians/worldScenarioLogic';
import { KU_REGIONS } from '../../../../guardians/game-ui/gameThemeRegistry';
import {
  AdventureChapterId,
  AdventureWorldId,
  getAdventureChaptersByWorld,
} from '../../game/adventureEngine';
import { AgeTrackId } from '../../math/curriculum';
import { AdventureCompletionMetrics, StudentProgress } from '../../math/progressStore';
import { ArcadeView } from '../ArcadeView';
import { AlgebraBalanceGame } from './AlgebraBalanceGame';
import { BooleanAirlockGame } from './BooleanAirlockGame';
import { BridgeJumpGame } from './BridgeJumpGame';
import { CartesianRadarGame } from './CartesianRadarGame';
import { IntegerElevatorGame } from './IntegerElevatorGame';
import { LighthouseBeaconGame } from './LighthouseBeaconGame';
import { MarketChangeGame } from './MarketChangeGame';
import { MazeTreasureGame } from './MazeTreasureGame';
import { ParabolicCannonGame } from './ParabolicCannonGame';
import { PemdasCircuitGame } from './PemdasCircuitGame';
import { PolynomialForgeGame } from './PolynomialForgeGame';
import { PotionFactoryGame } from './PotionFactoryGame';
import { PrimeVaultGame } from './PrimeVaultGame';
import { ProbabilityOrbitGame } from './ProbabilityOrbitGame';
import { ProportionObservatoryGame } from './ProportionObservatoryGame';
import { PythagorasLaserGame } from './PythagorasLaserGame';
import { SymmetryMosaicGame } from './SymmetryMosaicGame';
import { SystemsReactorGame } from './SystemsReactorGame';
import { scrollBehavior } from '../../../../campus/motion';

interface AdventureHubViewProps {
  progress: StudentProgress;
  launchRequest?: {
    world?: AdventureWorldId;
    chapterId?: AdventureChapterId;
    nonce: number;
  } | null;
  onSelectTrack: (trackId: AgeTrackId) => void;
  onCompleteAdventure: (
    chapterId: AdventureChapterId,
    stars: 1 | 2 | 3,
    xpEarned: number,
    solvedCount: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
  onCompleteArcade: (
    trackId: AgeTrackId,
    score: number,
    correct: number,
    total: number
  ) => { isNewRecord: boolean; xpEarned: number };
  onToggleSound?: (enabled: boolean) => void;
  onActiveGameChange?: (playing: boolean) => void;
}

type HubTab = 'exploradores' | 'constructores' | 'estrategas' | 'relampago';

const CHAPTER_STATION_KIND: Record<AdventureChapterId, ScenarioStationKind> = {
  'puente-tablas': 'bridge',
  'taller-simetrias': 'crystal',
  'laberinto-tesoro': 'citadel',
  'mercado-inventos': 'market',
  'fabrica-pociones': 'conduit',
  'faro-isla': 'observatory',
  'ascensor-enteros': 'bridge',
  'balanza-ecuaciones': 'crystal',
  'boveda-primos': 'gears',
  'circuito-pemdas': 'courtyard',
  'radar-coordenadas': 'conduit',
  'observatorio-proporciones': 'observatory',
  'canon-parabolico': 'bridge',
  'laser-pitagoras': 'crystal',
  'esclusa-logica': 'gears',
  'forja-identidades': 'courtyard',
  'reactor-sistemas': 'conduit',
  'orbita-probabilidad': 'observatory',
};

const KU_REGION_AMBIENT: Record<AdventureWorldId, AmbientSparkPoint[]> = {
  exploradores: [
    { x: 31, y: 24, kind: 'crystal' },
    { x: 74, y: 58, kind: 'crystal' },
    { x: 86, y: 21, kind: 'beacon' },
  ],
  constructores: [
    { x: 30, y: 21, kind: 'crystal' },
    { x: 85, y: 54, kind: 'crystal' },
    { x: 82, y: 15, kind: 'beacon' },
  ],
  estrategas: [
    { x: 35, y: 25, kind: 'crystal' },
    { x: 78, y: 52, kind: 'crystal' },
    { x: 70, y: 15, kind: 'beacon' },
  ],
};

export function AdventureHubView({
  progress,
  launchRequest,
  onSelectTrack,
  onCompleteAdventure,
  onCompleteArcade,
  onToggleSound,
  onActiveGameChange,
}: AdventureHubViewProps) {
  const [activeTab, setActiveTab] = useState<HubTab>(() => {
    if (launchRequest?.world) return launchRequest.world;
    return progress.selectedTrack;
  });
  const [activeChapterId, setActiveChapterId] = useState<AdventureChapterId | null>(
    () => launchRequest?.chapterId ?? null
  );

  useEffect(() => {
    if (!launchRequest) return;
    if (launchRequest.world) {
      setActiveTab(launchRequest.world);
    }
    setActiveChapterId(launchRequest.chapterId ?? null);
  }, [launchRequest]);

  useEffect(() => {
    onActiveGameChange?.(activeChapterId !== null);
    return () => onActiveGameChange?.(false);
  }, [activeChapterId, onActiveGameChange]);

  const handleSelectWorld = (world: AdventureWorldId) => {
    setActiveTab(world);
    setActiveChapterId(null);
    onSelectTrack(world);
  };

  const activeWorld: AdventureWorldId =
    activeTab === 'constructores'
      ? 'constructores'
      : activeTab === 'estrategas'
        ? 'estrategas'
        : 'exploradores';
  const worldChapters = getAdventureChaptersByWorld(activeWorld);
  const exploradoresChapters = getAdventureChaptersByWorld('exploradores');
  const constructoresChapters = getAdventureChaptersByWorld('constructores');
  const estrategasChapters = getAdventureChaptersByWorld('estrategas');
  const exploradoresStars = exploradoresChapters.reduce(
    (acc, ch) => acc + (progress.adventureStars[ch.id] ?? 0),
    0
  );
  const constructoresStars = constructoresChapters.reduce(
    (acc, ch) => acc + (progress.adventureStars[ch.id] ?? 0),
    0
  );
  const estrategasStars = estrategasChapters.reduce(
    (acc, ch) => acc + (progress.adventureStars[ch.id] ?? 0),
    0
  );

  const worldStars = worldChapters.reduce(
    (acc, ch) => acc + (progress.adventureStars[ch.id] ?? 0),
    0
  );
  const maxWorldStars = worldChapters.length * 3;
  const completedWorldCount = worldChapters.filter(
    (ch) => (progress.adventureStars[ch.id] ?? 0) > 0
  ).length;

  const handleLaunchChapter = (id: AdventureChapterId) => {
    setActiveChapterId(id);
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  const isCitadel = activeWorld === 'constructores';
  const isOrbital = activeWorld === 'estrategas';

  const handleToggleSoundDirect = () => {
    onToggleSound?.(!progress.soundEnabled);
  };

  const activeRegion =
    KU_REGIONS.find((r) => r.id === activeWorld) ?? KU_REGIONS[0];

  const stageTitle = activeRegion.regionName;
  const stageTag = `${activeRegion.stageLabel} · ${activeRegion.ageOrientation}`;
  const stageTagline = activeRegion.tagline;

  const kuGreeting =
    worldStars === 0
      ? activeRegion.guardianGreeting
      : `Llevas ${worldStars} de ${maxWorldStars} estrellas y ${completedWorldCount} de ${worldChapters.length} enclaves superados en ${activeRegion.regionName}. ¿Cuál exploramos ahora?`;

  return (
    <div
      className={
        activeChapterId
          ? 'max-w-subject mx-auto px-2.5 sm:px-6 py-3 sm:py-6'
          : 'max-w-subject mx-auto px-3.5 sm:px-6 py-6 sm:py-8 space-y-5'
      }
    >
      {/* Compact Header & 3-Stage Age Selector */}
      {!activeChapterId && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="ku-adventure-heading flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCD9EA] bg-[#F0EFF6] text-[#4B456B]">
                <Mountain className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {activeTab === 'relampago'
                    ? 'Desafío Relámpago'
                    : 'Las montañas de la lógica · Aventuras 2D'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  18 videojuegos matemáticos interactivos · 6 enclaves por etapa de edad
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveTab(activeTab === 'relampago' ? activeWorld : 'relampago')
              }
              className={`inline-flex min-h-[40px] items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl border transition-colors self-start sm:self-auto shrink-0 whitespace-nowrap cursor-pointer ${
                activeTab === 'relampago'
                  ? 'bg-[#58527A] text-white border-[#58527A]'
                  : 'bg-white text-[#4B456B] border-[#DCD9EA] hover:bg-[#F0EFF6]'
              }`}
            >
              <Zap className="w-4 h-4" aria-hidden="true" />
              {activeTab === 'relampago' ? 'Volver al mapa de Ku' : 'Desafío Relámpago'}
            </button>
          </div>

          {/* 3 Distinct Sculpted Regions of Ku's World (Free access, friendly age orientation) */}
          <div
            role="tablist"
            aria-label="Elegir región del mundo matemático de Ku"
            className={activeTab === "relampago" ? "hidden" : "grid grid-cols-1 md:grid-cols-3 gap-3"}
          >
            {KU_REGIONS.map((region) => {
              const Icon =
                region.id === 'exploradores'
                  ? Compass
                  : region.id === 'constructores'
                    ? Wrench
                    : Orbit;
              const regionStars =
                region.id === 'exploradores'
                  ? exploradoresStars
                  : region.id === 'constructores'
                    ? constructoresStars
                    : estrategasStars;
              const regionMax =
                (region.id === 'exploradores'
                  ? exploradoresChapters.length
                  : region.id === 'constructores'
                    ? constructoresChapters.length
                    : estrategasChapters.length) * 3;
              const isSelected = activeTab === region.id;

              return (
                <button
                  key={region.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`math-world-tab-${region.id}`}
                  onClick={() => handleSelectWorld(region.id)}
                  className={`group flex items-center gap-3 rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#58527A] bg-[#F0EFF6] shadow-xs ring-1 ring-[#58527A]/25'
                      : 'border-stone-200 bg-white hover:border-[#B9B3D4] hover:bg-[#FAF9FD]'
                  }`}
                >
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200/80 bg-[#EDEAF5]">
                    <img
                      src={region.mapImage}
                      alt={`Vista de ${region.regionName}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4B456B] truncate">
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {region.stageLabel}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-500" aria-hidden="true" />
                        {regionStars}/{regionMax}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs sm:text-sm font-bold text-slate-900">
                      {region.regionName}
                    </p>
                    <p className="truncate text-[11px] text-slate-600">
                      {region.ageOrientation}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Desafío Relámpago */}
      {!activeChapterId && activeTab === 'relampago' && (
        <ArcadeView
          progress={progress}
          onSelectTrack={onSelectTrack}
          onCompleteArcade={onCompleteArcade}
        />
      )}

      {/* World 1 Active Games (Exploradores 8-10) */}
      {activeChapterId === 'puente-tablas' && (
        <BridgeJumpGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('puente-tablas', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'laberinto-tesoro' && (
        <MazeTreasureGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('laberinto-tesoro', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'fabrica-pociones' && (
        <PotionFactoryGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('fabrica-pociones', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'faro-isla' && (
        <LighthouseBeaconGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('faro-isla', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'mercado-inventos' && (
        <MarketChangeGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('mercado-inventos', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'taller-simetrias' && (
        <SymmetryMosaicGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('taller-simetrias', stars, xp, solved, metrics)
          }
        />
      )}

      {/* World 2 Active Games (Constructores 11-13) */}
      {activeChapterId === 'ascensor-enteros' && (
        <IntegerElevatorGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('ascensor-enteros', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'balanza-ecuaciones' && (
        <AlgebraBalanceGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('balanza-ecuaciones', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'circuito-pemdas' && (
        <PemdasCircuitGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('circuito-pemdas', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'observatorio-proporciones' && (
        <ProportionObservatoryGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('observatorio-proporciones', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'boveda-primos' && (
        <PrimeVaultGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('boveda-primos', stars, xp, solved, metrics)
          }
        />
      )}
      {activeChapterId === 'radar-coordenadas' && (
        <CartesianRadarGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved, metrics) =>
            onCompleteAdventure('radar-coordenadas', stars, xp, solved, metrics)
          }
        />
      )}

      {/* World 3 Active Games (Estrategas 14-16) */}
      {activeChapterId === 'canon-parabolico' && (
        <ParabolicCannonGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, metrics) =>
            onCompleteAdventure('canon-parabolico', stars, xp, metrics?.challengesCompleted ?? 6, metrics)
          }
        />
      )}
      {activeChapterId === 'laser-pitagoras' && (
        <PythagorasLaserGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, metrics) =>
            onCompleteAdventure('laser-pitagoras', stars, xp, metrics?.challengesCompleted ?? 6, metrics)
          }
        />
      )}
      {activeChapterId === 'reactor-sistemas' && (
        <SystemsReactorGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, metrics) =>
            onCompleteAdventure('reactor-sistemas', stars, xp, metrics?.challengesCompleted ?? 6, metrics)
          }
        />
      )}
      {activeChapterId === 'orbita-probabilidad' && (
        <ProbabilityOrbitGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, metrics) =>
            onCompleteAdventure('orbita-probabilidad', stars, xp, metrics?.challengesCompleted ?? 6, metrics)
          }
        />
      )}
      {activeChapterId === 'esclusa-logica' && (
        <BooleanAirlockGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, metrics) =>
            onCompleteAdventure('esclusa-logica', stars, xp, metrics?.challengesCompleted ?? 6, metrics)
          }
        />
      )}
      {activeChapterId === 'forja-identidades' && (
        <PolynomialForgeGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, metrics) =>
            onCompleteAdventure('forja-identidades', stars, xp, metrics?.challengesCompleted ?? 6, metrics)
          }
        />
      )}

      {/* Sculpted 3D Diorama Stage (Ku's Mountains of Logic) + Compact Chapter Launch Grid */}
      {!activeChapterId && activeTab !== 'relampago' && (
        <div className="space-y-5">
          <WorldScenarioStage
            worldTheme="matematicas"
            imageSrc={activeRegion.mapImage}
            imageAlt={`Diorama 3D de ${activeRegion.regionName} en el mundo matemático de Ku`}
            regionTitle={stageTitle}
            regionTag={stageTag}
            regionTagline={stageTagline}
            guardianId="ku"
            guardianName="Ku"
            guardianRole="Guardián de las matemáticas"
            guardianGreeting={kuGreeting}
            guardianCelebration={`¡Dominaste todas las estrellas de ${activeRegion.regionName}! Puedes explorar cualquiera de las otras regiones de Ku cuando quieras.`}
            ambientPoints={KU_REGION_AMBIENT[activeWorld]}
            showOrderBadge
            actionLabel="Jugar videojuego"
            hintLabel="Pulsa un enclave del mapa"
            stations={worldChapters.map((ch) => ({
              id: ch.id,
              order: ch.order,
              title: ch.shortTitle,
              subtitle: ch.title,
              kind: CHAPTER_STATION_KIND[ch.id],
              cefrOrTag: `${ch.ageLabel} · +${ch.xpReward} XP`,
              durationLabel: '~4 min',
              learningGoal: ch.skills,
              description: ch.storyIntro,
              mapX: ch.pinX,
              mapY: ch.pinY,
              stars: progress.adventureStars[ch.id] ?? 0,
              maxStars: 3,
              labelPlacement: ch.pinY < 42 ? 'top' : 'bottom',
            }))}
            onLaunchStation={(stationId) =>
              handleLaunchChapter(stationId as AdventureChapterId)
            }
          />

          {/* Compact Direct-Launch Strip for All 6 Games in This Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {worldChapters.map((ch) => {
              const stars = progress.adventureStars[ch.id] ?? 0;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleLaunchChapter(ch.id)}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white px-4 py-3 text-left transition hover:border-[#58527A]/60 hover:bg-[#F7F6FC] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#4B456B]">
                      {ch.order}. {ch.gameType} · +{ch.xpReward} XP
                    </p>
                    <p className="truncate text-sm font-bold text-slate-900">
                      {ch.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">{ch.skills}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold tabular-nums text-amber-700">
                      <Star
                        className={`h-3.5 w-3.5 ${
                          stars > 0 ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                      {stars}/3
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#58527A] text-white transition group-hover:bg-[#433E5F]">
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Discreet Next-Stage Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#DCD9EA] bg-[#F0EFF6]/75 px-4 py-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-800">
              <Gamepad2 className="h-4 w-4 shrink-0 text-[#58527A]" aria-hidden="true" />
              <span>
                {isOrbital
                  ? '¿Quieres volver a explorar La ciudadela geométrica (Constructores · 11–13 años)?'
                  : isCitadel
                    ? '¿Listo para adentrarte en Los dominios de la lógica (Estrategas · 14–16 años)?'
                    : '¿Listo para avanzar a La ciudadela geométrica (Constructores · 11–13 años)?'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                handleSelectWorld(
                  isOrbital ? 'constructores' : isCitadel ? 'estrategas' : 'constructores'
                );
                window.scrollTo({ top: 0, behavior: scrollBehavior() });
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#58527A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#433E5F] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>
                {isOrbital
                  ? 'Ir a La ciudadela geométrica'
                  : isCitadel
                    ? 'Ir a Los dominios de la lógica'
                    : 'Ir a La ciudadela geométrica'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
