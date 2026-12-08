import { biraLearningGoal, biraHintSteps } from '../../../campus/learningGoals';
import { LearningGoalCard } from '../../../campus/ui/LearningGoalCard';
import { ActivityFeedback, ActivityHint, ActivitySurface } from '../../../campus/ui/ActivityUI';
import { activityStyles } from '../../../campus/ui/activityStyles';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Volume2 } from 'lucide-react';
import { contextFor, filledContext, transformationFor, constructionFor } from '../logic/catalogContexts';
import { biraExploreItem } from '../logic/biraExploration';
import { catalogPrompt, catalogFeedback, gamePool } from '../logic/catalogGameAdapter';
import { checkCatalogAnswer, getWorldPracticePool } from '../logic/hitzbiraCatalog';
import { clearReview, recordReviewAttempt } from '../logic/biraReviewStore';
import { BIRA_TUTOR_KEY, BIRA_TUTOR_EVENT, DAILY_REVIEW_LIMIT, buildTutorPlan, readTutor, recordTutorAttempt, skillLabel, type TutorTask } from '../logic/biraTutor';
import { getTodayDateKey } from '../../abaco/math/dailyBasics';
import { shuffleArray } from '../logic/euskaraEngine';
import { speakBasqueText, euskaraSfx } from '../logic/soundFx';
import type { CatalogPracticeItem } from '../logic/hitzbiraCatalogTypes';
import type { EuskaraProgress,EuskaraWorldId,SupportLanguage } from '../types';
import { scrollBehavior } from '../../../campus/motion';

export type PracticeMode='write'|'context'|'transform'|'build';
type T=(eu:string,es:string,en:string)=>string;
const activity=activityStyles('euskara');
const section=activity.surface;
const button=activity.secondary;
const primary=activity.primary;
const field=activity.input;
const worlds=[['kostaldea','Itsasaldea'],['basoa','Basoa'],['plaza','Plaza'],['gailurra','Gailurra']] as const;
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
  onRecorded:()=>void;onNext:()=>void;
}){
  const [answer,setAnswer]=useState('');
  const [hintLevel,setHintLevel]=useState<0|1|2>(0);
  const hints=biraHintSteps(item,lang);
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
    if(mode!=='build'){
      if(hintLevel>0)recordTutorAttempt(item,ok,'guided');
      else recordReviewAttempt(item,ok,'laboratory');
      onRecorded();
    }
  };
  const reveal=()=>{if(locked.current)return;locked.current=true;setResult('revealed');};
  return <ActivitySurface subject="euskara">
    <p className="text-xs font-bold uppercase tracking-wider text-[#0B666D]">{modes(t).find(m=>m.id===mode)?.label}</p>
    <h3 className={activity.prompt+' mt-2'}>{catalogPrompt(item,lang)}</h3>
    <div className="mt-3"><LearningGoalCard subject="euskara" goal={biraLearningGoal(item,mode,lang)} language={lang}/></div>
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
      <div className="flex flex-wrap gap-2"><button className={primary} type="submit" disabled={!!result||!answer.trim()}>{t('Egiaztatu','Comprobar','Check')}</button><button type="button" className={button} disabled={!!result} onClick={reveal}>{t('Ikusi eredua','Ver solución','Show answer')}</button><button type="button" className={button} disabled={!!result||hintLevel===2} aria-expanded={hintLevel>0} onClick={()=>setHintLevel(h=>h===0?1:2)}>{hintLevel===0?t('1. pista','Pedir pista 1','Ask for hint 1'):hintLevel===1?t('2. pista','Pedir pista 2','Ask for hint 2'):t('Pistak ikusgai','Pistas visibles','Hints visible')}</button></div>
      {hintLevel>0&&<ActivityHint title={t('Orientazioa','Orientación','Guidance')}><p>{hints[0]}</p>{hintLevel===2&&<p>{hints[1]}</p>}</ActivityHint>}
    </form>}
    {result&&<ActivityFeedback className="mt-4" outcome={result==='correct'?(hintLevel>0?'assisted':'correct'):result==='wrong'?'incorrect':'revealed'} title={result==='correct'?(hintLevel>0?t('Zuzen pistarekin','Correcto con ayuda','Correct with help'):t('Oso ondo!','¡Correcto!','Correct!')):result==='wrong'?(mode==='build'?t('Ez dator bat ereduarekin.','No coincide con el modelo.','Does not match the model.'):t('Berrikusteko forma','Forma para reforzar','Form to review')):t('Eredua','Solución consultada','Answer revealed')}
      action={<>{soundOn&&<button type="button" className={button} onClick={()=>speakBasqueText(mode==='context'||mode==='build'?full:item.answer,true)}><Volume2 size={16} aria-hidden="true"/>{t('Entzun','Escuchar','Listen')}</button>}<button className={primary} type="button" onClick={onNext}>{t('Hurrengoa','Siguiente','Next')}<ArrowRight size={16} aria-hidden="true"/></button></>}>
      <p className="text-xl font-bold" lang="eu">{mode==='build'||mode==='context'?full:item.answer}</p>
      {mode!=='build'&&<p>{catalogFeedback(item,lang)}</p>}
      {hintLevel>0&&result!=='revealed'&&<p>{t('Praktika gidatua erregistratu da; ez du berreskuratze independentearen etaparik aurreratzen.','Práctica guiada registrada; no avanza la etapa de recuperación independiente.','Guided practice recorded; it does not advance independent retrieval.')}</p>}
    </ActivityFeedback>}
    {context&&(mode==='context'||mode==='build')&&<p className="mt-3 text-xs text-slate-500">{context.origin??'HitzBira'} · {t('Proba-adibidea','Ejemplo piloto','Pilot example')}</p>}
  </ActivitySurface>;
}

