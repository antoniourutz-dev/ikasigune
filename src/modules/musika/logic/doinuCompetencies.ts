/** Doinu's competence catalogue uses scopes that the existing games can actually launch.
 * One primary domain per scope; mixed games/arcade scores never become evidence of a pure skill. */
import type { ClefType, GameId, GameLaunchConfig, Language } from '../types/music';
import { PERFORMANCE_PATTERNS } from '../music/theory';
export type DoinuDomain='reading'|'ear'|'rhythm'|'theory'|'performance';
export type DoinuLevel=1|2|3;
type Text=Record<Language,string>;
const tx=(es:string,eu:string,en:string):Text=>({es,eu,en});
export const DOINU_DOMAINS:Record<DoinuDomain,Text>={
 reading:tx('Lectura musical','Musika-irakurketa','Music reading'),
 ear:tx('Oído musical','Musika-entzumena','Ear training'),
 rhythm:tx('Ritmo y dictado','Erritmoa eta diktaketa','Rhythm and dictation'),
 theory:tx('Teoría musical','Musika-teoria','Music theory'),
 performance:tx('Interpretación rítmica','Erritmo-interpretazioa','Rhythmic performance'),
};
export type DoinuSkill={id:string;domain:DoinuDomain;title:Text;config:GameLaunchConfig;prerequisites:string[]};
const clefs:ClefType[]=['treble','bass','alto'];
const clefName:Record<ClefType,Text>={treble:tx('Sol','Sol','Treble'),bass:tx('Fa','Fa','Bass'),alto:tx('Do','Do','Alto')};
const levels:DoinuLevel[]=[1,2,3];
const meters=['2/4','3/4','4/4'] as const;
const earModes=['pitch-compare','note-id','interval','chord','instrument','melody'] as const;
const earNames:Record<typeof earModes[number],Text>={
 'pitch-compare':tx('Distinguir alturas','Altuera bereizi','Compare pitches'),
 'note-id':tx('Identificar notas con referencia','Erreferentziazko notak identifikatu','Identify notes with a reference'),
 interval:tx('Reconocer intervalos','Tarteak ezagutu','Recognise intervals'),
 chord:tx('Distinguir acordes mayores y menores','Akorde maiorrak eta minorrak bereizi','Distinguish major and minor chords'),
 instrument:tx('Reconocer timbres','Tinbreak ezagutu','Recognise timbres'),
 melody:tx('Reconocer melodías modelo','Doinu-ereduak ezagutu','Recognise model melodies'),
};
const levelTitle=(base:Text,l:DoinuLevel):Text=>tx(base.es+' · nivel '+l,base.eu+' · '+l+'. maila',base.en+' · level '+l);
const skills:DoinuSkill[]=[];
function add(id:string,domain:DoinuDomain,title:Text,config:GameLaunchConfig,prerequisites:string[]=[]){
 skills.push({id,domain,title,config,prerequisites});
}
for(const clef of clefs){
 const c=clefName[clef];
 for(const l of levels){
   add('read:'+clef+':'+l,'reading',levelTitle(tx('Leer notas · clave de '+c.es,'Notak irakurri · '+c.eu+' klabea',c.en+' clef note reading'),l),{gameId:'note-reading',clef,level:l},l>1?['read:'+clef+':'+(l-1)]:[]);
 }
 for(const l of [1,2] as const){
   add('place:'+clef+':'+l,'reading',levelTitle(tx('Colocar notas · clave de '+c.es,'Notak kokatu · '+c.eu+' klabea',c.en+' clef note placement'),l),{gameId:'note-placement',clef,level:l},['read:'+clef+':'+l]);
 }
}
for(const mode of earModes)add('ear:'+mode,'ear',earNames[mode],{gameId:'ear-training',earMode:mode},
 mode==='interval'||mode==='note-id'?['ear:pitch-compare']:mode==='chord'?['ear:interval']:[]);
