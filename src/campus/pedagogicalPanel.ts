import { readTransfer, type TransferState } from './transferChecks';
/** Local, read-only pedagogical projection. No XP, inferred grades, or writes. */
import { buildLearningProfile, type LearningObjective, type LearningProfile, type SubjectLearning } from './learningProfile';
import { normalizeAbacoProgress, normalizeMusikaProgress, type ActiveSubjectId } from './studentAggregator';
import type { DirectorContext } from './kimuDirector';
import type { CampusLanguage } from './i18n';
import { STORAGE_KEYS } from './storageKeys';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { BIRA_TUTOR_KEY, migrateTutor, normalizeTutor } from '../modules/euskara/logic/biraTutor';
import { BIRA_MISSIONS, copy } from '../modules/euskara/data/biraCurriculum';
import { normalizeBiraLearning } from '../modules/euskara/logic/biraLearning';
import { daysBetween } from './learningTrace';
import { TOPICS } from '../modules/abaco/math/curriculum';

export const PANEL_SUBJECTS=['matematicas','musica','euskara'] as const;
const t=(lang:CampusLanguage,es:string,eu:string,en:string)=>lang==='eu'?eu:lang==='en'?en:es;
export function panelSubjectName(subject:ActiveSubjectId,lang:CampusLanguage){
  return subject==='matematicas'?t(lang,'Matemáticas','Matematika','Mathematics'):subject==='musica'?t(lang,'Música','Musika','Music'):'Euskara';
}
const categories={
  numeros:['Sentido numérico y cálculo','Zenbakiak eta kalkulua','Number sense and calculation'],
  'medidas-geometria':['Medida y geometría','Neurria eta geometria','Measurement and geometry'],
  'algebra-funciones':['Álgebra, datos y razonamiento','Aljebra, datuak eta arrazoiketa','Algebra, data and reasoning'],
  problemas:['Resolución de problemas','Problemak ebaztea','Problem solving'],
} as const;
const mathCategories=new Map(TOPICS.map(topic=>[topic.id,topic.category]));
export type CompetencyGroup={name:string;observed:number;initial:number;retained:number;due:number;recurrent:number;longVerified:number};
export function competencyGroups(subject:SubjectLearning,language:CampusLanguage):CompetencyGroup[]{
  const groups=new Map<string,CompetencyGroup>();
  for(const row of subject.objectives){
    const category=subject.subject==='matematicas'?mathCategories.get(row.id as (typeof TOPICS)[number]['id']):undefined;
    const name=category?categories[category][language==='eu'?1:language==='en'?2:0]:row.group;
    const group=groups.get(name)??{name,observed:0,initial:0,retained:0,due:0,recurrent:0,longVerified:0};
    group.observed++;if(row.stage>=1)group.initial++;if(row.status==='retention')group.retained++;
    if(row.status==='due')group.due++;if(row.errorDays>=2)group.recurrent++;if(row.longVerification)group.longVerified++;
    groups.set(name,group);
  }
  return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,language));
}
export type Priority={objective:LearningObjective;reason:'due'|'recurrent'|'continue'};
/** Prioritize current due reviews, then recurring unsuccessful dates, then
 * initial/observed objectives. Historical success never cancels a due review. */
export function subjectPriority(subject:SubjectLearning):Priority|null{
  const due=subject.objectives.find(r=>r.status==='due');
  if(due)return {objective:due,reason:'due'};
  const recurrent=subject.recurrent.find(r=>r.status!=='retention');
  if(recurrent)return {objective:recurrent,reason:'recurrent'};
  const next=subject.objectives.find(r=>r.status==='observed'||r.status==='initial');
  return next?{objective:next,reason:'continue'}:null;
}
export type GuidedMissionEvidence={
  id:string;title:string;goal:string;completedOn:string|null;
  stepsConfirmed:number;stepsTotal:number;questionTotal:number;attempted:number;solved:number;firstCorrect:number;
  written:{firstWithoutNotebook:number;attempted:number};
  listening:{firstCorrect:number;attempted:number};fallbackReading:number;oralSelfPractice:boolean;
  reviewDueDay:string|null;review:{day:string;correct:number;answered:number;total:number;helpConsulted:number;gap:number}|null;
  reviewAvailable:boolean;
};
/** Guided adventures are a separate source: neither instruction steps nor
 * a one-off recall check are tutor retention. Do not invent dates for steps. */
