import { lazy,Suspense,useState } from 'react';
import { ArrowRight,BookOpen,Gamepad2,LockKeyhole,Music2,Users,Zap } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { ARENA_CATALOG } from '../arena/arenaCatalog';
import { isArenaGameId } from '../arena/arenaEngine';
import { isAdventureArenaId } from '../arena/adventureSession';
import { isMusicArenaId } from '../arena/musicSession';
import { isBiraArenaId } from '../arena/biraSession';
const ArenaBiraPanel=lazy(()=>import('./ArenaBiraPanel'));
const ArenaMusicPanel=lazy(()=>import('./ArenaMusicPanel'));
const ArenaAdventurePanel=lazy(()=>import('./ArenaAdventurePanel'));
const TeamPlayPanel=lazy(()=>import('./TeamPlayPanel'));
const EscapeRoomPanel=lazy(()=>import('./EscapeRoomPanel'));
const ArenaArcadePanel=lazy(()=>import('./ArenaArcadePanel'));
type OpenGame=typeof ARENA_CATALOG[number]['id'];
export function TeamPlayLauncher({language,initialName}:{language:CampusLanguage;initialName?:string}){
 const [open,setOpen]=useState<OpenGame|null>(null);
 const [filter,setFilter]=useState<'all'|'math'|'music'|'basque'|'mixed'>('all');
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const close=()=>setOpen(null);
 return <section className="rounded-2xl border border-[#C7D8B7] bg-white p-4 sm:p-5 dark:border-[#354B34] dark:bg-[#151F16]" aria-labelledby="team-play-title">
 {open?<Suspense fallback={<p role="status">{t('Preparando el juego…','Jokoa prestatzen…','Preparing game…')}</p>}>{isArenaGameId(open)?<ArenaArcadePanel language={language} gameId={open} initialName={initialName} onClose={close}/>:isAdventureArenaId(open)?<ArenaAdventurePanel language={language} gameId={open} initialName={initialName} onClose={close}/>:isMusicArenaId(open)?<ArenaMusicPanel language={language} gameId={open} initialName={initialName} onClose={close}/>:isBiraArenaId(open)?<ArenaBiraPanel language={language} gameId={open} initialName={initialName} onClose={close}/>:open==='escape'?<EscapeRoomPanel language={language} onClose={close}/>:<TeamPlayPanel language={language} onClose={close}/>}</Suspense>:<div className="space-y-4">
  <div className="flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#F0F6E9] text-[#4B6E2A] dark:bg-[#243023] dark:text-[#A9CE7A]"><Gamepad2 size={26}/></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-widest text-[#4B6E2A] dark:text-[#A9CE7A]">IkasiGune Arena</p><h3 id="team-play-title" className="text-xl font-bold">{t('Jugar juntos','Elkarrekin jolastu','Play together')}</h3><p className="text-sm text-slate-600 dark:text-slate-300">{t('Elige un videojuego, prepara tus jugadores y compite o coopera en el mismo dispositivo.','Aukeratu jokoa, prestatu jokalariak eta lehiatu edo elkarlanean aritu gailu berean.','Choose a game, set up players and compete or cooperate on one device.')}</p></div></div>
  <div className="flex flex-wrap gap-2" role="group" aria-label={t('Filtrar juegos','Jokoak iragazi','Filter games')}>{([{id:'all',name:t('Todos','Guztiak','All')},{id:'math',name:t('Matemáticas','Matematika','Math')},{id:'music',name:t('Música','Musika','Music')},{id:'basque',name:t('Euskera','Euskara','Basque')},{id:'mixed',name:t('Multidisciplinar','Diziplinartekoa','Multidisciplinary')}] as const).map(f=><button key={f.id} type="button" aria-pressed={filter===f.id} className={'min-h-[44px] rounded-full border px-4 text-sm font-semibold '+(filter===f.id?'border-[#4B6E2A] bg-[#4B6E2A] text-white':'border-stone-200 dark:border-slate-700')} onClick={()=>setFilter(f.id)}>{f.name}</button>)}</div>
  <div className="grid gap-3 sm:grid-cols-2">{ARENA_CATALOG.filter(g=>filter==='all'||g.subject===filter).map(g=>{const Icon=g.id==='escape'?LockKeyhole:g.id==='challenge'?Users:g.id==='ku-tablas'?Zap:g.subject==='music'?Music2:g.subject==='basque'?BookOpen:Gamepad2;return <article key={g.id} className="flex flex-col items-start gap-2 overflow-hidden rounded-xl border border-stone-200 p-4 dark:border-slate-700"><div className={'flex w-full items-center gap-2 rounded-lg p-3 '+(g.subject==='math'?'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200':g.subject==='music'?'bg-[#FAF1DF] text-[#965414] dark:bg-[#231B13] dark:text-[#F0B469]':g.subject==='basque'?'bg-[#E9F5F4] text-[#0B666D] dark:bg-[#172C2E] dark:text-teal-300':'bg-[#F0F6E9] text-[#4B6E2A] dark:bg-[#243023] dark:text-[#A9CE7A]')}><Icon size={26}/><span className="text-xs font-bold uppercase tracking-wide">{g.kind==='basque'?'Bira · '+t('Euskera','Euskara','Basque'):g.kind==='music'?'Doinu · '+t('Música','Musika','Music'):g.kind==='adventure'?'Ku · '+t('Aventura','Abentura','Adventure'):g.kind==='arcade'?'Ku · Arcade':t('Guardianes · Retos','Zaindariak · Erronkak','Guardians · Challenges')}</span></div>{g.image&&<img src={g.image} loading="lazy" alt="" className="h-28 w-full rounded-lg object-cover"/>}<h4 className="font-bold">{g.title[language]}</h4><p className="flex-1 text-sm text-slate-600 dark:text-slate-300">{g.description[language]}</p><p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{g.options[language]}</p><button type="button" className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-bold text-white" onClick={()=>setOpen(g.id)}>{t('Jugar','Jolastu','Play')}<ArrowRight size={17}/></button></article>;})}</div>
  <p className="text-xs text-slate-500 dark:text-slate-400">{t('El catálogo muestra únicamente juegos disponibles para partidas de grupo.','Katalogoak taldean jokatzeko erabilgarri dauden jokoak bakarrik erakusten ditu.','The catalog shows only games available for group play.')}</p>
 </div>}
 </section>;
}
