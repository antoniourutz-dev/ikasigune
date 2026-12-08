import { useEffect,useMemo,useRef,useState } from 'react';
import { ArrowLeft,Check,Headphones,Music2,Play,Trophy,Users,X } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { AVATAR_IDS } from '../studentAvatars';
import { StudentAvatar } from './StudentAvatar';
import { ARENA_CATALOG } from '../arena/arenaCatalog';
import type { ArenaPlayerInput } from '../arena/arenaEngine';
import { MUSIC_RULES,applyMusicEvent,beginMusicHeat,createMusicSession,defaultMusicSettings,finishMusicHeat,musicGroup,musicLaunchConfig,musicOperator,musicWinners,type MusicArenaId,type MusicArenaSettings,type MusicReport,type MusicSession,type EarArenaMode } from '../arena/musicSession';
import { MusicSocialContext,type MusicSocialRun } from '../../modules/musika/games/musicSocial';
import { MusicArenaI18nProvider } from '../../modules/musika/i18n';
import { audioEngine } from '../../modules/musika/audio/audioEngine';
import { GameSocialHudContext } from '../../guardians/game-ui/IkasiGameKit';
import { RhythmHighwayGame } from '../../modules/musika/components/games/RhythmHighwayGame';
import { PitchRunnerGame } from '../../modules/musika/components/games/PitchRunnerGame';
import { IntervalInvadersGame } from '../../modules/musika/components/games/IntervalInvadersGame';
import { FallingNotesGame } from '../../modules/musika/components/games/FallingNotesGame';
import { MusicalMemoryGame } from '../../modules/musika/components/games/MusicalMemoryGame';
import { MelodyDetectiveGame } from '../../modules/musika/components/games/MelodyDetectiveGame';
import { EarTrainingGame } from '../../modules/musika/components/games/EarTrainingGame';

