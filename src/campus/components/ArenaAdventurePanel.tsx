import { useEffect,useMemo,useState } from 'react';
import { ArrowLeft,Check,Clock,Flag,Play,Trophy,Users,X } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { AVATAR_IDS } from '../studentAvatars';
import { StudentAvatar } from './StudentAvatar';
import { ARENA_CATALOG } from '../arena/arenaCatalog';
import { ADVENTURE_RULES,activeAdventureGroup,advanceAdventureStep,adventureOperator,adventureWinners,beginAdventureGroup,createAdventureSession,finishAdventureGroup,type AdventureArenaId,type AdventureResult,type AdventureSession } from '../arena/adventureSession';
import type { ArenaPlayerInput } from '../arena/arenaEngine';
import { arenaRng } from '../arena/mathArcadeAdapter';
import { generateBridgeStep } from '../../modules/abaco/game/adventureEngine';
import type { AdventureCompletionMetrics } from '../../modules/abaco/math/progressStore';
import type { AdventureSocialRun } from '../../modules/abaco/components/adventures/adventureSocial';
import { GameSocialHudContext } from '../../guardians/game-ui/IkasiGameKit';
import { BridgeJumpGame } from '../../modules/abaco/components/adventures/BridgeJumpGame';
import { CartesianRadarGame } from '../../modules/abaco/components/adventures/CartesianRadarGame';
import { MazeTreasureGame } from '../../modules/abaco/components/adventures/MazeTreasureGame';
import { PotionFactoryGame } from '../../modules/abaco/components/adventures/PotionFactoryGame';
import { ParabolicCannonGame } from '../../modules/abaco/components/adventures/ParabolicCannonGame';
import { LighthouseBeaconGame } from '../../modules/abaco/components/adventures/LighthouseBeaconGame';

