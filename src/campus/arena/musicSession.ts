import type { GameId,GameLaunchConfig,ClefType } from '../../modules/musika/types/music';
import type { ArenaPlayerInput,ArenaParticipant } from './arenaEngine';
import { validAvatarId } from '../studentAvatars';
export const MUSIC_RULES={
 'doinu-highway':{gameId:'rhythm-highway',mode:'duel',level:true,clef:false,instrument:'piano'},
 'doinu-runner':{gameId:'pitch-runner',mode:'duel',level:true,clef:false,instrument:'piano'},
 'doinu-invaders':{gameId:'interval-invaders',mode:'coop',level:false,clef:false,instrument:'piano'},
 'doinu-falling':{gameId:'falling-notes',mode:'duel',level:true,clef:true,instrument:'marimba'},
 'doinu-memory':{gameId:'musical-memory',mode:'board',level:false,clef:true,instrument:'xylophone'},
 'doinu-detective':{gameId:'melody-detective',mode:'teams',level:true,clef:true,instrument:'piano'},
 'doinu-ear':{gameId:'ear-training',mode:'duel',level:false,clef:false,instrument:'piano'},
} as const;
export type MusicArenaId=keyof typeof MUSIC_RULES;
export type EarArenaMode='pitch-compare'|'note-id'|'interval'|'chord'|'melody';
export type MusicArenaSettings={level:1|2|3;clef:ClefType;earMode:EarArenaMode;pairCount:3|4|6};
export type MusicReport={gameId:GameId;score:number;total:number;arenaPoints?:number;arenaVictory?:boolean;arenaAudioQuestions?:number};
export type MusicEvent={kind:'pair'|'enemy'|'round';index:number;success?:boolean};
export type MusicSession={
 gameId:MusicArenaId;seed:number;settings:MusicArenaSettings;players:ArenaParticipant[];
 groups:{id:string;playerIds:string[]}[];groupIndex:number;phase:'ready'|'playing'|'complete';
 turn:number;pairScores:Record<string,number>;results:Record<string,MusicReport>;
};
export const defaultMusicSettings:MusicArenaSettings={level:1,clef:'treble',earMode:'pitch-compare',pairCount:4};
export function isMusicArenaId(id:unknown):id is MusicArenaId{return typeof id==='string'&&Object.prototype.hasOwnProperty.call(MUSIC_RULES,id);}
export function createMusicSession(input:{gameId:MusicArenaId;seed:number;settings:MusicArenaSettings;players:ArenaPlayerInput[]}):MusicSession|null{
 if(!isMusicArenaId(input.gameId)||!Number.isInteger(input.seed)||input.seed<0||input.seed>0xffffffff)return null;
 const rule=MUSIC_RULES[input.gameId],n=input.players.length,settings=input.settings;
 if(rule.mode==='teams'?n!==4:rule.mode==='duel'?n!==2:n<2||n>4)return null;
 if(![1,2,3].includes(settings.level)||!['treble','bass'].includes(settings.clef)||!['pitch-compare','note-id','interval','chord','melody'].includes(settings.earMode)||![3,4,6].includes(settings.pairCount))return null;
 const players:ArenaParticipant[]=[];
 for(let i=0;i<n;i++){
  const p=input.players[i],name=p.name.trim().slice(0,32);
  if(!name||!validAvatarId(p.avatarId))return null;
  players.push({id:'p'+(i+1),name,avatarId:p.avatarId,team:(rule.mode==='coop'||rule.mode==='board'?0:i%2) as 0|1});
 }
 const groups=rule.mode==='coop'||rule.mode==='board'?[{id:'shared',playerIds:players.map(p=>p.id)}]:
  rule.mode==='teams'?([0,1] as const).map(team=>({id:'team-'+team,playerIds:players.filter(p=>p.team===team).map(p=>p.id)})):
  players.map(p=>({id:p.id,playerIds:[p.id]}));
 return {gameId:input.gameId,seed:input.seed,settings:{...settings},players,groups,groupIndex:0,phase:'ready',turn:0,pairScores:{},results:{}};
}
export function musicGroup(s:MusicSession){return s.phase==='complete'?undefined:s.groups[s.groupIndex];}
export function musicOperator(s:MusicSession){const g=musicGroup(s);return g?s.players.find(p=>p.id===g.playerIds[s.turn%g.playerIds.length]):undefined;}
export function beginMusicHeat(s:MusicSession):MusicSession{return s.phase==='ready'?{...s,phase:'playing'}:s;}
export function applyMusicEvent(s:MusicSession,seed:number,groupIndex:number,event:MusicEvent):MusicSession{
 if(s.phase!=='playing'||s.seed!==seed||s.groupIndex!==groupIndex||event.index!==s.turn+1)return s;
 const mode=MUSIC_RULES[s.gameId].mode;
 if(mode==='board'&&event.kind==='pair'&&typeof event.success==='boolean'){
  const p=musicOperator(s);
  if(!p||Object.values(s.pairScores).reduce((a,b)=>a+b,0)>=s.settings.pairCount)return s;
  return {...s,turn:s.turn+1,pairScores:event.success?{...s.pairScores,[p.id]:(s.pairScores[p.id]??0)+1}:s.pairScores};
 }
 if((mode==='coop'&&event.kind==='enemy')||(mode==='teams'&&event.kind==='round'&&event.index<=6))return {...s,turn:s.turn+1};
 return s;
}
export function finishMusicHeat(s:MusicSession,seed:number,groupIndex:number,report:MusicReport):MusicSession{
 const g=musicGroup(s),rule=MUSIC_RULES[s.gameId];
 if(s.phase!=='playing'||s.seed!==seed||s.groupIndex!==groupIndex||!g||s.results[g.id]||report.gameId!==rule.gameId)return s;
 if(![report.score,report.total,report.arenaPoints??0,report.arenaAudioQuestions??0].every(n=>Number.isSafeInteger(n)&&n>=0)||report.total<1||report.score>report.total)return s;
 if(rule.mode==='board'&&Object.values(s.pairScores).reduce((a,b)=>a+b,0)!==s.settings.pairCount)return s;
 if(rule.mode==='teams'&&s.turn!==6)return s;
 if(s.gameId==='doinu-ear'&&(report.total!==6||report.arenaAudioQuestions!==report.total))return s;
 const last=groupIndex+1===s.groups.length;
 return {...s,results:{...s.results,[g.id]:{...report}},phase:last?'complete':'ready',groupIndex:last?groupIndex:groupIndex+1,turn:last?s.turn:0};
}
export function musicLaunchConfig(s:MusicSession):GameLaunchConfig{return {gameId:MUSIC_RULES[s.gameId].gameId,level:s.settings.level,clef:s.settings.clef,earMode:s.settings.earMode};}
export function compareMusicReports(gameId:MusicArenaId,a:MusicReport,b:MusicReport){
 if(gameId==='doinu-highway')return (b.arenaPoints??0)-(a.arenaPoints??0)||b.score-a.score;
 return b.score*a.total-a.score*b.total||(b.arenaPoints??0)-(a.arenaPoints??0);
}
export function musicWinners(s:MusicSession):string[]{
 if(s.phase!=='complete'||MUSIC_RULES[s.gameId].mode==='coop')return [];
 if(MUSIC_RULES[s.gameId].mode==='board'){
  const best=Math.max(...s.players.map(p=>s.pairScores[p.id]??0));
  return s.players.filter(p=>(s.pairScores[p.id]??0)===best).map(p=>p.id);
 }
 const groups=[...s.groups].sort((a,b)=>compareMusicReports(s.gameId,s.results[a.id],s.results[b.id]));
 return groups.filter(g=>compareMusicReports(s.gameId,s.results[g.id],s.results[groups[0].id])===0).map(g=>g.id);
}
