import { CONTEXT_01 } from '../data/hitzbiraContext01.generated';
import { CONTEXT_23 } from '../data/hitzbiraContext23.generated';
import { CONTEXT_45 } from '../data/hitzbiraContext45.generated';
import { CONTEXT_67 } from '../data/hitzbiraContext67.generated';
import { CONTEXT_89 } from '../data/hitzbiraContext89.generated';
import { CONTEXT_10_TRINKO } from '../data/hitzbiraContext10Trinko.generated';
import { DECLENSION_CHALLENGES } from '../data/grammarAndReadings';
import { auxiliaryPractice, checkCatalogAnswer, findAuxiliary, getDeclension, normalizeAnswer, SYNTHETIC_FORMS, syntheticPractice, CATALOG_PROVENANCE } from './hitzbiraCatalog';
import type { CatalogPracticeItem, Determination, VerbMode } from './hitzbiraCatalogTypes';
import type { EuskaraWorldId } from '../types';

export type ContextTemplate = {
  id:string; template:string; theme:string|null; origin:string|null; review:string|null;
  sourcePath:string; sourceForm:string;
};
export const SOURCE_CONTEXTS: readonly ContextTemplate[] = [
  ...CONTEXT_01,...CONTEXT_23,...CONTEXT_45,...CONTEXT_67,...CONTEXT_89,...CONTEXT_10_TRINKO,
];
const sourceContexts=new Map(SOURCE_CONTEXTS.map(c=>[c.id,c]));
const syntheticById=new Map(SYNTHETIC_FORMS.map(r=>[r.id,r]));
export function resolveCatalogItem(id:string):CatalogPracticeItem|undefined {
  if(id.startsWith('aux:')){const r=findAuxiliary(id.slice(4));return r?auxiliaryPractice(r):undefined;}
  if(id.startsWith('synthetic:')){const r=syntheticById.get(id.slice(10));return r?syntheticPractice(r):undefined;}
  if(id.startsWith('decl:')){
    const parts=id.split(':');if(parts.length!==4||!['sg','pl','ind','fixed'].includes(parts[3]))return undefined;
    try{return getDeclension(decodeURIComponent(parts[1]),parts[2],parts[3] as Determination);}catch{return undefined;}
  }
  return undefined;
}

/** Contextual noun examples: retain existing IkasiGune sentences only when the exact
 * case, model and a single determination match the shared catalog. No old distractors. */
const nominalContexts=new Map<string,ContextTemplate>();
for(const d of DECLENSION_CHALLENGES){
  const matches=(['sg','pl','ind','fixed'] as const).flatMap(det=>{
    const item=getDeclension(d.stem,d.caseId.toUpperCase(),det);
    return item&&normalizeAnswer(item.answer)===normalizeAnswer(d.correctForm)?[item]:[];
  });
  if(matches.length!==1)continue;
  const item=matches[0];
  const template=d.sentenceBefore+'____'+d.sentenceAfter;
  if(template.split('____').length!==2)continue;
  nominalContexts.set(item.id,{id:item.id,template,theme:null,origin:'IkasiGune · '+d.id,review:'pilot_unreviewed',sourcePath:'src/modules/euskara/data/grammarAndReadings.ts#'+d.id,sourceForm:d.correctForm});
}
export const MATCHED_NOMINAL_CONTEXT_COUNT=nominalContexts.size;