export function guidedMissionEvidence(ctx:DirectorContext,lang:CampusLanguage):GuidedMissionEvidence[]{
  const state=normalizeBiraLearning(ctx.basque.biraLearning);
  return BIRA_MISSIONS.flatMap(mission=>{
    const row=state.missions[mission.id];
    if(!row||!row.records.length||(row.completedOn&&row.completedOn>ctx.today))return [];
    const questions=row.records.filter(r=>r.attempts>0);
    const written=questions.filter(r=>r.mode==='recall');
    const listening=questions.filter(r=>r.mode==='listening');
    const completedOn=row.completedOn??null;
    const reviewDueDay=completedOn&&mission.reviewItems.length?new Date(Date.parse(completedOn+'T00:00:00Z')+86400000).toISOString().slice(0,10):null;
    const review=row.review&&completedOn&&row.review.day<=ctx.today?{
      day:row.review.day,correct:row.review.records.filter(r=>r.correct).length,answered:row.review.records.length,
      total:mission.reviewItems.length,helpConsulted:row.review.records.filter(r=>row.reviewHelpItemIds?.includes(r.itemId)).length,
      gap:daysBetween(completedOn,row.review.day),
    }:null;
    const listenIds=new Set(mission.steps.filter(s=>s.kind==='listen').map(s=>s.id));
    return [{
      id:mission.id,title:copy(mission.title,lang),goal:copy(mission.goal,lang),completedOn,
      stepsConfirmed:row.records.filter(r=>r.confirmed).length,stepsTotal:mission.steps.length,
      questionTotal:mission.steps.filter(s=>s.kind==='choice'||s.kind==='write'||s.kind==='listen').length,
      attempted:questions.length,solved:questions.filter(r=>r.passed).length,firstCorrect:questions.filter(r=>r.firstCorrect===true).length,
      written:{firstWithoutNotebook:written.filter(r=>r.firstCorrect&&!row.helpStepIds?.includes(r.stepId)).length,attempted:written.length},
      listening:{firstCorrect:listening.filter(r=>r.firstCorrect===true).length,attempted:listening.length},
      fallbackReading:questions.filter(r=>r.mode==='reading'&&listenIds.has(r.stepId)).length,
      oralSelfPractice:row.records.some(r=>r.mode==='oral-self-practice'&&r.confirmed),
      reviewDueDay,review,reviewAvailable:!!reviewDueDay&&reviewDueDay<=ctx.today&&(!row.review||row.review.day<=ctx.today)&&(review?.answered??0)<mission.reviewItems.length,
    }];
  });
}
export type PedagogicalPanelData={profile:LearningProfile;missions:GuidedMissionEvidence[];transfer:TransferState};
export function buildPedagogicalPanel(ctx:DirectorContext,lang:CampusLanguage,storage?:Pick<Storage,'getItem'>):PedagogicalPanelData{
  return {profile:buildLearningProfile(ctx,lang),missions:guidedMissionEvidence(ctx,lang),transfer:readTransfer(storage,ctx.today)};
}
export function readPedagogicalContext(storage:Pick<Storage,'getItem'>,today:string):DirectorContext{
  const read=(key:string):unknown=>{try{return JSON.parse(storage.getItem(key)??'null');}catch{return null;}};
  const tutor=read(BIRA_TUTOR_KEY);
  return {today,math:normalizeAbacoProgress(read(STORAGE_KEYS.abaco)),music:normalizeMusikaProgress(read(STORAGE_KEYS.musika)),
    basque:normalizeEuskaraProgress(read(STORAGE_KEYS.euskara)),
    tutor:tutor==null?migrateTutor(read('ikasigune_bira_pilot_review_v1'),today):normalizeTutor(tutor)};
}
export type LocalPedagogyReport={profileId:string;studentName:string;pedagogy:PedagogicalPanelData};
export type ClassroomPriority={subject:ActiveSubjectId;id:string;title:string;observed:number;affected:number;due:number;recurrent:number};
export function classroomPriorities(reports:LocalPedagogyReport[],subject:ActiveSubjectId):ClassroomPriority[]{
  const goals=new Map<string,ClassroomPriority>();
  // Each report is one scoped local profile. No summing incompatible units.
  for(const report of new Map(reports.map(r=>[r.profileId,r])).values()){
    const s=report.pedagogy.profile.subjects.find(x=>x.subject===subject);
    for(const row of s?.objectives??[]){
      const g=goals.get(row.id)??{subject,id:row.id,title:row.title,observed:0,affected:0,due:0,recurrent:0};
      g.observed++;const due=row.status==='due',recurrent=row.errorDays>=2;
      if(due)g.due++;if(recurrent)g.recurrent++;if(due||recurrent)g.affected++;
      goals.set(row.id,g);
    }
  }
  return [...goals.values()].filter(g=>g.affected>0).sort((a,b)=>b.affected-a.affected||b.due-a.due||a.title.localeCompare(b.title)||a.id.localeCompare(b.id));
}
export function subjectCoverage(reports:LocalPedagogyReport[],subject:ActiveSubjectId){
  const unique=[...new Map(reports.map(r=>[r.profileId,r])).values()];
  const withData=unique.filter(r=>r.pedagogy.profile.subjects.some(s=>s.subject===subject&&s.objectives.length>0));
  return {total:unique.length,observed:withData.length,due:withData.filter(r=>r.pedagogy.profile.subjects.some(s=>s.subject===subject&&s.due>0)).length,
    recurrent:withData.filter(r=>r.pedagogy.profile.subjects.some(s=>s.subject===subject&&s.recurrent.length>0)).length};
}
