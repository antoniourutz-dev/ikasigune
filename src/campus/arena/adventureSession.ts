import type { ArenaPlayerInput,ArenaParticipant } from './arenaEngine';
import { validAvatarId } from '../studentAvatars';
export const ADVENTURE_RULES={
 'ku-bridge':{chapter:'puente-tablas',mode:'race',total:6},
 'ku-radar':{chapter:'radar-coordenadas',mode:'precision',total:6},
 'ku-maze':{chapter:'laberinto-tesoro',mode:'coop',total:5},
 'ku-potions':{chapter:'fabrica-pociones',mode:'teams',total:5},
 'ku-cannon':{chapter:'canon-parabolico',mode:'precision',total:6},
 'ku-lighthouse':{chapter:'faro-isla',mode:'coop',total:6},
} as const;
export type AdventureArenaId=keyof typeof ADVENTURE_RULES;
export type AdventureGroup={id:string;playerIds:string[]};
export type AdventureResult={completed:number;mistakes:number;hints:number;elapsedMs:number;penaltyMs:number};
export type AdventureSession={
 gameId:AdventureArenaId;seed:number;players:ArenaParticipant[];groups:AdventureGroup[];
 groupIndex:number;step:number;phase:'ready'|'playing'|'complete';startedAt:number|null;
 results:Record<string,AdventureResult>;
};
export function isAdventureArenaId(id:unknown):id is AdventureArenaId{
 return typeof id==='string'&&Object.prototype.hasOwnProperty.call(ADVENTURE_RULES,id);
}
export function createAdventureSession(input:{gameId:AdventureArenaId;seed:number;players:ArenaPlayerInput[]}):AdventureSession|null{
 if(!isAdventureArenaId(input.gameId)||!Number.isInteger(input.seed)||input.seed<0||input.seed>0xffffffff)return null;
 const mode=ADVENTURE_RULES[input.gameId].mode,n=input.players.length;
 if(mode==='teams'?n!==4:mode==='coop'?n<2||n>4:n!==2)return null;
 const players:ArenaParticipant[]=[];
 for(let i=0;i<n;i++){
  const p=input.players[i],name=p.name.trim().slice(0,32);
  if(!name||!validAvatarId(p.avatarId))return null;
  players.push({id:'p'+(i+1),name,avatarId:p.avatarId,team:(mode==='coop'?0:i%2) as 0|1});
 }
 const groups:AdventureGroup[]=mode==='coop'?[{id:'coop',playerIds:players.map(p=>p.id)}]:
  mode==='teams'?([0,1] as const).map(team=>({id:'team-'+team,playerIds:players.filter(p=>p.team===team).map(p=>p.id)})):
  players.map(p=>({id:p.id,playerIds:[p.id]}));
 return {gameId:input.gameId,seed:input.seed,players,groups,groupIndex:0,step:0,phase:'ready',startedAt:null,results:{}};
}
export function activeAdventureGroup(s:AdventureSession){return s.phase==='complete'?undefined:s.groups[s.groupIndex];}
export function adventureOperator(s:AdventureSession){
 const group=activeAdventureGroup(s);if(!group)return undefined;
 const step=Math.min(s.step,ADVENTURE_RULES[s.gameId].total-1);
 return s.players.find(p=>p.id===group.playerIds[step%group.playerIds.length]);
}
export function beginAdventureGroup(s:AdventureSession,now:number):AdventureSession{
 return s.phase==='ready'&&Number.isFinite(now)&&now>=0?{...s,phase:'playing',startedAt:now,step:0}:s;
}
export function advanceAdventureStep(s:AdventureSession,seed:number,groupIndex:number,completed:number):AdventureSession{
 if(s.phase!=='playing'||s.seed!==seed||s.groupIndex!==groupIndex||!Number.isInteger(completed)||completed!==s.step+1||completed>ADVENTURE_RULES[s.gameId].total)return s;
 return {...s,step:completed};
}
export function finishAdventureGroup(s:AdventureSession,seed:number,groupIndex:number,metrics:{challengesCompleted?:number;totalChallenges?:number;mistakes?:number;hintsUsed?:number}|undefined,now:number):AdventureSession{
 const group=activeAdventureGroup(s),total=ADVENTURE_RULES[s.gameId].total;
 if(s.phase!=='playing'||s.seed!==seed||s.groupIndex!==groupIndex||!group||s.results[group.id]||s.startedAt===null||s.step!==total||metrics?.challengesCompleted!==total||metrics.totalChallenges!==total||!Number.isFinite(now)||now<s.startedAt)return s;
 const mistakes=metrics.mistakes??0,hints=metrics.hintsUsed??0;
 if(![mistakes,hints].every(n=>Number.isSafeInteger(n)&&n>=0))return s;
 const elapsedMs=Math.round(now-s.startedAt);
 const result={completed:total,mistakes,hints,elapsedMs,penaltyMs:elapsedMs+mistakes*10000+hints*5000};
 const last=groupIndex+1===s.groups.length;
 return {...s,results:{...s.results,[group.id]:result},phase:last?'complete':'ready',groupIndex:last?groupIndex:groupIndex+1,step:last?total:0,startedAt:null};
}
export function compareAdventureResults(gameId:AdventureArenaId,a:AdventureResult,b:AdventureResult){
 return ADVENTURE_RULES[gameId].mode==='race'?a.penaltyMs-b.penaltyMs:a.mistakes-b.mistakes||a.hints-b.hints;
}
export function adventureWinners(s:AdventureSession):string[]{
 if(s.phase!=='complete'||ADVENTURE_RULES[s.gameId].mode==='coop')return [];
 const ranked=s.groups.filter(g=>s.results[g.id]).sort((a,b)=>compareAdventureResults(s.gameId,s.results[a.id],s.results[b.id]));
 return ranked.filter(g=>compareAdventureResults(s.gameId,s.results[g.id],s.results[ranked[0].id])===0).map(g=>g.id);
}
