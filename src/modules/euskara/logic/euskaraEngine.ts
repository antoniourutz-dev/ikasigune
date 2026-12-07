import {
  DECLENSION_CHALLENGES,
  SENTENCE_PUZZLES,
  VERB_DRILLS,
} from '../data/grammarAndReadings';
import { VOCABULARY_BANK } from '../data/vocabulary';
import type {
  BasqueCaseId,
  DeclensionChallenge,
  EuskaraLevelId,
  SentencePuzzle,
  VerbDrill,
  VocabCategoryId,
  VocabEntry,
} from '../types';

export const EUSKARA_DAILY_XP = 55;

export interface VocabQuizRound {
  entry: VocabEntry;
  options: VocabEntry[];
  direction: 'eu-to-target' | 'target-to-eu';
}

export interface InflectedWordResult {
  stem: string;
  caseId: BasqueCaseId;
  suffix: string;
  form: string;
  questionEu: string;
  meaningEs: string;
  meaningEn: string;
  ruleEs: string;
  ruleEn: string;
}

export interface EuskaraDailyStep {
  stepNumber: 1 | 2 | 3 | 4;
  kind: 'vocab' | 'declension' | 'verb' | 'sentence';
  vocabRound?: VocabQuizRound;
  declension?: DeclensionChallenge;
  verb?: VerbDrill;
  sentence?: SentencePuzzle;
}

export interface EuskaraDailySet {
  dateKey: string;
  titleEu: string;
  titleEs: string;
  titleEn: string;
  descEu: string;
  descEs: string;
  descEn: string;
  rewardXp: number;
  steps: [EuskaraDailyStep, EuskaraDailyStep, EuskaraDailyStep, EuskaraDailyStep];
}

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

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles sentence tokens while guaranteeing the scrambled order differs
 * from the solved order whenever possible.
 */
export function shuffleSentenceTokens(
  tokens: readonly string[],
  rng: () => number = Math.random
): string[] {
  if (tokens.length <= 1) return [...tokens];
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = shuffleArray(tokens, rng);
    if (candidate.some((tok, idx) => tok !== tokens[idx])) {
      return candidate;
    }
  }
  return [...tokens.slice(1), tokens[0]];
}

export function evaluateSentenceOrder(
  selected: readonly string[],
  expected: readonly string[]
): boolean {
  if (selected.length !== expected.length) return false;
  return expected.every((tok, idx) => selected[idx] === tok);
}

/** Social sessions may include review at lower levels, never content above the chosen ceiling. */
export function atOrBelowBiraLevel<T extends {level:EuskaraLevelId}>(items:readonly T[],level:EuskaraLevelId|'all'):T[]{
 const order:EuskaraLevelId[]=['hasiberriak','esploratzaileak','bidelariak','adituak','maisuak'];
 return level==='all'?[...items]:items.filter(item=>order.indexOf(item.level)<=order.indexOf(level));
}

/** Seeded shuffle within each level, prioritizing the requested level before review. */
export function prioritizedBiraPool<T extends {level:EuskaraLevelId}>(items:readonly T[],level:EuskaraLevelId|'all',rng:()=>number=Math.random):T[]{
 const order:EuskaraLevelId[]=['maisuak','adituak','bidelariak','esploratzaileak','hasiberriak'];
 const eligible=atOrBelowBiraLevel(items,level);
 return level==='all'?shuffleArray(eligible,rng):order.flatMap(l=>shuffleArray(eligible.filter(item=>item.level===l),rng));
}

