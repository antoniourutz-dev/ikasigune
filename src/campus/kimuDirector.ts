import { mathLearningGoal, musicLearningGoal, biraLearningGoal, type LearningGoal } from './learningGoals';
import { profileStorage } from './localProfiles';
/** Kimu coordinates practice; guardians remain owners of their learning evidence.
 * Durations are planning estimates, never measured time or mastery claims. */
import { TOPIC_INDEX as TOPICS } from '../modules/abaco/math/topicIndex';
import type { StudentProgress } from '../modules/abaco/math/progressStore';
import { kuDueTopics, normalizeKu } from '../modules/abaco/math/kuTutor';
import { KU_PREREQUISITES, hasKuDiagnostic } from '../modules/abaco/math/kuCompetencies';
import type { TopicId } from '../modules/abaco/math/curriculum';
import { doinuDueSkills, normalizeDoinu, doinuTutorHref } from '../modules/musika/logic/doinuTutor';
import { DOINU_SKILLS, getDoinuSkill, legacyMatchesDoinu } from '../modules/musika/logic/doinuCompetencies';
import type { UserProgress, ActivityAttempt } from '../modules/musika/types/music';
import { resolveMusicConcept, getMusicGameTitle } from '../modules/musika/logic/conceptCatalog';
import type { EuskaraProgress } from '../modules/euskara/types';
import { buildTutorPlan, validDay, skillLabel, type TutorState } from '../modules/euskara/logic/biraTutor';
import { biraExploreItem, nextBiraExplore } from '../modules/euskara/logic/biraExploration';
import { catalogPrompt } from '../modules/euskara/logic/catalogGameAdapter';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { getTodayDateKey } from '../modules/abaco/math/dailyBasics';
import type { ActiveSubjectId } from './studentAggregator';
import type { CampusLanguage } from './i18n';