export function BiraPracticeStudio({progress,exploreForm}:{progress:EuskaraProgress;exploreForm?:string}){
  const {supportLanguage:lang,soundEnabled:soundOn,selectedLevel}=progress;
  const t:T=(eu,es,en)=>lang==='eu'?eu:lang==='en'?en:es;
  const [today,setToday]=useState(getTodayDateKey);
  const [state,setState]=useState(readTutor);
  const [world,setWorld]=useState<EuskaraWorldId>(selectedLevel==='hasiberriak'?'kostaldea':selectedLevel==='esploratzaileak'||selectedLevel==='bidelariak'?'basoa':selectedLevel==='adituak'?'plaza':'gailurra');
  const [mode,setMode]=useState<PracticeMode>('write');
  const initialItem=biraExploreItem(selectedLevel,exploreForm);
  const [task,setTask]=useState<{item:CatalogPracticeItem;mode:PracticeMode;serial:number;track:'review'|'free';reason?:TutorTask['reason']}|null>(()=>initialItem?{item:initialItem,mode:contextFor(initialItem)?'context':'write',serial:1,track:'free'}:null);
  const [batch,setBatch]=useState<TutorTask[]>([]);
  const [batchIndex,setBatchIndex]=useState(0);
  const [finished,setFinished]=useState(false);
  const taskAnchor=useRef<HTMLDivElement>(null);
  const serial=useRef(1);
  const refresh=()=>{const day=getTodayDateKey();setToday(day);setState(readTutor(day));};
  const plan=useMemo(()=>buildTutorPlan(state,today),[state,today]);
  useEffect(()=>{
    const sync=(e:StorageEvent)=>{if(e.key===BIRA_TUTOR_KEY||e.key===null)refresh();};
    window.addEventListener('storage',sync);window.addEventListener(BIRA_TUTOR_EVENT,refresh);window.addEventListener('focus',refresh);
    const interval=window.setInterval(()=>{setToday(getTodayDateKey());},60000);
    return()=>{window.removeEventListener('storage',sync);window.removeEventListener(BIRA_TUTOR_EVENT,refresh);window.removeEventListener('focus',refresh);window.clearInterval(interval);};
  },[]);
  const pool=useMemo(()=>{
    const options={allowPilot:true,level:selectedLevel};
    return [...gamePool(world,'declension',options),...gamePool(world,'aux',options),
      ...getWorldPracticePool(world,'synthetic',options).filter(i=>!i.promptParts.some(p=>/^(hi|hik)(?:$|\s)/.test(p)))];
  },[world,selectedLevel]);
  const candidates=useMemo(()=>pool.filter(i=>supportsPractice(i,mode)),[pool,mode]);
  useEffect(()=>{if(task)taskAnchor.current?.scrollIntoView({block:'start',behavior: scrollBehavior()});},[task?.serial]);
  const start=(item:CatalogPracticeItem,requested:PracticeMode,track:'review'|'free'='free',reason?:TutorTask['reason'])=>{
    const actual=supportsPractice(item,requested)?requested:'write';
    if(track==='free')setMode(actual);
    setTask({item,mode:actual,serial:++serial.current,track,reason});
  };
  const startReviewTask=(entry:TutorTask)=>start(entry.item,contextFor(entry.item)?'context':'write','review',entry.reason);
  const begin=()=>{
    const day=getTodayDateKey();
    const current=buildTutorPlan(readTutor(day),day);
    if(!current.tasks.length)return;
    setBatch(current.tasks);setBatchIndex(0);setFinished(false);startReviewTask(current.tasks[0]);
  };
  const next=()=>{
    if(task?.track==='free'&&exploreForm===task.item.id){setTask(null);setFinished(true);refresh();return;}
    if(task?.track==='review'){
      const i=batchIndex+1;
      if(i<batch.length){setBatchIndex(i);startReviewTask(batch[i]);return;}
      setTask(null);setBatch([]);setFinished(true);refresh();return;
    }
    const different=candidates.filter(i=>i.id!==task?.item.id);
    const eligible=different.length?different:candidates;
    if(eligible.length)start(eligible[Math.floor(Math.random()*eligible.length)],mode);else setTask(null);
  };
  const formattedDate=(day:string)=>new Intl.DateTimeFormat(lang==='eu'?'eu-ES':lang==='en'?'en-GB':'es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
  const reviewing=task?.track==='review';
  return <div className="space-y-4">
    {!reviewing && (
      <section className={section}>
        <div className="flex items-center gap-2"><BookOpen size={20} className="text-[#0B666D]"/><h3 className="text-lg font-bold">{t('Praktika librea','Práctica libre','Free practice')}</h3></div>
        <button type="button" className={primary+' mt-4'} disabled={!candidates.length} onClick={()=>{if(candidates.length)start(candidates[Math.floor(Math.random()*candidates.length)],mode);}}>{t('Hasi praktikatzen','Empezar práctica','Start practice')}<ArrowRight size={16}/></button>
        <label className="mt-3 block text-sm font-bold">{t('Mundua','Mundo','World')}<select value={world} className={field+' mt-1'} onChange={e=>{setWorld(e.target.value as EuskaraWorldId);setTask(null);}}>{worlds.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">{modes(t).map(m=><button key={m.id} type="button" aria-pressed={mode===m.id} className={'rounded-xl border p-3 text-left '+(mode===m.id?'border-[#0F7E86] bg-[#E9F5F4]':'border-[#CFE7E6] bg-white')} onClick={()=>{if(mode!==m.id){setMode(m.id);setTask(null);}}}><strong className="text-sm text-[#0B666D]">{m.label}</strong><p className="mt-1 text-xs text-slate-600">{m.desc}</p></button>)}</div>

        {!candidates.length&&<p className="mt-2 text-xs text-slate-600">{t('Ez dago modalitate horretarako eredurik.','No hay modelos para esta modalidad en el mundo seleccionado.','No models for this mode in the selected world.')}</p>}
      </section>
    )}
    <section className={section}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex-1"><p className="text-xs font-bold uppercase tracking-widest text-[#0B666D]">Bira · Tutorea</p><h2 className="mt-1 text-2xl font-bold">{t('Gaurko ibilbidea','Mi plan de hoy','My plan today')}</h2><p className="mt-2 text-sm text-slate-600">{t('Jolastu, gogoratu eta berrikusi dagokionean.','Repasa en el momento adecuado, a partir de tus intentos reales.','Review at the right time, based on your actual attempts.')}</p></div><div className="rounded-xl bg-[#E9F5F4] px-4 py-3 text-center"><p className="text-2xl font-bold text-[#0B666D]">{plan.dueCount}</p><p className="text-xs font-semibold">{t('Gaur berrikusteko','Pendientes hoy','Due today')}</p></div></div>
      <p className="mt-3 text-xs text-slate-500">{t('Proba · Gailu honetako datuak, aurrerapen ofizialetik bereizita.','Piloto · Datos de este navegador, separados del progreso oficial.','Pilot · Browser-local data, separate from official progress.')}</p>
      {reviewing?<div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#E9F5F4] p-3"><p className="text-sm font-bold text-[#0B666D]">{t('Gaurko blokea','Bloque de hoy','Today’s block')} · {batchIndex+1}/{batch.length}{task?.reason==='prerequisite'?' · '+t('Oinarria egiaztatu','Comprobar base','Check prerequisite'):''}</p><button className={button} type="button" onClick={()=>{setTask(null);setBatch([]);refresh();}}>{t('Irten','Salir','Exit')}</button></div>:<>
        {finished&&<p role="status" className="mt-4 rounded-xl bg-[#E9F5F4] p-3 text-sm font-bold text-[#0B666D]">{t('Blokea amaitu da. Egiaztatu zer errepaso geratzen diren.','Bloque terminado. Consulta qué repasos siguen pendientes.','Block complete. Check which reviews are still due.')}</p>}
        {plan.dueCount>0?<><div className="mt-4 divide-y divide-[#CFE7E6] rounded-xl border border-[#CFE7E6]">{plan.tasks.map((r,i)=><div key={r.item.id} className="flex items-start gap-3 p-3"><span className="mt-0.5 text-xs font-bold text-[#0B666D]">{i+1}</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{catalogPrompt(r.item,lang)}</p><p className="text-xs text-slate-500">{r.reason==='prerequisite'?t('Oinarria egiaztatzeko','Comprobar conocimiento previo','Check prerequisite'):t('Dagokion errepasoa','Repaso programado','Scheduled review')}</p></div></div>)}</div><button className={primary+' mt-3'} type="button" onClick={begin}>{t('Hasi gaurko saioa','Empezar bloque de hoy','Start today’s block')}<ArrowRight size={16}/></button><p className="mt-2 text-xs text-slate-500">{t('Gehienez','Hasta','Up to')} {DAILY_REVIEW_LIMIT} {t('ariketa blokeko','ejercicios por bloque','exercises per block')}</p></>:<div className="mt-4 rounded-xl border border-[#CFE7E6] p-4 text-sm text-slate-600"><CheckCircle2 size={18} className="inline mr-2 text-[#0B666D]"/>{plan.trackedCount?t('Gaur ez dago programatutako errepasorik.','No tienes repasos programados para hoy.','No scheduled reviews today.'):t('Hasi praktikatzen zure ibilbidea sortzeko.','Juega o practica para empezar tu itinerario.','Play or practise to start your learning path.')}</div>}
        {plan.nextDay&&<p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} className="text-[#0B666D]"/>{t('Hurrengo errepasoa','Próximo repaso programado','Next scheduled review')}: {formattedDate(plan.nextDay)} · {plan.futureCount} {t('gerorako','formas futuras','future forms')}</p>}
      </>}
    </section>
    {initialItem&&(!task||task.item.id===initialItem.id)&&<section className={section}><p className="text-xs font-bold uppercase text-[#0B666D]">Kimu · {t('Helburu berria','Nuevo objetivo','New goal')}</p><p className="mt-2 text-sm font-bold">{catalogPrompt(initialItem,lang)}</p><p className="mt-1 text-xs text-slate-600">{t('Saiatu erantzuten; eredua ikusteak edo pistak erabiltzeak ez du Kimuren idatzizko berreskuratzea osatzen.','Intenta responder; consultar el modelo o responder con pistas no completa la recuperación escrita de Kimu.','Try answering; revealing the model or using hints does not complete Kimu’s written retrieval.')}</p>{!task&&<button type="button" className={button+' mt-2'} onClick={()=>start(initialItem,contextFor(initialItem)?'context':'write')}>{t('Forma landu','Practicar forma','Practise form')}</button>}</section>}
    {task&&<div ref={taskAnchor} className="scroll-mt-24"><Exercise key={task.serial} item={task.item} mode={task.mode} lang={lang} soundOn={soundOn} t={t} onRecorded={refresh} onNext={next}/></div>}
    {!reviewing&&<>
      {plan.skills.length>0&&<section className={section}><h3 className="text-lg font-bold">{t('Nire gaitasunak','Mis competencias','My skills')}</h3><p className="mt-1 text-xs text-slate-600">{t('Behatutako formak soilik; ez da mailaren ziurtagiria.','Evidencia de las formas practicadas, no certificación del nivel.','Evidence from practised forms, not level certification.')}</p>
        <div className="mt-3 divide-y divide-[#CFE7E6]">{plan.skills.slice(0,12).map(s=><div key={s.id} className="py-3"><div className="flex flex-wrap justify-between gap-2 text-sm"><strong>{skillLabel(s.item,lang)}</strong><span className="text-[#0B666D]">{s.status==='retention-evidence'?t('Atxikipen-ebidentzia','Evidencia de retención','Retention evidence'):t('Ikasten','En aprendizaje','Learning')}</span></div><p className="mt-1 text-xs text-slate-500">{s.retained}/{s.observed} {t('atxikipen indarreko forma','formas con retención vigente','forms with current retention evidence')} · {s.due} {t('berrikusteko','pendientes','due')}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E9F5F4]"><div className="h-full rounded-full bg-[#0F7E86]" style={{width:100*s.retained/s.observed+'%'}}/></div></div>)}</div>
        <button type="button" className="mt-3 text-xs text-slate-500 underline" onClick={()=>{if(window.confirm(t('Proba-historiala ezabatu?','¿Borrar todo el historial piloto de Bira?','Clear all Bira pilot history?'))){clearReview();refresh();setTask(null);setFinished(false);}}}>{t('Ezabatu proba-historiala','Borrar historial piloto','Clear pilot history')}</button></section>}

    </>}
  </div>;
}