for(const meter of meters)for(const l of levels)add('dict:'+meter+':'+l,'rhythm',levelTitle(tx('Dictado rítmico · '+meter,'Diktaketa erritmikoa · '+meter,'Rhythm dictation · '+meter),l),{gameId:'rhythm-dictation',timeSignature:meter,level:l},l>1?['dict:'+meter+':'+(l-1)]:[]);
for(const mode of ['complete-bar','identify-meter'] as const)for(const l of levels)add('meter:'+mode+':'+l,'theory',levelTitle(mode==='complete-bar'?tx('Completar compases','Konpasak osatu','Complete measures'):tx('Identificar compases','Konpasak identifikatu','Identify meter'),l),{gameId:'measure-surgeon',surgeonMode:mode,level:l},l>1?['meter:'+mode+':'+(l-1)]:[]);
for(const [mode,title] of [
 ['chord',tx('Construir acordes','Akordeak eraiki','Build chords')],
 ['scale',tx('Construir escalas','Eskalak eraiki','Build scales')],
 ['key-signature',tx('Armaduras y tonalidades','Armadurak eta tonalitateak','Key signatures and tonality')],
] as const)add('architect:'+mode,'theory',title,{gameId:'chord-scale-lab',architectMode:mode},mode==='chord'?['architect:scale']:[]);
const perfNames:Record<string,Text>={
 'perf-4-4-basic':tx('Pulso básico · 4/4','Oinarrizko pultsua · 4/4','Basic pulse · 4/4'),
 'perf-4-4-rests':tx('Silencios y pulso · 4/4','Isiluneak eta pultsua · 4/4','Rests and pulse · 4/4'),
 'perf-3-4-waltz':tx('Pulso de vals · 3/4','Bals-pultsua · 3/4','Waltz pulse · 3/4'),
 'perf-4-4-dotted':tx('Figuras con puntillo · 4/4','Puntudun figurak · 4/4','Dotted rhythms · 4/4'),
 'perf-2-4-march':tx('Pulso de marcha · 2/4','Martxa-pultsua · 2/4','March pulse · 2/4'),
};
for(const pattern of PERFORMANCE_PATTERNS)add('perform:'+pattern.id,'performance',perfNames[pattern.id]??tx(pattern.timeSignature,pattern.timeSignature,pattern.timeSignature),{gameId:'rhythm-performance',performancePatternId:pattern.id,level:pattern.level},pattern.id==='perf-4-4-basic'?[]:['perform:perf-4-4-basic']);
export const DOINU_SKILLS:readonly DoinuSkill[]=skills;
const byId=new Map(skills.map(s=>[s.id,s]));
export function getDoinuSkill(id:unknown):DoinuSkill|undefined{return typeof id==='string'?byId.get(id):undefined;}
export const DOINU_TOLERANCE:Record<DoinuLevel,number>={1:135,2:90,3:55};
export const DOINU_SUCCESS_RATE=.8;
export const DOINU_BLOCK_QUESTIONS:Partial<Record<GameId,number>>={'note-reading':8,'note-placement':6,'ear-training':6,'rhythm-dictation':5,'measure-surgeon':6,'chord-scale-lab':6};
export type DoinuTiming={patternId:string;bpm:number;toleranceMs:number;correct:number;early:number;late:number;missed:number;extra:number;offsetMs:number;latencyOffsetMs:number};
export type DoinuCapture={level?:DoinuLevel;audioQuestions?:number;timing?:DoinuTiming};
export type DoinuSessionInput={gameId:GameId;score:number;total:number;practicedConcepts?:{conceptKey:string}[];mistakes?:{conceptKey:string}[];doinuCapture?:DoinuCapture};
export type DoinuEvidence={skillId:string;questions:number;correct:number;success:boolean;timing?:DoinuTiming};
const positive=(v:unknown)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=10000;
function keyScope(gameId:GameId,key:string,level:DoinuLevel|undefined):string|null{
 if(typeof key!=='string'||key.length>160)return null;
 const [head,a,b]=key.split(':');
 if(gameId==='note-reading'&&head==='note'&&level&&b)return 'read:'+a+':'+level;
 if(gameId==='note-placement'&&head==='place'&&level&&b)return 'place:'+a+':'+Math.min(level,2);
 if(gameId==='ear-training'&&head==='ear'&&b)return 'ear:'+(a==='note'?'note-id':a);
 if(gameId==='rhythm-dictation'&&head==='rhythm-dict'&&level&&b==='L'+level)return 'dict:'+a+':'+level;
 if(gameId==='measure-surgeon'&&head==='surgeon'&&level&&b)return 'meter:'+a+':'+level;
 if(gameId==='chord-scale-lab'&&head==='architect'&&b)return 'architect:'+(a==='keysig'?'key-signature':a);
 return null;
}
export function normalizeDoinuTiming(raw:unknown):DoinuTiming|undefined{
 const t=raw as DoinuTiming|null;
 if(!t||typeof t.patternId!=='string')return;
 const pattern=PERFORMANCE_PATTERNS.find(p=>p.id===t.patternId);if(!pattern)return;
 if(t.bpm!==80||t.toleranceMs!==DOINU_TOLERANCE[pattern.level]||![t.correct,t.early,t.late,t.missed,t.extra].every(positive)||!Number.isFinite(t.offsetMs)||Math.abs(t.offsetMs)>500||!Number.isFinite(t.latencyOffsetMs)||Math.abs(t.latencyOffsetMs)>250)return;
 if(t.correct+t.early+t.late+t.missed!==pattern.events.filter(e=>!e.isRest).length)return;
 return {patternId:pattern.id,bpm:t.bpm,toleranceMs:t.toleranceMs,correct:t.correct,early:t.early,late:t.late,missed:t.missed,extra:t.extra,offsetMs:t.offsetMs,latencyOffsetMs:t.latencyOffsetMs};
}
/** Never infer per-item accuracy from coarse arcade rewards or incomplete/mixed rounds.
 * Audible sessions require every answered question to have had a playback opportunity.
 * Performance uses actual timing counts, not rounded XP score. */
