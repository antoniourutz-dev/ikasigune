import { useCallback,useEffect,useMemo,useState } from 'react';
import { ArrowLeft,Check,BookOpen,Play,Trophy,Users,X } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { AVATAR_IDS } from '../studentAvatars';
import { StudentAvatar } from './StudentAvatar';
import { ARENA_CATALOG } from '../arena/arenaCatalog';
import type { ArenaPlayerInput } from '../arena/arenaEngine';
import { BIRA_RULES,applyBiraEvent,beginBiraHeat,biraGroup,biraOperator,biraWinners,createBiraSession,finishBiraHeat,type BiraArenaId,type BiraSession,type BiraReport } from '../arena/biraSession';
import type { EuskaraLevelId,SupportLanguage } from '../../modules/euskara/types';
import { LEVEL_METADATA } from '../../modules/euskara/data/vocabulary';
import { createInitialEuskaraProgress } from '../../modules/euskara/logic/progressStore';
import { stopBasqueSpeech } from '../../modules/euskara/logic/soundFx';
import { BiraSocialContext,type BiraSocialRun } from '../../modules/euskara/logic/biraSocial';
import { GameSocialHudContext } from '../../guardians/game-ui/IkasiGameKit';
import { BridgeCrossingGame } from '../../modules/euskara/components/games/BridgeCrossingGame';
import { MemoryPairsGame } from '../../modules/euskara/components/games/MemoryPairsGame';
import { TximistaArcadeGame } from '../../modules/euskara/components/games/TximistaArcadeGame';
import { WordSearchGame } from '../../modules/euskara/components/games/WordSearchGame';
import { C1MasteryGames } from '../../modules/euskara/components/games/C1MasteryGames';
import { EuskaraGamesHub,type EuskaraSessionResultPayload } from '../../modules/euskara/components/EuskaraGamesHub';

