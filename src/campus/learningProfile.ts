/** Common read model of the guardians' evidence. Units are deliberately not
 * pooled into a single grade or percentage. No inference from XP. */
import { TOPIC_INDEX as TOPICS } from '../modules/abaco/math/topicIndex';
import { KU_PATTERN_LABELS } from '../modules/abaco/math/kuCompetencies';
import { normalizeKu } from '../modules/abaco/math/kuTutor';
import { normalizeDoinu } from '../modules/musika/logic/doinuTutor';
import { getDoinuSkill } from '../modules/musika/logic/doinuCompetencies';
import { normalizeTutor, skillLabel } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { catalogPrompt } from '../modules/euskara/logic/catalogGameAdapter';
import { BIRA_MODES, DOINU_MODES, KU_MODES, traceAt, type EvidenceDay, type LearningMode, type LearningTrace } from './learningTrace';
import { DIRECTOR_SUBJECTS, type DirectorContext } from './kimuDirector';
import type { ActiveSubjectId } from './studentAggregator';
import type { CampusLanguage } from './i18n';

export type LearningStatus='observed'|'initial'|'retention'|'due';
export type LearningObjective={
 subject:ActiveSubjectId;id:string;title:string;group:string;lastDay:string;dueDay:string|null;
 stage:number;status:LearningStatus;checks:EvidenceDay[];lastVerification:{day:string;gap:number|null}|null;
 longVerification:{day:string;gap:number}|null;errorDays:number;patterns:string[];href:string;
};
export type ModeResult={mode:LearningMode;attempts:number;successful:number;objectives:number;days:number;unit:'responses'|'blocks';limited:boolean};
export type SubjectLearning={subject:ActiveSubjectId;unit:'topics'|'goals'|'forms';objectives:LearningObjective[];initial:number;retained:number;due:number;longVerified:number;withTrace:number;recurrent:LearningObjective[];modalities:ModeResult[];paired: {objectives:number;choice:ModeResult;retrieval:ModeResult}|null};
export type LearningProfile={today:string;subjects:SubjectLearning[];firstRecordedDay:string|null;lastRecordedDay:string|null;recordedDays:number};
const tr=(lang:CampusLanguage,es:string,eu:string,en:string)=>lang==='eu'?eu:lang==='en'?en:es;
const domains={reading:['Lectura','Irakurketa','Reading'],ear:['Oído','Entzumena','Ear'],rhythm:['Dictado','Diktaketa','Dictation'],theory:['Teoría','Teoria','Theory'],performance:['Interpretación rítmica','Erritmo-interpretazioa','Rhythmic performance']} as const;
function objective(base:Omit<LearningObjective,'checks'|'lastVerification'|'longVerification'|'errorDays'|'status'>,trace:LearningTrace|undefined,today:string,allowed:readonly LearningMode[]):LearningObjective{
 const checks=traceAt(trace,base.lastDay,today,allowed);
 const verification=checks.filter(d=>d.gap!==undefined).at(-1);
 const long=checks.filter(d=>typeof d.gap==='number'&&d.gap>=14).at(-1);
 return {...base,checks,status:base.dueDay!==null&&base.dueDay<=today?'due':base.stage>=2?'retention':base.stage>=1?'initial':'observed',
  lastVerification:verification?{day:verification.day,gap:verification.gap??null}:null,
  longVerification:long?{day:long.day,gap:long.gap!}:null,
  errorDays:checks.filter(d=>d.modes.some(m=>m[2]<m[1])).length};
}
function modes(rows:LearningObjective[],subject:ActiveSubjectId):ModeResult[]{
 const allowed=subject==='matematicas'?KU_MODES:subject==='musica'?DOINU_MODES:BIRA_MODES;
 return allowed.flatMap(mode=>{
  let attempts=0,successful=0,objectives=0;const days=new Set<string>();
  for(const row of rows){
   let has=false;
   for(const day of row.checks)for(const m of day.modes)if(m[0]===mode){has=true;attempts+=m[1];successful+=m[2];days.add(day.day);}
   if(has)objectives++;
  }
  return attempts?[{mode,attempts,successful,objectives,days:days.size,unit:subject==='musica'?'blocks' as const:'responses' as const,limited:attempts<5||days.size<2}]:[];
 });
}
function summarize(subject:ActiveSubjectId,rows:LearningObjective[]):SubjectLearning{
 const sorted=[...rows].sort((a,b)=>Number(b.status==='due')-Number(a.status==='due')||(a.dueDay??'9999').localeCompare(b.dueDay??'9999')||b.lastDay.localeCompare(a.lastDay)||a.id.localeCompare(b.id));
 const shared=subject==='euskara'?rows.filter(r=>r.checks.some(d=>d.modes.some(m=>m[0]==='choice'))&&r.checks.some(d=>d.modes.some(m=>m[0]==='retrieval'))):[];
 const comparison=modes(shared,subject),choice=comparison.find(m=>m.mode==='choice'),retrieval=comparison.find(m=>m.mode==='retrieval');
 return {subject,unit:subject==='matematicas'?'topics':subject==='musica'?'goals':'forms',objectives:sorted,
  initial:rows.filter(r=>r.stage>=1).length,retained:rows.filter(r=>r.status==='retention').length,due:rows.filter(r=>r.status==='due').length,
  longVerified:rows.filter(r=>r.longVerification!==null).length,withTrace:rows.filter(r=>r.checks.length>0).length,
  recurrent:sorted.filter(r=>r.errorDays>=2).sort((a,b)=>Number(b.status==='due')-Number(a.status==='due')||b.errorDays-a.errorDays||b.lastDay.localeCompare(a.lastDay)),
  modalities:modes(rows,subject),paired:choice&&retrieval&&!choice.limited&&!retrieval.limited?{objectives:shared.length,choice,retrieval}:null};
}
export function buildLearningProfile(ctx:DirectorContext,lang:CampusLanguage):LearningProfile{
 const math:LearningObjective[]=[],music:LearningObjective[]=[],basque:LearningObjective[]=[];
 for(const e of normalizeKu(ctx.math.kuTutor).entries){
  const topic=TOPICS.find(t=>t.id===e.topicId);if(!topic||e.lastDay>ctx.today)continue;
  const patterns=Object.entries(e.patterns).flatMap(([key,ids])=>ids.length>=2?[KU_PATTERN_LABELS[key as keyof typeof KU_PATTERN_LABELS]]:[]);
  math.push(objective({subject:'matematicas',id:e.topicId,title:topic.shortTitle,group:topic.trackId,lastDay:e.lastDay,dueDay:e.dueDay,stage:e.stage,patterns,
   href:'#/matematicas?view='+(e.dueDay!==null?'tutor':'practica')+'&topic='+encodeURIComponent(e.topicId)},e.trace,ctx.today,KU_MODES));
 }
 for(const e of normalizeDoinu(ctx.music.doinuTutor).entries){
  const skill=getDoinuSkill(e.skillId);if(!skill||e.lastDay>ctx.today)continue;
  const domain=domains[skill.domain];music.push(objective({subject:'musica',id:e.skillId,title:skill.title[lang],group:domain[lang==='eu'?1:lang==='en'?2:0],lastDay:e.lastDay,dueDay:e.dueDay,stage:e.stage,patterns:[],href:'#/musica?section=tutor&skill='+encodeURIComponent(e.skillId)},e.trace,ctx.today,DOINU_MODES));
 }
 for(const e of normalizeTutor(ctx.tutor).entries){
  const item=resolveCatalogItem(e.id);if(!item||e.lastDay>ctx.today)continue;
  basque.push(objective({subject:'euskara',id:e.id,title:catalogPrompt(item,lang),group:skillLabel(item,lang),lastDay:e.lastDay,dueDay:e.dueDay,stage:e.stage,patterns:[],href:'#/euskara?view=tailerra&review=1'},e.trace,ctx.today,BIRA_MODES));
 }
 const all=[math,music,basque];
 const days=[...new Set(all.flatMap(rows=>rows.flatMap(r=>r.checks.map(d=>d.day))))].sort();
 return {today:ctx.today,subjects:DIRECTOR_SUBJECTS.map((s,i)=>summarize(s,all[i])),firstRecordedDay:days[0]??null,lastRecordedDay:days.at(-1)??null,recordedDays:days.length};
}
export function learningModeLabel(mode:LearningMode,lang:CampusLanguage):string{
 const labels:Record<LearningMode,[string,string,string]>={
 choice:['Selección de respuesta','Erantzuna hautatzea','Multiple choice'],
 written:['Respuesta escrita habitual','Ohiko idatzizko erantzuna','Ordinary written response'],
 guided:['Práctica con pista','Pistadun praktika','Guided practice'],
 retrieval:['Recuperación escrita del tutor','Tutorearen idatzizko berreskuratzea','Written tutor retrieval'],
 reading:['Lectura musical','Musika-irakurketa','Music reading'],
 listening:['Escucha','Entzumena','Listening'],
 dictation:['Dictado rítmico','Diktaketa erritmikoa','Rhythm dictation'],
 theory:['Teoría musical','Musika-teoria','Music theory'],
 timing:['Ejecución rítmica','Erritmo-interpretazioa','Rhythmic performance'],
 };
 return tr(lang,...labels[mode]);
}
