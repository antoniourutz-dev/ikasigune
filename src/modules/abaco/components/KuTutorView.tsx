import { mathLearningGoal } from '../../../campus/learningGoals';
import { LearningGoalCard } from '../../../campus/ui/LearningGoalCard';
import { ActivityFeedback, ActivityHint, ActivityProgress, ActivitySurface } from '../../../campus/ui/ActivityUI';
import { activityStyles } from '../../../campus/ui/activityStyles';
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
const activity=activityStyles('matematicas');
const card=activity.surface;
const button=activity.primary;
const secondary=activity.secondary;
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
  const [hint,setHint]=useState<0|1|2>(0);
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
    used.current.push(q.id);setSelected(id);setQuestion(q);setInput('');setHint(0);setResult(null);setInvalid(false);setCompleted(false);locked.current=false;
  };
  const submit=()=>{
    if(!question||locked.current)return;
    const check=checkKuQuestion(question,input);
    if(!check){setInvalid(true);return;}
    locked.current=true;setResult(check);setInvalid(false);
    onObserve({topicId:question.topicId,day:getTodayDateKey(),mode:'tutor',correct:check.correct,assisted:hint>0,questionId:question.id,pattern:check.pattern});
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
      {topic&&<div className="mt-3 space-y-2"><p className="text-sm font-semibold text-[#58527A]">{statusLabels[kuTopicStatus(entry,day)]}</p><LearningGoalCard subject="matematicas" goal={mathLearningGoal(topic.id,true)}/></div>}
      {base&&<div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F3F1F8] p-3 text-sm"><div><p className="font-bold text-slate-800">Comprobar base: {base.shortTitle}</p><p className="text-xs text-slate-600">Recomendación orientativa, no requisito de acceso.</p></div><button className={secondary} type="button" onClick={()=>onPractice(base.id)}>Practicar base</button></div>}
      {nextDate&&<p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16}/>Próximo repaso: {fmt(nextDate)}</p>}
      {!question&&selected&&<button type="button" className={button+' mt-4'} onClick={()=>load(selected,true)}>{completed?'Practicar otro bloque':'Empezar 3 ejercicios'}<ArrowRight size={17}/></button>}
      {completed&&<ActivitySurface subject="matematicas" kind="result" className="mt-3"><p role="status" className="text-sm">Bloque terminado. Tu calendario se ha actualizado con las respuestas registradas. Puedes volver a Kimu o seguir practicando.</p></ActivitySurface>}
      {question&&<div className="mt-5 space-y-4 border-t border-[#DCD9EA] pt-4">
        <ActivityProgress subject="matematicas" label={`Ejercicio ${index+1} de 3`} completed={index+(result?1:0)} total={3} detail="Respuesta escrita"/>
        <p className={activity.prompt}>{question.prompt}</p>
        <form className="space-y-3" onSubmit={e=>{e.preventDefault();submit();}}>
          <label htmlFor="ku-tutor-input" className="block text-sm font-semibold">Tu respuesta</label>
          <input id="ku-tutor-input" className={activity.input+' text-lg'} value={input} disabled={!!result} autoComplete="off" spellCheck={false} onChange={e=>{setInput(e.target.value);setInvalid(false);}} placeholder="Escribe un número o fracción"/>
          {invalid&&<p role="alert" className="text-sm text-slate-600">Escribe una respuesta numérica válida, por ejemplo 12, 2,5 o 3/4.</p>}
          <div className="flex flex-wrap gap-2"><button type="submit" className={button} disabled={!input.trim()||!!result}>Comprobar</button><button type="button" className={secondary} disabled={hint===2||!!result} onClick={()=>setHint(h=>h===0?1:2)} aria-expanded={hint>0}><Lightbulb size={16}/>{hint===0?'Pedir pista 1':hint===1?'Pedir pista 2':'Pistas visibles'}</button></div>
        </form>
        {hint>0&&<ActivityHint title="Pista 1 · Orientación">Identifica qué datos tienes y qué necesitas averiguar. Antes de calcular, piensa en la operación o relación que conecta ambos.{hint===2&&<p><strong>Pista 2 · Estrategia: </strong>{question.hint}</p>}</ActivityHint>}
        {result&&<ActivityFeedback outcome={result.correct?(hint?'assisted':'correct'):'incorrect'} title={result.correct?(hint?'Correcto con ayuda':'Correcto sin pista'):'Vamos a revisar el procedimiento'} action={<button type="button" className={button} onClick={advance}>{index===2?'Terminar bloque':'Siguiente'}<ArrowRight size={16} aria-hidden="true"/></button>}>
          <p className="text-xl font-bold">{question.display}</p><p>{question.explanation}</p>{!result.correct&&result.pattern&&!hint&&<p>{new Set([...(entry?.patterns[result.pattern]??[]),question.id]).size>=2?'Se han observado respuestas compatibles con este aspecto en ejercicios distintos: ':'Esta respuesta coincide con un posible error de procedimiento: '}{KU_PATTERN_LABELS[result.pattern]}. Es una hipótesis; compara los pasos y compruébalo con otro ejemplo, no es un diagnóstico.</p>}
        </ActivityFeedback>}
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
