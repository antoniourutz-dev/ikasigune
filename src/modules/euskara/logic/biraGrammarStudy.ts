import { BIRA_LAB } from '../data/biraLab';
import { libraryReadings } from './biraLibrary';
import type { GrammarDetail } from '../data/biraGrammarDetails';
export function grammarResources(id:string){
 return {exercises:BIRA_LAB.filter(e=>e.cardId===id),readings:libraryReadings().filter(r=>r.grammarIds.includes(id))};
}
export function checkGrammarPractice(detail:GrammarDetail,selected:number|null){
 return Number.isInteger(selected)&&selected!==null&&selected>=0&&selected<detail.practice.options.length?selected===detail.practice.correct:null;
}
