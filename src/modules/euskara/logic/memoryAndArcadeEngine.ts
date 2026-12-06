import {
  ADVANCED_VERB_DRILLS,
  BERRIDAZKETA_ITEMS,
  BERTSO_CHALLENGES,
  C1_IDIOMS_AND_SYNONYMS,
  CONNECTOR_CHALLENGES,
} from '../data/c1AndWorldsContent';
import { DECLENSION_CHALLENGES, VERB_DRILLS } from '../data/grammarAndReadings';
import { VOCABULARY_BANK } from '../data/vocabulary';
import type {
  BerridazketaItem,
  BertsoChallenge,
  C1IdiomItem,
  ConnectorChallenge,
  EuskaraLevelId,
  SupportLanguage,
  VerbDrill,
} from '../types';
import { shuffleArray } from './euskaraEngine';
import { buildCatalogGameRounds, catalogPresentation } from './catalogGameAdapter';
import type { CatalogPracticeItem } from './hitzbiraCatalogTypes';

export interface MemoryCard {
  cardId: string;
  pairId: string;
  side: 'eu' | 'target';
  text: string;
  speakEu: string;
  hintNote: string;
}

export interface TximistaPrompt {
  id: string;
  tag: string;
  promptEu: string;
  hintText: string;
  correctOption: string;
  options: [string, string, string, string];
  isC1?: boolean;
  catalogItem?:CatalogPracticeItem;
}

/**
 * Builds a balanced 2*pairCount deck for Azokako Bikoteak (Memory Card Match).
 * Each pair has one Basque card ('eu') and one translated card ('target') in ES/EN (or example gloss in EU).
 */
export function buildMemoryDeck(
  level: EuskaraLevelId | 'all',
  lang: SupportLanguage,
  pairCount = 6,
  rng: () => number = Math.random
): MemoryCard[] {
  const pool =
    level === 'all'
      ? VOCABULARY_BANK
      : VOCABULARY_BANK.filter((v) => v.level === level);
  const effective = pool.length >= pairCount ? pool : VOCABULARY_BANK;
  const chosen = shuffleArray(effective, rng).slice(0, pairCount);

  const cards: MemoryCard[] = [];
  for (const entry of chosen) {
    cards.push({
      cardId: `${entry.id}-eu`,
      pairId: entry.id,
      side: 'eu',
      text: entry.eu,
      speakEu: entry.eu,
      hintNote: entry.exampleEu,
    });
    const targetText =
      lang === 'en' ? entry.en : lang === 'es' ? entry.es : `${entry.es} · ${entry.category}`;
    cards.push({
      cardId: `${entry.id}-target`,
      pairId: entry.id,
      side: 'target',
      text: targetText,
      speakEu: entry.eu,
      hintNote: lang === 'en' ? entry.exampleEn : entry.exampleEs,
    });
  }

  return shuffleArray(cards, rng);
}

/**
 * Combo multiplier curve for the 60-second Tximista Arcade sprint.
 */
