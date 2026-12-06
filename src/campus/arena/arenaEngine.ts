/** Pure local social sessions: no personal progress, accounts or persistence. */
import { validAvatarId } from '../studentAvatars';
export type ArenaGameId='ku-contrarreloj'|'ku-tablas';
export type ArenaMode='duel'|'teams';
export type ArenaTrack='exploradores'|'constructores'|'estrategas';
export type ArenaParticipant={id:string;name:string;avatarId:number;team:0|1};
export type ArenaPlayerInput={name:string;avatarId:number};
export type ArenaScore={score:number;correct:number;total:number;bestCombo:number};
export type ArenaSession={
 gameId:ArenaGameId;mode:ArenaMode;track:ArenaTrack;seed:number;
 players:ArenaParticipant[];heatIndex:number;phase:'ready'|'playing'|'complete';
 results:Record<string,ArenaScore>;
};
export const ARENA_MODES=['duel','teams'] as const;
export const ARENA_TRACKS=['exploradores','constructores','estrategas'] as const;
export function isArenaGameId(id:unknown):id is ArenaGameId{return id==='ku-contrarreloj'||id==='ku-tablas';}
export function createArenaSession(input:{gameId:ArenaGameId;mode:ArenaMode;track?:ArenaTrack;seed:number;players:ArenaPlayerInput[]}):ArenaSession|null{
 if(!isArenaGameId(input.gameId)||!ARENA_MODES.includes(input.mode)||!Number.isInteger(input.seed)||input.seed<0||input.seed>0xffffffff)return null;
 const track=input.gameId==='ku-tablas'?'exploradores':input.track;
 if(!track||!ARENA_TRACKS.includes(track)||input.players.length!==(input.mode==='duel'?2:4))return null;
 const players:ArenaParticipant[]=[];
 for(let i=0;i<input.players.length;i++){
  const p=input.players[i],name=p.name.trim().slice(0,32);
  if(!name||!validAvatarId(p.avatarId))return null;
  players.push({id:'p'+(i+1),name,avatarId:p.avatarId,team:(i%2) as 0|1});
 }
 return {gameId:input.gameId,mode:input.mode,track,seed:input.seed,players,heatIndex:0,phase:'ready',results:{}};
}
export function activeArenaPlayer(s:ArenaSession):ArenaParticipant|undefined{
 return s.phase==='complete'?undefined:s.players[s.heatIndex];
}
export function beginArenaHeat(s:ArenaSession):ArenaSession{
 return s.phase==='ready'&&activeArenaPlayer(s)?{...s,phase:'playing'}:s;
}
export function validArenaScore(value:ArenaScore):boolean{
 return [value.score,value.correct,value.total,value.bestCombo].every(n=>Number.isSafeInteger(n)&&n>=0)&&value.correct<=value.total&&value.bestCombo<=value.correct;
}
export function finishArenaHeat(s:ArenaSession,playerId:string,heatIndex:number,result:ArenaScore):ArenaSession{
 if(s.phase!=='playing'||s.heatIndex!==heatIndex||activeArenaPlayer(s)?.id!==playerId||s.results[playerId]||!validArenaScore(result))return s;
 const last=heatIndex+1===s.players.length;
 return {...s,results:{...s.results,[playerId]:{...result}},heatIndex:last?heatIndex:heatIndex+1,phase:last?'complete':'ready'};
}
export function arenaStandings(s:ArenaSession){
 const scoreOf=(id:string)=>s.results[id]?.score??0;
 if(s.mode==='teams')return ([0,1] as const).map(team=>({id:'team-'+team,team,score:s.players.filter(p=>p.team===team).reduce((sum,p)=>sum+scoreOf(p.id),0)})).sort((a,b)=>b.score-a.score);
 return s.players.map(p=>({id:p.id,team:p.team,score:scoreOf(p.id)})).sort((a,b)=>b.score-a.score);
}
export function arenaWinners(s:ArenaSession):string[]{
 if(s.phase!=='complete')return [];
 const standings=arenaStandings(s);
 return standings.filter(row=>row.score===standings[0]?.score).map(row=>row.id);
}