export function extractDoinuEvidence(input:DoinuSessionInput):DoinuEvidence|undefined{
 const cap=input.doinuCapture;if(!cap)return;
 if(input.gameId==='rhythm-performance'){
   const t=normalizeDoinuTiming(cap.timing);if(!t)return;
   const pattern=PERFORMANCE_PATTERNS.find(p=>p.id===t.patternId)!;
   if(input.practicedConcepts?.length!==1||input.practicedConcepts[0].conceptKey!=='rhythm-perf:'+pattern.id)return;
   const total=t.correct+t.early+t.late+t.missed;
   return {skillId:'perform:'+pattern.id,questions:total,correct:t.correct,success:t.correct/total>=DOINU_SUCCESS_RATE&&t.extra===0,timing:t};
 }
 const total=DOINU_BLOCK_QUESTIONS[input.gameId];
 // Ear training's exact total is also verified at source: require the actual full block.
 if(!total||input.total!==total||!positive(input.score)||input.score>total||!Array.isArray(input.practicedConcepts)||input.practicedConcepts.length!==total)return;
 if(!Array.isArray(input.mistakes)||input.mistakes.length!==total-input.score)return;
 if((input.gameId==='ear-training'||input.gameId==='rhythm-dictation')&&cap.audioQuestions!==total)return;
 const level=levels.includes(cap.level as DoinuLevel)?cap.level:undefined;
 const keys=input.practicedConcepts.map(p=>p?.conceptKey);
 const scope=keyScope(input.gameId,keys[0],level);
 if(!scope||!getDoinuSkill(scope)||keys.some(k=>keyScope(input.gameId,k,level)!==scope))return;
 const counts=new Map<string,number>();for(const k of keys)counts.set(k,(counts.get(k)??0)+1);
 for(const miss of input.mistakes){const n=counts.get(miss?.conceptKey)??0;if(n===0)return;counts.set(miss.conceptKey,n-1);}
 return {skillId:scope,questions:total,correct:input.score,success:input.score/total>=DOINU_SUCCESS_RATE};
}

/** Legacy concept keys are only used to suppress stale overlapping recommendations. */
export function legacyMatchesDoinu(key:string,skillId:string):boolean{
 const s=getDoinuSkill(skillId);if(!s)return false;
 if(s.config.gameId==='rhythm-performance')return key==='rhythm-perf:'+s.config.performancePatternId;
 return keyScope(s.config.gameId,key,s.config.level)===skillId;
}
