import React,{useEffect,useMemo,useRef,useState} from 'react';
import { ArrowRight, BookOpen, CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { contextFor, filledContext, transformationFor, constructionFor } from '../logic/catalogContexts';
import { catalogPrompt, catalogFeedback, gamePool } from '../logic/catalogGameAdapter';
import { checkCatalogAnswer, getWorldPracticePool } from '../logic/hitzbiraCatalog';
import { clearReview, getRecommendations, readReview, recordReviewAttempt, reviewSkills, BIRA_REVIEW_KEY } from '../logic/biraReviewStore';
import { shuffleArray } from '../logic/euskaraEngine';
import { speakBasqueText, euskaraSfx } from '../logic/soundFx';
import type { CatalogPracticeItem } from '../logic/hitzbiraCatalogTypes';
import type { EuskaraProgress,EuskaraWorldId,SupportLanguage } from '../types';

export type PracticeMode='write'|'context'|'transform'|'build';
type T=(eu:string,es:string,en:string)=>string;
const section='rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-4 sm:p-6 shadow-2xs';
const button='inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#CFE7E6] bg-white px-3 py-2 text-sm font-bold text-[#0B666D] hover:bg-[#E9F5F4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86] disabled:opacity-50';
const primary='inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-2 text-sm font-bold text-white hover:bg-[#0B666D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86] disabled:opacity-50';
const field='w-full rounded-xl border border-[#CFE7E6] bg-white p-3 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86]';
const worlds=[['kostaldea','Itsasaldea · A1–A2'],['basoa','Basoa · A2–B1'],['plaza','Plaza · B2'],['gailurra','Gailurra · C1']] as const;
function modes(t:T):{id:PracticeMode;label:string;desc:string}[]{return [
  {id:'write',label:t('Idatzi','Escribir','Write'),desc:t('Idatzi adizkia edo forma.','Recupera la forma sin opciones.','Recall the form without choices.')},
  {id:'context',label:t('Osatu esaldia','Completar frase','Complete sentence'),desc:t('Bete hutsunea jatorrizko esaldian.','Completa un ejemplo del banco.','Fill a gap in a source example.')},
  {id:'transform',label:t('Eraldatu','Transformar','Transform'),desc:t('Aldatu aldia edo mugaketa.','Cambia el tiempo o la determinación.','Change tense or determination.')},
  {id:'build',label:t('Eraiki eredua','Reconstruir modelo','Rebuild model'),desc:t('Gogoratu eta berreraiki eredua.','Reconstruye una frase modelo.','Recall and reconstruct a model sentence.')},
];}
export function supportsPractice(item:CatalogPracticeItem,mode:PracticeMode):boolean {
  return mode==='write'||(mode==='context'&&!!contextFor(item))||(mode==='transform'&&!!transformationFor(item))||(mode==='build'&&!!constructionFor(item));
}

function Exercise({item,mode,lang,soundOn,t,onRecorded,onNext}:{
  item:CatalogPracticeItem;mode:PracticeMode;lang:SupportLanguage;soundOn:boolean;t:T;
  onRecorded:(state:ReturnType<typeof readReview>)=>void;onNext:()=>void;
}){
  const [answer,setAnswer]=useState('');
  const [result,setResult]=useState<'correct'|'wrong'|'revealed'|null>(null);
  const [modelHidden,setModelHidden]=useState(false);
  const [placed,setPlaced]=useState<number[]>([]);
  const locked=useRef(false);
  const context=contextFor(item);
  const pair=mode==='transform'?transformationFor(item):undefined;
  const chunks=mode==='build'?constructionFor(item):undefined;
  const [bank]=useState(()=>shuffleArray((chunks??[]).map((text,index)=>({text,index}))));
  const full=context?filledContext(item,context):item.answer;
  const submit=()=>{
    if(locked.current)return;
    const complete=mode==='build'?modelHidden&&placed.length===bank.length:!!answer.trim();
    if(!complete)return;
    locked.current=true;
    const ok=mode==='build'?placed.every((index,i)=>bank[index].text===chunks?.[i]):checkCatalogAnswer(item,answer);
    setResult(ok?'correct':'wrong');
    if(ok)euskaraSfx.correct(soundOn);else euskaraSfx.retry(soundOn);
    if(mode!=='build')onRecorded(recordReviewAttempt(item,ok,'laboratory'));
  };
  const reveal=()=>{if(locked.current)return;locked.current=true;setResult('revealed');};
  return <section className={section}>
    <p className="text-xs font-bold uppercase tracking-wider text-[#0B666D]">{modes(t).find(m=>m.id===mode)?.label}</p>
    <h3 className="mt-2 text-lg font-bold text-slate-900">{catalogPrompt(item,lang)}</h3>
    {mode==='context'&&context&&<p className="my-4 rounded-xl bg-[#E9F5F4] p-4 text-xl font-bold leading-relaxed text-slate-900">{context.template.replace('____','_______')}</p>}
    {mode==='transform'&&pair&&<div className="my-4 rounded-xl bg-[#E9F5F4] p-4"><p className="text-sm text-slate-600">{catalogPrompt(pair.from,lang)}</p><p className="mt-2 text-2xl font-bold text-[#0B666D]">{pair.from.answer} → ?</p><p className="mt-2 text-sm text-slate-600">{t('Adierazitako formara aldatu, ez esaldi osoa.','Transforma la forma indicada, no una frase completa.','Transform the specified form, not a whole sentence.')}</p></div>}
    {mode==='build'&&chunks&&<div className="mt-4 space-y-3">
      <p className="text-sm text-slate-600">{t('Ereduaren hitz-ordena gogoratu. Beste ordena batzuk ere zuzenak izan daitezke.','Recuerda el orden de esta frase modelo. Otros órdenes pueden ser correctos.','Recall this model sentence. Other word orders may also be correct.')}</p>
      {!modelHidden&&!result?<div className="rounded-xl bg-[#E9F5F4] p-4"><p className="text-lg font-bold">{full}</p><button className={primary+' mt-3'} type="button" onClick={()=>setModelHidden(true)}>{t('Ezkutatu eta eraiki','Ocultar y reconstruir','Hide and rebuild')}</button></div>:<>
        <div className="min-h-[65px] rounded-xl border border-dashed border-[#94CDD1] p-3 flex flex-wrap gap-2" aria-label={t('Zure eredua','Tu reconstrucción','Your reconstruction')}>
          {placed.map(index=><button type="button" className={button} key={index} disabled={!!result} onClick={()=>setPlaced(old=>old.filter(i=>i!==index))}>{bank[index].text}</button>)}
          {!placed.length&&<p className="text-sm text-slate-500">{t('Sakatu zatiak ordenan.','Pulsa los fragmentos en orden.','Select the chunks in order.')}</p>}
        </div><div className="flex flex-wrap gap-2">{bank.map((chunk,index)=><button type="button" key={index} disabled={!!result||placed.includes(index)} className={button} onClick={()=>setPlaced(old=>[...old,index])}>{chunk.text}</button>)}</div>
        <button type="button" className={primary} onClick={submit} disabled={!!result||placed.length!==bank.length}>{t('Egiaztatu','Comprobar','Check')}</button>
      </>}
    </div>}
    {mode!=='build'&&<form className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault();submit();}}>
      <label className="block text-sm font-bold" htmlFor="bira-practice-answer">{t('Zure erantzuna','Tu respuesta','Your answer')}</label>
      <input id="bira-practice-answer" value={answer} className={field} onChange={e=>setAnswer(e.target.value)} disabled={!!result} autoComplete="off" spellCheck={false}/>
      <div className="flex flex-wrap gap-2"><button className={primary} type="submit" disabled={!!result||!answer.trim()}>{t('Egiaztatu','Comprobar','Check')}</button><button type="button" className={button} disabled={!!result} onClick={reveal}>{t('Ikusi eredua','Ver solución','Show answer')}</button></div>
    </form>}
    {result&&<div className="mt-4 rounded-xl bg-[#F2F9F8] p-4" aria-live="polite">
      <p className="font-bold text-slate-900">{result==='correct'?t('Oso ondo!','¡Correcto!','Correct!'):result==='wrong'?(mode==='build'?t('Ez dator bat ereduarekin.','No coincide con el modelo.','Does not match the model.'):t('Berrikusteko forma','Forma para reforzar','Form to review')):t('Eredua','Solución consultada','Answer revealed')}</p>
      <p className="mt-2 text-xl font-bold text-[#0B666D]">{mode==='build'||mode==='context'?full:item.answer}</p>
      {mode!=='build'&&<p className="mt-1 text-sm text-slate-600">{catalogFeedback(item,lang)}</p>}
      {soundOn&&<button type="button" className={button+' mt-2'} onClick={()=>speakBasqueText(mode==='context'||mode==='build'?full:item.answer,true)}><Volume2 size={16}/>{t('Entzun','Escuchar','Listen')}</button>}
      <div className="mt-4"><button className={primary} type="button" onClick={onNext}>{t('Hurrengoa','Siguiente','Next')}<ArrowRight size={16}/></button></div>
    </div>}
    {context&&(mode==='context'||mode==='build')&&<p className="mt-3 text-xs text-slate-500">{context.origin??'HitzBira'} · {t('Proba-adibidea','Ejemplo piloto','Pilot example')}</p>}
  </section>;
}

