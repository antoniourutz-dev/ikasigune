import { createContext,useContext } from 'react';
import type { MusicEvent,MusicReport } from '../../../campus/arena/musicSession';
export interface MusicSocialRun {
 seed:number;
 pairCount:3|4|6;
 event:(event:MusicEvent)=>void;
 report:(report:MusicReport)=>void;
}
export const MusicSocialContext=createContext<MusicSocialRun|null>(null);
export function useMusicArena(){return useContext(MusicSocialContext);}
export function musicRng(seed:number,round=0):()=>number{
 let value=(seed^Math.imul(round+1,0x9e3779b9))>>>0;
 return ()=>{
  value=(value+0x6d2b79f5)>>>0;
  let t=Math.imul(value^(value>>>15),value|1);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
export function shuffleMusic<T>(items:readonly T[],rng:()=>number=Math.random):T[]{
 const result=[...items];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