const primary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const secondary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const card='rounded-xl border border-stone-200 p-3 sm:p-4 dark:border-slate-700';
const formatTime=(ms:number)=>{const sec=Math.floor(ms/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);};
function Timer({start}:{start:number}){
 const [now,setNow]=useState(()=>performance.now());
 useEffect(()=>{const id=window.setInterval(()=>setNow(performance.now()),200);return()=>window.clearInterval(id);},[start]);
 return <span className="inline-flex items-center gap-1 font-mono text-lg font-bold tabular-nums"><Clock size={17} aria-hidden="true"/>{formatTime(Math.max(0,now-start))}</span>;
}
function resultText(r:AdventureResult,mode:string,t:(es:string,eu:string,en:string)=>string){
 return mode==='race'?formatTime(r.penaltyMs):r.mistakes+' '+t('fallos','akats','mistakes')+' · '+r.hints+' '+t('pistas','pista','hints');
}
function groupLabel(s:AdventureSession,groupId:string,t:(es:string,eu:string,en:string)=>string){
 const group=s.groups.find(g=>g.id===groupId);
 if(groupId==='team-0')return t('Equipo azul','Talde urdina','Blue team');
 if(groupId==='team-1')return t('Equipo naranja','Talde laranja','Orange team');
 if(groupId==='coop')return t('Equipo de exploración','Esplorazio-taldea','Exploration team');
 return s.players.find(p=>p.id===group?.playerIds[0])?.name??t('Jugador','Jokalaria','Player');
}
export default function ArenaAdventurePanel({language,gameId,onClose,initialName}:{language:CampusLanguage;gameId:AdventureArenaId;onClose:()=>void;initialName?:string}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const rules={
  race:t('Gana el menor tiempo ajustado: cada fallo suma 10 s y cada pista 5 s. Ambos cruzan el mismo puente.','Denbora doitu txikienak irabazten du: akats bakoitzak 10 s eta pista bakoitzak 5 s gehitzen ditu. Biek zubi bera zeharkatzen dute.','Lowest adjusted time wins: each mistake adds 10 s and each hint adds 5 s. Both cross the same bridge.'),
  precision:t('Gana quien complete todas las misiones con menos fallos; a igualdad de fallos, menos pistas. Si coinciden, empate. Sin presión de tiempo.','Misio guztiak akats gutxienekin osatzen dituenak irabazten du; berdinketan, pista gutxien. Denbora-presiorik gabe.','Complete all missions with fewest mistakes; hints break ties. No time pressure.'),
  coop:t('Completad todos los objetivos juntos. Un participante controla y los demás orientan. El control cambia al resolver cada objetivo.','Osatu helburu guztiak elkarrekin. Batek kontrolatzen du eta besteek laguntzen dute. Helburu bakoitzaren ondoren kontrola aldatzen da.','Complete all objectives together. One player controls while teammates guide. Control rotates after each objective.'),
  teams:t('Cada equipo comparte una fábrica. Alternad quién prepara cada pedido; la otra persona ayuda a calcular. Gana el equipo con menos fallos y, en caso de igualdad, menos pistas.','Talde bakoitzak fabrika bat partekatzen du. Txandakatu eskaera prestatzen duena; besteak kalkulatzen laguntzen du. Akats gutxien dituen taldeak irabazten du.','Each team shares a factory. Alternate preparing each order while your teammate helps calculate. Fewest mistakes wins; hints break ties.'),
 };
 const entry=ARENA_CATALOG.find(g=>g.id===gameId)!;
 const rule=ADVENTURE_RULES[gameId];
 const [count,setCount]=useState(rule.mode==='teams'?4:2);
 const [players,setPlayers]=useState<ArenaPlayerInput[]>(()=>Array.from({length:4},(_,i)=>({name:i===0&&initialName?.trim()?initialName.trim().slice(0,32):t('Jugador','Jokalaria','Player')+' '+(i+1),avatarId:i+1})));
 const [picker,setPicker]=useState<number|null>(null);
 const [session,setSession]=useState<AdventureSession|null>(null);
 const [confirmExit,setConfirmExit]=useState(false);
 const [sound,setSound]=useState(true);
 const [error,setError]=useState(false);
 const group=session?activeAdventureGroup(session):undefined;
 const operator=session?adventureOperator(session):undefined;
 const ready=players.slice(0,count).every(p=>p.name.trim());
 const setPlayer=(i:number,patch:Partial<ArenaPlayerInput>)=>setPlayers(old=>old.map((p,j)=>j===i?{...p,...patch}:p));
 const start=()=>{
  const seed=new Uint32Array(1);crypto.getRandomValues(seed);
  const next=createAdventureSession({gameId,seed:seed[0],players:players.slice(0,count)});
  setError(!next);if(next){setSession(next);setPicker(null);setConfirmExit(false);}
 };
 const seed=session?.seed,groupIndex=session?.groupIndex;
 const arena=useMemo<AdventureSocialRun|undefined>(()=>{
  if(seed===undefined||groupIndex===undefined)return undefined;
  return {onStep:completed=>setSession(s=>s?advanceAdventureStep(s,seed,groupIndex,completed):s),
   bridgeStep:(index,mode)=>generateBridgeStep(index,mode,arenaRng((seed^Math.imul(index+1,0x9e3779b9))>>>0))};
 },[seed,groupIndex]);
 const finish=(metrics?:AdventureCompletionMetrics)=>{
  if(seed===undefined||groupIndex===undefined)return;
  const now=performance.now();
  setSession(s=>s?finishAdventureGroup(s,seed,groupIndex,metrics,now):s);
  setConfirmExit(false);
 };
 const requestExit=()=>{if(session&&session.phase!=='complete')setConfirmExit(true);else onClose();};
 const exitBox=confirmExit&&<div role="alert" className={card+' space-y-3 bg-amber-50 text-slate-900 dark:bg-amber-950 dark:text-white'}>
  <p className="font-semibold">{t('¿Abandonar la aventura? Se perderán sus resultados sociales.','Abentura utzi? Taldeko emaitzak galduko dira.','Leave the adventure? Social match results will be lost.')}</p>
  {rule.mode==='race'&&session?.phase==='playing'&&<p className="text-xs">{t('El reloj de la carrera sigue en marcha.','Lasterketako erlojuak martxan jarraitzen du.','The race clock keeps running.')}</p>}
  <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>setConfirmExit(false)}>{t('Continuar','Jarraitu','Continue')}</button><button type="button" className={primary} onClick={onClose}>{t('Abandonar','Utzi','Leave')}</button></div>
 </div>;
 const winners=session?adventureWinners(session):[];
 const hud=session&&group&&operator?<div className="space-y-2 rounded-2xl border border-[#C7D8B7] bg-[#F7FAF3] p-3 text-slate-900 shadow-sm dark:border-[#354B34] dark:bg-[#202C21] dark:text-slate-100">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <div className="flex min-w-0 items-center gap-3"><StudentAvatar id={operator.avatarId} className="h-12 w-12 ring-2 ring-[#759950]"/><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#4B6E2A] dark:text-[#A9CE7A]">Arena · {groupLabel(session,group.id,t)}</p><p className="truncate font-bold" aria-live="polite">{group.playerIds.length>1?t('Controla: ','Kontrolatzen du: ','Controlling: '):t('Juega: ','Jolasten du: ','Playing: ')}{operator.name}</p></div></div>
   {rule.mode==='race'&&session.startedAt!==null&&<Timer start={session.startedAt}/>}
   <p className="text-sm font-bold tabular-nums">{session.step}/{rule.total} {t('objetivos','helburu','objectives')}</p>
  </div>
  <div role="progressbar" aria-label={t('Objetivos completados','Osatutako helburuak','Completed objectives')} aria-valuenow={session.step} aria-valuemax={rule.total} aria-valuemin={0} className="h-2 overflow-hidden rounded-full bg-[#DCE4CE] dark:bg-slate-700"><div className="h-full rounded-full bg-[#759950] transition-all" style={{width:100*session.step/rule.total+'%'}}/></div>
  <div className="flex flex-wrap gap-2">{session.players.map(p=>{
   const g=session.groups.find(x=>x.playerIds.includes(p.id))!;
   const r=session.results[g.id];
   return <div key={p.id} className={'flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1 '+(p.id===operator.id?'border-[#759950] bg-white dark:bg-slate-900':'border-transparent')}><StudentAvatar id={p.avatarId} className="h-7 w-7"/><span className="max-w-[7rem] truncate text-xs font-semibold">{p.name}</span><span className="text-xs text-slate-600 dark:text-slate-300">{r?resultText(r,rule.mode,t):p.id===operator.id?t('En juego','Jokoan','Playing'):g.id===group.id?t('Guía','Gidaria','Guide'):t('Espera','Zain','Waiting')}</span></div>;
  })}</div>
  {group.playerIds.length>1&&<p className="text-xs">{gameId==='ku-maze'?t('El explorador mueve a Ku; los demás leen la brújula y orientan.','Esploratzaileak Ku mugitzen du; besteek iparrorratza irakurtzen dute.','The explorer moves Ku; teammates read the compass and guide.'):gameId==='ku-potions'?t('Quien controla las válvulas prepara el pedido; su compañero calcula y comprueba.','Balbulak kontrolatzen dituenak eskaera prestatzen du; lagunak kalkulatzen du.','The valve operator prepares the order; teammates calculate and verify.'):t('Quien controla el faro elige la respuesta; los demás ayudan a razonar.','Itsasargia kontrolatzen duenak aukeratzen du; besteek arrazoitzen laguntzen dute.','The lighthouse operator chooses the answer; teammates help reason.')} {t('Cambiad el control al completar cada objetivo.','Aldatu kontrola helburu bakoitza osatzean.','Rotate control after each objective.')}</p>}
  {exitBox}
 </div>:null;
 const renderGame=()=>{
  if(!arena)return null;
  const props={arena,onBackToMap:requestExit,soundEnabled:sound,onToggleSound:()=>setSound(x=>!x)};
  const complete=(_stars:1|2|3,_xp:number,_solved:number,metrics?:AdventureCompletionMetrics)=>finish(metrics);
  switch(gameId){
   case 'ku-bridge':return <BridgeJumpGame {...props} onComplete={complete}/>;
   case 'ku-radar':return <CartesianRadarGame {...props} onComplete={complete}/>;
   case 'ku-maze':return <MazeTreasureGame {...props} onComplete={complete}/>;
   case 'ku-potions':return <PotionFactoryGame {...props} onComplete={complete}/>;
   case 'ku-lighthouse':return <LighthouseBeaconGame {...props} onComplete={complete}/>;
   case 'ku-cannon':return <ParabolicCannonGame {...props} onComplete={(_stars,_xp,metrics)=>finish(metrics)}/>;
  }
 };
 return <div className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-wider text-[#4B6E2A] dark:text-[#A9CE7A]">{t('Arena · Ku · Aventuras','Arena · Ku · Abenturak','Arena · Ku · Adventures')}</p><h3 id="team-play-title" className="text-xl font-bold">{entry.title[language]}</h3></div><button type="button" className={secondary} onClick={requestExit}><X size={16}/>{t('Salir','Irten','Exit')}</button></header>
  {session?.phase!=='playing'&&exitBox}
  {!session&&<div data-testid="arena-game-setup" className="grid gap-4 min-[100rem]:grid-cols-2 min-[100rem]:items-start">
   <div className="min-w-0 space-y-4">
    <button type="button" className={primary} disabled={!ready} onClick={start}><Play size={18}/>{t('Preparar aventura','Abentura prestatu','Prepare adventure')}</button>
    {entry.image&&<img src={entry.image} alt="" className="h-28 w-full rounded-xl object-cover sm:h-40"/>}
    <p className="text-sm text-slate-600 dark:text-slate-300">{entry.description[language]}</p>
    <div className={card+' space-y-2 bg-[#F7FAF3] dark:bg-[#202C21]'}><p className="flex items-center gap-2 font-bold">{rule.mode==='race'?<Flag size={20}/>:rule.mode==='coop'||rule.mode==='teams'?<Users size={20}/>:<Trophy size={20}/>} {entry.options[language]}</p><p className="text-sm">{rules[rule.mode]}</p>{rule.mode!=='coop'&&<p className="text-xs text-slate-600 dark:text-slate-300">{t('Las dos mangas tienen las mismas misiones. El resto de participantes debe evitar mirar las soluciones durante la manga rival.','Bi txandek misio berdinak dituzte. Gainerako jokalariek ez dituzte aurkariaren erantzunak begiratu behar.','Both heats have identical missions. Other players should avoid watching the rival heat.')}</p>}</div>
    {rule.mode==='coop'&&<div role="group" aria-label={t('Número de jugadores','Jokalari kopurua','Number of players')} className="space-y-2"><p className="font-semibold">{t('Participantes','Jokalariak','Players')}</p><div className="flex flex-wrap gap-2">{[2,3,4].map(n=><button type="button" key={n} aria-pressed={count===n} onClick={()=>{setCount(n);setPicker(null);}} className={count===n?primary:secondary}>{n} {t('jugadores','jokalari','players')}</button>)}</div></div>}
   </div>
   <div className="min-w-0 space-y-4">
    <div className="space-y-2"><h4 className="font-bold">{t('Participantes y avatares','Jokalariak eta avatarrak','Players and avatars')}</h4>
     <div className="grid gap-3 sm:grid-cols-2">{players.slice(0,count).map((p,i)=><div key={i} className={card+' space-y-2 '+(rule.mode==='teams'?(i%2===0?'border-sky-400 bg-sky-50 dark:bg-sky-950/40':'border-amber-400 bg-amber-50 dark:bg-amber-950/40'):'')}>
      {rule.mode==='teams'&&<p className="text-xs font-bold">{i%2===0?t('Equipo azul','Talde urdina','Blue team'):t('Equipo naranja','Talde laranja','Orange team')}</p>}
      <div className="flex items-center gap-3"><button type="button" aria-label={t('Cambiar avatar del jugador ','Jokalariaren avatarra aldatu ','Change avatar for player ')+(i+1)} aria-expanded={picker===i} onClick={()=>setPicker(old=>old===i?null:i)} className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-[#759950]"><StudentAvatar id={p.avatarId} className="h-14 w-14 ring-2 ring-[#C7D8B7]"/></button><label className="min-w-0 flex-1 text-xs font-semibold">{t('Alias','Ezizena','Nickname')} {i+1}<input value={p.name} onChange={e=>setPlayer(i,{name:e.target.value})} maxLength={32} autoComplete="off" className="mt-1 block min-h-[44px] w-full rounded-lg border border-stone-200 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900"/></label></div>
      <button type="button" className="min-h-[40px] text-sm font-semibold text-[#4B6E2A] dark:text-[#A9CE7A]" onClick={()=>setPicker(old=>old===i?null:i)}>{t('Cambiar avatar','Avatarra aldatu','Change avatar')}</button>
      {picker===i&&<div className="grid grid-cols-4 gap-2" role="group" aria-label={t('Avatares','Avatarrak','Avatars')}>{AVATAR_IDS.map(id=><button type="button" key={id} aria-label={'Avatar '+id} aria-pressed={p.avatarId===id} className={'relative aspect-square min-h-[44px] rounded-full border-2 p-0.5 '+(p.avatarId===id?'border-[#4B6E2A] ring-2 ring-[#A9CE7A]':'border-transparent')} onClick={()=>{setPlayer(i,{avatarId:id});setPicker(null);}}><StudentAvatar id={id} className="h-full w-full"/>{p.avatarId===id&&<span className="absolute bottom-0 right-0 rounded-full bg-[#4B6E2A] p-0.5 text-white"><Check size={12}/></span>}</button>)}</div>}
     </div>)}</div>
    </div>
    {error&&<p role="alert" className="text-sm text-red-700">{t('Revisa la configuración.','Egiaztatu ezarpenak.','Check the configuration.')}</p>}
   </div>
  </div>}
  {session?.phase==='ready'&&group&&<div className={card+' space-y-4 text-center'}>
   <button type="button" className={primary} onClick={()=>{setConfirmExit(false);const now=performance.now();setSession(s=>s?beginAdventureGroup(s,now):s);}}><Play size={18}/>{t('Comenzar','Hasi','Start')}</button>
   <div className="flex flex-wrap justify-center gap-2">{session.players.filter(p=>group.playerIds.includes(p.id)).map(p=><StudentAvatar key={p.id} id={p.avatarId} className="h-16 w-16 ring-2 ring-[#C7D8B7]"/>)}</div>
   <p className="text-xs text-slate-600 dark:text-slate-300">{rule.mode==='coop'?t('Misión compartida','Misio partekatua','Shared mission'):t('Manga','Txanda','Heat')+' '+(session.groupIndex+1)+'/'+session.groups.length}</p>
   <h4 className="text-xl font-bold">{groupLabel(session,group.id,t)}</h4><p className="text-sm">{group.playerIds.length>1?t('Organizad los roles y entregad el control al jugador indicado.','Antolatu rolak eta eman kontrola adierazitako jokalariari.','Organize roles and hand control to the indicated player.'):t('Coge el dispositivo para comenzar tu recorrido.','Hartu gailua zure ibilbidea hasteko.','Take the device to begin your run.')}</p>
   {session.groups.filter(g=>session.results[g.id]).map(g=><p key={g.id} className="text-sm">{groupLabel(session,g.id,t)} · {resultText(session.results[g.id],rule.mode,t)}</p>)}
  </div>}
  {session?.phase==='playing'&&<GameSocialHudContext.Provider value={hud}><div key={session.seed+'-'+session.groupIndex} className="abaco-module-root rounded-2xl p-1">{renderGame()}</div></GameSocialHudContext.Provider>}
  {session?.phase==='complete'&&<div className={card+' space-y-4 text-center'}>
   <Trophy className="mx-auto h-12 w-12 text-amber-700"/><h4 className="text-2xl font-bold">{rule.mode==='coop'?t('¡Misión de equipo completada!','Talde-misioa osatuta!','Team mission completed!'):winners.length>1?t('¡Empate!','Berdinketa!','Tie!'):t('Gana ','Irabazlea: ','Winner: ')+groupLabel(session,winners[0],t)}</h4>
   <div className="space-y-2 text-left">{session.groups.map(g=>{const r=session.results[g.id];return <div key={g.id} className={card+' space-y-2'}><div className="flex flex-wrap items-center gap-2">{session.players.filter(p=>g.playerIds.includes(p.id)).map(p=><StudentAvatar key={p.id} id={p.avatarId} className="h-10 w-10"/>)}<p className="font-bold">{groupLabel(session,g.id,t)}</p></div><p className="text-sm">{r.completed}/{rule.total} {t('objetivos','helburu','objectives')} · {r.mistakes} {t('fallos','akats','mistakes')} · {r.hints} {t('pistas','pista','hints')}</p>{rule.mode==='race'&&<p className="text-sm">{t('Tiempo real','Benetako denbora','Real time')} {formatTime(r.elapsedMs)} · {t('Tiempo ajustado','Denbora doitua','Adjusted time')} <strong className="font-mono">{formatTime(r.penaltyMs)}</strong></p>}</div>;})}</div>
   <div className="flex flex-wrap justify-center gap-2"><button type="button" className={primary} onClick={start}>{t('Repetir aventura','Berriz jokatu','Replay adventure')}</button><button type="button" className={secondary} onClick={()=>{setSession(null);setConfirmExit(false);}}>{t('Cambiar jugadores','Jokalariak aldatu','Change players')}</button><button type="button" className={secondary} onClick={onClose}><ArrowLeft size={16}/>{t('Volver a Arena','Arenara itzuli','Back to Arena')}</button></div>
  </div>}
  <p className="text-xs text-slate-500 dark:text-slate-400">{t('Partida local de Arena en castellano. Los resultados no se guardan ni modifican el progreso personal, las cuentas o los avatares registrados.','Arenako tokiko partida (matematika-jokoa gaztelaniaz dago). Emaitzak ez dira gordetzen eta ez dute aurrerapen pertsonala aldatzen.','Local Arena match (math gameplay is in Spanish). Results are not saved and do not alter personal progress, accounts, or saved avatars.')}</p>
 </div>;
}
