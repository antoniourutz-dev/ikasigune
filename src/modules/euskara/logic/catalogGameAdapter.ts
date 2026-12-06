import { buildChoiceRounds } from './catalogChoiceCore.js';
import { contextFor, contextPriority, contextParts, filledContext } from './catalogContexts';
import { checkCatalogAnswer, getWorldPracticePool, normalizeAnswer, findAuxiliary, VERB_SYSTEMS } from './hitzbiraCatalog';
import type { CatalogPracticeItem, VerbMode } from './hitzbiraCatalogTypes';
import type { EuskaraLevelId, EuskaraWorldId, SupportLanguage, VerbDrill } from '../types';

export type CatalogGameKind = 'declension' | 'aux';
export type CatalogGameRound = {item: CatalogPracticeItem; options: [string,string,string,string]};
type Options = {allowPilot?:boolean; level?:EuskaraLevelId; rng?:()=>number; contextual?:boolean};

const declLabels = {
  sg: ['mugatu singularra','singular determinado','definite singular'],
  pl: ['mugatu plurala','plural determinado','definite plural'],
  ind: ['mugagabea','indeterminado','indefinite'],
  fixed: ['forma berezia','forma especial','special form'],
} as const;

export function catalogPrompt(item: CatalogPracticeItem, lang: SupportLanguage): string {
  if (item.kind !== 'declension') return [item.label,...item.promptParts].join(' · ');
  const d=declLabels[item.promptParts[1] as keyof typeof declLabels];
  const i=lang==='eu'?0:lang==='es'?1:2;
  return [item.label,item.promptParts[0],d?.[i]??item.promptParts[1]].join(' · ');
}

export function catalogHint(item: CatalogPracticeItem, lang: SupportLanguage): string {
  const hint = item.kind==='declension'
    ? ['Aukeratu kasu eta mugaketa horri dagokion forma.','Elige la forma del caso y la determinación indicados.','Choose the form for the stated case and determination.']
    : ['Aukeratu aditz-sistema, modua eta pertsonak kontuan hartuta.','Elige la forma del sistema, modo y personas indicados.','Choose the form for the stated system, mood and persons.'];
  return hint[lang==='eu'?0:lang==='es'?1:2];
}

export function catalogFeedback(item: CatalogPracticeItem, lang: SupportLanguage): string {
  const label=lang==='eu'?'Forma':lang==='es'?'Forma registrada':'Recorded form';
  const variants=lang==='eu'?'Aldaerak':lang==='es'?'Variantes admitidas':'Accepted variants';
  return catalogPrompt(item,lang)+' → '+label+': '+item.answer
    +(item.variants.length?' · '+variants+': '+item.variants.join(' / '):'');
}

export function catalogPresentation(item:CatalogPracticeItem,lang:SupportLanguage) {
  const context=contextFor(item);
  const [sentenceBefore,sentenceAfter]=context?contextParts(item,context):[catalogPrompt(item,lang)+' → ',''];
  return {sentenceBefore,sentenceAfter,fullSentence:context?filledContext(item,context):item.answer,
    hint:context?catalogPrompt(item,lang):catalogHint(item,lang),context};
}

function auxRow(item: CatalogPracticeItem) {
  return item.kind==='aux'?findAuxiliary(item.id.slice(4)):undefined;
}

export function gamePool(world: EuskaraWorldId,kind: CatalogGameKind, options:Options={}): CatalogPracticeItem[] {
  const pool=getWorldPracticePool(world,kind,options);
  if (world==='kostaldea' && kind==='declension') {
    // Limit early vocabulary to concrete noun paradigms, never invent a suffix.
    return pool.filter(i=>['etxe','mendi','liburu','lagun','txakur','herri','iturri','itsaso','zubi','bide','baso','eskola','argi','lorategi','kale','zuhaitz','mahai'].includes(i.label));
  }
  if (kind!=='aux') return pool;
  return pool.filter(i=>{
    const row=auxRow(i);
    if (!row) return false;
    if (world==='gailurra') return row.m>=2 && row.m<=9;
    if (world!=='basoa') return true;
    if (options.level==='hasiberriak') return row.m===0 && (row.s===0||(row.s===2&&['hura','haiek'].includes(row.roles[0])));
    if (options.level==='esploratzaileak') return row.m===0;
    return row.m===0||row.m===1;
  });
}

export function buildCatalogGameRounds(world:EuskaraWorldId,kind:CatalogGameKind,count=6,options:Options={}): CatalogGameRound[] {
  const rng=options.rng??Math.random;
  const pool=gamePool(world,kind,options);
  const priority=options.contextual?(item:CatalogPracticeItem)=>contextPriority(item,world):undefined;
  if (world==='gailurra'&&kind==='aux'&&count>=3) {
    // Mix conditional, potential and subjunctive instead of letting one mode dominate.
    const groups: VerbMode[][]=[[2,3,4],[5,6,7],[8,9]];
    const selected=groups.flatMap((modes,index)=>buildChoiceRounds(pool.filter(i=>modes.includes(auxRow(i)!.m)),
      Math.floor(count/3)+(index<count%3?1:0),rng,normalizeAnswer,checkCatalogAnswer,priority));
    const ids=new Set(selected.map(r=>r.item.id));
    if (selected.length<count) selected.push(...buildChoiceRounds(pool.filter(i=>!ids.has(i.id)),count-selected.length,rng,normalizeAnswer,checkCatalogAnswer,priority));
    // Interleave all three families.
    const shuffled=[...selected];
    for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
    return shuffled;
  }
  return buildChoiceRounds(pool,count,rng,normalizeAnswer,checkCatalogAnswer,priority);
}

export type PilotVerbDrill = VerbDrill & {catalogItem: CatalogPracticeItem};
export function buildCatalogSummitRounds(count=6, options:Options={}): PilotVerbDrill[] {
  return buildCatalogGameRounds('gailurra','aux',count,options).map(({item,options:answers})=>{
    const row=auxRow(item)!;
    const view=options.contextual?catalogPresentation(item,'eu'):undefined;
    const group:VerbDrill['verbGroup']=row.m<=4?'BALDINTZA (C1)':row.m<=7?'AHALERA (C1)':'SUBJUNTIBOA (C1)';
    return {id:item.id,level:'maisuak',verbGroup:group,subjectPronoun:view?.context?catalogPrompt(item,'eu'):VERB_SYSTEMS[row.s],
      sentenceBefore:view?.sentenceBefore??catalogPrompt(item,'eu')+' → ',sentenceAfter:view?.sentenceAfter??'',
      correctForm:item.answer,options:answers,
      translationEs:catalogHint(item,'es'),translationEn:catalogHint(item,'en'),
      tipEu:catalogFeedback(item,'eu'),tipEs:catalogFeedback(item,'es'),tipEn:catalogFeedback(item,'en'),catalogItem:item};
  });
}
