import React,{useEffect,useMemo,useRef,useState} from 'react';
import { useI18n } from '../../i18n';
import { musikaAudioEngine } from '../../audio/audioEngine';
import { MUSIKA_CATALOG_PREVIEW } from '../../library/sharedCatalog';
import { loadSharedAudioCatalog,loadSharedAudioBytes,type SharedAudioCatalog,type SharedAudioResource } from '../../library/sharedAudio';

const BOX='rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3';
const BUTTON='rounded-lg px-3 py-2 text-sm font-semibold border border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-sky-950 disabled:opacity-40 disabled:cursor-not-allowed';
type Mode='instrument_sample'|'field_recording'|'performance_excerpt';
export const SharedAudioPanel:React.FC=()=>{
 const {language}=useI18n();
 const tr=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const [catalog,setCatalog]=useState<SharedAudioCatalog>();
 const [attempt,setAttempt]=useState(0),[indexError,setIndexError]=useState('');
 const [mode,setMode]=useState<Mode>('instrument_sample');
 const [group,setGroup]=useState(''),[active,setActive]=useState(''),[playError,setPlayError]=useState('');
 const [quiz,setQuiz]=useState(false),[round,setRound]=useState(0),[heard,setHeard]=useState(false),[answer,setAnswer]=useState('');
 const pending=useRef<AbortController|null>(null);
 const stop=()=>{pending.current?.abort();pending.current=null;musikaAudioEngine.stopAll();setActive('');};
 useEffect(()=>{const c=new AbortController();setIndexError('');void loadSharedAudioCatalog(MUSIKA_CATALOG_PREVIEW,c.signal).then(x=>{if(!c.signal.aborted)setCatalog(x);}).catch(e=>{if(!c.signal.aborted)setIndexError(String(e));});return()=>c.abort();},[attempt]);
 useEffect(()=>()=>{pending.current?.abort();musikaAudioEngine.stopAll();},[]);
 const resources=catalog?.resources||[];
 const visible=resources.filter(r=>r.kind===mode);
 const groups=[...new Map(visible.map(r=>[r.group,r])).values()];
 const selected=groups.find(g=>g.group===group)||groups[0];
 const clips=visible.filter(r=>r.group===selected?.group);
 const environment=useMemo(()=>catalog?.resources.filter(r=>r.kind==='field_recording')||[],[catalog]);
 const target=environment.length?environment[round%environment.length]:undefined;
 const options=target?[target,...environment.filter(r=>r.id!==target.id).slice(0,2)].sort((a,b)=>a.id.localeCompare(b.id)):[];
 const play=async(r:SharedAudioResource,forQuiz=false)=>{
  stop();setPlayError('');
  const c=new AbortController();pending.current=c;setActive(r.id);
  try{
   // Begin unlocking audio synchronously from the click before waiting for a network file.
   await musikaAudioEngine.ensureStarted();
   const bytes=await loadSharedAudioBytes(r,MUSIKA_CATALOG_PREVIEW,c.signal);
   if(c.signal.aborted)return;
   const ok=await musikaAudioEngine.playAudioBlob(bytes,{durationSec:r.kind==='instrument_sample'?4:r.kind==='field_recording'?8:15,gain:0.65});
   if(c.signal.aborted)return;
   if(!ok)throw new Error('Playback not available');
   if(forQuiz)setHeard(true);
  }catch(e){if(!c.signal.aborted)setPlayError(tr('No se pudo reproducir. Revisa la conexión o el volumen y vuelve a intentarlo.','Ezin izan da erreproduzitu. Egiaztatu konexioa edo bolumena.','Could not play. Check connection or volume and retry.'));}
  finally{if(pending.current===c){pending.current=null;setActive('');}}
 };
 const modes:[Mode,string][]=[['instrument_sample',tr('Instrumentos','Musika-tresnak','Instruments')],['field_recording',tr('Entorno','Ingurunea','Environment')],['performance_excerpt',tr('Audiciones','Entzunaldiak','Listening')]];
 const changeMode=(m:Mode)=>{stop();setMode(m);setGroup('');setQuiz(false);setAnswer('');setHeard(false);setPlayError('');};
 const source=(r:SharedAudioResource)=><p className="text-xs text-slate-500">{r.source.creator} · <a href={r.source.evidence} target="_blank" rel="noopener noreferrer" className="underline">{tr('Fuente original','Jatorrizko iturria','Original source')}</a> · <a href={r.source.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{r.source.license}</a><span className="block">{r.source.changes}</span></p>;
 return <div data-testid="musika-real-sounds" className="space-y-4">
  <section className={BOX}>
   <h2 className="text-xl font-bold">{tr('Sonidos reales','Benetako soinuak','Real sounds')}</h2>
   <p className="text-sm text-slate-600 dark:text-slate-400">{tr('Muestras instrumentales y grabaciones con procedencia documentada. Cada sonido se descarga solo al reproducirlo.','Jatorria dokumentatuta duten laginak eta grabazioak. Soinua erreproduzitzean soilik deskargatzen da.','Documented samples and recordings. Each sound downloads only when played.')}</p>
   {MUSIKA_CATALOG_PREVIEW&&<p className="text-xs text-amber-700 dark:text-amber-300">{tr('Previsualización editorial. Calidad acústica y publicación pendientes de revisión.','Aurrebista editoriala. Kalitate akustikoa eta argitalpena berrikusteke.','Editorial preview. Acoustic quality and publication pending review.')}</p>}
   {indexError?<><p role="alert" className="text-sm">{tr('No se pudo cargar el catálogo sonoro.','Ezin izan da soinu-katalogoa kargatu.','Could not load sound catalogue.')}</p><button className={BUTTON} onClick={()=>setAttempt(n=>n+1)}>{tr('Reintentar','Saiatu berriro','Retry')}</button></>:!catalog?<p role="status">{tr('Cargando catálogo…','Katalogoa kargatzen…','Loading catalogue…')}</p>:<div className="flex flex-wrap gap-2">{modes.map(([m,label])=><button type="button" className={BUTTON+(mode===m?' bg-sky-100 dark:bg-sky-950':'')} key={m} aria-pressed={mode===m} onClick={()=>changeMode(m)}>{label} ({resources.filter(r=>r.kind===m).length})</button>)}</div>}
   {playError&&<p role="alert" className="text-sm text-rose-700 dark:text-rose-400">{playError}</p>}
   <button type="button" className={BUTTON} onClick={stop}>{tr('Detener sonido','Soinua gelditu','Stop sound')}</button>
  </section>
  {catalog&&!visible.length&&<p className="text-sm text-slate-500">{tr('Todavía no hay recursos aprobados en esta colección.','Bilduma honetan ez dago onartutako baliabiderik.','No approved resources in this collection yet.')}</p>}
  {mode==='field_recording'&&environment.length>=3&&<section className={BOX}>
   <button type="button" className={BUTTON} onClick={()=>{stop();setQuiz(!quiz);setHeard(false);setAnswer('');}}>{quiz?tr('Explorar grabaciones','Grabazioak arakatu','Explore recordings'):tr('Reto: identifica el sonido','Erronka: soinua identifikatu','Challenge: identify the sound')}</button>
   {quiz&&target&&<div className="space-y-3">
    <p className="font-semibold">{tr('Escucha y elige qué está sonando.','Entzun eta aukeratu zer entzuten den.','Listen and identify the sound.')}</p>
    <button className={BUTTON} disabled={!!active} onClick={()=>void play(target,true)}>{active?tr('Preparando…','Prestatzen…','Preparing…'):tr('Escuchar','Entzun','Listen')}</button>
    <div className="grid gap-2 sm:grid-cols-3">{options.map(r=><button className={BUTTON} disabled={!heard||!!answer} key={r.id} onClick={()=>setAnswer(r.id)}>{r.title[language]}</button>)}</div>
    {answer&&<><p role="status" className="text-sm">{answer===target.id?tr('¡Correcto!','Zuzen!','Correct!'):tr('Era: ','Hau zen: ','It was: ')+target.title[language]}</p>{source(target)}<button className={BUTTON} onClick={()=>{stop();setRound(n=>n+1);setHeard(false);setAnswer('');}}>{tr('Siguiente','Hurrengoa','Next')}</button></>}
   </div>}
  </section>}
  {!quiz&&!!visible.length&&<div className="grid gap-4 lg:grid-cols-[minmax(210px,1fr)_2fr]">
   <section className={BOX}>{groups.map(r=><button type="button" className={'block w-full text-left '+BUTTON+(r.group===selected?.group?' bg-sky-100 dark:bg-sky-950':'')} key={r.group} aria-pressed={r.group===selected?.group} onClick={()=>{stop();setGroup(r.group);setPlayError('');}}>{r.title[language]}</button>)}</section>
   {selected&&<section className={BOX}><h3 className="text-lg font-bold">{selected.title[language]}</h3>
    {mode==='instrument_sample'&&<p className="text-xs text-slate-500">{tr('Notas de referencia reales; no es aún un instrumento cromático completo. Alturas según la fuente, pendientes de medición.','Benetako erreferentzia-notak; oraindik ez da tresna kromatiko osoa. Iturriaren araberako altuerak.','Real reference notes, not a complete chromatic instrument. Source-labelled pitches await measurement.')}</p>}
    {selected.prompt&&<p className="rounded-lg bg-slate-100 dark:bg-slate-800 p-3 text-sm">{selected.prompt[language]}</p>}
    {clips.map(r=><div key={r.id} className="border-b border-slate-100 dark:border-slate-800 pb-2 space-y-1">
     <button type="button" className={BUTTON} disabled={!!active} onClick={()=>void play(r)}>{active===r.id?tr('Preparando…','Prestatzen…','Preparing…'):tr('Escuchar','Entzun','Listen')}{r.note?' · '+r.note:''}{r.articulation?' · '+r.articulation:''}{r.dynamic?' · '+r.dynamic:''}</button><span className="ml-2 text-xs text-slate-500">{(r.asset.sizeBytes/1024).toFixed(0)} KiB</span>{source(r)}
    </div>)}
   </section>}
  </div>}
 </div>;
};