const primary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B666D] px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const secondary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#CFE7E6] bg-white px-4 py-2 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const card='rounded-xl border border-[#CFE7E6] p-3 sm:p-4 dark:border-[#315354]';
const field='mt-1 block min-h-[44px] w-full rounded-lg border border-[#CFE7E6] bg-white p-2 dark:border-[#315354] dark:bg-slate-900';
const formatTime=(ms:number)=>{const sec=Math.floor(ms/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);};
function RaceTimer({start}:{start:number}){
 const [now,setNow]=useState(()=>performance.now());
 useEffect(()=>{const id=window.setInterval(()=>setNow(performance.now()),200);return()=>window.clearInterval(id);},[start]);
 return <span className="font-mono font-bold tabular-nums">{formatTime(Math.max(0,now-start))}</span>;
}
export default function ArenaBiraPanel({language,gameId,onClose,initialName}:{language:CampusLanguage;gameId:BiraArenaId;onClose:()=>void;initialName?:string}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const rule=BIRA_RULES[gameId],entry=ARENA_CATALOG.find(g=>g.id===gameId)!;
 const shared=['board','coop','relay'].includes(rule.mode);
 const [count,setCount]=useState(2);
 const [level,setLevel]=useState<EuskaraLevelId>(rule.levels[0]);
 const bilingual=gameId==='bira-memory'||gameId==='bira-hunt';
 const [helpLanguage,setHelpLanguage]=useState<SupportLanguage>(language==='en'?'en':language==='eu'&&!bilingual?'eu':'es');
 const [sound,setSound]=useState(true);
 const [players,setPlayers]=useState<ArenaPlayerInput[]>(()=>Array.from({length:4},(_,i)=>({name:i===0&&initialName?.trim()?initialName.trim().slice(0,32):t('Jugador','Jokalaria','Player')+' '+(i+1),avatarId:i+1})));
 const [picker,setPicker]=useState<number|null>(null);
 const [session,setSession]=useState<BiraSession|null>(null);
 const [error,setError]=useState(false),[confirmExit,setConfirmExit]=useState(false);
 const group=session?biraGroup(session):undefined,operator=session?biraOperator(session):undefined;
 const seed=session?.seed,groupIndex=session?.groupIndex;
 useEffect(()=>{return()=>stopBasqueSpeech();},[seed,groupIndex]);
 const arena=useMemo<BiraSocialRun|undefined>(()=>{
  if(seed===undefined||groupIndex===undefined)return undefined;
  return {seed,event:event=>setSession(s=>s?applyBiraEvent(s,seed,groupIndex,event):s)};
 },[seed,groupIndex]);
 // This ephemeral object is never loaded from or saved to any personal profile.
 const progress=useMemo(()=>({...createInitialEuskaraProgress(),selectedLevel:session?.level??level,supportLanguage:session?.language??helpLanguage,soundEnabled:sound}),[session?.level,session?.language,level,helpLanguage,sound]);
 const complete=useCallback((payload:EuskaraSessionResultPayload)=>{
  if(seed!==undefined&&groupIndex!==undefined){
   const report:BiraReport={mode:payload.mode,correct:payload.correct,total:payload.total,tximistaScore:payload.tximistaScore};
   const now=performance.now();setSession(s=>s?finishBiraHeat(s,seed,groupIndex,report,now):s);
   setConfirmExit(false);stopBasqueSpeech();
  }
  return {xpEarned:0,stars:0 as const,alreadyCompletedDaily:false};
 },[seed,groupIndex]);
 const setPlayer=(i:number,patch:Partial<ArenaPlayerInput>)=>setPlayers(old=>old.map((p,j)=>j===i?{...p,...patch}:p));
 const start=()=>{
  const random=new Uint32Array(1);crypto.getRandomValues(random);
  const next=createBiraSession({gameId,seed:random[0],level,language:helpLanguage,players:players.slice(0,shared?count:2)});
  setError(!next);if(next){setSession(next);setPicker(null);setConfirmExit(false);}
 };
 const exit=()=>{stopBasqueSpeech();onClose();};
 const requestExit=()=>{if(session&&session.phase!=='complete')setConfirmExit(true);else exit();};
 const groupLabel=(id:string)=>id==='shared'?t('Misión compartida','Misio partekatua','Shared mission'):session?.players.find(p=>p.id===id)?.name??id;
 const pointsLabel=(n:number)=>n+' '+t('puntos','puntu','points');
 const resultLabel=(r:BiraReport&{elapsedMs:number})=>r.correct+'/'+r.total+' '+t('aciertos','zuzen','correct')+(gameId==='bira-lightning'?' · '+pointsLabel(r.tximistaScore??0):gameId==='bira-bridge'?' · '+formatTime(r.elapsedMs):'');
 const ruleHelp=gameId==='bira-bridge'?t('Cada jugador cruza el mismo puente, con tres vidas. Gana quien acierte más; a igualdad de aciertos, quien tarde menos.','Jokalari bakoitzak zubi bera zeharkatzen du, hiru bizitzarekin. Asmatze gehien, eta berdinketan denbora gutxien.','Cross the same bridge with three lives. Most correct answers wins; time breaks ties.'):
 gameId==='bira-memory'?t('Descubre dos cartas. Cada pareja da un punto; después de cada intento cambia el turno.','Ireki bi karta. Bikote bakoitzak puntu bat ematen du; saiakera bakoitzaren ondoren txanda aldatzen da.','Flip two cards. Each match earns one point; turns rotate after every attempt.'):
 gameId==='bira-search'?t('Compartís la sopa de letras. Selecciona los extremos de una palabra; cada palabra encontrada da un punto. Cambia el turno después de cada intento horizontal o vertical. Sin pistas ni cambios de tablero.','Hitz-zopa partekatzen duzue. Aukeratu hitzaren muturrak; aurkitutako hitzak puntu bat ematen du. Saiakera zuzen bakoitzaren ondoren txanda aldatzen da. Pistarik eta taula-aldaketarik ez.','Share one word search. Select the endpoints of a word; each match earns one point. Rotate after each horizontal or vertical attempt. No hints or board changes.'):
 gameId==='bira-lightning'?t('Misma secuencia y 60 segundos por jugador. Ganan los puntos y las rachas del arcade original.','Sekuentzia bera eta 60 segundo jokalari bakoitzeko. Jatorrizko arcade puntuek eta segidek erabakitzen dute.','Same sequence and 60 seconds each. Native arcade points and streaks decide.'):
 gameId==='bira-sentence'?t('Construid cinco frases con las fichas originales. Alternad quién coloca y comprueba la frase; los demás ayudan.','Eraiki bost esaldi jatorrizko fitxekin. Txandakatu esaldia osatu eta egiaztatzen duena; gainerakoek lagundu.','Build five sentences with the original tokens. Rotate the builder; the others help.'):
 gameId==='bira-river'?t('Compartís el río y tres vidas. El control cambia tras cada verbo; los compañeros ayudan a elegir la forma correcta.','Erreka eta hiru bizitza partekatzen dituzue. Aditz bakoitzaren ondoren kontrola aldatzen da.','Share the river and three lives. Rotate after each verb; teammates help select the form.'):
 t('Una manga por jugador, con las mismas actividades. Gana quien obtenga más aciertos; sin cronómetro.','Jokalari bakoitzak jarduera berdinak ditu. Asmatze gehien duenak irabazten du; erlojurik gabe.','One heat each with identical activities. Most correct answers wins; no timer.');
 const winners=session?biraWinners(session):[];
 const exitBox=confirmExit&&<div role="alert" className={card+' space-y-3 bg-amber-50 text-slate-900 dark:bg-amber-950 dark:text-white'}>
  <p className="font-semibold">{t('¿Abandonar la partida? Se perderán los resultados. El reloj, si existe, sigue en marcha.','Partida utzi? Emaitzak galduko dira. Erlojuak martxan jarraitzen du.','Leave the match? Results will be lost. Any timer keeps running.')}</p>
  <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>setConfirmExit(false)}>{t('Continuar','Jarraitu','Continue')}</button><button type="button" className={primary} onClick={exit}>{t('Abandonar','Utzi','Leave')}</button></div>
 </div>;
 const hud=session&&group&&operator?<div className="space-y-2 rounded-xl border border-[#CFE7E6] bg-[#F2F9F8] p-3 text-slate-900 dark:border-[#315354] dark:bg-[#172C2E] dark:text-slate-100">
  <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2"><StudentAvatar id={operator.avatarId} className="h-10 w-10 ring-2 ring-[#0F7E86]"/><div><p className="text-xs font-bold uppercase text-[#0B666D] dark:text-teal-300">Arena · Bira · {LEVEL_METADATA[session.level].code}</p><p aria-live="polite" className="text-sm font-bold">{t('Turno de','Txanda:','Turn:')} {operator.name}</p></div></div>{rule.mode==='race'&&session.startedAt!==null?<RaceTimer start={session.startedAt}/>:<p className="text-xs font-semibold">{rule.mode==='board'?Object.values(session.points).reduce((a,b)=>a+b,0)+'/6':shared?t('Misión compartida','Misio partekatua','Shared mission'):t('Manga','Txanda','Heat')+' '+(session.groupIndex+1)+'/'+session.groups.length}</p>}</div>
  <div className="flex flex-wrap gap-1.5">{session.players.map(p=>{
   const g=session.groups.find(x=>x.playerIds.includes(p.id))!,r=session.results[g.id];
   return <div key={p.id} className={'flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1 '+(p.id===operator.id?'border-[#0F7E86] bg-white dark:bg-slate-900':'border-transparent')}><StudentAvatar id={p.avatarId} className="h-6 w-6"/><span className="max-w-[7rem] truncate text-xs font-semibold">{p.name}</span><span className="text-xs">{rule.mode==='board'?pointsLabel(session.points[p.id]??0):r?resultLabel(r):p.id===operator.id?t('Juega','Jolasten','Playing'):t('Espera','Zain','Waiting')}</span></div>;
  })}</div>
  {shared&&<p className="text-xs">{rule.mode==='board'?t('Pasad el control al siguiente jugador indicado.','Eman kontrola adierazitako jokalariari.','Pass control to the indicated player.'):t('El resto del equipo puede ayudar. Pasad el control tras cada reto.','Gainerako taldekideek lagundu dezakete. Aldatu kontrola erronka bakoitzaren ondoren.','Teammates can help. Pass control after each challenge.')}</p>}{exitBox}
 </div>:null;
 const renderGame=()=>{
  const props={progress,onExit:requestExit,onCompleteSession:complete};
  switch(gameId){
   case 'bira-bridge':return <BridgeCrossingGame {...props} variant="kaia-zubia"/>;
   case 'bira-river':return <BridgeCrossingGame {...props} variant="erreka-aditzak"/>;
   case 'bira-memory':return <MemoryPairsGame {...props}/>;
   case 'bira-lightning':return <TximistaArcadeGame {...props}/>;
   case 'bira-search':return <WordSearchGame {...props}/>;
   case 'bira-rhyme':return <C1MasteryGames {...props} variant="bertso-errima"/>;
   case 'bira-hunt':return <EuskaraGamesHub progress={progress} initialMode="hitz-ehiza" chapterId="portu-hitzak" onClearInitialMode={()=>{}} onExitToMap={requestExit} onCompleteSession={complete}/>;
   case 'bira-sentence':return <EuskaraGamesHub progress={progress} initialMode="esaldi-eraikitzailea" chapterId="baserri-esaldiak" onClearInitialMode={()=>{}} onExitToMap={requestExit} onCompleteSession={complete}/>;
  }
 };
 return <div className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-wider text-[#0B666D] dark:text-teal-300">Arena · Bira</p><h3 id="team-play-title" className="text-xl font-bold">{entry.title[language]}</h3></div><button type="button" className={secondary} onClick={requestExit}><X size={16}/>{t('Salir','Irten','Exit')}</button></header>
  {session?.phase!=='playing'&&exitBox}
  {!session&&<div data-testid="arena-game-setup" className="grid gap-4 min-[100rem]:grid-cols-2 min-[100rem]:items-start">
   <div className="min-w-0 space-y-4">
    <button type="button" className={primary} disabled={!players.slice(0,shared?count:2).every(p=>p.name.trim())} onClick={start}><Play size={18}/>{t('Preparar partida','Partida prestatu','Prepare match')}</button>
    <div className={card+' space-y-2 bg-[#F2F9F8] dark:bg-[#172C2E]'}><p className="flex items-center gap-2 font-bold">{shared?<Users size={20}/>:<BookOpen size={20}/>} {entry.options[language]}</p><p className="text-sm">{ruleHelp}</p>{!shared&&<p className="text-xs">{t('No miréis las respuestas de la manga rival.','Ez begiratu aurkariaren erantzunak.','Do not watch the opponent’s answers.')}</p>}</div>
    {shared&&<div role="group" aria-label={t('Participantes','Jokalariak','Players')} className="flex flex-wrap gap-2">{[2,3,4].map(n=><button type="button" key={n} aria-pressed={count===n} onClick={()=>{setCount(n);setPicker(null);}} className={count===n?primary:secondary}>{n} {t('jugadores','jokalari','players')}</button>)}</div>}
    <div className="grid gap-3 sm:grid-cols-2">
     <label className="text-sm font-semibold">{t('Nivel máximo común','Gehieneko maila komuna','Common maximum level')}<select className={field} value={level} onChange={e=>setLevel(e.target.value as EuskaraLevelId)}>{rule.levels.map(id=><option key={id} value={id}>{LEVEL_METADATA[id].code} · {language==='eu'?LEVEL_METADATA[id].labelEu:language==='en'?LEVEL_METADATA[id].labelEn:LEVEL_METADATA[id].labelEs}</option>)}</select></label>
     <label className="text-sm font-semibold">{bilingual?t('Idioma de traducción','Itzulpen-hizkuntza','Translation language'):t('Idioma de ayuda','Laguntza-hizkuntza','Support language')}<select className={field} value={helpLanguage} onChange={e=>setHelpLanguage(e.target.value as SupportLanguage)}><option value="es">Castellano</option>{!bilingual&&<option value="eu">Euskara</option>}<option value="en">English</option></select></label>
    </div>
    <p className="text-xs text-slate-600 dark:text-slate-300">{t('Elegid el nivel de quien menos euskera sabe. Se puede repasar contenido inferior, nunca superior.','Aukeratu euskara gutxien dakienaren maila. Beheko mailak errepasa daitezke, ez goikoak.','Choose the least experienced player’s level. Lower-level review is allowed, never higher-level content.')}{gameId==='bira-rhyme'&&level==='bidelariak'?' '+t('B1: una rima disponible.','B1: errima bat erabilgarri.','B1: one available rhyme.'):null}{gameId==='bira-search'&&level==='adituak'?' '+t('B2: tema de repaso B1.','B2: B1eko gaia.','B2: B1 review theme.'):null}</p>
    <label className="flex min-h-[44px] items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={sound} onChange={e=>setSound(e.target.checked)}/>{t('Sonido y voz','Soinua eta ahotsa','Sound and voice')}</label>
   </div>
   <div className="min-w-0 space-y-4">
    <div className="space-y-2"><h4 className="font-bold">{t('Participantes y avatares','Jokalariak eta avatarrak','Players and avatars')}</h4><div className="grid gap-3 sm:grid-cols-2">{players.slice(0,shared?count:2).map((p,i)=><div key={i} className={card+' space-y-2'}>
     <div className="flex items-center gap-3"><button type="button" aria-label={t('Cambiar avatar','Avatarra aldatu','Change avatar')+' '+(i+1)} aria-expanded={picker===i} onClick={()=>setPicker(old=>old===i?null:i)} className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-[#0F7E86]"><StudentAvatar id={p.avatarId} className="h-14 w-14 ring-2 ring-[#CFE7E6]"/></button><label className="min-w-0 flex-1 text-xs font-semibold">{t('Alias','Ezizena','Nickname')} {i+1}<input value={p.name} onChange={e=>setPlayer(i,{name:e.target.value})} maxLength={32} autoComplete="off" className={field}/></label></div>
     <button type="button" className="min-h-[40px] text-sm font-semibold text-[#0B666D] dark:text-teal-300" onClick={()=>setPicker(old=>old===i?null:i)}>{t('Cambiar avatar','Avatarra aldatu','Change avatar')}</button>
     {picker===i&&<div className="grid grid-cols-4 gap-2" role="group" aria-label={t('Avatares','Avatarrak','Avatars')}>{AVATAR_IDS.map(id=><button type="button" key={id} aria-label={'Avatar '+id} aria-pressed={p.avatarId===id} className={'relative aspect-square min-h-[44px] rounded-full border-2 p-0.5 '+(p.avatarId===id?'border-[#0F7E86]':'border-transparent')} onClick={()=>{setPlayer(i,{avatarId:id});setPicker(null);}}><StudentAvatar id={id} className="h-full w-full"/>{p.avatarId===id&&<span className="absolute bottom-0 right-0 rounded-full bg-[#0B666D] p-0.5 text-white"><Check size={12}/></span>}</button>)}</div>}
    </div>)}</div></div>
    {error&&<p role="alert" className="text-sm text-red-700">{t('Revisa la configuración.','Egiaztatu ezarpenak.','Check settings.')}</p>}
   </div>
  </div>}
  {session?.phase==='ready'&&group&&<div className={card+' space-y-4 text-center'}>
   <button type="button" className={primary} onClick={()=>{const now=performance.now();setSession(s=>s?beginBiraHeat(s,now):s);setConfirmExit(false);}}><Play size={18}/>{t('Comenzar','Hasi','Start')}</button>
   <div className="flex flex-wrap justify-center gap-2">{session.players.filter(p=>group.playerIds.includes(p.id)).map(p=><StudentAvatar key={p.id} id={p.avatarId} className="h-16 w-16 ring-2 ring-[#CFE7E6]"/>)}</div><h4 className="text-xl font-bold">{groupLabel(group.id)}</h4><p className="text-sm">{shared?t('Organizad los turnos y jugad juntos.','Antolatu txandak eta jolastu elkarrekin.','Organize turns and play together.'):t('Coge el dispositivo para tu manga.','Hartu gailua zure txandarako.','Take the device for your heat.')}</p>
   {session.groups.filter(g=>session.results[g.id]).map(g=><p key={g.id} className="text-sm">{groupLabel(g.id)} · {resultLabel(session.results[g.id])}</p>)}
  </div>}
  {session?.phase==='playing'&&arena&&<BiraSocialContext.Provider value={arena}><GameSocialHudContext.Provider value={hud}><div key={session.seed+'-'+session.groupIndex} className="euskara-module-root rounded-2xl p-1">{renderGame()}</div></GameSocialHudContext.Provider></BiraSocialContext.Provider>}
  {session?.phase==='complete'&&<div className={card+' space-y-4 text-center'}>
   <Trophy className="mx-auto h-12 w-12 text-amber-600"/><h4 className="text-2xl font-bold">{rule.mode==='coop'||rule.mode==='relay'?t('¡Reto de equipo terminado!','Talde-erronka amaituta!','Team challenge finished!'):winners.length>1?t('¡Empate!','Berdinketa!','Tie!'):t('Gana','Irabazlea:','Winner:')+' '+groupLabel(winners[0])}</h4>
   <div className="space-y-2 text-left">{rule.mode==='board'?session.players.map(p=><div key={p.id} className={card+' flex items-center gap-3'}><StudentAvatar id={p.avatarId} className="h-10 w-10"/><p className="flex-1 font-bold">{p.name}</p><p className="tabular-nums">{pointsLabel(session.points[p.id]??0)}</p></div>):session.groups.map(g=><div key={g.id} className={card+' space-y-2'}><div className="flex flex-wrap items-center gap-2">{session.players.filter(p=>g.playerIds.includes(p.id)).map(p=><StudentAvatar key={p.id} id={p.avatarId} className="h-10 w-10"/>)}<p className="font-bold">{groupLabel(g.id)}</p></div><p className="text-sm">{resultLabel(session.results[g.id])}</p></div>)}</div>
   <div className="flex flex-wrap justify-center gap-2"><button type="button" className={primary} onClick={start}>{t('Revancha','Berriz jokatu','Rematch')}</button><button type="button" className={secondary} onClick={()=>{setSession(null);setError(false);}}>{t('Cambiar jugadores','Jokalariak aldatu','Change players')}</button><button type="button" className={secondary} onClick={exit}><ArrowLeft size={16}/>{t('Volver a Arena','Arenara itzuli','Back to Arena')}</button></div>
  </div>}
  <p className="text-xs text-slate-500 dark:text-slate-400">{t('Partida local de Arena con el banco publicado en Bira. No se guarda ni modifica el progreso académico, los repasos, las cuentas o los avatares registrados.','Arenako tokiko partida, Birako banku argitaratuarekin. Ez da aurrerapen akademikoa, errepasoa, kontua edo avatarra gordetzen edo aldatzen.','Local Arena match with Bira’s released bank. No saved result or changes to academic progress, reviews, accounts or saved avatars.')}</p>
 </div>;
}