export const KIMU_DIRECTOR_KEY='ikasigune_kimu_director_v1';
export const DIRECTOR_BUDGETS=[5,10,15] as const;
export type DirectorBudget=typeof DIRECTOR_BUDGETS[number];
export const DIRECTOR_SUBJECTS=['matematicas','musica','euskara'] as const;
export type DirectorContext={today:string;math:StudentProgress;music:UserProgress;basque:EuskaraProgress;tutor:TutorState};
type Kind='math-topic'|'ku-review'|'music-concept'|'doinu-review'|'bira-review'|'bira-explore'|'mission';
export type DirectorPolicy={coverage:Record<ActiveSubjectId,number>;allowNew:boolean;preferredSubjects?:ActiveSubjectId[]};
type Reason='reinforce'|'scheduled'|'discover'|'continue';
type Proposal={subject:ActiveSubjectId;kind:Kind;key:string;reason:Reason;score:number;forms?:string[]};
type Baseline={count:number;attemptIds:string[];forms:{id:string;count:number}[]};
export type DirectorBlock={subject:ActiveSubjectId;kind:Kind;key:string;reason:Reason;minutes:number;target:number;baseline:Baseline};
export type DirectorSession={version:1;day:string;budget:DirectorBudget;blocks:DirectorBlock[]};
const tr=(lang:CampusLanguage,es:string,eu:string,en:string)=>lang==='eu'?eu:lang==='en'?en:es;
const int=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>=0?Math.min(10000000,Math.floor(n)):0;
function percentage(correct:unknown,total:unknown){const n=int(total);return n?Math.round(100*Math.min(n,int(correct))/n):null;}
function dayOf(ts:unknown){if(typeof ts!=='number'||!Number.isFinite(ts)||ts<0)return null;const date=new Date(ts);return Number.isFinite(date.getTime())?getTodayDateKey(date):null;}
function latest(days:unknown[],today:string){return days.filter((d):d is string=>validDay(d)&&d<=today).sort().at(-1)??null;}
function dates(ctx:DirectorContext,subject:ActiveSubjectId):string[]{const raw=subject==='matematicas'?ctx.math.completedDailyDates:subject==='musica'?ctx.music.completedDailyDates:ctx.basque.completedDailyDates;return Array.isArray(raw)?raw.filter(validDay):[];}
function lastActive(ctx:DirectorContext,subject:ActiveSubjectId){
  if(subject==='matematicas')return latest([ctx.math.lastActiveDate,...dates(ctx,subject),...normalizeKu(ctx.math.kuTutor).entries.map(e=>e.lastDay)],ctx.today);
  if(subject==='musica')return latest([ctx.music.lastActiveDate,...dates(ctx,subject),...ctx.music.attempts.map(a=>dayOf(a?.timestamp)),...normalizeDoinu(ctx.music.doinuTutor).entries.map(e=>e.lastDay)],ctx.today);
  return latest([ctx.basque.lastActiveDate,...dates(ctx,subject),...ctx.tutor.entries.map(e=>e.lastDay)],ctx.today);
}
function age(ctx:DirectorContext,subject:ActiveSubjectId){
  const day=lastActive(ctx,subject);if(!day)return 14;
  return Math.max(0,Math.min(14,(Date.parse(ctx.today+'T00:00:00Z')-Date.parse(day+'T00:00:00Z'))/86400000));
}
function mission(ctx:DirectorContext,subject:ActiveSubjectId,score=12,reason:Reason='continue'):Proposal|null{
  return dates(ctx,subject).includes(ctx.today)?null:{subject,kind:'mission',key:ctx.today,score,reason};
}
const musicHeads=new Set(['rhythm','rhythm-dict','rhythm-perf','surgeon','note','place','falling','detective','theory','architect','ear','trivia']);
function musicTarget(key:string,lang:CampusLanguage='es'){
  if(key.length>180||!musicHeads.has(key.split(':')[0]))return undefined;
  const r=resolveMusicConcept(key,lang);
  return r.href.startsWith('#/musica?game=')?r:undefined;
}
function ku(ctx:DirectorContext):Proposal|null{
  const due=kuDueTopics(ctx.math,ctx.today);
  if(due.length)return {subject:'matematicas',kind:'ku-review',key:due[0].topicId,reason:'scheduled',score:52+Math.min(10,due.length)};
  const scheduled=normalizeKu(ctx.math.kuTutor).entries.filter(e=>e.lastDay<=ctx.today);
  const topics=TOPICS.filter(t=>t.trackId===ctx.math.selectedTrack).sort((a,b)=>a.order-b.order);
  const candidates=topics.flatMap(t=>{
    const stat=ctx.math.topics?.[t.id],n=int(stat?.attempted);if(!n||scheduled.some(e=>e.topicId===t.id&&e.dueDay!==null&&e.dueDay>ctx.today))return [];
    const acc=percentage(stat?.solved,n)!;
    const mastery=Math.min(100,int(stat?.mastery));
    const needs=(Array.isArray(ctx.math.reviewTopics)&&ctx.math.reviewTopics.includes(t.id))||mastery<70||acc<70;
    if(!needs)return [];
    // A small sample calls for a check, not a declaration of low mastery.
    return [{t,n,acc,mastery,score:(n>=3?35:18)+Math.round((100-Math.min(acc,mastery))/5)+((Array.isArray(ctx.math.reviewTopics)&&ctx.math.reviewTopics.includes(t.id))?8:0)}];
  }).sort((a,b)=>b.score-a.score||b.n-a.n||a.t.order-b.t.order);
  if(candidates.length){
    const c=candidates[0];
    return {subject:'matematicas',kind:'math-topic',key:c.t.id,reason:c.n>=3?'reinforce':'discover',score:c.score};
  }
  const starter=topics.find(t=>!int(ctx.math.topics?.[t.id]?.attempted));
  if(!int(ctx.math.totalAttempted)&&starter&&!dates(ctx,'matematicas').includes(ctx.today))return {subject:'matematicas',kind:'math-topic',key:starter.id,reason:'discover',score:23};
  return mission(ctx,'matematicas');
}
function doinu(ctx:DirectorContext):Proposal|null{
  const due=doinuDueSkills(ctx.music,ctx.today);
  if(due.length)return {subject:'musica',kind:'doinu-review',key:due[0].skillId,reason:'scheduled',score:52+Math.min(10,due.length)};
  const scheduled=normalizeDoinu(ctx.music.doinuTutor).entries.filter(e=>e.lastDay<=ctx.today);
  const candidates=Object.entries(ctx.music.conceptStats??{}).flatMap(([key,stat])=>{
    const n=int(stat?.attempts),errors=Math.min(n,int(stat?.errors));
    if(!n||!musicTarget(key)||scheduled.some(e=>legacyMatchesDoinu(key,e.skillId)))return [];
    const acc=percentage(n-errors,n)!;
    if(acc>=70)return [];
    return [{key,n,acc,score:(n>=3?35:18)+Math.round((100-acc)/5),last:dayOf(stat?.lastPracticed)??''}];
  }).sort((a,b)=>b.score-a.score||a.last.localeCompare(b.last)||a.key.localeCompare(b.key));
  if(candidates.length){const c=candidates[0];return {subject:'musica',kind:'music-concept',key:c.key,reason:c.n>=3?'reinforce':'discover',score:c.score};}
  const tried=ctx.music.attempts.some(a=>int(a?.total)>0)||Object.values(ctx.music.conceptStats??{}).some(s=>int(s?.attempts)>0);
  return mission(ctx,'musica',tried?12:23,tried?'continue':'discover');
}
function bira(ctx:DirectorContext):Proposal|null{
  const plan=buildTutorPlan(ctx.tutor,ctx.today);
  const forms=plan.tasks.filter(t=>t.reason==='due').map(t=>t.item.id);
  if(forms.length)return {subject:'euskara',kind:'bira-review',key:'scheduled',reason:'scheduled',forms,score:52+Math.min(10,plan.dueCount)};
  const accuracy=percentage(ctx.basque.totalCorrect,ctx.basque.totalAttempted);
  return mission(ctx,'euskara',accuracy!==null&&int(ctx.basque.totalAttempted)>=3&&accuracy<70?39:accuracy===null?23:12,
    accuracy===null||int(ctx.basque.totalAttempted)<3?'discover':accuracy<70?'reinforce':'continue');
}
function musicAttempts(ctx:DirectorContext,game:string):ActivityAttempt[]{
  return ctx.music.attempts.filter(a=>a&&typeof a.id==='string'&&a.gameId===game&&int(a.total)>0&&dayOf(a.timestamp)===ctx.today);
}
function baselineFor(ctx:DirectorContext,p:Proposal):Baseline{
  return {count:p.kind==='doinu-review'?int(normalizeDoinu(ctx.music.doinuTutor).entries.find(e=>e.skillId===p.key)?.sessions):p.kind==='ku-review'?int(normalizeKu(ctx.math.kuTutor).entries.find(e=>e.topicId===p.key)?.tutorAttempts):p.kind==='math-topic'?int(ctx.math.topics[p.key as keyof StudentProgress['topics']]?.attempted):0,
    attemptIds:p.kind==='music-concept'?musicAttempts(ctx,musicTarget(p.key)!.launchConfig.gameId).map(a=>a.id).slice(0,300):[],
    forms:(p.forms??[]).map(id=>({id,count:int(ctx.tutor.entries.find(e=>e.id===id)?.recallAttempts)}))};
}
function exploration(ctx:DirectorContext,subject:ActiveSubjectId):Proposal|null{
 if(subject==='matematicas'){
  const observed=normalizeKu(ctx.math.kuTutor).entries.filter(e=>e.lastDay<=ctx.today);
  const topics=TOPICS.filter(t=>t.trackId===ctx.math.selectedTrack&&hasKuDiagnostic(t.id)).sort((a,b)=>a.order-b.order);
  const next=topics.find(t=>!observed.some(e=>e.topicId===t.id)&&!int(ctx.math.topics?.[t.id]?.attempted)&&(KU_PREREQUISITES[t.id]??[]).every(id=>{
   const base=TOPICS.find(x=>x.id===id);
   if(base?.trackId!==ctx.math.selectedTrack)return true; // cross-stage bases remain advisory
   return observed.some(e=>e.topicId===id&&e.stage>=2&&(e.dueDay===null||e.dueDay>ctx.today));
  }));
  return next?{subject,kind:'ku-review',key:next.id,reason:'discover',score:23}:null;
 }
 if(subject==='musica'){
  const rows=normalizeDoinu(ctx.music.doinuTutor).entries.filter(e=>e.lastDay<=ctx.today);
  const candidates=DOINU_SKILLS.filter(s=>!rows.some(e=>e.skillId===s.id)&&s.prerequisites.every(id=>rows.some(e=>e.skillId===id&&e.stage>=2&&e.dueDay>ctx.today)));
  const coverage=(domain:string)=>rows.filter(e=>getDoinuSkill(e.skillId)?.domain===domain).length;
  const next=candidates.sort((a,b)=>coverage(a.domain)-coverage(b.domain))[0];
  return next?{subject,kind:'doinu-review',key:next.id,reason:'discover',score:23}:null;
 }
 const next=nextBiraExplore(ctx.basque.selectedLevel,ctx.tutor,ctx.today);
 return next?{subject,kind:'bira-explore',key:next.id,forms:[next.id],reason:'discover',score:23}:null;
}
export function buildDirectorSession(ctx:DirectorContext,budget:DirectorBudget=15,policy?:DirectorPolicy):DirectorSession{
  const rotation=Math.floor(Date.parse(ctx.today+'T00:00:00Z')/86400000)%3;
  let proposals=[ku(ctx),doinu(ctx),bira(ctx)].filter((p):p is Proposal=>p!==null);
  if(policy?.allowNew&&!proposals.some(p=>p.reason==='scheduled')){
    // At most one explicit new objective, and only when its subject is not
    // currently asking for reinforcement. Existing daily missions remain available.
    const options=proposals.filter(p=>p.reason==='continue'||p.reason==='discover')
      .sort((a,b)=>policy.coverage[a.subject]-policy.coverage[b.subject]||((DIRECTOR_SUBJECTS.indexOf(a.subject)-rotation+3)%3)-((DIRECTOR_SUBJECTS.indexOf(b.subject)-rotation+3)%3));
    for(const option of options){const next=exploration(ctx,option.subject);if(next){proposals=proposals.map(p=>p.subject===next.subject?next:p);break;}}
  }
  const ranked=proposals
    .map(p=>({...p,score:p.score+age(ctx,p.subject)*5+(policy?Math.max(-30,Math.min(30,(Math.min(...DIRECTOR_SUBJECTS.map(s=>policy.coverage[s]))-policy.coverage[p.subject])*12))+(policy.preferredSubjects?.includes(p.subject)?10:0):0)}))
    .sort((a,b)=>Number(b.reason==='scheduled')-Number(a.reason==='scheduled')||b.score-a.score||((DIRECTOR_SUBJECTS.indexOf(a.subject)-rotation+3)%3)-((DIRECTOR_SUBJECTS.indexOf(b.subject)-rotation+3)%3));
  const selected=ranked.slice(0,budget/5);
  const allocation=selected.length===3?[6,5,4]:selected.length===2?[6,4]:[5];
  const blocks=selected.map((p,i):DirectorBlock=>{
    const minutes=allocation[i],baseline=baselineFor(ctx,p);
    return {subject:p.subject,kind:p.kind,key:p.key,reason:p.reason,minutes,baseline,
      target:p.kind==='ku-review'?3:p.kind==='math-topic'?(minutes===6?5:3):p.kind==='bira-review'?Math.min(baseline.forms.length,minutes===6?3:2):1};
  });
  return {version:1,day:ctx.today,budget,blocks};
}
export function normalizeDirectorSession(raw:unknown,ctx:DirectorContext):DirectorSession|null{
  const s=raw as Partial<DirectorSession>|null;
  if(!s||s.version!==1||s.day!==ctx.today||!DIRECTOR_BUDGETS.includes(s.budget as DirectorBudget)||!Array.isArray(s.blocks)||s.blocks.length>Number(s.budget)/5||!s.blocks.length)return null;
  const seen=new Set<string>();let minutes=0;const blocks:DirectorBlock[]=[];
  for(const b of s.blocks){
    if(!b||!DIRECTOR_SUBJECTS.includes(b.subject)||seen.has(b.subject)||!['reinforce','scheduled','discover','continue'].includes(b.reason)||typeof b.key!=='string'||b.key.length>180||!Number.isInteger(b.minutes)||b.minutes<4||b.minutes>6||!Number.isInteger(b.target)||b.target<1||b.target>5||!b.baseline)return null;
    const {count,attemptIds,forms}=b.baseline;
    if(int(count)!==count||!Array.isArray(attemptIds)||attemptIds.length>300||attemptIds.some(id=>typeof id!=='string'||id.length>180)||!Array.isArray(forms)||forms.length>5||forms.some(f=>!f||typeof f.id!=='string'||!resolveCatalogItem(f.id)||int(f.count)!==f.count)||new Set(forms.map(f=>f.id)).size!==forms.length)return null;
    if(b.kind==='math-topic'){
      if(b.subject!=='matematicas'||!TOPICS.some(t=>t.id===b.key&&t.trackId===ctx.math.selectedTrack)||b.target>5||forms.length||attemptIds.length||int(ctx.math.topics[b.key as keyof StudentProgress['topics']]?.attempted)<count)return null;
    }else if(b.kind==='ku-review'){
      const entry=normalizeKu(ctx.math.kuTutor).entries.find(e=>e.topicId===b.key);
      if(b.subject!=='matematicas'||!TOPICS.some(t=>t.id===b.key&&t.trackId===ctx.math.selectedTrack)||!hasKuDiagnostic(b.key as TopicId)||(!entry&&b.reason!=='discover')||(entry?.tutorAttempts??0)<count||b.target!==3||forms.length||attemptIds.length)return null;
    }else if(b.kind==='doinu-review'){
      const entry=normalizeDoinu(ctx.music.doinuTutor).entries.find(e=>e.skillId===b.key);
      if(b.subject!=='musica'||!getDoinuSkill(b.key)||(!entry&&b.reason!=='discover')||(entry?.sessions??0)<count||b.target!==1||forms.length||attemptIds.length)return null;
    }else if(b.kind==='music-concept'){
      if(b.subject!=='musica'||!musicTarget(b.key)||b.target!==1||forms.length)return null;
    }else if(b.kind==='bira-explore'){
      if(b.subject!=='euskara'||b.reason!=='discover'||!biraExploreItem(ctx.basque.selectedLevel,b.key)||forms.length!==1||forms[0].id!==b.key||b.target!==1||attemptIds.length||(ctx.tutor.entries.find(e=>e.id===b.key)?.recallAttempts??0)<forms[0].count)return null;
    }else if(b.kind==='bira-review'){
      if(b.subject!=='euskara'||b.key!=='scheduled'||!forms.length||b.target>forms.length||attemptIds.length||forms.some(f=>!ctx.tutor.entries.some(e=>e.id===f.id&&int(e.recallAttempts)>=f.count)))return null;
    }else if(b.kind==='mission'){
      if(b.key!==ctx.today||b.target!==1||forms.length||attemptIds.length)return null;
    }else return null;
    minutes+=b.minutes;seen.add(b.subject);blocks.push(b);
  }
  return minutes<=Number(s.budget)?{version:1,day:ctx.today,budget:s.budget!,blocks}:null;
}
export function blockEvidence(block:DirectorBlock,ctx:DirectorContext):number{
  if(block.kind==='mission')return dates(ctx,block.subject).includes(ctx.today)?1:0;
  if(block.kind==='math-topic'){
    if(ctx.math.lastActiveDate!==ctx.today)return 0;
    return Math.max(0,int(ctx.math.topics[block.key as keyof StudentProgress['topics']]?.attempted)-block.baseline.count);
  }
  if(block.kind==='ku-review'){
    const entry=normalizeKu(ctx.math.kuTutor).entries.find(e=>e.topicId===block.key);
    return entry?.lastTutorDay===ctx.today?Math.max(0,int(entry.tutorAttempts)-block.baseline.count):0;
  }
  if(block.kind==='doinu-review'){
    const entry=normalizeDoinu(ctx.music.doinuTutor).entries.find(e=>e.skillId===block.key);
    return entry?.lastDay===ctx.today?Math.max(0,int(entry.sessions)-block.baseline.count):0;
  }
  if(block.kind==='music-concept'){
    const game=musicTarget(block.key)?.launchConfig.gameId;if(!game)return 0;
    const before=new Set(block.baseline.attemptIds);
    const target=musicTarget(block.key);
    // A round of another mode or clef is not the assigned practice. Legacy
    // attempts lacking observed concept keys cannot establish this relation.
    return musicAttempts(ctx,game).some(a=>!before.has(a.id)&&Array.isArray(a.practicedConceptKeys)&&a.practicedConceptKeys.some(key=>typeof key==='string'&&musicTarget(key)?.href===target?.href))?1:0;
  }
  return block.baseline.forms.filter(f=>{const e=ctx.tutor.entries.find(r=>r.id===f.id);return e?.lastRecallDay===ctx.today&&int(e.recallAttempts)>f.count;}).length;
}
export function describeBlock(b:DirectorBlock,ctx:DirectorContext,lang:CampusLanguage){
  const reason=b.reason==='scheduled'?tr(lang,'Repaso programado','Programatutako errepasoa','Scheduled review'):b.reason==='reinforce'?tr(lang,'Refuerzo a partir de tus intentos','Zure saiakeretan oinarritutako errefortzua','Review based on your attempts'):b.reason==='discover'?tr(lang,'Comprobar el punto de partida','Abiapuntua egiaztatu','Check your starting point'):tr(lang,'Continuar el aprendizaje','Ikasten jarraitu','Continue learning');
  let title:string,detail:string,href:string,evidenceLabel:string;
  if(b.kind==='math-topic'){
    const t=TOPICS.find(t=>t.id===b.key)!;
    title=t.title;href='#/matematicas?view=practica&topic='+encodeURIComponent(b.key);
    const stat=ctx.math.topics?.[t.id],n=int(stat?.attempted),acc=percentage(stat?.solved,n);
    detail=n?tr(lang,'Aciertos registrados: ','Erregistratutako asmatzeak: ','Recorded accuracy: ')+acc+'% ('+Math.min(n,int(stat?.solved))+'/'+n+').':tr(lang,'Aún no hay respuestas registradas de este tema.','Gai honetan ez dago erregistratutako erantzunik.','No recorded answers for this topic yet.');
    evidenceLabel=tr(lang,'respuestas registradas','erantzun erregistratu','recorded answers');
  }else if(b.kind==='ku-review'){
    const topic=TOPICS.find(t=>t.id===b.key)!;title=tr(lang,'Tutor de Ku','Kuren tutorea','Ku’s tutor');href='#/matematicas?view=tutor&topic='+encodeURIComponent(b.key);
    detail=topic.shortTitle+' · '+(b.reason==='discover'?tr(lang,'Explora el procedimiento con ejemplos y explicaciones.','Arakatu prozedura adibide eta azalpenekin.','Explore the procedure with examples and explanations.'):tr(lang,'Recupera el procedimiento con ejercicios distintos y sin opciones.','Gogoratu prozedura ariketa desberdinekin eta aukerarik gabe.','Recall the procedure with different exercises and without choices.'));
    evidenceLabel=tr(lang,'ejercicios escritos registrados','idatzizko ariketa erregistratu','recorded written exercises');
  }else if(b.kind==='doinu-review'){
    const skill=getDoinuSkill(b.key)!;title=tr(lang,'Tutor de Doinu','Doinuren tutorea','Doinu’s tutor');href=doinuTutorHref(b.key);
    detail=skill.title[lang]+' · '+(b.reason==='discover'?tr(lang,'Explora este objetivo y comprueba tu punto de partida.','Arakatu helburu hau eta egiaztatu abiapuntua.','Explore this goal and check your starting point.'):tr(lang,'Completa el bloque del objetivo programado.','Osatu programatutako helburuaren blokea.','Complete the block for the scheduled goal.'));
    evidenceLabel=tr(lang,'bloque del objetivo registrado','helburuko bloke erregistratu','recorded target block');
  }else if(b.kind==='music-concept'){
    const r=musicTarget(b.key,lang)!;title=getMusicGameTitle(r.launchConfig.gameId,lang);href=r.href;
    const stat=ctx.music.conceptStats?.[b.key],n=int(stat?.attempts),acc=percentage(n-Math.min(n,int(stat?.errors)),n);
    detail=tr(lang,'Actividad relacionada con: ','Honekin lotutako jarduera: ','Activity related to: ')+r.title+(n?' · '+acc+'% ('+n+' '+tr(lang,'intentos','saiakera','attempts')+')':'');
    evidenceLabel=tr(lang,'actividad registrada','jarduera erregistratu','recorded activity');
  }else if(b.kind==='bira-explore'){
    const item=biraExploreItem(ctx.basque.selectedLevel,b.key)!;title=tr(lang,'Explorar con Bira','Birarekin esploratu','Explore with Bira');href='#/euskara?view=tailerra&review=1&form='+encodeURIComponent(b.key);
    detail=catalogPrompt(item,lang)+' · '+tr(lang,'Primera comprobación de esta forma.','Forma honen lehen egiaztapena.','First check of this form.');
    evidenceLabel=tr(lang,'formas practicadas por escrito','idatziz landutako formak','forms practised in writing');
  }else if(b.kind==='bira-review'){
    title=tr(lang,'Tutor de Bira','Biraren tutorea','Bira’s tutor');href='#/euskara?view=tailerra&review=1';
    const item=resolveCatalogItem(b.baseline.forms[0]?.id??'');
    detail=tr(lang,'Recupera formas pendientes sin opciones.','Gogoratu berrikusteko formak aukerarik gabe.','Recall due forms without choices.')+(item?' '+skillLabel(item,lang)+'.':'');
    evidenceLabel=tr(lang,'formas repasadas por escrito','idatziz landutako formak','forms reviewed in writing');
  }else{
    title=tr(lang,'Reto de hoy','Gaurko erronka','Today’s challenge');href='#/'+b.subject+'?daily=1';
    detail=tr(lang,'Completa el reto diario de la materia.','Osatu ikasgaiaren eguneroko erronka.','Complete the subject’s daily challenge.');
    evidenceLabel=tr(lang,'reto registrado','erronka erregistratu','recorded challenge');
  }
  let goal:LearningGoal;
  if(b.kind==='math-topic'||b.kind==='ku-review'){
    // Math content is currently authored in Spanish.
    goal=mathLearningGoal(b.key as TopicId,b.kind==='ku-review');
  }else if(b.kind==='doinu-review')goal=musicLearningGoal(getDoinuSkill(b.key)!,lang);
  else if(b.kind==='bira-explore')goal=biraLearningGoal(biraExploreItem(ctx.basque.selectedLevel,b.key)!,'write',lang);
  else if(b.kind==='bira-review')goal={objective:tr(lang,'Recuperar las formas pendientes sin opciones ni pistas.','Egiteke dauden formak gogoratu aukerarik eta pistarik gabe.','Recall the due forms without choices or hints.'),criterion:tr(lang,'Registrar respuestas escritas de las formas asignadas; los aciertos independientes pueden avanzar el repaso.','Esleitutako formen idatzizko erantzunak erregistratu; asmatze independenteek errepasoa aurrera dezakete.','Record written answers for assigned forms; independent successes may advance review.'),scope:tr(lang,'El bloque mide práctica, no dominio.','Blokeak praktika neurtzen du, ez menderatzea.','The block measures practice, not mastery.')};
  else goal={objective:b.kind==='music-concept'?tr(lang,'Practicar una actividad del ámbito de ','Honekin lotutako jarduera landu: ','Practise within the scope of ')+musicTarget(b.key,lang)!.title:title,criterion:tr(lang,'Completar y registrar la actividad propuesta.','Osatu eta erregistratu proposatutako jarduera.','Complete and record the proposed activity.'),scope:tr(lang,'Participación registrada; no acredita retención.','Parte-hartze erregistratua; ez du atxikipena egiaztatzen.','Recorded participation, not retention.')};
  return {title,detail,href,reason,evidenceLabel,goal};
}
export function readDirectorSession(ctx:DirectorContext):DirectorSession|null{
  try{return normalizeDirectorSession(JSON.parse(profileStorage.getItem(KIMU_DIRECTOR_KEY)??'null'),ctx);}catch{return null;}
}
export function saveDirectorSession(session:DirectorSession):boolean{
  try{profileStorage.setItem(KIMU_DIRECTOR_KEY,JSON.stringify(session));return true;}catch{return false;}
}

/** Navigation affordance only. No stored URL is ever followed. */
export function hasDirectorRouteToday(subject:ActiveSubjectId,today=getTodayDateKey()):boolean{
  try{
    const s=JSON.parse(profileStorage.getItem(KIMU_DIRECTOR_KEY)??'null') as Partial<DirectorSession>|null;
    return s?.version===1&&s.day===today&&Array.isArray(s.blocks)&&s.blocks.some(b=>b?.subject===subject);
  }catch{return false;}
}
