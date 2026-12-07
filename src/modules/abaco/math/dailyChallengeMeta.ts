import type { AgeTrackId } from './curriculum';
import { createSeededRng, getTodayDateKey } from '../../../campus/dateUtils';

export const DAILY_CHALLENGE_XP = 45;

const DAILY_TITLES: Record<AgeTrackId, string[]> = {
  exploradores: [
    'Expedición Exprés de Hoy',
    'Entrenamiento de Chispa con Ku',
    'Triple Reto de la Isla',
    'Misión Relámpago de Explorador',
  ],
  constructores: [
    'Circuito Diario del Taller',
    'Calibración de Ingenio (3 pasos)',
    'Triple Reto de la Ciudadela',
    'Desafío de Taller con Ku',
  ],
  estrategas: [
    'Serie Diaria de Precisión',
    'Calentamiento Estratégico (3 retos)',
    'Circuito Breve de Lógica y Cálculo',
    'Reto Diario del Laboratorio',
  ],
};

export interface DailyChallengeMeta {
  dateKey: string;
  trackId: AgeTrackId;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
}

/**
 * Lightweight daily challenge metadata for the Campus Home & Student Panel
 * without importing problemGenerator.ts or curriculum generators.
 */
export function getAbacoDailyChallengeMeta(
  trackId: AgeTrackId,
  dateKey: string = getTodayDateKey()
): DailyChallengeMeta {
  const rng = createSeededRng(`abaco-vivo-daily-meta:${dateKey}:${trackId}`);
  const titles = DAILY_TITLES[trackId] ?? DAILY_TITLES.exploradores;
  const title = titles[Math.floor(rng() * titles.length)];
  return {
    dateKey,
    trackId,
    title,
    subtitle: '3 retos cortos en menos de 3 minutos para mantener encendida tu racha diaria.',
    estimatedMinutes: 3,
    xpReward: DAILY_CHALLENGE_XP,
  };
}

/**
 * Lightweight adventure chapter titles so progressStore.ts never pulls adventureEngine.ts into Campus Home.
 */
export const ADVENTURE_CHAPTER_TITLES: Record<string, string> = {
  'puente-tablas': 'El Puente de las Tablas',
  'taller-simetrias': 'El Taller de Simetrías',
  'laberinto-tesoro': 'El Laberinto del Tesoro',
  'mercado-inventos': 'El Mercado de los Inventos',
  'fabrica-pociones': 'La Fábrica de Pociones',
  'faro-isla': 'El Guardián del Faro',
  'ascensor-enteros': 'El Ascensor de los Enteros',
  'balanza-ecuaciones': 'La Balanza de Ecuaciones',
  'boveda-primos': 'La Bóveda de los Primos',
  'circuito-pemdas': 'El Circuito PEMDAS',
  'radar-coordenadas': 'El Radar de Coordenadas',
  'observatorio-proporciones': 'El Observatorio de Proporciones',
  'canon-parabolico': 'El Cañón Parabólico',
  'laser-pitagoras': 'El Láser de Pitágoras',
  'esclusa-logica': 'La Esclusa Booleana',
  'forja-identidades': 'La Forja de Polinomios',
  'reactor-sistemas': 'El Reactor de Sistemas',
  'orbita-probabilidad': 'Órbita de Probabilidad',
};