const primary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#965414] px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const secondary='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const card='rounded-xl border border-[#EBDCB8] p-3 sm:p-4 dark:border-[#3B2E1E]';
const field='mt-1 block min-h-[44px] w-full rounded-lg border border-[#EBDCB8] bg-white p-2 dark:border-[#3B2E1E] dark:bg-slate-900';
const colors=['border-sky-400 bg-sky-50 dark:bg-sky-950/40','border-amber-400 bg-amber-50 dark:bg-amber-950/40'];
function scoreLabel(r:MusicReport,lang:CampusLanguage){
 const points=lang==='eu'?'puntu':lang==='en'?'points':'puntos';
 return r.score+'/'+r.total+' · '+Math.round(100*r.score/r.total)+'%'+(r.arenaPoints!==undefined?' · '+r.arenaPoints+' '+points:'');
}
export default function ArenaMusicPanel({language,gameId,onClose,initialName}:{language:CampusLanguage;gameId:MusicArenaId;onClose:()=>void;initialName?:string}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const rule=MUSIC_RULES[gameId],entry=ARENA_CATALOG.find(x=>x.id===gameId)!;
 const [count,setCount]=useState(rule.mode==='teams'?4:2);
 const [settings,setSettings]=useState<MusicArenaSettings>(defaultMusicSettings);
 const [players,setPlayers]=useState<ArenaPlayerInput[]>(()=>Array.from({length:4},(_,i)=>({name:i===0&&initialName?.trim()?initialName.trim().slice(0,32):t('Jugador','Jokalaria','Player')+' '+(i+1),avatarId:i+1})));
 const [picker,setPicker]=useState<number|null>(null);
 const [session,setSession]=useState<MusicSession|null>(null);
 const [loading,setLoading]=useState(false),[error,setError]=useState('');
 const alive=useRef(true),preparing=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;audioEngine.stopAll();};},[]);
 const group=session?musicGroup(session):undefined;
 const operator=session?musicOperator(session):undefined;
 const seed=session?.seed,groupIndex=session?.groupIndex,pairCount=session?.settings.pairCount;
 const arena=useMemo<MusicSocialRun|undefined>(()=>{
  if(seed===undefined||groupIndex===undefined||pairCount===undefined)return undefined;
  return {seed,pairCount,event:event=>setSession(s=>s?applyMusicEvent(s,seed,groupIndex,event):s),
   report:report=>{setSession(s=>s?finishMusicHeat(s,seed,groupIndex,report):s);}};
 },[seed,groupIndex,pairCount]);
 const launch=useMemo(()=>session?musicLaunchConfig(session):undefined,[session?.gameId,session?.settings]);
 const setPlayer=(i:number,patch:Partial<ArenaPlayerInput>)=>setPlayers(old=>old.map((p,j)=>j===i?{...p,...patch}:p));
 const start=()=>{
  const random=new Uint32Array(1);crypto.getRandomValues(random);
  const next=createMusicSession({gameId,seed:random[0],settings,players:players.slice(0,count)});
  if(next){audioEngine.stopAll();setSession(next);setPicker(null);setError('');}else setError(t('Revisa la configuración.','Egiaztatu ezarpenak.','Check settings.'));
 };
 const exit=()=>{audioEngine.stopAll();onClose();};
 const begin=async()=>{
  if(!session||session.phase!=='ready'||preparing.current)return;
  preparing.current=true;setLoading(true);setError('');
  try{
   audioEngine.stopAll();
   await audioEngine.ensureStarted();
   const instruments=rule.instrument==='piano'?['piano' as const]:['piano' as const,rule.instrument];
   const loaded=await Promise.all(instruments.map(id=>audioEngine.preloadInstrument(id)));
   if(!alive.current)return;
   const snap=audioEngine.getSnapshot();
   if(loaded.some(x=>!x)||snap.contextState!=='running'||snap.muted||snap.masterVolume<=0){
    setError(t('No se puede iniciar con el audio silenciado, suspendido o sin cargar. Revisa el sonido en MusikaLab y vuelve a intentarlo.','Ezin da hasi audioa isilduta, etenda edo kargatu gabe. Egiaztatu MusikaLab-eko soinua.','Audio is muted, suspended, or unavailable. Check sound in MusikaLab and try again.'));return;
   }
   setSession(s=>s&&s.seed===session.seed&&s.groupIndex===session.groupIndex?beginMusicHeat(s):s);
  }catch{if(alive.current)setError(t('No se pudo preparar el sonido. Inténtalo otra vez.','Ezin izan da soinua prestatu. Saiatu berriro.','Audio preparation failed. Try again.'));}
  finally{preparing.current=false;if(alive.current)setLoading(false);}
 };
 const teamLabel=(i:number)=>i===0?t('Equipo azul','Talde urdina','Blue team'):t('Equipo naranja','Talde laranja','Orange team');
 const groupLabel=(id:string)=>id==='team-0'?teamLabel(0):id==='team-1'?teamLabel(1):id==='shared'?t('Misión compartida','Misio partekatua','Shared mission'):session?.players.find(p=>p.id===id)?.name??id;
 const modeHelp=rule.mode==='board'?t('Cada jugador descubre dos cartas. Una pareja correcta suma un punto. El turno cambia tras cada intento, acertado o no.','Jokalari bakoitzak bi karta irekitzen ditu. Bikote zuzenak puntu bat ematen du. Saiakera bakoitzaren ondoren txanda aldatzen da.','Flip two cards per turn. A match earns one point. Turns rotate after every attempt.'):
 rule.mode==='coop'?t('Defended la misma nave durante tres oleadas. Cambiad el control al aparecer un nuevo enemigo; los demás ayudan a identificar el sonido.','Babestu ontzi bera hiru olatutan. Aldatu kontrola etsai berria agertzean; gainerakoek soinua identifikatzen laguntzen dute.','Defend one ship through three waves. Switch control when a new enemy appears; others help identify the sound.'):
 rule.mode==='teams'?t('Cada equipo investiga seis melodías idénticas. Alternad quién responde en cada caso. Gana el equipo con más aciertos.','Talde bakoitzak sei doinu berdin aztertzen ditu. Txandakatu erantzuten duena. Asmatu gehien duen taldeak irabazten du.','Each team investigates the same six melodies. Alternate the person answering. Most correct answers wins.'):
 gameId==='doinu-highway'?t('Misma pista y tempo. Gana la puntuación rítmica original; los aciertos deshacen empates.','Pista eta tempo bera. Jatorrizko erritmo-puntuazioak erabakitzen du; asmatzeek berdinketa hausten dute.','Same track and tempo. Native rhythm points decide; hits break ties.'):
 t('Una manga por jugador, con la misma configuración y los mismos retos. Gana la mejor proporción de aciertos; cuando hay puntos arcade, sirven para desempatar.','Jokalari bakoitzak txanda bat, ezarpen eta erronka berdinekin. Asmatze-proportzio onenak irabazten du; arcade puntuek berdinketa hausten dute.','One heat each, with identical settings and challenges. Best accuracy wins; arcade points break ties when available.');
 const winners=session?musicWinners(session):[];
 const hud=session&&group&&operator?<div className="space-y-2 rounded-xl border border-[#EBDCB8] bg-[#FFFDF9] p-2.5 text-slate-900 dark:border-[#3B2E1E] dark:bg-[#181410] dark:text-slate-100">
  <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2"><StudentAvatar id={operator.avatarId} className="h-10 w-10 ring-2 ring-[#A25E18]"/><div><p className="text-xs font-bold uppercase text-[#965414] dark:text-[#F0B469]">Arena · Doinu</p><p aria-live="polite" className="text-sm font-bold">{t('Turno de','Txanda:','Turn:')} {operator.name}</p></div></div><p className="text-xs font-semibold">{rule.mode==='teams'?groupLabel(group.id):rule.mode==='coop'?t('Defensa compartida','Defentsa partekatua','Shared defense'):rule.mode==='board'?t('Parejas','Bikoteak','Pairs')+' '+Object.values(session.pairScores).reduce((a,b)=>a+b,0)+'/'+session.settings.pairCount:t('Manga','Txanda','Heat')+' '+(session.groupIndex+1)+'/'+session.groups.length}</p></div>
  <div className="flex flex-wrap gap-1.5">{session.players.map(p=>{
   const g=session.groups.find(x=>x.playerIds.includes(p.id))!,r=session.results[g.id];
   return <div key={p.id} className={'flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1 '+(p.id===operator.id?'border-[#A25E18]':'border-transparent')}><StudentAvatar id={p.avatarId} className="h-6 w-6"/><span className="max-w-[7rem] truncate text-xs font-semibold">{p.name}</span><span className="text-xs">{rule.mode==='board'?session.pairScores[p.id]??0:r?scoreLabel(r,language):p.id===operator.id?t('Juega','Jolasten','Playing'):t('Espera','Zain','Waiting')}</span></div>;
  })}</div>
  {group.playerIds.length>1&&rule.mode!=='board'&&<p className="text-xs">{t('El resto del equipo escucha y ayuda. Pasad el control al siguiente participante indicado.','Gainerako taldekideek entzun eta laguntzen dute. Eman kontrola hurrengo jokalariari.','The rest of the team listens and helps. Pass control to the next indicated player.')}</p>}
 </div>:null;
 const renderGame=()=>{
  if(!launch)return null;
  const props={config:launch,onExit:exit};
  switch(gameId){
   case 'doinu-highway':return <RhythmHighwayGame {...props}/>;
   case 'doinu-runner':return <PitchRunnerGame {...props}/>;
   case 'doinu-invaders':return <IntervalInvadersGame {...props}/>;
   case 'doinu-falling':return <FallingNotesGame {...props}/>;
   case 'doinu-memory':return <MusicalMemoryGame {...props}/>;
   case 'doinu-detective':return <MelodyDetectiveGame {...props}/>;
   case 'doinu-ear':return <EarTrainingGame {...props}/>;
  }
 };
 return <div className="space-y-4">
  <header className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-wider text-[#965414] dark:text-[#F0B469]">Arena · Doinu</p><h3 id="team-play-title" className="text-xl font-bold">{entry.title[language]}</h3></div><button type="button" className={secondary} onClick={exit}><X size={16}/>{t('Salir','Irten','Exit')}</button></header>
  {!session&&<div data-testid="arena-game-setup" className="grid gap-4 min-[100rem]:grid-cols-2 min-[100rem]:items-start">
   <div className="min-w-0 space-y-4">
    <button type="button" className={primary} disabled={!players.slice(0,count).every(p=>p.name.trim())} onClick={start}><Play size={18}/>{t('Preparar partida','Partida prestatu','Prepare match')}</button>
    <div className={card+' space-y-2 bg-[#FFFDF9] dark:bg-[#181410]'}><p className="flex items-center gap-2 font-bold">{rule.mode==='teams'||rule.mode==='coop'?<Users size={20}/>:<Music2 size={20}/>} {entry.options[language]}</p><p className="text-sm">{modeHelp}</p>{rule.mode==='duel'||rule.mode==='teams'?<p className="text-xs">{t('Jugad en el mismo dispositivo y no observéis las soluciones de la manga rival.','Jolastu gailu berean, aurkariaren erantzunak ikusi gabe.','Use the same device and do not watch the other heat’s answers.')}</p>:null}</div>
    {(rule.mode==='board'||rule.mode==='coop')&&<div role="group" aria-label={t('Participantes','Jokalariak','Players')} className="flex flex-wrap gap-2">{[2,3,4].map(n=><button type="button" key={n} aria-pressed={count===n} onClick={()=>{setCount(n);setPicker(null);}} className={count===n?primary:secondary}>{n} {t('jugadores','jokalari','players')}</button>)}</div>}
    <div className="grid gap-3 sm:grid-cols-2">
     {rule.level&&<label className="text-sm font-semibold">{t('Dificultad musical','Musika-zailtasuna','Music difficulty')}<select className={field} value={settings.level} onChange={e=>setSettings(s=>({...s,level:Number(e.target.value) as 1|2|3}))}><option value={1}>{t('Iniciación','Hasierakoa','Beginner')}</option><option value={2}>{t('Intermedia','Tartekoa','Intermediate')}</option><option value={3}>{t('Avanzada','Aurreratua','Advanced')}</option></select></label>}
     {rule.clef&&<label className="text-sm font-semibold">{t('Clave','Klabea','Clef')}<select className={field} value={settings.clef} onChange={e=>setSettings(s=>({...s,clef:e.target.value as MusicArenaSettings['clef']}))}><option value="treble">{t('Sol','Sol','Treble')}</option><option value="bass">{t('Fa','Fa','Bass')}</option></select></label>}
     {rule.mode==='board'&&<label className="text-sm font-semibold">{t('Tamaño del tablero','Taularen tamaina','Board size')}<select className={field} value={settings.pairCount} onChange={e=>setSettings(s=>({...s,pairCount:Number(e.target.value) as 3|4|6}))}>{[3,4,6].map(n=><option key={n} value={n}>{n} {t('parejas','bikote','pairs')}</option>)}</select></label>}
     {gameId==='doinu-ear'&&<label className="text-sm font-semibold">{t('Desafío auditivo','Entzumen-erronka','Ear challenge')}<select className={field} value={settings.earMode} onChange={e=>setSettings(s=>({...s,earMode:e.target.value as EarArenaMode}))}><option value="pitch-compare">{t('Agudo o grave','Altua edo baxua','Pitch comparison')}</option><option value="note-id">{t('Identificar notas','Notak identifikatu','Identify notes')}</option><option value="interval">{t('Intervalos','Bitarteak','Intervals')}</option><option value="chord">{t('Acordes','Akordeak','Chords')}</option><option value="melody">{t('Melodías','Doinuak','Melodies')}</option></select></label>}
    </div>
   </div>
   <div className="min-w-0 space-y-4">
    <div className="space-y-2"><h4 className="font-bold">{t('Participantes y avatares','Jokalariak eta avatarrak','Players and avatars')}</h4><div className="grid gap-3 sm:grid-cols-2">{players.slice(0,count).map((p,i)=><div key={i} className={card+' space-y-2 '+(rule.mode==='teams'?colors[i%2]:'')}>
     {rule.mode==='teams'&&<p className="text-xs font-bold">{teamLabel(i%2)}</p>}
     <div className="flex items-center gap-3"><button type="button" aria-label={t('Cambiar avatar','Avatarra aldatu','Change avatar')+' '+(i+1)} aria-expanded={picker===i} onClick={()=>setPicker(old=>old===i?null:i)} className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-[#A25E18]"><StudentAvatar id={p.avatarId} className="h-14 w-14 ring-2 ring-[#EBDCB8]"/></button><label className="min-w-0 flex-1 text-xs font-semibold">{t('Alias','Ezizena','Nickname')} {i+1}<input value={p.name} onChange={e=>setPlayer(i,{name:e.target.value})} maxLength={32} autoComplete="off" className={field}/></label></div>
     <button type="button" className="min-h-[40px] text-sm font-semibold text-[#965414] dark:text-[#F0B469]" onClick={()=>setPicker(old=>old===i?null:i)}>{t('Cambiar avatar','Avatarra aldatu','Change avatar')}</button>
     {picker===i&&<div className="grid grid-cols-4 gap-2" role="group" aria-label={t('Avatares','Avatarrak','Avatars')}>{AVATAR_IDS.map(id=><button type="button" key={id} aria-label={'Avatar '+id} aria-pressed={p.avatarId===id} className={'relative aspect-square min-h-[44px] rounded-full border-2 p-0.5 '+(p.avatarId===id?'border-[#A25E18]':'border-transparent')} onClick={()=>{setPlayer(i,{avatarId:id});setPicker(null);}}><StudentAvatar id={id} className="h-full w-full"/>{p.avatarId===id&&<span className="absolute bottom-0 right-0 rounded-full bg-[#A25E18] p-0.5 text-white"><Check size={12}/></span>}</button>)}</div>}
    </div>)}</div></div>
   </div>
  </div>}
  {session?.phase==='ready'&&group&&<div className={card+' space-y-4 text-center'}>
   <button type="button" className={primary} disabled={loading} onClick={()=>void begin()}><Play size={18}/>{loading?t('Preparando audio…','Audioa prestatzen…','Preparing audio…'):t('Comenzar','Hasi','Start')}</button>
   <div className="flex flex-wrap justify-center gap-2">{session.players.filter(p=>group.playerIds.includes(p.id)).map(p=><StudentAvatar key={p.id} id={p.avatarId} className="h-16 w-16 ring-2 ring-[#EBDCB8]"/>)}</div><h4 className="text-xl font-bold">{groupLabel(group.id)}</h4><p className="text-sm">{group.playerIds.length>1?t('Organizad los turnos y escuchad juntos.','Antolatu txandak eta entzun elkarrekin.','Organize turns and listen together.'):t('Coge el dispositivo para tu manga.','Hartu gailua zure txandarako.','Take the device for your heat.')}</p>
   <p className="flex items-center justify-center gap-2 text-xs"><Headphones size={17}/>{t('Usad el mismo volumen y salida de audio en todas las mangas.','Erabili bolumen eta audio-irteera bera txanda guztietan.','Use the same volume and audio output for all heats.')}</p>
   {session.groups.filter(g=>session.results[g.id]).map(g=><p key={g.id} className="text-sm">{groupLabel(g.id)} · {scoreLabel(session.results[g.id],language)}</p>)}
  </div>}
  {error&&<p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{error}</p>}
  {session?.phase==='playing'&&arena&&<MusicArenaI18nProvider language={language}><MusicSocialContext.Provider value={arena}><GameSocialHudContext.Provider value={hud}><div key={session.seed+'-'+session.groupIndex}>{renderGame()}</div></GameSocialHudContext.Provider></MusicSocialContext.Provider></MusicArenaI18nProvider>}
  {session?.phase==='complete'&&<div className={card+' space-y-4 text-center'}>
   <Trophy className="mx-auto h-12 w-12 text-amber-700"/><h4 className="text-2xl font-bold">{rule.mode==='coop'?(session.results.shared.arenaVictory?t('¡Defensa superada!','Defentsa gaindituta!','Defense complete!'):t('Defensa terminada · ¡Volved a intentarlo!','Defentsa amaituta · Saiatu berriro!','Defense ended · Try again!')):winners.length>1?t('¡Empate!','Berdinketa!','Tie!'):t('Gana','Irabazlea:','Winner:')+' '+groupLabel(winners[0])}</h4>
   <div className="space-y-2 text-left">{rule.mode==='board'?session.players.map(p=><div key={p.id} className={card+' flex items-center gap-3'}><StudentAvatar id={p.avatarId} className="h-10 w-10"/><p className="flex-1 font-bold">{p.name}</p><p className="tabular-nums">{session.pairScores[p.id]??0} {t('parejas','bikote','pairs')}</p></div>):session.groups.map(g=><div key={g.id} className={card+' space-y-2'}><div className="flex flex-wrap items-center gap-2">{session.players.filter(p=>g.playerIds.includes(p.id)).map(p=><StudentAvatar key={p.id} id={p.avatarId} className="h-10 w-10"/>)}<p className="font-bold">{groupLabel(g.id)}</p></div><p className="text-sm">{scoreLabel(session.results[g.id],language)}</p></div>)}</div>
   <div className="flex flex-wrap justify-center gap-2"><button type="button" className={primary} onClick={start}>{t('Revancha','Berriz jokatu','Rematch')}</button><button type="button" className={secondary} onClick={()=>{setSession(null);setError('');}}>{t('Cambiar jugadores','Jokalariak aldatu','Change players')}</button><button type="button" className={secondary} onClick={exit}><ArrowLeft size={16}/>{t('Volver a Arena','Arenara itzuli','Back to Arena')}</button></div>
  </div>}
  <p className="text-xs text-slate-500 dark:text-slate-400">{t('Partida local de Arena. Al salir se pierde el resultado social. No se modifican el progreso personal, las cuentas ni los avatares registrados.','Arenako tokiko partida. Irtetean emaitza galtzen da. Ez dira norberaren aurrerapena, kontuak edo erregistratutako avatarrak aldatzen.','Local Arena match. Leaving discards the social result. Personal progress, accounts and saved avatars are unchanged.')}</p>
 </div>;
}
