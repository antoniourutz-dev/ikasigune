/**
 * Lightweight Euskara daily-challenge helpers.
 *
 * Kept free of the vocabulary and grammar banks so the campus home can show
 * today's mission without bundling the whole Euskara content.
 */

export const EUSKARA_DAILY_XP = 55;

export function createSeededRng(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const EUSKARA_DAILY_TITLES = [
  {
    eu: 'Gaurko Euskara Erronka',
    es: 'Reto Diario de Euskera',
    en: 'Daily Basque Challenge',
  },
  {
    eu: 'Hitz eta Esaldi Txinparta',
    es: 'Chispa de Palabras y Frases',
    en: 'Words & Sentences Spark',
  },
  {
    eu: 'Eguneko Bidaia Euskaraz',
    es: 'Viaje Diario en Euskera',
    en: 'Daily Journey in Basque',
  },
  {
    eu: '4 Urratseko Entrenamendua',
    es: 'Entrenamiento Exprés en 4 Pasos',
    en: '4-Step Basque Warmup',
  },
];

export const EUSKARA_DAILY_COPY = {
  descEu: '4 ariketa labur (hiztegia, deklinabidea, aditza eta esaldia) zure bolada pizteko.',
  descEs: '4 retos cortos (vocabulario, declinación, verbo y frase) para mantener viva tu racha.',
  descEn: '4 quick steps (vocabulary, declension, verb, and sentence) to keep your streak alive.',
} as const;

export interface EuskaraDailyHeadline {
  titleEu: string;
  titleEs: string;
  titleEn: string;
  descEu: string;
  descEs: string;
  descEn: string;
  rewardXp: number;
}

/**
 * Same title the full daily challenge picks for this date (its first RNG draw),
 * without building the exercise rounds.
 */
export function getEuskaraDailyHeadline(dateKey: string): EuskaraDailyHeadline {
  const rng = createSeededRng(`euskara-gunea-daily:${dateKey}`);
  const titleObj = EUSKARA_DAILY_TITLES[Math.floor(rng() * EUSKARA_DAILY_TITLES.length)];
  return {
    titleEu: titleObj.eu,
    titleEs: titleObj.es,
    titleEn: titleObj.en,
    ...EUSKARA_DAILY_COPY,
    rewardXp: EUSKARA_DAILY_XP,
  };
}