export function buildVocabQuizRounds(params: {
  category?: VocabCategoryId | 'all';
  level?: EuskaraLevelId | 'all';
  count?: number;
  rng?: () => number;
  strictLevel?: boolean;
}): VocabQuizRound[] {
  const { category = 'all', level = 'all', count = 6, rng = Math.random,strictLevel=false } = params;

  let pool = VOCABULARY_BANK.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (level !== 'all' && (strictLevel?atOrBelowBiraLevel([item],level).length===0:item.level !== level)) return false;
    return true;
  });

  if (!strictLevel&&pool.length < 4) {
    pool = VOCABULARY_BANK.filter((item) =>
      category !== 'all' ? item.category === category : true
    );
  }
  if (!strictLevel&&pool.length < 4) {
    pool = [...VOCABULARY_BANK];
  }

  const eligible=strictLevel?atOrBelowBiraLevel(VOCABULARY_BANK,level):VOCABULARY_BANK;
  const chosen = (strictLevel?prioritizedBiraPool(pool,level,rng):shuffleArray(pool,rng)).slice(0,Math.min(count,pool.length));
  return chosen.map((entry, idx) => {
    const sameCategoryDistractors = eligible.filter(
      (candidate) => candidate.id !== entry.id && candidate.category === entry.category
    );
    const otherDistractors = eligible.filter(
      (candidate) => candidate.id !== entry.id && candidate.category !== entry.category
    );
    const distractorPool = [
      ...shuffleArray(sameCategoryDistractors, rng).slice(0, strictLevel?undefined:3),
      ...shuffleArray(otherDistractors, rng),
    ];
    const distinct=[entry];
    if(strictLevel)for(const candidate of distractorPool){
      if(distinct.length===4)break;
      if(distinct.every(v=>v.id!==candidate.id&&v.eu!==candidate.eu&&v.es!==candidate.es&&v.en!==candidate.en))distinct.push(candidate);
    }
    const distractors = strictLevel?distinct.slice(1):distractorPool.slice(0, 3);
    const options = shuffleArray([entry, ...distractors], rng);
    const direction: 'eu-to-target' | 'target-to-eu' =
      idx % 2 === 0 ? 'eu-to-target' : 'target-to-eu';

    return { entry, options, direction };
  });
}

export function buildSentenceRounds(
  level: EuskaraLevelId | 'all',
  count = 5,
  rng: () => number = Math.random,
  strictLevel=false
): SentencePuzzle[] {
  const pool =
    level === 'all'
      ? SENTENCE_PUZZLES
      : SENTENCE_PUZZLES.filter((p) => p.level === level);
  const effective = strictLevel?atOrBelowBiraLevel(SENTENCE_PUZZLES,level):pool.length > 0 ? pool : SENTENCE_PUZZLES;
  return (strictLevel?prioritizedBiraPool(effective,level,rng):shuffleArray(effective,rng)).slice(0, Math.min(count, effective.length));
}

export function buildDeclensionRounds(
  level: EuskaraLevelId | 'all',
  count = 6,
  rng: () => number = Math.random,
  strictLevel=false
): DeclensionChallenge[] {
  const pool =
    level === 'all'
      ? DECLENSION_CHALLENGES
      : DECLENSION_CHALLENGES.filter((c) => c.level === level);
  const effective = strictLevel?atOrBelowBiraLevel(DECLENSION_CHALLENGES,level):pool.length >= 4 ? pool : DECLENSION_CHALLENGES;
  return (strictLevel?prioritizedBiraPool(effective,level,rng):shuffleArray(effective,rng))
    .slice(0, Math.min(count, effective.length))
    .map((item) => ({
      ...item,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    }));
}

export function buildVerbRounds(
  level: EuskaraLevelId | 'all',
  count = 6,
  rng: () => number = Math.random,
  strictLevel=false
): VerbDrill[] {
  const pool =
    level === 'all' ? VERB_DRILLS : VERB_DRILLS.filter((v) => v.level === level);
  const effective = strictLevel?atOrBelowBiraLevel(VERB_DRILLS,level):pool.length >= 4 ? pool : VERB_DRILLS;
  return (strictLevel?prioritizedBiraPool(effective,level,rng):shuffleArray(effective,rng))
    .slice(0, Math.min(count, effective.length))
    .map((item) => ({
      ...item,
      options: shuffleArray(item.options, rng) as [string, string, string, string],
    }));
}

export interface WorkshopNounStem {
  stem: string;
  es: string;
  en: string;
  endsInVowel: boolean;
  endsInOrganicA?: boolean;
  /** True for animate nouns (bizidunak), which take -(a)rengan/-(a)rengana/-(a)rengandik in locative cases */
  animate?: boolean;
}

export const WORKSHOP_NOUN_STEMS: WorkshopNounStem[] = [
  { stem: 'etxe', es: 'casa', en: 'house', endsInVowel: true },
  { stem: 'mendi', es: 'montaña', en: 'mountain', endsInVowel: true },
  { stem: 'eskola', es: 'escuela', en: 'school', endsInVowel: true, endsInOrganicA: true },
  { stem: 'baso', es: 'bosque', en: 'forest', endsInVowel: true },
  { stem: 'herri', es: 'pueblo', en: 'town', endsInVowel: true },
  { stem: 'zuhaitz', es: 'árbol', en: 'tree', endsInVowel: false },
  { stem: 'tren', es: 'tren', en: 'train', endsInVowel: false },
  { stem: 'lagun', es: 'amigo/a', en: 'friend', endsInVowel: false, animate: true },
];