export function BiraPracticeStudio({progress}:{progress:EuskaraProgress}){
  const {supportLanguage:lang,soundEnabled:soundOn,selectedLevel}=progress;
  const t:T=(eu,es,en)=>lang==='eu'?eu:lang==='en'?en:es;
  const [state,setState]=useState(readReview);
  const [world,setWorld]=useState<EuskaraWorldId>(selectedLevel==='hasiberriak'?'kostaldea':selectedLevel==='esploratzaileak'||selectedLevel==='bidelariak'?'basoa':selectedLevel==='adituak'?'plaza':'gailurra');
  const [mode,setMode]=useState<PracticeMode>('write');
  const [task,setTask]=useState<{item:CatalogPracticeItem;mode:PracticeMode;serial:number;track:'review'|'free'}|null>(null);
  const taskAnchor=useRef<HTMLDivElement>(null);
  const serial=useRef(0);
  const recommendations=getRecommendations(state);
  const skills=reviewSkills(state);
  useEffect(()=>{
    const sync=(e:StorageEvent)=>{if(e.key===BIRA_REVIEW_KEY||e.key===null)setState(readReview());};
    window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
  },[]);
  const pool=useMemo(()=>{
    const options={allowPilot:true,level:selectedLevel};
    return [...gamePool(world,'declension',options),...gamePool(world,'aux',options),
      ...getWorldPracticePool(world,'synthetic',options).filter(i=>!i.promptParts.some(p=>/^(hi|hik)(?:$|\s)/.test(p)))];
  },[world,selectedLevel]);
  const candidates=useMemo(()=>pool.filter(i=>supportsPractice(i,mode)),[pool,mode]);
  useEffect(()=>{if(task)taskAnchor.current?.scrollIntoView({block:'start',behavior:'smooth'});},[task?.serial]);
  const start=(item:CatalogPracticeItem,requested:PracticeMode,track:'review'|'free'='free')=>{
    const actual=supportsPractice(item,requested)?requested:'write';
    setMode(actual);
    setTask({item,mode:actual,serial:++serial.current,track});
  };
  const next=()=>{
    if(task?.track==='review'){
      const review=getRecommendations(readReview());
      const matching=review.filter(r=>supportsPractice(r.item,mode));
      const rec=matching.find(r=>r.item.id!==task.item.id)??matching[0];
      if(rec){start(rec.item,mode,'review');return;}
    }
    const different=candidates.filter(i=>i.id!==task?.item.id);
    const eligible=different.length?different:candidates;
    if(eligible.length)start(eligible[Math.floor(Math.random()*eligible.length)],mode);else setTask(null);
  };
  const available=candidates.length;
  return <div className="space-y-4">
    <section className={section}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#0B666D]">Bira · Errefortzua</p><h2 className="mt-1 text-2xl font-bold">{t('Nire hurrengo pausoa','Mi siguiente paso','My next step')}</h2><p className="mt-2 text-sm text-slate-600">{t('Jolasetako akatsetatik ikasi.','Practica las formas que te han costado en los juegos.','Practise the forms that were difficult in the games.')}</p></div><div className="rounded-xl bg-[#E9F5F4] px-4 py-3 text-center"><p className="text-2xl font-bold text-[#0B666D]">{recommendations.length}</p><p className="text-xs font-semibold">{t('Berrikusteko','Por reforzar','To review')}</p></div></div>
      <p className="mt-3 text-xs text-slate-500">{t('Proba: datuak gailu honetan soilik; ez dute aurrerapen ofiziala aldatzen.','Piloto: historial local en este navegador, separado del progreso oficial.','Pilot: local browser history, separate from official progress.')}</p>
      {recommendations.length===0?<div className="mt-4 rounded-xl border border-[#CFE7E6] p-4 text-sm text-slate-600"><CheckCircle2 size={18} className="inline mr-2 text-[#0B666D]"/>{t('Ez dago berrikusteko formarik. Hasi praktikatzen edo probatu munduetako jolasak.','No tienes formas pendientes. Practica aquí o juega con el banco piloto de los mundos.','No pending forms. Practise here or try the world games with the pilot bank.')}</div>:<>
        <h3 className="mt-5 text-sm font-bold text-slate-800">{t('Lehentasunak','Prioridades de refuerzo','Review priorities')}</h3>
        <div className="mt-2 flex flex-wrap gap-2">{skills.slice(0,4).map(s=><span key={s.skill} className="rounded-lg bg-[#E9F5F4] px-3 py-2 text-xs font-bold text-[#0B666D]">{s.skill} · {s.pending}</span>)}</div>
        <div className="mt-3 divide-y divide-[#CFE7E6] rounded-xl border border-[#CFE7E6]">{recommendations.slice(0,5).map(r=><div key={r.item.id} className="flex flex-wrap items-center justify-between gap-3 p-3"><div className="min-w-0 flex-1"><p className="text-sm font-bold">{catalogPrompt(r.item,lang)}</p><p className="text-xs text-slate-500">{r.entry.misses} {t('akats','errores','mistakes')} · {r.entry.correctStreak}/2 {t('asmatuta','aciertos posteriores','later correct')}</p></div><button type="button" className={button} onClick={()=>start(r.item,contextFor(r.item)?'context':'write','review')}>{t('Landu','Reforzar','Review')}<ArrowRight size={15}/></button></div>)}</div>
        <button type="button" className="mt-3 text-xs text-slate-500 underline" onClick={()=>{if(window.confirm(t('Proba-historiala ezabatu?','¿Borrar el historial piloto de refuerzo?','Clear the pilot review history?'))){setState(clearReview());setTask(null);}}}>{t('Ezabatu proba-historiala','Borrar historial piloto','Clear pilot history')}</button>
      </>}
    </section>
    <section className={section}>
      <div className="flex items-center gap-2"><BookOpen size={20} className="text-[#0B666D]"/><h3 className="text-lg font-bold">{t('Praktika librea','Práctica libre','Free practice')}</h3></div>
      <label className="mt-3 block text-sm font-bold">{t('Mundua','Mundo','World')}<select value={world} className={field+' mt-1'} onChange={e=>{setWorld(e.target.value as EuskaraWorldId);setTask(null);}}>{worlds.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">{modes(t).map(m=><button key={m.id} type="button" aria-pressed={mode===m.id} className={'rounded-xl border p-3 text-left '+(mode===m.id?'border-[#0F7E86] bg-[#E9F5F4]':'border-[#CFE7E6] bg-white')} onClick={()=>{setMode(m.id);setTask(null);}}><strong className="text-sm text-[#0B666D]">{m.label}</strong><p className="mt-1 text-xs text-slate-600">{m.desc}</p></button>)}</div>
      <button type="button" className={primary+' mt-4'} disabled={!available} onClick={()=>{if(candidates.length)start(candidates[Math.floor(Math.random()*candidates.length)],mode);}}>{t('Hasi praktikatzen','Empezar práctica','Start practice')}<ArrowRight size={16}/></button>
      {!available&&<p className="mt-2 text-xs text-slate-600">{t('Ez dago modalitate horretarako eredurik.','No hay modelos para esta modalidad en el mundo seleccionado.','No models for this mode in the selected world.')}</p>}
    </section>
    {task&&<div ref={taskAnchor} className="scroll-mt-24"><Exercise key={task.serial} item={task.item} mode={task.mode} lang={lang} soundOn={soundOn} t={t} onRecorded={setState} onNext={next}/></div>}
  </div>;
}
