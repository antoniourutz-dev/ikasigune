import { BANK_ROLE_LABELS, bankMeta } from '../data/biraBank';
import { bankCheckStatus, bankTopicCoverage, nextBankPractice, submitBankCheck } from '../logic/biraBank';
import React,{useEffect,useRef,useState} from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, CheckCircle2, FlaskConical, Lightbulb, RotateCcw, X } from 'lucide-react';
import { copy, type Copy } from '../data/biraCurriculum';
import { BIRA_LAB, LAB_MECHANICS, LAB_TOPICS, LAB_GROUPS, labGroupFor, matchesLabSearch, getLabExercise, labMechanicTitle, type LabExercise, type LabTopic } from '../data/biraLab';
import { evaluateLabExercise, labEvidence, labSummary, submitLab, type LabAnswer, type LabEvaluation } from '../logic/biraLab';
import type { BiraLearningState } from '../logic/biraLearning';
import type { EuskaraProgress,SupportLanguage } from '../types';
import type { BiraNavigation } from './BiraEnrichmentViews';

const tr=(lang:SupportLanguage,eu:string,es:string,en:string)=>copy([eu,es,en],lang);
const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-3 text-sm font-bold text-white hover:bg-[#0B636A] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86]';
const secondary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#CCE6E7] bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-[#0F7E86] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86]';
const panel='rounded-2xl border border-[#CCE6E7] bg-white p-4 shadow-sm sm:p-6';
const layout='mx-auto max-w-5xl space-y-4 px-4 py-6 pb-24 sm:px-6 md:pb-12';
const inputClass='min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86]';
type Props={progress:EuskaraProgress;onNavigate:BiraNavigation;onChange:(state:BiraLearningState)=>void;focusId?:string};
export const emptyAnswer=(exercise:LabExercise):LabAnswer=>exercise.format==='order'?[]:exercise.format==='fill'||exercise.format==='select'?{}:'';
const topicTitle=(topic:LabTopic):Copy=>LAB_TOPICS.find(item=>item.id===topic)!.title;
function statusLabel(lang:SupportLanguage,record:ReturnType<typeof labEvidence>){
  if(record?.lastCorrect===false)return tr(lang,'Berrikusteko','Para reforzar','Needs practice');
  if(record?.solved)return tr(lang,'Eginda','Resuelto','Solved');
  return tr(lang,'Hasteko','Sin resolver','Not solved');
}
function LabCatalog({progress,onNavigate,focusId}:Props){
  const lang=progress.supportLanguage, raw=progress.biraLearning?.lab;
  const initialTopic=focusId?.startsWith('topic:')?focusId.slice(6):'all';
  const [topic,setTopic]=useState(LAB_TOPICS.some(t=>t.id===initialTopic)?initialTopic:'all');
  const [mechanic,setMechanic]=useState('all');
  const [purpose,setPurpose]=useState('all');
  const [pending,setPending]=useState(false);
  const [group,setGroup]=useState('all');
  const [query,setQuery]=useState('');
  const [limit,setLimit]=useState(12);
  const groupTopics=LAB_TOPICS.filter(t=>group==='all'||labGroupFor(t.id)?.id===group);
  const items=BIRA_LAB.filter(exercise=>(group==='all'||labGroupFor(exercise.topic)?.id===group)&&matchesLabSearch(exercise,query)&&(topic==='all'||exercise.topic===topic)&&(mechanic==='all'||exercise.mechanic===mechanic)&&(purpose==='all'||bankMeta(exercise).role===purpose)&&(!pending||labEvidence(raw,exercise.id)?.lastCorrect!==true));
  const stats=labSummary(raw);
  useEffect(()=>setLimit(12),[group,topic,mechanic,purpose,pending,query]);
  const chooseGroup=(id:string)=>{setGroup(id);setTopic('all');setQuery('');setLimit(12);};
  const chooseTopic=(id:string)=>{setTopic(id);setLimit(12);};
  return <div className={layout}>
    <header className="space-y-2"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B636A]"><FlaskConical className="h-4 w-4" aria-hidden="true"/>Bira</p><h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">{tr(lang,'Ariketa-laborategia','Laboratorio de ejercicios','Exercise laboratory')}</h1><p className="text-sm leading-relaxed text-slate-600">{tr(lang,'Aukeratu jarduera bat, erabili ikasitakoa eta berrikusi akatsak.','Elige una actividad, aplica lo aprendido y vuelve a practicar las dificultades.','Choose an activity, apply what you learned and practise difficulties again.')}</p></header>
    <section className={panel+' space-y-3'}>
      <div className="grid grid-cols-3 gap-2">{[
        [stats.solved+'/'+stats.total,tr(lang,'Eginda','Resueltos','Solved')],
        [stats.firstCorrect+'/'+stats.attempted,tr(lang,'Lehen saiakeran','Al primer intento','First attempt')],
        [String(stats.needsReview),tr(lang,'Berrikusteko','Para reforzar','Needs practice')],
      ].map(([value,label])=><div key={label} className="min-w-0 rounded-xl bg-[#F0F7F6] p-3"><p className="text-lg font-bold tabular-nums text-[#0B636A]">{value}</p><p className="text-xs leading-tight text-slate-600">{label}</p></div>)}</div>
      <div><h2 className="text-sm font-bold text-slate-800">{tr(lang,'Zer landu nahi duzu?','¿Qué quieres practicar?','What would you like to practise?')}</h2><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{LAB_GROUPS.map(g=><button type="button" key={g.id} aria-pressed={group===g.id} onClick={()=>chooseGroup(group===g.id?'all':g.id)} className={'min-h-16 rounded-xl border p-3 text-left text-sm font-semibold '+(group===g.id?'border-[#0F7E86] bg-[#E8F4F1] text-[#0B636A]':'border-slate-200 bg-white text-slate-800 hover:border-[#0F7E86]')}><span className="block">{copy(g.title,lang)}</span><span className="mt-1 block text-xs font-normal text-slate-600">{g.topics.length} {tr(lang,'gai','temas','topics')}</span></button>)}</div></div>
      <label className="block text-sm font-semibold">{tr(lang,'Bilatu ariketa','Buscar ejercicio','Find exercise')}<input type="search" className={inputClass+' mt-1'} value={query} onChange={event=>setQuery(event.target.value)} placeholder={tr(lang,'Idatzi izenburua edo gaia','Escribe un título o tema','Enter a title or topic')}/></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">{tr(lang,'Gaia','Tema','Topic')}<select className={inputClass+' mt-1'} value={topic} onChange={e=>chooseTopic(e.target.value)}><option value="all">{tr(lang,'Gai guztiak','Todos los temas','All topics')}</option>{groupTopics.map(t=><option value={t.id} key={t.id}>{copy(t.title,lang)}</option>)}</select></label>
        <label className="block text-sm font-semibold">{tr(lang,'Ariketa mota','Tipo de ejercicio','Exercise type')}<select className={inputClass+' mt-1'} value={mechanic} onChange={e=>setMechanic(e.target.value)}><option value="all">{tr(lang,'Mota guztiak','Todos los tipos','All types')}</option>{LAB_MECHANICS.map(m=><option value={m.id} key={m.id}>{copy(m.title,lang)}</option>)}</select></label>
      </div>
      <label className="block text-sm font-semibold">{tr(lang,'Helburua','Objetivo','Purpose')}<select className={inputClass+' mt-1'} value={purpose} onChange={e=>setPurpose(e.target.value)}><option value="all">{tr(lang,'Helburu guztiak','Todos los objetivos','All purposes')}</option>{BANK_ROLE_LABELS.map(role=><option key={role.id} value={role.id}>{copy(role.title,lang)}</option>)}</select></label>
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={pending} onChange={e=>setPending(e.target.checked)}/>{tr(lang,'Egitekoak edo berrikustekoak bakarrik','Solo pendientes o para reforzar','Only pending or needs practice')}</label>
    </section>
    <section className={panel+' space-y-3'}>
      <div><h2 className="text-lg font-bold">{tr(lang,'Ikasteko bidea','Tu camino de aprendizaje','Your learning path')}</h2><p className="mt-1 text-sm text-slate-600">{tr(lang,'Ezagutu, praktikatu, indartu eta egiaztatu.','Descubre, practica, refuerza y comprueba lo aprendido.','Discover, practise, reinforce and check what you learned.')}</p></div>
      {group==='all'&&topic==='all'&&<p className="text-sm text-slate-600">{tr(lang,'Aukeratu talde edo gai bat haren ikasketa-bidea ikusteko.','Elige un grupo o tema para ver su itinerario de aprendizaje.','Choose a group or topic to view its learning path.')}</p>}
      <div className="grid gap-3 sm:grid-cols-2">{groupTopics.filter(t=>topic==='all'?group!=='all':t.id===topic).map(t=>{
        const coverage=bankTopicCoverage(t.id),check=bankCheckStatus(raw,progress.biraLearning?.checks,t.id),next=nextBankPractice(raw,t.id);
        return <article key={t.id} className="rounded-xl border border-slate-200 p-3 space-y-2"><h3 className="font-bold text-slate-900">{copy(t.title,lang)}</h3>
          <p className="text-xs text-slate-600">{coverage.discover+coverage.practice+coverage.reinforce} {tr(lang,'ikasteko ariketa','actividades de aprendizaje','learning activities')} · {coverage.check} {tr(lang,'egiaztapen','preguntas de comprobación','check questions')}</p>
          <p className="text-xs font-medium text-[#0B636A]">{check.complete?tr(lang,'Egiaztapena eginda','Comprobación realizada','Check completed'):check.unlocked?tr(lang,'Egiaztatzeko prest','Comprobación disponible','Check available'):tr(lang,'Prestaketa','Preparación','Preparation')+' '+check.prepared+'/'+check.prep.length}</p>
          <div className="flex flex-wrap gap-2">
            {next&&<button type="button" className={primary} aria-label={tr(lang,'Jarraitu: ','Continuar: ','Continue: ')+copy(t.title,lang)} onClick={()=>onNavigate('bira-lab',next.id)}>{tr(lang,'Jarraitu','Continuar','Continue')}</button>}
            <button type="button" className={secondary} aria-label={tr(lang,'Egiaztatu: ','Comprobar: ','Check: ')+copy(t.title,lang)} onClick={()=>onNavigate('bira-lab','check:'+t.id)}>{check.complete?tr(lang,'Ikusi emaitza','Ver resultado','See result'):tr(lang,'Egiaztatu','Comprobar','Check')}</button>
          </div>
        </article>;
      })}</div>
    </section>
    <p className="text-xs font-medium text-slate-500">{items.length} {tr(lang,'ariketa','ejercicios','exercises')}</p>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.slice(0,limit).map(exercise=>{
      const record=labEvidence(raw,exercise.id);
      return <button key={exercise.id} type="button" className={panel+' group flex min-h-36 flex-col items-start justify-between gap-3 text-left hover:border-[#0F7E86] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86]'} onClick={()=>onNavigate('bira-lab',exercise.id)}>
        <span className="text-xs font-bold text-[#0B636A]">{copy(labMechanicTitle(exercise.mechanic),lang)} · {copy(BANK_ROLE_LABELS.find(role=>role.id===bankMeta(exercise).role)!.title,lang)}</span>
        <span className="block font-bold text-slate-900">{copy(exercise.title,lang)}</span>
        <span className="flex w-full items-center justify-between gap-2"><span className="text-xs text-slate-600">{statusLabel(lang,record)}</span><ArrowRight className="h-4 w-4 shrink-0 text-[#0F7E86]" aria-hidden="true"/></span>
      </button>;
    })}</div>
    {items.length>limit&&<button type="button" className={secondary+' w-full'} onClick={()=>setLimit(n=>n+12)}>{tr(lang,'Ariketa gehiago ikusi','Ver más ejercicios','See more exercises')} ({Math.min(12,items.length-limit)})</button>}
    {!items.length&&<p className={panel}>{tr(lang,'Ez dago irizpide horiekin bat datorren ariketarik.','No hay ejercicios con esos filtros.','No exercises match these filters.')}</p>}
    <button className={secondary} type="button" onClick={()=>onNavigate('bira-tutorea')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Itzuli Bira tutorera','Volver al tutor de Bira','Back to Bira tutor')}</button>
    <p className="text-xs text-slate-500">{tr(lang,'Laborategiko emaitzak ez dira abenturaren ebaluazioa.','Los resultados del laboratorio son de práctica y no modifican la evaluación de la aventura.','Lab results are practice evidence and do not change the adventure assessment.')}</p>
  </div>;
}
function PartStatus({id,evaluation,lang}:{id:string;evaluation:LabEvaluation|null;lang:SupportLanguage}){
  const part=evaluation?.parts.find(p=>p.id===id);
  if(!part)return null;
  return <span className={'text-xs font-bold '+(part.correct?'text-[#0B636A]':'text-amber-800')}>{part.correct?tr(lang,'Ongi','Correcto','Correct'):tr(lang,'Berrikusi','Revisar','Review')}</span>;
}
export function AnswerControls({exercise,answer,onChange,evaluation,lang}:{exercise:LabExercise;answer:LabAnswer;onChange:(answer:LabAnswer)=>void;evaluation:LabEvaluation|null;lang:SupportLanguage}){
  if(exercise.format==='order'){
    const order=Array.isArray(answer)?answer:[];
    const label=(id:string)=>exercise.tokens.find(t=>t.id===id)!.label;
    const move=(i:number,direction:number)=>{const updated=[...order];[updated[i],updated[i+direction]]=[updated[i+direction],updated[i]];onChange(updated);};
    return <div className="space-y-3">
      <p className="text-sm text-slate-600">{tr(lang,'Aukeratu zatiak ordenan. Geziekin lekuz alda ditzakezu.','Selecciona las piezas en orden. Puedes moverlas con las flechas o retirarlas.','Select pieces in order. Move them with the arrows or remove them.')}</p>
      <div role="group" aria-label={tr(lang,'Aukeratzeko zatiak','Piezas disponibles','Available pieces')} className="flex flex-wrap gap-2">
        {exercise.tokens.filter(t=>!order.includes(t.id)).map(token=><button type="button" className={secondary+' text-left'} key={token.id} onClick={()=>onChange([...order,token.id])} lang="eu">{token.label}</button>)}
      </div>
      <ol aria-label={tr(lang,'Zure ordena','Tu orden','Your order')} className="min-h-16 space-y-2 rounded-xl border border-dashed border-[#94CDD1] bg-[#F0F7F6] p-3">
        {!order.length&&<li className="text-sm text-slate-500">{tr(lang,'Hautatu lehen zatia.','Elige la primera pieza.','Choose the first piece.')}</li>}
        {order.map((id,i)=><li className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2" key={id}><span lang="eu" className="min-w-0 flex-1 text-sm font-bold">{i+1}. {label(id)}</span><span className="flex gap-1">
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-30" aria-label={tr(lang,'Gora ','Subir ','Move up ')+label(id)} onClick={()=>move(i,-1)} disabled={i===0}><ArrowUp className="h-4 w-4"/></button>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-30" aria-label={tr(lang,'Behera ','Bajar ','Move down ')+label(id)} onClick={()=>move(i,1)} disabled={i===order.length-1}><ArrowDown className="h-4 w-4"/></button>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200" aria-label={tr(lang,'Kendu ','Quitar ','Remove ')+label(id)} onClick={()=>onChange(order.filter(value=>value!==id))}><X className="h-4 w-4"/></button>
        </span></li>)}
      </ol>
    </div>;
  }
  if(exercise.format==='choice'){
    return <fieldset className="grid gap-2"><legend className="sr-only">{tr(lang,'Aukeratu erantzuna','Elige la respuesta','Choose an answer')}</legend>{exercise.options.map(option=><label key={option.id} className={'flex min-h-12 items-center gap-3 rounded-xl border p-3 font-semibold '+(answer===option.id?'border-[#0F7E86] bg-[#E8F4F1]':'border-slate-200 bg-white')}><input name={exercise.id} type="radio" checked={answer===option.id} onChange={()=>onChange(option.id)}/><span>{copy(option.label,lang)}</span></label>)}</fieldset>;
  }
  if(exercise.format==='write'){
    return <label className="block space-y-1 text-sm font-semibold">{tr(lang,'Zure erantzuna','Tu respuesta','Your answer')}<input lang="eu" className={inputClass} value={typeof answer==='string'?answer:''} maxLength={240} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" onChange={e=>onChange(e.target.value)}/></label>;
  }
  const fields=typeof answer==='object'&&!Array.isArray(answer)?answer:{};
  if(exercise.format==='fill')return <div className="space-y-3">{exercise.fields.map(field=><div key={field.id} className="space-y-1"><label className="block text-sm font-bold"><span lang="eu">{field.label}</span><input lang="eu" className={inputClass+' mt-1'} value={fields[field.id]??''} maxLength={240} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" onChange={e=>onChange({...fields,[field.id]:e.target.value})}/></label><PartStatus id={field.id} evaluation={evaluation} lang={lang}/></div>)}</div>;
  return <div className="space-y-3">{exercise.rows.map(row=><div key={row.id} className="space-y-1"><label className="block text-sm font-bold"><span lang="eu">{row.label}</span><select className={inputClass+' mt-1'} value={fields[row.id]??''} onChange={e=>onChange({...fields,[row.id]:e.target.value})}><option value="">{tr(lang,'Aukeratu','Selecciona','Choose')}</option>{exercise.options.map(option=><option key={option.id} value={option.id} disabled={exercise.unique&&Object.entries(fields).some(([id,value])=>id!==row.id&&value===option.id)}>{copy(option.label,lang)}</option>)}</select></label><PartStatus id={row.id} evaluation={evaluation} lang={lang}/></div>)}</div>;
}
function LabActivity({progress,onNavigate,onChange,exercise}:Props&{exercise:LabExercise}){
  const lang=progress.supportLanguage,raw=progress.biraLearning,record=labEvidence(raw?.lab,exercise.id);
  const [answer,setAnswer]=useState<LabAnswer>(()=>emptyAnswer(exercise));
  const [evaluation,setEvaluation]=useState<LabEvaluation|null>(null);
  const headingRef=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{headingRef.current?.focus({preventScroll:true});},[exercise.id]);
  const change=(next:LabAnswer)=>{setAnswer(next);setEvaluation(null);};
  const canSubmit=!!evaluateLabExercise(exercise,answer)&&!evaluation;
  const submit=()=>{
    if(!canSubmit)return;
    const result=submitLab(raw?.lab,exercise.id,answer);
    if(!result.evaluation)return;
    onChange({...raw,version:1,missions:raw?.missions??{},lab:result.state});
    setEvaluation(result.evaluation);
  };
  const next=nextBankPractice(raw?.lab,exercise.topic);
  return <div className={layout+' max-w-3xl'}>
    <button className={secondary} type="button" onClick={()=>onNavigate('bira-lab','topic:'+exercise.topic)}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Laborategira itzuli','Volver al laboratorio','Back to laboratory')}</button>
    <section className={panel+' space-y-4'}>
      <div className="space-y-1"><p className="text-xs font-bold uppercase tracking-wide text-[#0B636A]">{copy(labMechanicTitle(exercise.mechanic),lang)} · {copy(topicTitle(exercise.topic),lang)}</p><h1 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold text-slate-900 outline-none">{copy(exercise.title,lang)}</h1></div>
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold text-slate-600">{statusLabel(lang,record)}{record?.attempts?' · '+record.attempts+' '+tr(lang,'saiakera','intentos','attempts'):''}</span>{exercise.cardId&&<button type="button" className={secondary} onClick={()=>onNavigate('gramatika',exercise.cardId)}><BookOpen className="h-4 w-4"/>{tr(lang,'Ikusi araua','Consultar regla','Look up rule')}</button>}</div>
      <div><p lang="eu" className="font-semibold text-slate-900">{exercise.prompt[0]}</p>{lang!=='eu'&&<p lang={lang} className="mt-1 text-sm text-slate-600">{copy(exercise.prompt,lang)}</p>}</div>
      {exercise.passage&&<div lang="eu" className="space-y-2 rounded-xl bg-[#F0F7F6] p-4 text-base leading-relaxed">{exercise.passage.map((line,i)=><p key={i}>{line}</p>)}</div>}
      {exercise.model&&<p lang="eu" className="rounded-xl bg-[#E8F4F1] p-4 text-lg font-bold text-[#0B636A]">{exercise.model}</p>}
      <form className="space-y-4" onSubmit={event=>{event.preventDefault();submit();}}>
        <AnswerControls exercise={exercise} answer={answer} onChange={change} evaluation={evaluation} lang={lang}/>
        <button type="submit" className={primary+' w-full sm:w-auto'} disabled={!canSubmit}>{tr(lang,'Egiaztatu','Comprobar','Check')}</button>
      </form>
      {evaluation&&<div role="status" className={'space-y-2 rounded-xl border p-4 text-sm '+(evaluation.correct?'border-[#B8DAD0] bg-[#F0F7F6]':'border-amber-200 bg-amber-50')}>
        <div className="flex items-center gap-2 font-bold">{evaluation.correct?<CheckCircle2 className="h-5 w-5 shrink-0 text-[#0B636A]"/>:<Lightbulb className="h-5 w-5 shrink-0 text-amber-800"/>}{evaluation.correct?tr(lang,'Oso ondo!','¡Muy bien!','Well done!'):tr(lang,'Saiatu berriro.','Inténtalo otra vez.','Try again.')}</div>
        <p>{copy(evaluation.correct||(record?.attempts??0)>1?exercise.feedback:exercise.hint,lang)}</p>
      </div>}
      {evaluation?.correct&&<div className="flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={()=>next?onNavigate('bira-lab',next.id):onNavigate('bira-lab')}>{next?tr(lang,'Hurrengo ariketa','Siguiente ejercicio','Next exercise'):tr(lang,'Laborategia ikusi','Ver laboratorio','See laboratory')}<ArrowRight className="h-4 w-4"/></button>
        <button type="button" className={secondary} onClick={()=>change(emptyAnswer(exercise))}><RotateCcw className="h-4 w-4"/>{tr(lang,'Berriro praktikatu','Volver a practicar','Practise again')}</button>
      </div>}
      <p className="text-xs text-slate-500">{tr(lang,'Lehen emaitza eta saiatutako ariketak gordetzen dira; idatzitako testua ez.','Se conserva el resultado del primer intento y de la práctica, no el texto escrito.','First-attempt and practice results are kept, not the written text.')}</p>
    </section>
  </div>;
}
function BankCheckForm({item,lang,onSubmit}:{item:LabExercise;lang:SupportLanguage;onSubmit:(answer:LabAnswer)=>void}){
  const [answer,setAnswer]=useState<LabAnswer>(()=>emptyAnswer(item));
  return <form className="space-y-4" onSubmit={event=>{event.preventDefault();if(evaluateLabExercise(item,answer))onSubmit(answer);}}>
    <h2 className="text-lg font-bold">{copy(item.title,lang)}</h2>
    <div><p lang="eu" className="font-semibold">{item.prompt[0]}</p>{lang!=='eu'&&<p lang={lang} className="mt-1 text-sm text-slate-600">{copy(item.prompt,lang)}</p>}</div>
    {item.passage&&<div lang="eu" className="rounded-xl bg-[#F0F7F6] p-4 space-y-2">{item.passage.map((line,i)=><p key={i}>{line}</p>)}</div>}
    {item.model&&<p lang="eu" className="rounded-xl bg-[#E8F4F1] p-4 text-lg font-bold text-[#0B636A]">{item.model}</p>}
    <AnswerControls exercise={item} answer={answer} onChange={setAnswer} evaluation={null} lang={lang}/>
    <button className={primary} type="submit" disabled={!evaluateLabExercise(item,answer)}>{tr(lang,'Gorde erantzuna','Guardar respuesta','Save answer')}</button>
  </form>;
}
function BankCheckView({progress,onNavigate,onChange,topic}:Props&{topic:LabTopic}){
  const lang=progress.supportLanguage,raw=progress.biraLearning,status=bankCheckStatus(raw?.lab,raw?.checks,topic);
  const headingRef=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{headingRef.current?.focus({preventScroll:true});},[status.records.length]);
  return <div className={layout+' max-w-3xl'}>
    <button className={secondary} type="button" onClick={()=>onNavigate('bira-lab','topic:'+topic)}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Laborategira itzuli','Volver al laboratorio','Back to laboratory')}</button>
    <section className={panel+' space-y-4'}>
      <p className="text-xs font-bold uppercase text-[#0B636A]">{copy(topicTitle(topic),lang)}</p>
      <h1 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tr(lang,'Egiaztatu ikasitakoa','Comprueba lo aprendido','Check what you learned')}</h1>
      {!status.unlocked?<div className="space-y-3"><p className="text-sm">{tr(lang,'Egin prestatzeko bi ariketak.','Completa primero estas dos actividades de preparación.','First complete these two preparation activities.')}</p>{status.prep.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3"><span className="text-sm font-bold">{copy(item.title,lang)}</span><button type="button" className={secondary} onClick={()=>onNavigate('bira-lab',item.id)}>{labEvidence(raw?.lab,item.id)?.solved?tr(lang,'Berrikusi','Revisar','Review'):tr(lang,'Hasi','Empezar','Start')}</button></div>)}</div>:status.complete?<div className="space-y-4">
        <p className="text-2xl font-bold text-[#0B636A]">{status.records.filter(row=>row.correct).length}/{status.items.length} {tr(lang,'zuzen','aciertos en comprobación','correct on check')}</p>
        <p className="text-sm text-slate-600">{tr(lang,'Emaitza lehen erantzunena da. Ez da maila baten egiaztagiria.','El resultado corresponde a tus primeras respuestas. Es una comprobación personal, no una acreditación de nivel.','This result reflects your first answers. It is a personal check, not a proficiency certificate.')}</p>
        {status.items.map((item,i)=><article key={item.id} className={'rounded-xl border p-3 space-y-2 '+(status.records[i]?.correct?'border-[#B8DAD0] bg-[#F0F7F6]':'border-amber-200 bg-amber-50')}>
          <p className="text-xs font-bold">{status.records[i]?.correct?tr(lang,'Ongi','Correcto','Correct'):tr(lang,'Berrikusi','Para reforzar','Needs practice')}</p>
          <h2 className="font-bold">{copy(item.title,lang)}</h2><p className="text-sm">{copy(item.feedback,lang)}</p>
          {!status.records[i]?.correct&&item.cardId&&<button className={secondary} type="button" onClick={()=>onNavigate('gramatika',item.cardId)}>{tr(lang,'Ikusi araua','Consultar regla','Look up rule')}</button>}
        </article>)}
        <div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={()=>onNavigate('bira-lab','topic:'+topic)}>{tr(lang,'Gaia landu','Practicar el tema','Practise topic')}</button><button type="button" className={secondary} onClick={()=>onNavigate('bira-tutorea')}>{tr(lang,'Bira tutorea','Tutor de Bira','Bira tutor')}</button></div>
      </div>:status.current&&<>
        <p className="text-sm text-slate-600">{tr(lang,'Lehen erantzuna gordeko da. Zuzenketak amaieran ikusiko dituzu.','Solo se conserva el resultado de la primera respuesta. Verás las correcciones al terminar.','Only the first response result is kept. See corrections at the end.')}</p>
        <p className="text-xs font-bold text-[#0B636A]">{status.records.length+1}/{status.items.length}</p>
        <BankCheckForm key={status.current.id} item={status.current} lang={lang} onSubmit={answer=>onChange({...raw,version:1,missions:raw?.missions??{},checks:submitBankCheck(raw?.lab,raw?.checks,topic,status.current!.id,answer)})}/>
      </>}
    </section>
  </div>;
}
export function BiraLabView(props:Props){
  const checkTopic=props.focusId?.startsWith('check:')?LAB_TOPICS.find(topic=>topic.id===props.focusId?.slice(6)):undefined;
  if(checkTopic)return <BankCheckView key={checkTopic.id} {...props} topic={checkTopic.id}/>;
  const exercise=getLabExercise(props.focusId);
  return exercise?<LabActivity key={exercise.id} {...props} exercise={exercise}/>:<LabCatalog key={props.focusId??'all'} {...props}/>;
}