/**
 * Pure Basque singular declension composer (Euskara Batua morphophonology)
 * for the interactive Deklinabide-Tailerra workshop.
 */
export function inflectBasqueNoun(
  noun: WorkshopNounStem,
  caseId: BasqueCaseId
): InflectedWordResult {
  const { stem, es, en, endsInVowel, endsInOrganicA, animate } = noun;

  switch (caseId) {
    case 'nor': {
      const suffix = endsInOrganicA ? '(−a)' : '-a';
      const form = endsInOrganicA ? stem : `${stem}a`;
      return {
        stem,
        caseId,
        suffix,
        form,
        questionEu: 'Nor / Zer?',
        meaningEs: `el / la ${es}`,
        meaningEn: `the ${en}`,
        ruleEs: endsInOrganicA
          ? 'La raíz ya termina en -a orgánica; no duplica la vocal.'
          : 'El artículo determinado singular se pega al final con -a.',
        ruleEn: endsInOrganicA
          ? 'The stem already ends in organic -a; it does not double.'
          : 'The singular definite article attaches as -a.',
      };
    }
    case 'nork': {
      const suffix = endsInOrganicA ? '-k' : '-ak';
      const form = endsInOrganicA ? `${stem}k` : `${stem}ak`;
      return {
        stem,
        caseId,
        suffix,
        form,
        questionEu: 'Nork? (Egilea)',
        meaningEs: `el / la ${es} (sujeto transitivo)`,
        meaningEn: `the ${en} (ergative subject)`,
        ruleEs: 'Marca al sujeto que realiza una acción sobre un objeto (NOR-NORK).',
        ruleEn: 'Marks the agent performing an action on a direct object (NOR-NORK).',
      };
    }
    case 'non': {
      if (animate) {
        const suffix = endsInOrganicA ? '-rengan' : '-arengan';
        const form = endsInOrganicA ? `${stem}rengan` : `${stem}arengan`;
        return {
          stem,
          caseId,
          suffix,
          form,
          questionEu: 'Norengan? (Biziduna)',
          meaningEs: `en el / la ${es}`,
          meaningEn: `in / on the ${en}`,
          ruleEs: 'Con seres vivos (bizidunak) el locativo usa NORENGAN (-arengan / -rengan), nunca -ean.',
          ruleEn: 'Animate nouns (bizidunak) take NORENGAN (-arengan / -rengan) instead of -ean.',
        };
      }
      const suffix = endsInOrganicA ? '-n' : endsInVowel ? '-an' : '-ean';
      const form = endsInOrganicA ? `${stem}n` : endsInVowel ? `${stem}an` : `${stem}ean`;
      return {
        stem,
        caseId,
        suffix,
        form,
        questionEu: 'Non?',
        meaningEs: `en el / la ${es}`,
        meaningEn: `in / at the ${en}`,
        ruleEs: endsInVowel
          ? 'Tras vocal el caso NON añade -an (o -n si acaba en -a).'
          : 'Tras consonante se añade -e- de unión: -ean.',
        ruleEn: endsInVowel
          ? 'After a vowel, locative NON adds -an (or -n after -a).'
          : 'After a consonant, an epenthetic -e- connects it: -ean.',
      };
    }
    case 'nora': {
      if (animate) {
        const suffix = endsInOrganicA ? '-rengana' : '-arengana';
        const form = endsInOrganicA ? `${stem}rengana` : `${stem}arengana`;
        return {
          stem,
          caseId,
          suffix,
          form,
          questionEu: 'Norengana? (Biziduna)',
          meaningEs: `hacia / a donde el / la ${es}`,
          meaningEn: `to / towards the ${en}`,
          ruleEs: 'Con seres vivos (bizidunak) la dirección usa NORENGANA (-arengana / -rengana), nunca -era.',
          ruleEn: 'Animate nouns (bizidunak) take NORENGANA (-arengana / -rengana) instead of -era.',
        };
      }
      const suffix = endsInVowel ? '-ra' : '-era';
      const form = endsInVowel ? `${stem}ra` : `${stem}era`;
      return {
        stem,
        caseId,
        suffix,
        form,
        questionEu: 'Nora?',
        meaningEs: `a / hacia el / la ${es}`,
        meaningEn: `to / towards the ${en}`,
        ruleEs: endsInVowel
          ? 'Tras vocal indica dirección/destino añadiendo -ra.'
          : 'Tras consonante intercala -e- de unión: -era.',
        ruleEn: endsInVowel
          ? 'After a vowel, destination adds -ra.'
          : 'After a consonant, an epenthetic -e- links it: -era.',
      };
    }
    case 'nondik': {
      if (animate) {
        const suffix = endsInOrganicA ? '-rengandik' : '-arengandik';
        const form = endsInOrganicA ? `${stem}rengandik` : `${stem}arengandik`;
        return {
          stem,
          caseId,
          suffix,
          form,
          questionEu: 'Norengandik? (Biziduna)',
          meaningEs: `desde / de parte de el / la ${es}`,
          meaningEn: `from the ${en}`,
          ruleEs: 'Con seres vivos (bizidunak) el origen usa NORENGANDIK (-arengandik / -rengandik), nunca -etik.',
          ruleEn: 'Animate nouns (bizidunak) take NORENGANDIK (-arengandik / -rengandik) instead of -etik.',
        };
      }
      const suffix = endsInVowel ? '-tik' : '-etik';
      const form = endsInVowel ? `${stem}tik` : `${stem}etik`;
      return {
        stem,
        caseId,
        suffix,
        form,
        questionEu: 'Nondik?',
        meaningEs: `desde el / la ${es}`,
        meaningEn: `from the ${en}`,
        ruleEs: endsInVowel
          ? 'Indica origen o procedencia añadiendo -tik tras vocal.'
          : 'Tras consonante intercala -e- de unión: -etik.',
        ruleEn: endsInVowel
          ? 'Expresses origin ("from") with -tik after a vowel.'
          : 'After a consonant, adds epenthetic -e-: -etik.',
      };
    }
    case 'norekin': {
      const suffix = endsInOrganicA ? '-rekin' : '-arekin';
      const form = endsInOrganicA ? `${stem}rekin` : `${stem}arekin`;
      return {
        stem,
        caseId,
        suffix,
        form,
        questionEu: 'Norekin / Zerekin?',
        meaningEs: `con el / la ${es}`,
        meaningEn: `with the ${en}`,
        ruleEs: 'Indica compañía o instrumento en singular (-arekin / -rekin).',
        ruleEn: 'Expresses accompaniment or instrument in singular (-arekin / -rekin).',
      };
    }
  }
}

