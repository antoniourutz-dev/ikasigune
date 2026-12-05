import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Gamepad2,
  Map as MapIcon,
  Orbit,
  Play,
  Sparkles,
  Star,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  AdventureChapterId,
  AdventureWorldId,
  getAdventureChaptersByWorld,
} from '../../game/adventureEngine';
import { AgeTrackId } from '../../math/curriculum';
import { StudentProgress } from '../../math/progressStore';
import { getCompanionById } from '../../math/stageTheme';
import { ArcadeView } from '../ArcadeView';
import { KiboAvatar } from '../KiboAvatar';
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
import { srcSetFor } from '../../../../assets/images';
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
    solvedCount: number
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
  const [mapImgFailed, setMapImgFailed] = useState<Record<string, boolean>>({});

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

  const worldCompanion = getCompanionById(
    activeWorld === 'exploradores'
      ? 'kibo-mini'
      : activeWorld === 'constructores'
      ? 'kibo-taller'
      : 'kibo-pro'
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
  const mapSrc = isOrbital
    ? ADVENTURE_ASSETS.orbitalMap
    : isCitadel
    ? ADVENTURE_ASSETS.citadelMap
    : ADVENTURE_ASSETS.islandMap;
  const mapAlt = isOrbital
    ? 'Mapa ilustrado de La Estación Orbital con 6 videojuegos para 14–16 años: Cañón Parabólico, Láser de Pitágoras, Reactor de Sistemas, Órbita de Probabilidad, Esclusa Booleana y Forja de Polinomios'
    : isCitadel
    ? 'Mapa ilustrado de La Ciudadela del Taller con 6 videojuegos: Ascensor de Enteros, Balanza, Circuito PEMDAS, Observatorio, Bóveda de Primos y Radar de Coordenadas'
    : 'Mapa ilustrado de la Isla de los Números con 6 videojuegos: Puente de Tablas, Laberinto, Pociones, Faro, Mercado de Inventos y Taller de Simetrías';

  const handleToggleSoundDirect = () => {
    onToggleSound?.(!progress.soundEnabled);
  };

  return (
    <div
      className={
        activeChapterId
          ? 'max-w-6xl mx-auto px-2.5 sm:px-6 py-3 sm:py-6'
          : 'max-w-6xl mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8'
      }
    >
      {/* Top Mode & Age-World Switcher */}
      {!activeChapterId && (
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div
                className={`inline-flex items-center gap-2 text-xs font-bold ${
                  activeTab === 'constructores'
                    ? 'text-[#0F766E]'
                    : activeTab === 'estrategas' || activeTab === 'relampago'
                    ? 'text-[#2563EB]'
                    : 'text-[#C2410C]'
                }`}
              >
                <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                <span>18 videojuegos educativos 2D · 6 por cada etapa de edad</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                {activeTab === 'exploradores'
                  ? 'La Isla de los Números con Ku'
                  : activeTab === 'constructores'
                  ? 'La Ciudadela del Taller con Ku'
                  : activeTab === 'estrategas'
                  ? 'La Estación Orbital con Ku'
                  : 'Desafío Relámpago'}
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl">
                {activeTab === 'exploradores'
                  ? '6 videojuegos 2D para Exploradores (8–10 años): salta puentes de tablas, busca tesoros, mezcla pociones, enciende el faro, da el cambio exacto en el mercado y crea vidrieras simétricas.'
                  : activeTab === 'constructores'
                  ? '6 videojuegos 2D para Constructores (11–13 años): pilota el ascensor de enteros, equilibra ecuaciones, enciende circuitos PEMDAS, calibra proporciones, abre la bóveda de primos y rastrea coordenadas.'
                  : activeTab === 'estrategas'
                  ? '6 videojuegos 2D de precisión para Estrategas (14–16 años): lanza sondas parabólicas, dispara láseres con Pitágoras, sincroniza sistemas 2×2, domina la probabilidad cuántica, abre esclusas booleanas y forja identidades notables.'
                  : 'Entrena tu cálculo rápido y precisión en sesiones cortas para Exploradores, Constructores y Estrategas.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveTab(activeTab === 'relampago' ? activeWorld : 'relampago')
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors self-start shrink-0 whitespace-nowrap ${
                activeTab === 'relampago'
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-[#2563EB] hover:text-[#2563EB]'
              }`}
            >
              <Zap className="w-4 h-4" aria-hidden="true" />
              {activeTab === 'relampago' ? 'Volver a los Mundos 2D' : 'Desafío Relámpago'}
            </button>
          </div>

          {/* Unmistakable 3-World Selector Cards (8-10, 11-13 & 14-16) */}
          <div
            role="tablist"
            aria-label="Elegir mundo de videojuegos por edad"
            className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'exploradores'}
              onClick={() => handleSelectWorld('exploradores')}
              className={`text-left rounded-2xl p-3.5 flex items-center gap-3.5 transition-all bg-white ${
                activeTab === 'exploradores'
                  ? 'border-2 border-[#C2410C] shadow-sm ring-2 ring-orange-100'
                  : 'border border-slate-200 hover:border-orange-300'
              }`}
            >
              <img
                src={ADVENTURE_ASSETS.islandMap}
                srcSet={srcSetFor(ADVENTURE_ASSETS.islandMap)}
                sizes="(min-width: 768px) 33vw, 100vw"
                alt="Vista previa de La Isla de los Números (8–10 años)"
                referrerPolicy="no-referrer"
                className="w-20 h-16 rounded-xl object-cover shrink-0 border border-amber-200"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C2410C]">
                    <MapIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    8–10 años
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-700 tabular-nums flex items-center gap-0.5">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-400" aria-hidden="true" />
                    {exploradoresStars}/{exploradoresChapters.length * 3}
                  </span>
                </div>
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                  La Isla ({exploradoresChapters.length} juegos)
                </div>
                <div className="text-[11px] text-slate-600 line-clamp-1">
                  Puente · Laberinto · Pociones · Faro · Mercado · Simetrías
                </div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'constructores'}
              onClick={() => handleSelectWorld('constructores')}
              className={`text-left rounded-2xl p-3.5 flex items-center gap-3.5 transition-all bg-white ${
                activeTab === 'constructores'
                  ? 'border-2 border-[#0F766E] shadow-sm ring-2 ring-teal-100'
                  : 'border border-slate-200 hover:border-teal-300'
              }`}
            >
              <img
                src={ADVENTURE_ASSETS.citadelMap}
                srcSet={srcSetFor(ADVENTURE_ASSETS.citadelMap)}
                sizes="(min-width: 768px) 33vw, 100vw"
                alt="Vista previa de La Ciudadela del Taller (11–13 años)"
                referrerPolicy="no-referrer"
                className="w-20 h-16 rounded-xl object-cover shrink-0 border border-teal-200"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F766E]">
                    <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    11–13 años
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-700 tabular-nums flex items-center gap-0.5">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-400" aria-hidden="true" />
                    {constructoresStars}/{constructoresChapters.length * 3}
                  </span>
                </div>
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                  La Ciudadela ({constructoresChapters.length} juegos)
                </div>
                <div className="text-[11px] text-slate-600 line-clamp-1">
                  Ascensor · Balanza · PEMDAS · Observatorio · Primos · Radar
                </div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'estrategas'}
              onClick={() => handleSelectWorld('estrategas')}
              className={`text-left rounded-2xl p-3.5 flex items-center gap-3.5 transition-all bg-white ${
                activeTab === 'estrategas'
                  ? 'border-2 border-[#2563EB] shadow-sm ring-2 ring-blue-100'
                  : 'border border-slate-200 hover:border-blue-300'
              }`}
            >
              <img
                src={ADVENTURE_ASSETS.orbitalMap}
                srcSet={srcSetFor(ADVENTURE_ASSETS.orbitalMap)}
                sizes="(min-width: 768px) 33vw, 100vw"
                alt="Vista previa de La Estación Orbital (14–16 años)"
                referrerPolicy="no-referrer"
                className="w-20 h-16 rounded-xl object-cover shrink-0 border border-blue-200"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB]">
                    <Orbit className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    14–16 años
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-700 tabular-nums flex items-center gap-0.5">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-400" aria-hidden="true" />
                    {estrategasStars}/{estrategasChapters.length * 3}
                  </span>
                </div>
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                  Estación Orbital ({estrategasChapters.length} juegos)
                </div>
                <div className="text-[11px] text-slate-600 line-clamp-1">
                  Parábola · Pitágoras · Sistemas · Azar · Lógica · Forja
                </div>
              </div>
            </button>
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
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('puente-tablas', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'laberinto-tesoro' && (
        <MazeTreasureGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('laberinto-tesoro', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'fabrica-pociones' && (
        <PotionFactoryGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('fabrica-pociones', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'faro-isla' && (
        <LighthouseBeaconGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('faro-isla', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'mercado-inventos' && (
        <MarketChangeGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('mercado-inventos', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'taller-simetrias' && (
        <SymmetryMosaicGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('taller-simetrias', stars, xp, solved)
          }
        />
      )}

      {/* World 2 Active Games (Constructores 11-13) */}
      {activeChapterId === 'ascensor-enteros' && (
        <IntegerElevatorGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('ascensor-enteros', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'balanza-ecuaciones' && (
        <AlgebraBalanceGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('balanza-ecuaciones', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'circuito-pemdas' && (
        <PemdasCircuitGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('circuito-pemdas', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'observatorio-proporciones' && (
        <ProportionObservatoryGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('observatorio-proporciones', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'boveda-primos' && (
        <PrimeVaultGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('boveda-primos', stars, xp, solved)
          }
        />
      )}
      {activeChapterId === 'radar-coordenadas' && (
        <CartesianRadarGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={onToggleSound}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp, solved) =>
            onCompleteAdventure('radar-coordenadas', stars, xp, solved)
          }
        />
      )}

      {/* World 3 Active Games (Estrategas 14-16) */}
      {activeChapterId === 'canon-parabolico' && (
        <ParabolicCannonGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp) =>
            onCompleteAdventure('canon-parabolico', stars, xp, 6)
          }
        />
      )}
      {activeChapterId === 'laser-pitagoras' && (
        <PythagorasLaserGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp) =>
            onCompleteAdventure('laser-pitagoras', stars, xp, 6)
          }
        />
      )}
      {activeChapterId === 'reactor-sistemas' && (
        <SystemsReactorGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp) =>
            onCompleteAdventure('reactor-sistemas', stars, xp, 6)
          }
        />
      )}
      {activeChapterId === 'orbita-probabilidad' && (
        <ProbabilityOrbitGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp) =>
            onCompleteAdventure('orbita-probabilidad', stars, xp, 6)
          }
        />
      )}
      {activeChapterId === 'esclusa-logica' && (
        <BooleanAirlockGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp) =>
            onCompleteAdventure('esclusa-logica', stars, xp, 6)
          }
        />
      )}
      {activeChapterId === 'forja-identidades' && (
        <PolynomialForgeGame
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSoundDirect}
          onBackToMap={() => setActiveChapterId(null)}
          onComplete={(stars, xp) =>
            onCompleteAdventure('forja-identidades', stars, xp, 6)
          }
        />
      )}

      {/* Interactive World Map + Chapter Launch Cards */}
      {!activeChapterId && activeTab !== 'relampago' && (
        <div className="space-y-8">
          {/* Companion Strip + World Star Counter */}
          <section
            className={`rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
              isOrbital
                ? 'bg-blue-50/70 border border-blue-200'
                : isCitadel
                ? 'bg-teal-50/70 border border-teal-200'
                : 'bg-[#FFF9F0] border-2 border-[#EEDFC8]'
            }`}
          >
            <div className="flex items-center gap-4">
              <KiboAvatar
                companionId={worldCompanion.id}
                mood={worldStars >= 6 ? 'celebrate' : 'happy'}
                accessoryId={progress.kiboAccessoryId}
                size="md"
                surfaceBgClass={
                  isOrbital ? 'bg-blue-50' : isCitadel ? 'bg-teal-50' : 'bg-amber-50'
                }
              />
              <div className="space-y-1">
                <div
                  className={`flex items-center gap-2 text-xs font-bold ${
                    isOrbital
                      ? 'text-[#2563EB]'
                      : isCitadel
                      ? 'text-[#0F766E]'
                      : 'text-[#C2410C]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {worldCompanion.stageName} ·{' '}
                    {isOrbital
                      ? 'Copiloto Orbital (14–16 años)'
                      : isCitadel
                      ? 'Compañero de Taller (11–13 años)'
                      : 'Compañero de Expedición (8–10 años)'}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed max-w-xl">
                  {worldStars === 0
                    ? isOrbital
                      ? '¡Bienvenido a La Estación Orbital! Los 6 sectores son simuladores interactivos en tiempo real: calibra parábolas, dispara láseres con Pitágoras, sincroniza sistemas 2×2, domina el azar, abre esclusas booleanas y forja polinomios.'
                      : isCitadel
                      ? '¡Bienvenido a la Ciudadela del Taller! Toca cualquier instalación del mapa para entrar a su videojuego 2D: cero prisas, lógica visual paso a paso y pistas técnicas si te atascas.'
                      : '¡Toca cualquier lugar del mapa o elige un capítulo debajo! No hay cronómetros que agobien: si fallas un paso, te doy un truco secreto y seguimos jugando.'
                    : `¡Llevas ${worldStars} de ${maxWorldStars} estrellas y ${completedWorldCount} de ${worldChapters.length} capítulos superados en ${isOrbital ? 'la Estación Orbital' : isCitadel ? 'la Ciudadela' : 'la Isla'}! ¿Cuál jugamos ahora?`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 bg-white border border-slate-200 rounded-xl px-4 py-3 self-stretch md:self-auto justify-between md:justify-end">
              <div className="space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500">
                  {isOrbital
                    ? 'Estrellas Órbita'
                    : isCitadel
                    ? 'Estrellas Ciudadela'
                    : 'Estrellas Isla'}
                </div>
                <div className="font-mono text-xl font-extrabold text-slate-900 tabular-nums flex items-center gap-1.5">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-400" aria-hidden="true" />
                  {worldStars} / {maxWorldStars}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
              <div className="space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500">Capítulos</div>
                <div className="font-mono text-xl font-extrabold text-[#047857] tabular-nums flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  {completedWorldCount}/{worldChapters.length}
                </div>
              </div>
            </div>
          </section>

          {/* Illustrated Interactive World Map with Landmark Pins */}
          <section
            aria-label={
              isOrbital
                ? 'Mapa interactivo de La Estación Orbital'
                : isCitadel
                ? 'Mapa interactivo de La Ciudadela del Taller'
                : 'Mapa interactivo de La Isla de los Números'
            }
            className={`bg-white rounded-2xl overflow-hidden shadow-xs ${
              isOrbital || isCitadel ? 'border border-slate-200' : 'border-2 border-[#EEDFC8]'
            }`}
          >
            <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
              {!mapImgFailed[activeWorld] ? (
                <img
                  src={mapSrc}
                  srcSet={srcSetFor(mapSrc)}
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  alt={mapAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setMapImgFailed((prev) => ({ ...prev, [activeWorld]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-100 via-sky-100 to-indigo-100 flex items-center justify-center">
                  <span className="font-display text-2xl font-bold text-slate-800">
                    {isOrbital
                      ? 'Mapa de La Estación Orbital'
                      : isCitadel
                      ? 'Mapa de La Ciudadela del Taller'
                      : 'Mapa de La Isla de los Números'}
                  </span>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/55 to-transparent"
              />

              {worldChapters.map((ch) => {
                const stars = progress.adventureStars[ch.id] ?? 0;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleLaunchChapter(ch.id)}
                    aria-label={`Jugar capítulo ${ch.order}: ${ch.title}`}
                    style={{ left: `${ch.pinX}%`, top: `${ch.pinY}%` }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white z-10"
                  >
                    <span
                      style={{ backgroundColor: ch.accentHex }}
                      className="w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full sm:rounded-xl text-white font-display text-xs sm:text-sm font-bold shadow-lg border-2 border-white flex items-center justify-center sm:gap-1.5 group-hover:scale-105 transition-transform whitespace-nowrap"
                    >
                      <span className="font-mono text-xs sm:text-[11px] sm:bg-black/20 sm:px-1.5 sm:py-0.5 rounded-md">
                        {ch.order}
                      </span>
                      <span className="hidden sm:inline">{ch.shortTitle}</span>
                    </span>
                    <span className="hidden sm:flex mt-1 px-2 py-0.5 rounded-full bg-slate-900/80 text-white items-center gap-0.5 shadow-sm">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3 h-3 ${
                            n <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-500 fill-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </button>
                );
              })}

              <div className="hidden sm:flex absolute bottom-3 left-4 right-4 items-center justify-between text-xs text-white/95 font-medium pointer-events-none">
                <span className="inline-flex items-center gap-1.5 bg-slate-900/65 backdrop-blur-xs px-3 py-1.5 rounded-xl">
                  <Compass className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  Toca cualquier punto numerado del mapa para abrir el videojuego
                </span>
              </div>
            </div>

            {/* Mobile Quick-Launch Strip below the map so every pin label + stars is legible on phones */}
            <div className="sm:hidden border-t border-slate-200 bg-[#FFFDF8] p-2.5">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {worldChapters.map((ch) => {
                  const stars = progress.adventureStars[ch.id] ?? 0;
                  return (
                    <button
                      key={`quick-${ch.id}`}
                      type="button"
                      onClick={() => handleLaunchChapter(ch.id)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs active:scale-[0.98]"
                    >
                      <span
                        style={{ backgroundColor: ch.accentHex }}
                        className="w-5 h-5 rounded-full text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0"
                      >
                        {ch.order}
                      </span>
                      <span>{ch.shortTitle}</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-mono text-amber-700 ml-0.5">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-400" aria-hidden="true" />
                        {stars}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Chapter Cards Grid */}
          <section
            aria-label={
              isOrbital
                ? 'Sectores jugables de La Estación Orbital'
                : isCitadel
                ? 'Capítulos jugables de La Ciudadela del Taller'
                : 'Capítulos jugables de La Isla de los Números'
            }
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {isOrbital
                    ? `Los ${worldChapters.length} videojuegos de la Estación Orbital (14–16 años)`
                    : isCitadel
                    ? `Los ${worldChapters.length} videojuegos de la Ciudadela (11–13 años)`
                    : `Los ${worldChapters.length} videojuegos de la Isla (8–10 años)`}
                </h2>
                <p className="text-sm text-slate-600">
                  Puedes jugarlos en orden del 1 al {worldChapters.length} o entrar directamente al reto que prefieras.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">
                Sin prisas · Ratón, táctil o teclado
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {worldChapters.map((ch) => {
                const stars = progress.adventureStars[ch.id] ?? 0;
                return (
                  <article
                    key={ch.id}
                    className={`bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all ${
                      isOrbital
                        ? 'border border-slate-200 hover:border-blue-400'
                        : isCitadel
                        ? 'border border-slate-200 hover:border-teal-400'
                        : 'border-2 border-[#EEDFC8] hover:border-amber-400'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <div
                            style={{ color: ch.accentHex }}
                            className="text-xs font-semibold"
                          >
                            Capítulo {ch.order} · {ch.gameType}
                          </div>
                          <h3 className="font-display text-xl font-bold text-slate-900">
                            {ch.title}
                          </h3>
                        </div>

                        <div
                          className="flex items-center gap-0.5 shrink-0 pt-1"
                          role="img"
                          aria-label={`${stars} de 3 estrellas`}
                        >
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-4 h-4 ${
                                n <= stars
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-200 fill-slate-100'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">{ch.storyIntro}</p>

                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 space-y-1 text-xs text-slate-700">
                        <div>
                          <strong className="text-slate-900">Aprenderás:</strong> {ch.skills}
                        </div>
                        <div>
                          <strong className="text-slate-900">Controles:</strong> {ch.controlsHint}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
                        +{ch.xpReward} XP · {ch.rewardTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleLaunchChapter(ch.id)}
                        style={{ backgroundColor: ch.accentHex }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white rounded-xl border-b-[3px] border-black/25 hover:brightness-105 active:border-b-0 active:translate-y-[2px] transition-all whitespace-nowrap shrink-0"
                      >
                        <Play className="w-4 h-4" aria-hidden="true" />
                        ¡Jugar videojuego!
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Cross-world quick switcher at bottom of chapter grid */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-500">
                  {isOrbital
                    ? 'Mundo 2 · 11–13 años'
                    : isCitadel
                    ? 'Mundo 3 · 14–16 años'
                    : 'Mundo 2 · 11–13 años'}
                </div>
                <div className="font-display text-base font-bold text-slate-900">
                  {isOrbital
                    ? '¿Quieres explorar los 6 videojuegos de La Ciudadela del Taller (11–13)?'
                    : isCitadel
                    ? '¿Listo para dar el salto a La Estación Orbital (14–16)?'
                    : '¿Listo para los 6 videojuegos de La Ciudadela del Taller (11–13)?'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleSelectWorld(
                    isOrbital ? 'constructores' : isCitadel ? 'estrategas' : 'constructores'
                  );
                  window.scrollTo({ top: 0, behavior: scrollBehavior() });
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
                  isOrbital
                    ? 'bg-[#0F766E] hover:bg-[#115E59]'
                    : isCitadel
                    ? 'bg-[#2563EB] hover:bg-[#1D4ED8]'
                    : 'bg-[#0F766E] hover:bg-[#115E59]'
                }`}
              >
                {isOrbital
                  ? 'Ir a La Ciudadela (11–13)'
                  : isCitadel
                  ? 'Ir a Estación Orbital (14–16)'
                  : 'Ir a La Ciudadela (11–13)'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
