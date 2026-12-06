import type { EuskaraGameMode,EuskaraLevelId,SupportLanguage } from '../../modules/euskara/types';
import type { ArenaPlayerInput,ArenaParticipant } from './arenaEngine';
import { validAvatarId } from '../studentAvatars';
export const BIRA_LEVELS=['hasiberriak','esploratzaileak','bidelariak','adituak','maisuak'] as const;
export const BIRA_RULES={
 'bira-bridge':{game:'kaia-zubia',mode:'race',levels:BIRA_LEVELS.slice(0,3)},
 'bira-memory':{game:'azoka-bikoteak',mode:'board',levels:BIRA_LEVELS},
 'bira-lightning':{game:'tximista-arcade',mode:'sprint',levels:BIRA_LEVELS},
 'bira-search':{game:'baso-zopa',mode:'board',levels:BIRA_LEVELS},
 'bira-hunt':{game:'hitz-ehiza',mode:'duel',levels:BIRA_LEVELS},
 'bira-sentence':{game:'esaldi-eraikitzailea',mode:'coop',levels:BIRA_LEVELS.slice(0,3)},
 'bira-river':{game:'erreka-aditzak',mode:'relay',levels:BIRA_LEVELS.slice(0,3)},
 'bira-rhyme':{game:'bertso-errima',mode:'duel',levels:BIRA_LEVELS.slice(2)},
} as const;
export type BiraArenaId=keyof typeof BIRA_RULES;
export type BiraReport={mode:EuskaraGameMode;correct:number;total:number;tximistaScore?:number};
export type BiraEvent={kind:'attempt'|'round';index:number;success?:boolean};
export type BiraSession={
 gameId:BiraArenaId;seed:number;level:EuskaraLevelId;language:SupportLanguage;players:ArenaParticipant[];
 groups:{id:string;playerIds:string[]}[];groupIndex:number;phase:'ready'|'playing'|'complete';
 turn:number;points:Record<string,number>;startedAt:number|null;results:Record<string,BiraReport&{elapsedMs:number}>;
};
export function isBiraArenaId(id:unknown):id is BiraArenaId{return typeof id==='string'&&Object.prototype.hasOwnProperty.call(BIRA_RULES,id);}
export function createBiraSession(input:{gameId:BiraArenaId;seed:number;level:EuskaraLevelId;language:SupportLanguage;players:ArenaPlayerInput[]}):BiraSession|null{
 if(!isBiraArenaId(input.gameId)||!Number.isInteger(input.seed)||input.seed<0||input.seed>0xffffffff)return null;
 const rule=BIRA_RULES[input.gameId],shared=['board','coop','relay'].includes(rule.mode),n=input.players.length;
 if(!rule.levels.includes(input.level)||!['eu','es','en'].includes(input.language)||(shared?n<2||n>4:n!==2))return null;
 const players:ArenaParticipant[]=[];
 for(let i=0;i<n;i++){
  const p=input.players[i],name=p.name.trim().slice(0,32);
  if(!name||!validAvatarId(p.avatarId))return null;
  players.push({id:'p'+(i+1),name,avatarId:p.avatarId,team:(i%2) as 0|1});
 }
 const groups=shared?[{id:'shared',playerIds:players.map(p=>p.id)}]:players.map(p=>({id:p.id,playerIds:[p.id]}));
 return {gameId:input.gameId,seed:input.seed,level:input.level,language:input.language,players,groups,groupIndex:0,phase:'ready',turn:0,points:{},startedAt:null,results:{}};
}
export function biraGroup(s:BiraSession){return s.phase==='complete'?undefined:s.groups[s.groupIndex];}
export function biraOperator(s:BiraSession){const g=biraGroup(s);return g?s.players.find(p=>p.id===g.playerIds[s.turn%g.playerIds.length]):undefined;}
export function beginBiraHeat(s:BiraSession,now:number):BiraSession{return s.phase==='ready'&&Number.isFinite(now)&&now>=0?{...s,phase:'playing',startedAt:now}:s;}
export function applyBiraEvent(s:BiraSession,seed:number,groupIndex:number,event:BiraEvent):BiraSession{
 if(s.phase!=='playing'||s.seed!==seed||s.groupIndex!==groupIndex||event.index!==s.turn+1)return s;
 const mode=BIRA_RULES[s.gameId].mode;
 if(mode==='board'&&event.kind==='attempt'&&typeof event.success==='boolean'){
  const p=biraOperator(s);if(!p||Object.values(s.points).reduce((a,b)=>a+b,0)>=6)return s;
  return {...s,turn:s.turn+1,points:event.success?{...s.points,[p.id]:(s.points[p.id]??0)+1}:s.points};
 }
 if((mode==='coop'||mode==='relay')&&event.kind==='round'&&event.index<=6)return {...s,turn:s.turn+1};
 return s;
}
export function finishBiraHeat(s:BiraSession,seed:number,groupIndex:number,report:BiraReport,now:number):BiraSession{
 const g=biraGroup(s),rule=BIRA_RULES[s.gameId];
 if(s.phase!=='playing'||s.seed!==seed||s.groupIndex!==groupIndex||!g||s.results[g.id]||report.mode!==rule.game||s.startedAt===null||!Number.isFinite(now)||now<s.startedAt)return s;
 if(![report.correct,report.total,report.tximistaScore??0].every(n=>Number.isSafeInteger(n)&&n>=0)||report.total<1||report.correct>report.total)return s;
 if(rule.mode==='board'&&(report.total!==6||report.correct!==6||Object.values(s.points).reduce((a,b)=>a+b,0)!==6))return s;
 const last=groupIndex+1===s.groups.length;
 return {...s,results:{...s.results,[g.id]:{...report,elapsedMs:Math.round(now-s.startedAt)}},phase:last?'complete':'ready',groupIndex:last?groupIndex:groupIndex+1,turn:last?s.turn:0,startedAt:null};
}
export function compareBiraReports(gameId:BiraArenaId,a:BiraReport&{elapsedMs:number},b:BiraReport&{elapsedMs:number}){
 if(gameId==='bira-lightning')return (b.tximistaScore??0)-(a.tximistaScore??0)||b.correct-a.correct;
 return b.correct*a.total-a.correct*b.total||(gameId==='bira-bridge'?a.elapsedMs-b.elapsedMs:0);
}
export function biraWinners(s:BiraSession):string[]{
 const mode=BIRA_RULES[s.gameId].mode;
 if(s.phase!=='complete'||mode==='coop'||mode==='relay')return [];
 if(mode==='board'){const best=Math.max(...s.players.map(p=>s.points[p.id]??0));return s.players.filter(p=>(s.points[p.id]??0)===best).map(p=>p.id);}
 const groups=[...s.groups].sort((a,b)=>compareBiraReports(s.gameId,s.results[a.id],s.results[b.id]));
 return groups.filter(g=>compareBiraReports(s.gameId,s.results[g.id],s.results[groups[0].id])===0).map(g=>g.id);
}
