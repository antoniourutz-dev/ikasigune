import { lazy, Suspense, useState } from 'react';
import { ArrowRight, LockKeyhole, Users } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
const TeamPlayPanel=lazy(()=>import('./TeamPlayPanel'));
const EscapeRoomPanel=lazy(()=>import('./EscapeRoomPanel'));
export function TeamPlayLauncher({language}:{language:CampusLanguage}){
 const [open,setOpen]=useState<'challenge'|'escape'|null>(null);
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 return <section className="rounded-2xl border border-[#C7D8B7] bg-white p-4 sm:p-5 dark:border-[#354B34] dark:bg-[#151F16]" aria-labelledby="team-play-title">
 {open?<Suspense fallback={<p role="status" className="text-sm">{t('Preparando los retos…','Erronkak prestatzen…','Preparing challenges…')}</p>}>{open==='escape'?<EscapeRoomPanel language={language} onClose={()=>setOpen(null)}/>:<TeamPlayPanel language={language} onClose={()=>setOpen(null)}/>}</Suspense>:<div className="space-y-4">
 <div className="flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#F0F6E9] text-[#4B6E2A] dark:bg-[#243023] dark:text-[#A9CE7A]"><Users size={24}/></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wide text-[#4B6E2A] dark:text-[#A9CE7A]">IkasiGune Social</p><h3 id="team-play-title" className="text-lg font-bold text-slate-900 dark:text-white">{t('Jugar en equipo','Taldean jolastu','Play together')}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('Un dispositivo, muchas maneras de aprender juntos.','Gailu bat, elkarrekin ikasteko modu asko.','One device, many ways to learn together.')}</p></div></div>
 <div className="grid gap-3 sm:grid-cols-2">{([{id:'escape',icon:LockKeyhole,title:t('Escape Room de los Guardianes','Zaindarien ihes-gela','Guardians’ escape room'),desc:t('Tres salas, tres sellos y una única puerta. Cooperación de 2–4 jugadores.','Hiru gela, hiru zigilu eta ate bakarra. 2–4 jokalari elkarlanean.','Three rooms, three seals and one door. 2–4 players cooperate.')},{id:'challenge',icon:Users,title:t('Reto de los guardianes','Zaindarien erronka','Guardians’ challenge'),desc:t('Doce retos por turnos. Cooperación o duelo de dos equipos.','Hamabi erronka txandaka. Elkarlana edo bi talderen lehia.','Twelve turn-based challenges. Cooperate or compete as two teams.')}] as const).map(g=><article key={g.id} className="flex flex-col items-start gap-2 rounded-xl border border-stone-200 p-4 dark:border-slate-700"><g.icon size={22} className="text-[#4B6E2A] dark:text-[#A9CE7A]"/><h4 className="font-bold">{g.title}</h4><p className="flex-1 text-sm text-slate-600 dark:text-slate-300">{g.desc}</p><button type="button" className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-bold text-white" onClick={()=>setOpen(g.id)}>{t('Jugar','Jolastu','Play')}<ArrowRight size={17}/></button></article>)}</div>
 </div>}
 </section>;
}
