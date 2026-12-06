import { BIRA_LAB, getLabExercise, type LabExercise, type LabTopic } from '../data/biraLab';
import { normalizeExerciseAnswer } from '../data/biraEnrichment';
export type LabAnswer=string|string[]|Record<string,string>;
export type LabEvaluation={correct:boolean;parts:{id:string;correct:boolean}[]};
export type LabEvidence={version:number;attempts:number;firstCorrect:boolean|null;lastCorrect:boolean|null;solved:boolean;consulted:boolean;helpBeforeFirst:boolean};
export type LabState={version:1;items:Record<string,LabEvidence>};
const emptyEvidence=(exercise:LabExercise):LabEvidence=>({version:exercise.version,attempts:0,firstCorrect:null,lastCorrect:null,solved:false,consulted:false,helpBeforeFirst:false});
function equalAnswer(value:string,accepted:string[]){return accepted.some(expected=>normalizeExerciseAnswer(expected)===normalizeExerciseAnswer(value));}
function textAnswer(value:unknown):value is string{return typeof value==='string'&&value.trim().length>0&&value.length<=240;}
function result(parts:LabEvaluation['parts']):LabEvaluation{return {correct:parts.every(part=>part.correct),parts};}
function exactKeys(value:unknown,keys:string[]):value is Record<string,string>{
  return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
}
/** No response text is stored; malformed or incomplete submissions are ignored. */
export function evaluateLabExercise(exercise:LabExercise,answer:unknown):LabEvaluation|null {
  switch(exercise.format){
    case 'write': return textAnswer(answer)?result([{id:'answer',correct:equalAnswer(answer,exercise.accepted)}]):null;
    case 'choice': return typeof answer==='string'&&exercise.options.some(option=>option.id===answer)?result([{id:'answer',correct:answer===exercise.correct}]):null;
    case 'order': {
      if(!Array.isArray(answer)||answer.length!==exercise.tokens.length||new Set(answer).size!==answer.length||!answer.every(id=>typeof id==='string'&&exercise.tokens.some(token=>token.id===id)))return null;
      const correct=exercise.solutions.some(solution=>solution.every((id,i)=>id===answer[i]));
      // Score sequence as a whole; do not mark a valid alternate sequence partially wrong.
      return result([{id:'order',correct}]);
    }
    case 'fill': {
      if(!exactKeys(answer,exercise.fields.map(field=>field.id))||!exercise.fields.every(field=>textAnswer(answer[field.id])))return null;
      return result(exercise.fields.map(field=>({id:field.id,correct:equalAnswer(answer[field.id],field.accepted)})));
    }
    case 'select': {
      if(!exactKeys(answer,exercise.rows.map(row=>row.id))||!exercise.rows.every(row=>exercise.options.some(option=>option.id===answer[row.id])))return null;
      if(exercise.unique&&new Set(exercise.rows.map(row=>answer[row.id])).size!==exercise.rows.length)return null;
      return result(exercise.rows.map(row=>({id:row.id,correct:answer[row.id]===row.expected})));
    }
  }
}
export function normalizeLab(raw:unknown):LabState|undefined{
  if(!raw||typeof raw!=='object')return undefined;
  const previous=raw as Partial<LabState>;
  if(previous.version!==1||!previous.items||typeof previous.items!=='object'||Array.isArray(previous.items))return undefined;
  const items:Record<string,LabEvidence>={};
  for(const exercise of BIRA_LAB){
    const row=previous.items[exercise.id];
    if(!row||row.version!==exercise.version||!Number.isSafeInteger(row.attempts)||row.attempts<0||row.attempts>999||
      typeof row.solved!=='boolean'||typeof row.consulted!=='boolean'||typeof row.helpBeforeFirst!=='boolean'||(row.helpBeforeFirst&&!row.consulted))continue;
    if(row.attempts===0){
      if(row.firstCorrect!==null||row.lastCorrect!==null||row.solved||!row.consulted||!row.helpBeforeFirst)continue;
    }else{
      if(typeof row.firstCorrect!=='boolean'||typeof row.lastCorrect!=='boolean'||(row.firstCorrect&&!row.solved)||(row.lastCorrect&&!row.solved))continue;
      if(row.attempts===1&&(row.firstCorrect!==row.lastCorrect||row.solved!==row.firstCorrect))continue;
      if(row.attempts===2&&row.solved&&!row.firstCorrect&&!row.lastCorrect)continue;
    }
    items[exercise.id]={version:row.version,attempts:row.attempts,firstCorrect:row.firstCorrect,lastCorrect:row.lastCorrect,solved:row.solved,consulted:row.consulted,helpBeforeFirst:row.helpBeforeFirst};
  }
  return {version:1,items};
}
const cleanLab=(raw:unknown):LabState=>normalizeLab(raw)??{version:1,items:{}};
export function labEvidence(raw:unknown,id:string){
  return normalizeLab(raw)?.items[id];
}
export function markLabHelp(raw:unknown,id:string):LabState{
  const state=cleanLab(raw),exercise=getLabExercise(id);
  if(!exercise)return state;
  const row=state.items[id]??emptyEvidence(exercise);
  state.items[id]={...row,consulted:true,helpBeforeFirst:row.helpBeforeFirst||row.attempts===0};
  return state;
}
export function submitLab(raw:unknown,id:string,answer:unknown):{state:LabState;evaluation:LabEvaluation|null}{
  const state=cleanLab(raw),exercise=getLabExercise(id);
  if(!exercise)return {state,evaluation:null};
  const evaluation=evaluateLabExercise(exercise,answer);
  if(!evaluation)return {state,evaluation:null};
  const row=state.items[id]??emptyEvidence(exercise);
  state.items[id]={...row,attempts:Math.min(999,row.attempts+1),firstCorrect:row.firstCorrect??evaluation.correct,lastCorrect:evaluation.correct,solved:row.solved||evaluation.correct};
  return {state,evaluation};
}
export function labSummary(raw:unknown,topic?:LabTopic){
  const state=cleanLab(raw),exercises=BIRA_LAB.filter(exercise=>!topic||exercise.topic===topic);
  const rows=exercises.map(exercise=>state.items[exercise.id]).filter((row):row is LabEvidence=>!!row);
  return {total:exercises.length,attempted:rows.filter(row=>row.attempts>0).length,solved:rows.filter(row=>row.solved).length,
    errors:rows.filter(row=>row.firstCorrect===false||row.lastCorrect===false).length,
    needsReview:rows.filter(row=>row.lastCorrect===false).length,help:rows.filter(row=>row.consulted).length,
    firstCorrect:rows.filter(row=>row.firstCorrect===true).length};
}