export function contextFor(item:CatalogPracticeItem):ContextTemplate|undefined {
  const c=sourceContexts.get(item.id)??nominalContexts.get(item.id);
  if(!c||c.template.split('____').length!==2||normalizeAnswer(c.sourceForm)!==normalizeAnswer(item.answer))return undefined;
  return c;
}
export function filledContext(item:CatalogPracticeItem,context:ContextTemplate):string {
  // At sentence start, respect orthographic capitalization without changing the catalog.
  const [before,after]=context.template.split('____');
  const answer=before.trim()?item.answer:item.answer.charAt(0).toLocaleUpperCase('eu')+item.answer.slice(1);
  return before+answer+after;
}
export function contextParts(item:CatalogPracticeItem,context:ContextTemplate):[string,string] {
  const [before,after]=context.template.split('____');
  return [before,after];
}
const themes:Record<EuskaraWorldId,RegExp>={
  kostaldea:/itsas|portu|kaia|ontzi|hondartz|arrain|zubi|azoka/i,
  basoa:/baso|mendi|erreka|zuhaitz|bide|txori|baserri|lorategi|natura/i,
  plaza:/plaza|herri|lagun|kultura|jai|musika|eskola|liburu|azoka|jolas/i,
  gailurra:/mendi|gailur|erronka|azter|ikas|helburu|proiektu|aukera/i,
};
export function contextPriority(item:CatalogPracticeItem,world:EuskaraWorldId):number {
  const c=contextFor(item);
  return !c?0:themes[world].test(c.template)?2:1;
}

export type TransformPair={from:CatalogPracticeItem;to:CatalogPracticeItem};
/** Form transformation only, not a purported rewrite of a complete sentence. */
export function transformationFor(target:CatalogPracticeItem):TransformPair|undefined {
  let candidates:CatalogPracticeItem[]=[];
  if(target.kind==='aux'){
    const row=findAuxiliary(target.id.slice(4));if(!row)return;
    const related:Partial<Record<VerbMode,VerbMode[]>>={0:[1],1:[0],3:[4],4:[3],5:[6,7],6:[5,7],7:[5,6],8:[9],9:[8]};
    candidates=(related[row.m]??[]).flatMap(m=>{
      const r=findAuxiliary([row.s,m,...row.roles].join('|'));return r?[auxiliaryPractice(r)]:[];
    });
  }else if(target.kind==='declension'){
    candidates=(['sg','pl','ind'] as const).flatMap(det=>{
      if(det===target.promptParts[1])return [];
      const r=getDeclension(target.label,target.promptParts[0],det);return r?[r]:[];
    });
  }else{
    const row=syntheticById.get(target.id.slice(10));if(!row)return;
    candidates=SYNTHETIC_FORMS.filter(r=>r.lemma===row.lemma&&r.person===row.person&&r.obj===row.obj&&r.mode!==row.mode).map(syntheticPractice);
  }
  const from=candidates.find(r=>!checkCatalogAnswer(target,r.answer)&&!checkCatalogAnswer(r,target.answer));
  return from?{from,to:target}:undefined;
}

/** A reconstruction activity explicitly tests recalling the displayed model, not
 * the validity of arbitrary Basque constituent order. */
export function constructionFor(item:CatalogPracticeItem):string[]|undefined {
  const c=contextFor(item);if(!c)return;
  const [before,after]=contextParts(item,c);
  const a=before.trim().split(/\s+/).filter(Boolean);
  const b=after.trim().split(/\s+/).filter(Boolean);
  // Keep punctuation attached, including punctuation immediately after the gap.
  const gap=before.trim()?item.answer:item.answer.charAt(0).toLocaleUpperCase('eu')+item.answer.slice(1);
  if(b.length&&/^[.,:;!?]+$/.test(b[0])){a.push(gap+b.shift());}else{a.push(gap);}
  const words=[...a,...b];if(words.length<3||words.length>16)return;
  const chunks:string[]=[];
  for(let i=0;i<words.length;i+=Math.ceil(words.length/5))chunks.push(words.slice(i,i+Math.ceil(words.length/5)).join(' '));
  if(chunks.length<3||new Set(chunks).size<3)return;
  // Normalize only whitespace introduced by tokenization. Disallow altered models.
  if(normalizeAnswer(chunks.join(' ').replace(/\s+([.,:;!?])/g,'$1'))!==normalizeAnswer(filledContext(item,c)))return;
  return chunks;
}
export const CONTEXT_SOURCE_COMMIT=CATALOG_PROVENANCE.sourceCommit;
