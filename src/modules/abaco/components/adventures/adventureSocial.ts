import { useCallback,useEffect,useRef } from 'react';
import type { BridgeDifficultyMode,BridgeStepChallenge } from '../../game/adventureEngine';
/** A social adapter supplies progress events, not personal learning state. */
export type AdventureSocialRun={
 onStep:(completed:number)=>void;
 bridgeStep?:(index:number,mode:BridgeDifficultyMode)=>BridgeStepChallenge;
};
/** Cancel delayed transitions and projectile animation when leaving an adventure. */
export function useAdventureLifetime(){
 const timers=useRef(new Set<number>()),frames=useRef(new Set<number>()),alive=useRef(true);
 useEffect(()=>{
  alive.current=true;
  return ()=>{alive.current=false;timers.current.forEach(id=>window.clearTimeout(id));frames.current.forEach(id=>window.cancelAnimationFrame(id));timers.current.clear();frames.current.clear();};
 },[]);
 const later=useCallback((fn:()=>void,delay:number)=>{
  if(!alive.current)return;
  const id=window.setTimeout(()=>{timers.current.delete(id);if(alive.current)fn();},delay);
  timers.current.add(id);
 },[]);
 const frame=useCallback((fn:FrameRequestCallback)=>{
  if(!alive.current)return;
  const id=window.requestAnimationFrame(now=>{frames.current.delete(id);if(alive.current)fn(now);});
  frames.current.add(id);
 },[]);
 return {later,frame};
}
