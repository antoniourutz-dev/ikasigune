/** Reuse the native math generators with a reproducible question stream. */
import { generateArcadeProblem,generateTablesArcadeProblem,type MathProblem } from '../../modules/abaco/math/problemGenerator';
import type { ArenaSession } from './arenaEngine';
export function arenaRng(seed:number):()=>number{
 let value=seed>>>0;
 return ()=>{
  value=(value+0x6d2b79f5)>>>0;
  let t=Math.imul(value^(value>>>15),value|1);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
export function arenaMathQuestion(s:Pick<ArenaSession,'gameId'|'track'|'seed'>,roundIndex:number):MathProblem{
 const rng=arenaRng((s.seed^Math.imul(roundIndex+1,0x9e3779b9))>>>0);
 const q=s.gameId==='ku-tablas'?generateTablesArcadeProblem(roundIndex,rng):generateArcadeProblem(s.track,roundIndex,rng);
 return {...q,id:'arena-'+s.gameId+'-'+roundIndex};
}