const DAILY_TITLES = [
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

/**
 * Deterministic daily 4-step challenge (vocab + declension + verb + sentence)
 * consistent across reloads for a given calendar date key (YYYY-MM-DD).
 */
export function generateEuskaraDailyChallenge(dateKey: string): EuskaraDailySet {
  const rng = createSeededRng(`euskara-gunea-daily:${dateKey}`);
  const titleObj = DAILY_TITLES[Math.floor(rng() * DAILY_TITLES.length)];
  const vocabRound = buildVocabQuizRounds({ count: 1, rng })[0];
  const declension = buildDeclensionRounds('all', 1, rng)[0];
  const verb = buildVerbRounds('all', 1, rng)[0];
  const sentence = buildSentenceRounds('all', 1, rng)[0];

  return {
    dateKey,
    titleEu: titleObj.eu,
    titleEs: titleObj.es,
    titleEn: titleObj.en,
    descEu: '4 ariketa labur (hiztegia, deklinabidea, aditza eta esaldia) zure bolada pizteko.',
    descEs: '4 retos cortos (vocabulario, declinación, verbo y frase) para mantener viva tu racha.',
    descEn: '4 quick steps (vocabulary, declension, verb, and sentence) to keep your streak alive.',
    rewardXp: EUSKARA_DAILY_XP,
    steps: [
      { stepNumber: 1, kind: 'vocab', vocabRound },
      { stepNumber: 2, kind: 'declension', declension },
      { stepNumber: 3, kind: 'verb', verb },
      { stepNumber: 4, kind: 'sentence', sentence },
    ],
  };
}
