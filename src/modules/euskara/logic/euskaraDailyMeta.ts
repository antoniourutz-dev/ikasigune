import { createSeededRng } from '../../../campus/dateUtils';

export const EUSKARA_DAILY_XP = 55;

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
] as const;

export interface EuskaraDailyMeta {
  dateKey: string;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  descEu: string;
  descEs: string;
  descEn: string;
  rewardXp: number;
}

/**
 * Lightweight daily challenge metadata for the Campus Shell without pulling
 * Euskara vocabulary, readings, and C1 content banks (~613 KB).
 */
export function getEuskaraDailyMeta(dateKey: string): EuskaraDailyMeta {
  const rng = createSeededRng(`euskara-gunea-daily:${dateKey}`);
  const titleObj = EUSKARA_DAILY_TITLES[Math.floor(rng() * EUSKARA_DAILY_TITLES.length)];
  return {
    dateKey,
    titleEu: titleObj.eu,
    titleEs: titleObj.es,
    titleEn: titleObj.en,
    descEu: '4 ariketa labur (hiztegia, deklinabidea, aditza eta esaldia) zure bolada pizteko.',
    descEs: '4 retos cortos (vocabulario, declinación, verbo y frase) para mantener viva tu racha.',
    descEn: '4 quick steps (vocabulary, declension, verb, and sentence) to keep your streak alive.',
    rewardXp: EUSKARA_DAILY_XP,
  };
}
