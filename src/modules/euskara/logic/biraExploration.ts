/** New objectives reuse the same level-scoped catalog as Bira's games.
 * "Unobserved" means new to this tutor, not necessarily unknown to the learner. */
import { gamePool } from './catalogGameAdapter';
import { contextFor } from './catalogContexts';
import { normalizeTutor, prerequisiteItems, skillId, type TutorState } from './biraTutor';
import type { EuskaraLevelId, EuskaraWorldId } from '../types';
import type { CatalogPracticeItem } from './hitzbiraCatalogTypes';
const worlds:Record<EuskaraLevelId,EuskaraWorldId>={hasiberriak:'kostaldea',esploratzaileak:'basoa',bidelariak:'basoa',adituak:'plaza',maisuak:'gailurra'};
const cache=new Map<EuskaraLevelId,CatalogPracticeItem[]>();
function pool(level:EuskaraLevelId){
 const existing=cache.get(level);if(existing)return existing;
 const world=worlds[level];if(!world)return [];
 const options={allowPilot:true,level};
 const items=[...gamePool(world,'declension',options),...gamePool(world,'aux',options)];
 cache.set(level,items);return items;
}
export function biraExploreItem(level:EuskaraLevelId,id:string|undefined){
 return id?pool(level).find(i=>i.id===id):undefined;
}
export function nextBiraExplore(level:EuskaraLevelId,tutor:TutorState,day:string){
 const rows=normalizeTutor(tutor).entries.filter(e=>e.lastDay<=day);
 const observed=new Map(rows.map(e=>[e.id,e]));
 const counts=new Map<string,number>();
 const items=pool(level);
 for(const i of items)if(observed.has(i.id))counts.set(skillId(i),(counts.get(skillId(i))??0)+1);
 const choices=items.filter(i=>!observed.has(i.id));
 const knownBase=(i:CatalogPracticeItem)=>prerequisiteItems(i).every(p=>{const e=observed.get(p.id);return e&&e.stage>=2&&e.dueDay>day;});
 // Prefer an unobserved form whose known bases are adequate; otherwise offer a
 // scoped introductory check, not a claim that the prerequisite is mastered.
 const ready=choices.filter(knownBase);
 return (ready.length?ready:choices).sort((a,b)=>(counts.get(skillId(a))??0)-(counts.get(skillId(b))??0)||Number(!!contextFor(b))-Number(!!contextFor(a))||a.id.localeCompare(b.id))[0];
}
