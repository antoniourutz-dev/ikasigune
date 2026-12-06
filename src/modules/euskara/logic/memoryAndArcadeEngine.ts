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
import { shuffleArray,atOrBelowBiraLevel,prioritizedBiraPool } from './euskaraEngine';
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
  rng: () => number = Math.random,
  strictLevel=false
): MemoryCard[] {
  const pool =
    level === 'all'
      ? VOCABULARY_BANK
      : VOCABULARY_BANK.filter((v) => v.level === level);
  const effective = strictLevel?atOrBelowBiraLevel(VOCABULARY_BANK,level):pool.length >= pairCount ? pool : VOCABULARY_BANK;
  const chosen:typeof VOCABULARY_BANK=[];
  if(strictLevel){
    for(const entry of prioritizedBiraPool(effective,level,rng)){
      if(chosen.length>=pairCount)break;
      if(chosen.every(v=>v.eu!==entry.eu&&(lang==='en'?v.en!==entry.en:v.es!==entry.es)))chosen.push(entry);
    }
  }else chosen.push(...shuffleArray(effective,rng).slice(0,pairCount));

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
  catalogPilot = false,
  level?:EuskaraLevelId
): TximistaPrompt {
  const declensions=level?atOrBelowBiraLevel(DECLENSION_CHALLENGES,level):DECLENSION_CHALLENGES;
  const verbs=level?atOrBelowBiraLevel([...VERB_DRILLS,...ADVANCED_VERB_DRILLS],level):VERB_DRILLS;
  const connectors=level?atOrBelowBiraLevel(CONNECTOR_CHALLENGES,level):CONNECTOR_CHALLENGES;
  const idioms=level?(level==='maisuak'?atOrBelowBiraLevel(C1_IDIOMS_AND_SYNONYMS,level):[]):C1_IDIOMS_AND_SYNONYMS;
  const pools=[declensions,verbs,connectors,idioms];
  const order:EuskaraLevelId[]=['maisuak','adituak','bidelariak','esploratzaileak','hasiberriak'];
  const unseen=pools.flat().filter(x=>!excludeIds.has(x.id));
  const preferred=level?order.find(l=>(unseen.length?unseen:pools.flat()).some(x=>x.level===l)):undefined;
  const buckets=pools.map((p,i)=>p.some(x=>(!preferred||x.level===preferred)&&(!unseen.length||!excludeIds.has(x.id)))?i:-1).filter(i=>i>=0);
  const bucket = level?buckets[Math.floor(rng()*buckets.length)]:Math.floor(rng() * 4);
  const strictPool=<T extends {id:string;level:EuskaraLevelId},>(p:readonly T[]):T[]=>level?p.filter(x=>(!preferred||x.level===preferred)&&(!unseen.length||!excludeIds.has(x.id))):[...p];
  if (catalogPilot && !level && (bucket===0||bucket===1)) {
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
    const pool = level?strictPool(declensions):declensions.filter((c) => !excludeIds.has(c.id));
    const item =
      (pool.length > 0 ? pool : declensions)[
        Math.floor(rng() * (pool.length > 0 ? pool.length : declensions.length))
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
    const pool = level?strictPool(verbs):verbs.filter((v) => !excludeIds.has(v.id));
    const item =
      (pool.length > 0 ? pool : verbs)[
        Math.floor(rng() * (pool.length > 0 ? pool.length : verbs.length))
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
    const pool = level?strictPool(connectors):connectors.filter((c) => !excludeIds.has(c.id));
    const item =
      (pool.length > 0 ? pool : connectors)[
        Math.floor(rng() * (pool.length > 0 ? pool.length : connectors.length))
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

  const pool = level?strictPool(idioms):idioms.filter((i) => !excludeIds.has(i.id));
  const item =
    (pool.length > 0 ? pool : idioms)[
      Math.floor(rng() * (pool.length > 0 ? pool.length : idioms.length))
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
  rng: () => number = Math.random,
  level?:EuskaraLevelId
): BertsoChallenge[] {
  const pool=level?atOrBelowBiraLevel(BERTSO_CHALLENGES,level):BERTSO_CHALLENGES;
  return (level?prioritizedBiraPool(pool,level,rng):shuffleArray(pool,rng))
    .slice(0, Math.min(count, pool.length))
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
