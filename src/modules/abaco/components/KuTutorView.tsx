import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, Lightbulb } from 'lucide-react';
import { GuardianAvatar } from '../../../guardians/GuardianAvatar';
import { TOPICS, type TopicId } from '../math/curriculum';
import type { StudentProgress } from '../math/progressStore';
import { KU_MAP, KU_PATTERN_LABELS, checkKuQuestion, hasKuDiagnostic, type KuPattern, type KuQuestion } from '../math/kuCompetencies';
import { kuDueTopics, kuInitialTopic, kuPrerequisite, kuTopicStatus, nextKuQuestion, normalizeKu, type KuObservation } from '../math/kuTutor';
import { getTodayDateKey } from '../math/dailyChallenge';
import { scrollBehavior } from '../../../campus/motion';

type Props={progress:StudentProgress;initialTopicId?:TopicId;onObserve:(o:KuObservation)=>void;onPractice:(id:TopicId)=>void;onBack:()=>void};
const card='rounded-2xl border border-[#DCD9EA] bg-white p-4 sm:p-5';
const button='inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#58527A] px-4 py-2 text-sm font-bold text-white hover:bg-[#454063] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58527A] disabled:opacity-50';
const secondary='inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#DCD9EA] bg-white px-3 py-2 text-sm font-semibold text-[#454063] hover:bg-[#F3F1F8] disabled:opacity-50';
const statusLabels={unobserved:'Por explorar',learning:'En aprendizaje',due:'Repaso pendiente',retention:'Evidencia de retención'};
const categoryLabels={numeros:'Sentido numérico y cálculo','medidas-geometria':'Medida y geometría','algebra-funciones':'Álgebra, datos y razonamiento',problemas:'Resolución de problemas'};
export function KuTutorView({progress,initialTopicId,onObserve,onPractice,onBack}:Props){
  const day=getTodayDateKey();
  const state=useMemo(()=>normalizeKu(progress.kuTutor),[progress.kuTutor]);
  const due=useMemo(()=>kuDueTopics(progress,day),[progress.kuTutor,progress.selectedTrack,day]);
  const topics=useMemo(()=>KU_MAP.filter(x=>x.topic.trackId===progress.selectedTrack),[progress.selectedTrack]);
  const validInitial=initialTopicId&&topics.some(x=>x.topic.id===initialTopicId&&x.diagnostic)?initialTopicId:undefined;
  const [selected,setSelected]=useState<TopicId|undefined>(()=>validInitial??due[0]?.topicId??kuInitialTopic(progress.selectedTrack));
  const [question,setQuestion]=useState<KuQuestion|null>(null);
  const [input,setInput]=useState('');
  const [hint,setHint]=useState(false);
  const [result,setResult]=useState<{correct:boolean;pattern:KuPattern|null}|null>(null);
  const [index,setIndex]=useState(0);
  const [completed,setCompleted]=useState(false);
  const [invalid,setInvalid]=useState(false);
  const locked=useRef(false);
  const used=useRef<string[]>([]);
  const topic=TOPICS.find(t=>t.id===selected);
  const entry=state.entries.find(e=>e.topicId===selected);
  const prerequisite=selected?kuPrerequisite(selected,progress,day):undefined;
  const base=TOPICS.find(t=>t.id===prerequisite);
  const nextDate=entry?.dueDay&&entry.dueDay>day?entry.dueDay:null;
  const fmt=(d:string)=>new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
  const load=(id:TopicId,reset:boolean)=>{
    if(reset){used.current=[];setIndex(0);}
    const q=nextKuQuestion(id,progress.kuTutor,used.current);
    if(!q){setQuestion(null);setCompleted(true);return;}
    used.current.push(q.id);setSelected(id);setQuestion(q);setInput('');setHint(false);setResult(null);setInvalid(false);setCompleted(false);locked.current=false;
  };
  const submit=()=>{
    if(!question||locked.current)return;
    const check=checkKuQuestion(question,input);
    if(!check){setInvalid(true);return;}
    locked.current=true;setResult(check);setInvalid(false);
    onObserve({topicId:question.topicId,day:getTodayDateKey(),mode:'tutor',correct:check.correct,assisted:hint,questionId:question.id,pattern:check.pattern});
  };
  const advance=()=>{
    if(index>=2){setQuestion(null);setCompleted(true);return;}
    setIndex(i=>i+1);load(question!.topicId,false);
  };
  return <div className="mx-auto max-w-5xl space-y-4 px-4 py-5 sm:px-6 sm:py-7">
    <button type="button" className={secondary} onClick={onBack}><ArrowLeft size={16}/>Volver a la ruta</button>
    <section className={card}>
      <div className="flex items-start gap-4"><GuardianAvatar guardian="ku" mood="encourage" size={66}/><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-[#58527A]">Ku · Tutor matemático</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Tu siguiente paso</h1><p className="mt-2 text-sm text-slate-600">Practica sin opciones, comprueba los conocimientos previos y vuelve a recuperar lo aprendido cuando corresponda.</p></div><div className="shrink-0 rounded-xl bg-[#F3F1F8] px-3 py-2 text-center"><p className="text-2xl font-bold text-[#454063]">{due.length}</p><p className="text-xs text-slate-600">repasos hoy</p></div></div>
      <p className="mt-3 text-xs text-slate-500">Piloto. El mapa representa evidencias observadas, no una calificación. Tu historial se guarda con el progreso local de matemáticas.</p>
    </section>
    <section className={card}>
      <h2 className="text-lg font-bold text-slate-950">Practicar con Ku</h2>
      <label className="mt-3 block text-sm font-semibold">Competencia<select className="mt-1 w-full rounded-xl border border-[#DCD9EA] bg-white p-3 text-sm text-slate-900" value={selected??''} onChange={e=>{setSelected(e.target.value as TopicId);setQuestion(null);setCompleted(false);}}>
        {topics.filter(t=>t.diagnostic).map(t=><option key={t.topic.id} value={t.topic.id}>{t.topic.shortTitle}</option>)}
      </select></label>
      {topic&&<p className="mt-3 text-sm font-semibold text-[#58527A]">{statusLabels[kuTopicStatus(entry,day)]}</p>}
      {base&&<div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F3F1F8] p-3 text-sm"><div><p className="font-bold text-slate-800">Comprobar base: {base.shortTitle}</p><p className="text-xs text-slate-600">Recomendación orientativa, no requisito de acceso.</p></div><button className={secondary} type="button" onClick={()=>onPractice(base.id)}>Practicar base</button></div>}
      {nextDate&&<p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16}/>Próximo repaso: {fmt(nextDate)}</p>}
      {!question&&selected&&<button type="button" className={button+' mt-4'} onClick={()=>load(selected,true)}>{completed?'Practicar otro bloque':'Empezar 3 ejercicios'}<ArrowRight size={17}/></button>}
      {completed&&<p role="status" className="mt-3 rounded-xl bg-[#F3F1F8] p-3 text-sm text-slate-700">Bloque terminado. Tu calendario se ha actualizado con las respuestas registradas. Puedes volver a Kimu o seguir practicando.</p>}
      {question&&<div className="mt-5 space-y-4 border-t border-[#DCD9EA] pt-4">
        <p className="text-xs font-bold text-slate-500">Ejercicio {index+1}/3 · respuesta escrita</p>
        <p className="text-lg font-bold leading-relaxed text-slate-900">{question.prompt}</p>
        <form className="space-y-3" onSubmit={e=>{e.preventDefault();submit();}}>
          <label htmlFor="ku-tutor-input" className="block text-sm font-semibold">Tu respuesta</label>
          <input id="ku-tutor-input" className="w-full rounded-xl border border-[#DCD9EA] p-3 text-lg" value={input} disabled={!!result} autoComplete="off" spellCheck={false} onChange={e=>{setInput(e.target.value);setInvalid(false);}} placeholder="Escribe un número o fracción"/>
          {invalid&&<p role="alert" className="text-sm text-slate-600">Escribe una respuesta numérica válida, por ejemplo 12, 2,5 o 3/4.</p>}
          <div className="flex flex-wrap gap-2"><button type="submit" className={button} disabled={!input.trim()||!!result}>Comprobar</button><button type="button" className={secondary} disabled={hint||!!result} onClick={()=>setHint(true)}><Lightbulb size={16}/>Pista</button></div>
        </form>
        {hint&&<p className="rounded-xl bg-[#F3F1F8] p-3 text-sm text-slate-700">{question.hint}</p>}
        {result&&<div aria-live="polite" className="rounded-xl bg-[#F3F1F8] p-4"><p className="font-bold text-slate-900">{result.correct?(hint?'Correcto con ayuda':'Correcto sin pista'):'Vamos a revisar el procedimiento'}</p><p className="mt-2 text-xl font-bold text-[#454063]">{question.display}</p><p className="mt-2 text-sm text-slate-700">{question.explanation}</p>{!result.correct&&result.pattern&&!hint&&<p className="mt-2 text-sm text-slate-600">Posible aspecto a comprobar: {KU_PATTERN_LABELS[result.pattern]}. Una sola respuesta no permite saber qué ha ocurrido.</p>}<button type="button" className={button+' mt-3'} onClick={advance}>{index===2?'Terminar bloque':'Siguiente'}<ArrowRight size={16}/></button></div>}
      </div>}
      <p className="mt-4 text-xs leading-relaxed text-slate-500">Dos ejercicios diferentes, correctos sin pista en una fecha de repaso, avanzan una etapa (1, 3, 7, 14 y 30 días). Repetir el mismo ejercicio o usar pistas no aporta ese crédito.</p>
    </section>
    <section className={card}>
      <h2 className="flex items-center gap-2 text-lg font-bold"><BookOpen size={19} className="text-[#58527A]"/>Mapa de competencias</h2>
      <p className="mt-1 text-xs text-slate-600">Temas de tu etapa; los que aún no tienen diagnóstico específico mantienen la práctica habitual.</p>
      {Object.entries(categoryLabels).map(([category,label])=><div key={category} className="mt-5"><h3 className="mb-2 text-sm font-bold text-[#454063]">{label}</h3><div className="divide-y divide-[#E9E6F0] rounded-xl border border-[#DCD9EA]">{topics.filter(t=>t.topic.category===category).map(t=>{
        const row=state.entries.find(e=>e.topicId===t.topic.id);
        const status=kuTopicStatus(row,day);
        const patterns=row?Object.entries(row.patterns).filter(([,xs])=>xs.length>=2):[];
        return <div key={t.topic.id} className="flex flex-wrap items-center gap-3 p-3"><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-900">{t.topic.shortTitle}</p><p className="text-xs text-slate-500">{statusLabels[status]}{row?' · '+row.firstCorrect+'/'+row.attempts+' sin ayuda':''}{t.diagnostic?'':' · práctica habitual'}</p>{row?.dueDay&&<p className="text-xs text-[#58527A]">{row.dueDay<=day?'Repasar hoy':fmt(row.dueDay)}</p>}{patterns.map(([key,xs])=><p key={key} className="mt-1 text-xs text-slate-600">Aspecto a comprobar: {KU_PATTERN_LABELS[key as KuPattern]} ({xs.length} ejercicios distintos)</p>)}</div><button type="button" className={secondary} onClick={()=>{if(t.diagnostic){setSelected(t.topic.id);setQuestion(null);setCompleted(false);window.scrollTo({top:0,behavior: scrollBehavior()});}else onPractice(t.topic.id);}}>{t.diagnostic?'Seleccionar':'Practicar'}</button>{status==='retention'&&<CheckCircle2 size={17} className="text-[#58527A]"/>}</div>;
      })}</div></div>)}
    </section>
  </div>;
}
