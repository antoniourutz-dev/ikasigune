import { useState } from 'react';
import { ArrowLeft,Check,Gamepad2,Play,Trophy,Users,X } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { AVATAR_IDS } from '../studentAvatars';
import { StudentAvatar } from './StudentAvatar';
import { ArcadeView } from '../../modules/abaco/components/ArcadeView';
import { AGE_TRACKS } from '../../modules/abaco/math/curriculum';
import { ARENA_CATALOG } from '../arena/arenaCatalog';
import { activeArenaPlayer,arenaStandings,arenaWinners,beginArenaHeat,createArenaSession,finishArenaHeat,type ArenaGameId,type ArenaMode,type ArenaPlayerInput,type ArenaSession,type ArenaTrack } from '../arena/arenaEngine';
import { arenaMathQuestion } from '../arena/mathArcadeAdapter';

const primary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const secondary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold dark:border-slate-700';
const card='rounded-xl border border-stone-200 p-3 sm:p-4 dark:border-slate-700';
const colors=['border-sky-400 bg-sky-50 dark:bg-sky-950/40','border-amber-400 bg-amber-50 dark:bg-amber-950/40'];
export default function ArenaArcadePanel({language,gameId,onClose,initialName}:{language:CampusLanguage;gameId:ArenaGameId;onClose:()=>void;initialName?:string}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const entry=ARENA_CATALOG.find(g=>g.id===gameId)!;
 const [mode,setMode]=useState<ArenaMode>('duel');
 const [track,setTrack]=useState<ArenaTrack>('exploradores');
 const [players,setPlayers]=useState<ArenaPlayerInput[]>(()=>Array.from({length:4},(_,i)=>({name:i===0&&initialName?.trim()?initialName.trim().slice(0,32):t('Jugador','Jokalaria','Player')+' '+(i+1),avatarId:i+1})));
 const [picker,setPicker]=useState<number|null>(null);
 const [session,setSession]=useState<ArenaSession|null>(null);
 const [exitRequested,setExitRequested]=useState(false);
 const [error,setError]=useState(false);
 const count=mode==='duel'?2:4;
 const ready=players.slice(0,count).every(p=>p.name.trim());
 const player=session?activeArenaPlayer(session):undefined;
 const setPlayer=(i:number,patch:Partial<ArenaPlayerInput>)=>setPlayers(old=>old.map((p,j)=>j===i?{...p,...patch}:p));
 const start=()=>{
  const seed=new Uint32Array(1);crypto.getRandomValues(seed);
  const next=createArenaSession({gameId,mode,track,seed:seed[0],players:players.slice(0,count)});
  setError(!next);if(next){setSession(next);setPicker(null);setExitRequested(false);}
 };
 const close=()=>{if(session&&session.phase!=='complete'){setExitRequested(true);}else onClose();};
 const teamLabel=(team:number)=>team===0?t('Equipo azul','Talde urdina','Blue team'):t('Equipo naranja','Talde laranja','Orange team');
 const winners=session?arenaWinners(session):[];
 const winnerLabel=session?.mode==='teams'?teamLabel(winners[0]==='team-0'?0:1):session?.players.find(p=>p.id===winners[0])?.name;
 return <div className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-2">
   <div><p className="text-xs font-bold uppercase tracking-wider text-[#4B6E2A] dark:text-[#A9CE7A]">Arena · Ku</p><h3 id="team-play-title" className="text-xl font-bold">{entry.title[language]}</h3></div>
   {!session && (<button type="button" className={primary} disabled={!ready} onClick={start}><Play size={18}/>{t('Preparar partida','Partida prestatu','Prepare match')}</button>)}
   {session?.phase==='ready' && player && <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{player.name}</span><button type="button" className={primary} onClick={()=>{setExitRequested(false);setSession(s=>s?beginArenaHeat(s):s);}}><Play size={18}/>{t('Jugar manga · 60 s','Txanda jokatu · 60 s','Play heat · 60 s')}</button></div>}
   <button type="button" className={secondary} onClick={close}><X size={16}/>{t('Salir','Irten','Exit')}</button>
  </header>
  {exitRequested&&session?.phase!=='complete'&&<div role="alert" className={card+' space-y-3'}><p className="font-semibold">{t('¿Abandonar la partida? Se perderá el resultado social. El reloj sigue en marcha.','Partida utzi? Taldeko emaitza galduko da. Erlojuak martxan jarraitzen du.','Leave the match? The social result will be lost. The timer keeps running.')}</p><div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>setExitRequested(false)}>{t('Continuar','Jarraitu','Continue')}</button><button type="button" className={primary} onClick={onClose}>{t('Abandonar','Utzi','Leave')}</button></div></div>}
  {!session&&<div data-testid="arena-game-setup" className="grid gap-4 min-[100rem]:grid-cols-2 min-[100rem]:items-start">
   <div className="min-w-0 space-y-4">
    <p className="text-sm text-slate-600 dark:text-slate-300">{entry.description[language]}</p>
    <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={t('Modalidad','Modalitatea','Mode')}>
     {(['duel','teams'] as const).map(m=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);setPicker(null);}} className={card+' text-left '+(mode===m?'ring-2 ring-[#759950] bg-[#F0F6E9] dark:bg-[#243023]':'')}><div className="flex items-center gap-2 font-bold">{m==='duel'?<Gamepad2 size={20}/>:<Users size={20}/>} {m==='duel'?t('Duelo 1 contra 1','Banakako duelua','1 vs 1'):t('Equipos 2 contra 2','2ren aurkako 2','2 vs 2 teams')}</div><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{m==='duel'?t('Dos jugadores, una manga cada uno','Bi jokalari, txanda bana','Two players, one heat each'):t('Cuatro jugadores, se suman los puntos de cada equipo','Lau jokalari, taldearen puntuak batzen dira','Four players, team scores are combined')}</p></button>)}
    </div>
    {gameId==='ku-contrarreloj'&&<label className="block text-sm font-semibold">{t('Etapa matemática (igual para todos)','Matematika-etapa (berdina guztientzat)','Math stage (same for everyone)')}<select value={track} onChange={e=>setTrack(e.target.value as ArenaTrack)} className="mt-1 block min-h-[44px] w-full rounded-lg border border-stone-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">{AGE_TRACKS.map(a=><option key={a.id} value={a.id}>{a.name} · {a.ageRange}</option>)}</select></label>}
   </div>
   <div className="min-w-0 space-y-4">
    <div className="space-y-3"><h4 className="font-bold">{t('Participantes y avatares','Jokalariak eta avatarrak','Players and avatars')}</h4>
     <div className="grid gap-3 sm:grid-cols-2">{players.slice(0,count).map((p,i)=><div key={i} className={card+' space-y-3 '+(mode==='teams'?colors[i%2]:'')}>
      {mode==='teams'&&<p className="text-xs font-bold">{teamLabel(i%2)}</p>}
      <div className="flex items-center gap-3"><button type="button" className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-[#759950]" aria-label={t('Elegir avatar del jugador ','Jokalariaren avatarra aukeratu ','Choose avatar for player ')+(i+1)} aria-expanded={picker===i} onClick={()=>setPicker(old=>old===i?null:i)}><StudentAvatar id={p.avatarId} className="h-14 w-14 ring-2 ring-[#C7D8B7]"/></button><label className="min-w-0 flex-1 text-xs font-semibold">{t('Alias','Ezizena','Nickname')} {i+1}<input value={p.name} onChange={e=>setPlayer(i,{name:e.target.value})} maxLength={32} className="mt-1 block min-h-[44px] w-full rounded-lg border border-stone-200 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900" autoComplete="off"/></label></div>
      <button type="button" className="min-h-[40px] text-sm font-semibold text-[#4B6E2A] dark:text-[#A9CE7A]" onClick={()=>setPicker(old=>old===i?null:i)}>{t('Cambiar avatar','Avatarra aldatu','Change avatar')}</button>
      {picker===i&&<div className="grid grid-cols-4 gap-2" role="group" aria-label={t('Avatares','Avatarrak','Avatars')}>{AVATAR_IDS.map(id=><button key={id} type="button" aria-label={'Avatar '+id} aria-pressed={p.avatarId===id} className={'relative aspect-square min-h-[44px] rounded-full border-2 p-0.5 '+(p.avatarId===id?'border-[#4B6E2A] ring-2 ring-[#A9CE7A]':'border-transparent')} onClick={()=>{setPlayer(i,{avatarId:id});setPicker(null);}}><StudentAvatar id={id} className="h-full w-full"/>{p.avatarId===id&&<span className="absolute bottom-0 right-0 rounded-full bg-[#4B6E2A] p-0.5 text-white"><Check size={12}/></span>}</button>)}</div>}
     </div>)}</div>
    </div>
    <div className="rounded-xl bg-[#F0F6E9] p-3 text-xs leading-relaxed dark:bg-[#243023]">{t('Un dispositivo. Mismas preguntas y tiempo para todos. Solo el jugador activo debe mirar la pantalla; pasad el dispositivo al terminar cada manga. El juego matemático está en castellano.','Gailu bat. Galdera eta denbora berdinak guztientzat. Jokalari aktiboak bakarrik begiratu behar dio pantailari; pasa gailua txanda amaitzean. Matematika-jokoa gaztelaniaz dago.','One device. Same questions and time for everyone. Only the active player should look at the screen; pass the device after each heat. Math gameplay is in Spanish.')}</div>
    {error&&<p role="alert" className="text-sm text-red-700">{t('Revisa los participantes y la configuración.','Egiaztatu jokalariak eta ezarpenak.','Check players and settings.')}</p>}
   </div>
  </div>}
  {session&&<div className="space-y-3">
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={t('Marcador','Markagailua','Scoreboard')}>{session.players.map(p=><div key={p.id} className={card+' flex min-w-0 items-center gap-2 '+(player?.id===p.id?'ring-2 ring-[#759950] ':'')+(session.mode==='teams'?colors[p.team]:'')}><StudentAvatar id={p.avatarId} className="h-10 w-10"/><div className="min-w-0"><p className="truncate text-sm font-semibold">{p.name}</p><p className="text-xs tabular-nums">{session.results[p.id]?session.results[p.id].score+' pts':t('Pendiente','Zain','Pending')}</p></div></div>)}</div>
   {session.phase==='ready'&&player&&<div className={card+' space-y-4 text-center'}><StudentAvatar id={player.avatarId} className="mx-auto h-20 w-20 ring-2 ring-[#C7D8B7]"/><div><p className="text-xs text-slate-600 dark:text-slate-300">{t('Manga','Txanda','Heat')} {session.heatIndex+1}/{session.players.length}</p><h4 className="text-xl font-bold">{t('Turno de','Txanda:','Turn:')} {player.name}</h4>{session.mode==='teams'&&<p className="text-sm">{teamLabel(player.team)}</p>}</div><p className="text-sm">{t('Coge el dispositivo. El tiempo empieza cuando pulses jugar.','Hartu gailua. Jolasten hastean hasiko da denbora.','Take the device. The timer starts when you press play.')}</p></div>}
   {session.phase==='playing'&&player&&<div className="abaco-module-root rounded-2xl p-1"><ArcadeView key={player.id} arena={{mode:session.gameId==='ku-tablas'?'tablas':'contrarreloj',trackId:session.track,questionAt:index=>arenaMathQuestion(session,index),onFinish:result=>setSession(s=>s?finishArenaHeat(s,player.id,session.heatIndex,result):s)}}/></div>}
   {session.phase==='complete'&&<div className={card+' space-y-4 text-center'}><Trophy className="mx-auto h-12 w-12 text-amber-600"/><h4 className="text-2xl font-bold">{winners.length>1?t('¡Empate!','Berdinketa!','Tie!'):t('Gana','Irabazlea:','Winner:')+' '+winnerLabel}</h4>
    {session.mode==='teams'&&<div className="grid grid-cols-2 gap-2">{arenaStandings(session).map(row=><div key={row.id} className={card+' '+colors[row.team]}><p className="font-semibold">{teamLabel(row.team)}</p><p className="text-2xl font-bold tabular-nums">{row.score}</p></div>)}</div>}
    <div className="space-y-2 text-left">{session.players.map(p=>{const r=session.results[p.id];return <div key={p.id} className={card+' flex items-center gap-3'}><StudentAvatar id={p.avatarId} className="h-11 w-11"/><div className="min-w-0 flex-1"><p className="truncate font-semibold">{p.name}</p><p className="text-xs">{r.correct}/{r.total} {t('aciertos','zuzen','correct')} · {r.total?Math.round(r.correct/r.total*100):0}% · {t('Racha','Segida','Streak')} {r.bestCombo}</p></div><p className="font-bold tabular-nums">{r.score} pts</p></div>;})}</div>
    <div className="flex flex-wrap justify-center gap-2"><button type="button" className={primary} onClick={start}>{t('Revancha','Berriz jokatu','Rematch')}</button><button type="button" className={secondary} onClick={()=>{setSession(null);setExitRequested(false);}}>{t('Cambiar jugadores','Jokalariak aldatu','Change players')}</button><button type="button" className={secondary} onClick={onClose}><ArrowLeft size={16}/>{t('Volver a Arena','Arenara itzuli','Back to Arena')}</button></div>
   </div>}
  </div>}
  <p className="text-xs text-slate-500 dark:text-slate-400">{t('Partida local de Arena: alias y avatares temporales. No suma XP ni altera el historial, los niveles, las competencias o las cuentas de los alumnos. No se guarda al cerrar o recargar.','Arenako tokiko partida: behin-behineko ezizenak eta avatarrak. Ez du XP gehitzen, ezta ikasleen historia, mailak, gaitasunak edo kontuak aldatzen ere. Ez da gordetzen ixtean edo berriz kargatzean.','Local Arena match: temporary nicknames and avatars. No XP or changes to student history, levels, competencies or accounts. Closing or reloading discards the match.')}</p>
 </div>;
}