export function computeComboMultiplier(streak: number): 1 | 2 | 3 | 4 {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

/**
 * Generates a fresh rapid-fire prompt mixing declensions, verbs, B2 connectors, and C1 idioms/rewrites.
 */
export function buildTximistaPrompt(
  lang: SupportLanguage,
  rng: () => number = Math.random,
  excludeIds: ReadonlySet<string> = new Set(),
  catalogPilot = false
): TximistaPrompt {
  const bucket = Math.floor(rng() * 4);
  if (catalogPilot && (bucket===0||bucket===1)) {
    const rounds = buildCatalogGameRounds('plaza',bucket===0?'declension':'aux',excludeIds.size+1,{allowPilot:true,rng,contextual:true});
    const round = rounds.find(r=>!excludeIds.has(r.item.id));
    if (round) {
      const view=catalogPresentation(round.item,lang);
      return {id:round.item.id,tag:round.item.kind==='declension'?round.item.promptParts[0]:round.item.label,
        promptEu:view.sentenceBefore+'_____'+view.sentenceAfter,hintText:view.hint,
        correctOption:round.item.answer,options:round.options,isC1:false,catalogItem:round.item};
    }
  }

  if (bucket === 0) {
    const pool = DECLENSION_CHALLENGES.filter((c) => !excludeIds.has(c.id));
    const item =
      (pool.length > 0 ? pool : DECLENSION_CHALLENGES)[
        Math.floor(rng() * (pool.length > 0 ? pool.length : DECLENSION_CHALLENGES.length))
      ];
    return {
      id: item.id,
      tag: item.caseLabel,
      promptEu: `${item.sentenceBefore}_____${item.sentenceAfter}`,
      hintText: lang === 'en' ? item.translationEn : item.translationEs,
      correctOption: item.correctForm,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    };
  }

  if (bucket === 1) {
    const pool = VERB_DRILLS.filter((v) => !excludeIds.has(v.id));
    const item =
      (pool.length > 0 ? pool : VERB_DRILLS)[
        Math.floor(rng() * (pool.length > 0 ? pool.length : VERB_DRILLS.length))
      ];
    return {
      id: item.id,
      tag: item.verbGroup.replace(/\s*\(C1\)$/,''),
      promptEu: `${item.sentenceBefore}_____${item.sentenceAfter}`,
      hintText: lang === 'en' ? item.translationEn : item.translationEs,
      correctOption: item.correctForm,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
      isC1: item.level === 'maisuak',
    };
  }

  if (bucket === 2) {
    const pool = CONNECTOR_CHALLENGES.filter((c) => !excludeIds.has(c.id));
    const item =
      (pool.length > 0 ? pool : CONNECTOR_CHALLENGES)[
        Math.floor(rng() * (pool.length > 0 ? pool.length : CONNECTOR_CHALLENGES.length))
      ];
    return {
      id: item.id,
      tag: lang === 'en' ? item.relationEn : lang === 'es' ? item.relationEs : item.relationEu,
      promptEu: `${item.sentenceBefore}_____${item.sentenceAfter}`,
      hintText: lang === 'en' ? item.translationEn : item.translationEs,
      correctOption: item.correctConnector,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
      isC1: item.level === 'maisuak',
    };
  }

  const pool = C1_IDIOMS_AND_SYNONYMS.filter((i) => !excludeIds.has(i.id));
  const item =
    (pool.length > 0 ? pool : C1_IDIOMS_AND_SYNONYMS)[
      Math.floor(rng() * (pool.length > 0 ? pool.length : C1_IDIOMS_AND_SYNONYMS.length))
    ];
  return {
    id: item.id,
    tag: item.kind === 'esapidea' ? 'Esapidea' : 'Sinonimoa',
    promptEu: `«${item.expressionEu}» — Zer esan nahi du?`,
    hintText: item.contextEu,
    correctOption: item.correctMeaningEu,
    options: shuffleArray(item.optionsEu, rng) as [string, string, string, string],
    isC1: true,
  };
}

export function buildBertsoRounds(
  count = 5,
  rng: () => number = Math.random
): BertsoChallenge[] {
  return shuffleArray(BERTSO_CHALLENGES, rng)
    .slice(0, Math.min(count, BERTSO_CHALLENGES.length))
    .map((item) => ({
      ...item,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    }));
}

export function buildConnectorRounds(
  count = 6,
  rng: () => number = Math.random
): ConnectorChallenge[] {
  return shuffleArray(CONNECTOR_CHALLENGES, rng)
    .slice(0, Math.min(count, CONNECTOR_CHALLENGES.length))
    .map((item) => ({
      ...item,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    }));
}

export function buildBerridazketaRounds(
  count = 6,
  rng: () => number = Math.random
): BerridazketaItem[] {
  return shuffleArray(BERRIDAZKETA_ITEMS, rng)
    .slice(0, Math.min(count, BERRIDAZKETA_ITEMS.length))
    .map((item) => ({
      ...item,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    }));
}

export function buildIdiomTowerRounds(
  count = 8,
  rng: () => number = Math.random
): C1IdiomItem[] {
  return shuffleArray(C1_IDIOMS_AND_SYNONYMS, rng)
    .slice(0, Math.min(count, C1_IDIOMS_AND_SYNONYMS.length))
    .map((item) => ({
      ...item,
      optionsEu: shuffleArray(item.optionsEu, rng) as [string, string, string, string],
    }));
}

export function buildC1VerbRounds(
  count = 6,
  rng: () => number = Math.random
): VerbDrill[] {
  const c1Pool = ADVANCED_VERB_DRILLS.filter(
    (v) =>
      v.verbGroup === 'BALDINTZA (C1)' ||
      v.verbGroup === 'AHALERA (C1)' ||
      v.verbGroup === 'SUBJUNTIBOA (C1)' ||
      v.verbGroup === 'NOR-NORI-NORK'
  );
  return shuffleArray(c1Pool, rng)
    .slice(0, Math.min(count, c1Pool.length))
    .map((item) => ({
      ...item,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    }));
}
