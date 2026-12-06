import { lazy, Suspense, useState } from 'react';
import { ArrowRight, Users } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
const TeamPlayPanel=lazy(()=>import('./TeamPlayPanel'));
export function TeamPlayLauncher({language}:{language:CampusLanguage}){
 const [open,setOpen]=useState(false);
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 return <section className="rounded-2xl border border-[#C7D8B7] bg-white p-4 sm:p-5 dark:border-[#354B34] dark:bg-[#151F16]" aria-labelledby="team-play-title">
  {open?<Suspense fallback={<p role="status" className="text-sm">{t('Preparando los retos…','Erronkak prestatzen…','Preparing challenges…')}</p>}><TeamPlayPanel language={language} onClose={()=>setOpen(false)}/></Suspense>:<div className="flex flex-wrap items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#F0F6E9] text-[#4B6E2A] dark:bg-[#243023] dark:text-[#A9CE7A]"><Users size={24}/></div><div className="min-w-0 flex-1"><h3 id="team-play-title" className="text-lg font-bold text-slate-900 dark:text-white">{t('Jugar en equipo','Taldean jolastu','Play together')}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('Compartid un dispositivo: retos cooperativos o duelo entre dos equipos.','Partekatu gailua: erronka kooperatiboak edo bi talderen arteko lehia.','Share one device: cooperative challenges or a two-team duel.')}</p></div><button type="button" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-bold text-white" onClick={()=>setOpen(true)}>{t('Jugar juntos','Elkarrekin jolastu','Play together')}<ArrowRight size={17}/></button></div>}
 </section>;
}
