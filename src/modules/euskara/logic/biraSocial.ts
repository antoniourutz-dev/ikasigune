import { createContext,useContext } from 'react';
import { createSeededRng } from './euskaraEngine';
import type { BiraEvent } from '../../../campus/arena/biraSession';
export type BiraSocialRun={seed:number;event:(event:BiraEvent)=>void};
export const BiraSocialContext=createContext<BiraSocialRun|null>(null);
export function useBiraArena(){return useContext(BiraSocialContext);}
export function biraRng(seed:number,scope:string){return createSeededRng('arena-bira:'+seed+':'+scope);}
