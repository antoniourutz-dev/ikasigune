import { SUMMIT_TOPICS } from '../data/biraSummit';
import { PLAZA_TOPICS } from '../data/biraPlaza';
import { FOREST_TOPICS } from '../data/biraForest';
import { storyRecommendations } from '../logic/biraStory';
import { bankCheckErrors } from '../logic/biraBank';
import { labSummary } from '../logic/biraLab';
import React,{useEffect,useRef,useState} from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Compass, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { BIRA_GRAMMAR, copy, type Copy } from '../data/biraCurriculum';
import { BIRA_READING, BIRA_TOPICS, type BiraExercise } from '../data/biraEnrichment';
import { readingStatus, submitBiraReading, practiceStatus, submitBiraPractice, restartBiraPractice, biraRecommendations } from '../logic/biraEnrichment';
import { newMissionRecommendations, type BiraLearningState } from '../logic/biraLearning';
import type { EuskaraProgress,EuskaraViewId,SupportLanguage } from '../types';

export type BiraNavigation=(view:EuskaraViewId,focusId?:string)=>void;
type Props={progress:EuskaraProgress;onNavigate:BiraNavigation};
type ActivityProps=Props&{onChange:(state:BiraLearningState)=>void};
const tr=(lang:SupportLanguage,eu:string,es:string,en:string)=>copy([eu,es,en],lang);
const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-3 text-sm font-bold text-white hover:bg-[#0B636A] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86]';
const secondary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#CCE6E7] bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-[#0F7E86] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86]';
const panel='rounded-2xl border border-[#CCE6E7] bg-white p-5 shadow-sm sm:p-6';
const layout='mx-auto max-w-3xl space-y-4 px-4 py-6 pb-24 sm:px-6 md:pb-12';

export function BiraReadingEntry({progress,onNavigate}:{progress:EuskaraProgress;onNavigate:BiraNavigation}){
  const lang=progress.supportLanguage,s=readingStatus(progress.biraLearning);
  return <section className={panel+' space-y-3'}>
    <div className="flex items-start gap-3"><BookOpen className="mt-1 h-5 w-5 shrink-0 text-[#0F7E86]" aria-hidden="true"/><div><p className="text-xs font-bold uppercase text-[#0B636A]">{tr(lang,'Abenturaren irakurketa','Lectura de la aventura','Adventure reading')}</p><h2 className="text-lg font-bold text-slate-900">{copy(BIRA_READING.title,lang)}</h2><p className="mt-1 text-sm text-slate-600">{tr(lang,'Irakurri portuko pertsonaien mezuak eta ulertu nor den nor.','Lee los mensajes de los personajes del puerto y descubre quién es quién.','Read the harbour characters’ messages and find out who is who.')}</p></div></div>
    {s.unlocked?<button className={primary} type="button" onClick={()=>onNavigate('bira-irakurri')}>{s.complete?tr(lang,'Ikusi irakurketaren emaitza','Ver resultado de lectura','See reading result'):s.records.length?tr(lang,'Jarraitu irakurtzen','Continuar lectura','Continue reading'):tr(lang,'Hasi irakurketa','Empezar lectura','Start reading')}<ArrowRight className="h-4 w-4"/></button>:<p className="text-sm text-slate-500">{tr(lang,'Lehen abentura amaitzean irekiko da.','Se abre al finalizar la primera aventura.','Opens after finishing the first adventure.')}</p>}
  </section>;
}
export function BiraTutorPanel({progress,onNavigate,compact=false}:Props&{compact?:boolean}){
  const lang=progress.supportLanguage, recs=biraRecommendations(progress.biraLearning),reading=readingStatus(progress.biraLearning);
  const missionRecs=newMissionRecommendations(progress.biraLearning);
  const readingErrors=reading.records.filter(r=>!r.correct).length;
  const storyRecs=storyRecommendations(progress.biraLearning?.story,reading.complete);
  const labReading=labSummary(progress.biraLearning?.lab,'irakurmena');
  const readingCheckErrors=bankCheckErrors(progress.biraLearning?.checks,'irakurmena');
  const extraGrammarRecs=[...FOREST_TOPICS,...PLAZA_TOPICS,...SUMMIT_TOPICS].map(topic=>({topic,lab:labSummary(progress.biraLearning?.lab,topic.id),errors:bankCheckErrors(progress.biraLearning?.checks,topic.id)})).filter(r=>r.lab.errors+r.errors>0).sort((a,b)=>b.errors-a.errors||b.lab.needsReview-a.lab.needsReview);
  return <section className={panel+' space-y-4'}>
    <div className="flex items-start gap-3"><Sparkles className="h-5 w-5 shrink-0 text-[#0F7E86]" aria-hidden="true"/><div><p className="text-xs font-bold uppercase tracking-wide text-[#0B636A]">Bira tutorea</p><h2 className="text-lg font-bold">{tr(lang,'Zure hurrengo urratsa','Tu siguiente paso','Your next step')}</h2><p className="mt-1 text-sm text-slate-600">{tr(lang,'Zure erantzunetan eta kontsultetan oinarrituta.','A partir de tus respuestas y consultas registradas.','Based on your recorded responses and help visits.')}</p></div></div>
    {recs.length===0&&readingErrors===0&&labReading.errors===0&&readingCheckErrors===0&&storyRecs.length===0&&extraGrammarRecs.length===0&&missionRecs.length===0&&<p className="rounded-xl bg-[#F0F7F6] p-3 text-sm">{tr(lang,'Oraindik ez dago indartzeko gai zehatzik. Praktikatu nahi duzuna.','Todavía no hay una dificultad concreta registrada. Puedes elegir qué practicar.','No specific difficulty is recorded yet. Choose what to practise.')}</p>}
    <div className="space-y-2">{(compact?recs.slice(0,1):recs).map(rec=><article key={rec.topic.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-slate-900">{copy(rec.topic.title,lang)}</h3>{rec.practiceComplete&&rec.labNeedsReview===0&&rec.checkErrors===0&&<span className="flex items-center gap-1 text-xs font-medium text-[#0B636A]"><CheckCircle2 className="h-4 w-4"/>{tr(lang,'Praktikatuta','Refuerzo realizado','Practice completed')}</span>}</div>
      <p className="text-sm text-slate-700">{copy(rec.topic.description,lang)}</p>
      <p className="text-xs text-slate-500">{[rec.missionErrors>0?tr(lang,rec.missionErrors+' lehen saiakera oker',rec.missionErrors+' errores iniciales',rec.missionErrors+' initial errors'):'',rec.reviewErrors>0?tr(lang,rec.reviewErrors+' errepasoko huts',rec.reviewErrors+' errores en repaso',rec.reviewErrors+' review errors'):'',rec.help+rec.labHelp>0?tr(lang,(rec.help+rec.labHelp)+' kontsulta',(rec.help+rec.labHelp)+' consultas de ayuda',(rec.help+rec.labHelp)+' help visits'):'',rec.labErrors>0?tr(lang,rec.labErrors+' ariketa laborategian berrikusi',rec.labErrors+' ejercicios con errores en el laboratorio',rec.labErrors+' lab exercises with errors'):'',rec.checkErrors>0?tr(lang,rec.checkErrors+' egiaztapeneko huts',rec.checkErrors+' errores en comprobación',rec.checkErrors+' check errors'):''].filter(Boolean).join(' · ')}</p>
      <div className="flex flex-wrap gap-2">{rec.topic.cardId&&<button type="button" className={secondary} onClick={()=>onNavigate('gramatika',rec.topic.cardId)}>{tr(lang,'Ikusi araua','Consultar regla','Look up rule')}</button>}<button type="button" className={primary} onClick={()=>onNavigate('bira-praktika',rec.topic.id)}>{rec.practiceComplete?tr(lang,'Ikusi praktika','Ver práctica','See practice'):tr(lang,'Landu gaia','Practicar este tema','Practise this topic')}</button><button type="button" className={rec.labNeedsReview>0||rec.checkErrors>0?primary:secondary} onClick={()=>onNavigate('bira-lab','topic:'+rec.topic.id)}>{tr(lang,'Laborategian landu','Practicar en laboratorio','Practise in laboratory')}</button></div>
    </article>)}</div>
    {reading.complete&&readingErrors>0&&<div className="rounded-xl bg-[#F0F7F6] p-3 space-y-2"><p className="text-sm">{tr(lang,'Irakurketan berrikusteko '+readingErrors+' galdera daude.','Tienes '+readingErrors+' preguntas de lectura para revisar.','You have '+readingErrors+' reading questions to revisit.')}</p><button className={secondary} type="button" onClick={()=>onNavigate('bira-irakurri')}>{tr(lang,'Ikusi testua eta zuzenketak','Ver texto y correcciones','See text and corrections')}</button></div>}
    {labReading.errors>0&&<div className="rounded-xl bg-[#F0F7F6] p-3 space-y-2"><p className="text-sm">{tr(lang,'Irakurmeneko laborategian '+labReading.errors+' ariketatan huts egin duzu.','Hay '+labReading.errors+' ejercicios de lectura con errores registrados en el laboratorio.','There are '+labReading.errors+' reading lab exercises with recorded errors.')}</p><button className={secondary} type="button" onClick={()=>onNavigate('bira-lab','topic:irakurmena')}>{tr(lang,'Irakurmena landu','Practicar lectura','Practise reading')}</button></div>}
    {readingCheckErrors>0&&<div className="rounded-xl bg-[#F0F7F6] p-3 space-y-2"><p className="text-sm">{tr(lang,'Irakurmenaren egiaztapenean berrikusteko '+readingCheckErrors+' galdera daude.','Hay '+readingCheckErrors+' preguntas de comprobación lectora para revisar.','There are '+readingCheckErrors+' reading check questions to review.')}</p><button className={secondary} type="button" onClick={()=>onNavigate('bira-lab','topic:irakurmena')}>{tr(lang,'Irakurmena indartu','Reforzar comprensión lectora','Reinforce reading comprehension')}</button></div>}
    {(compact?extraGrammarRecs.slice(0,1):extraGrammarRecs).map(rec=><article key={rec.topic.id} className="rounded-xl border border-slate-200 p-3 space-y-2"><h3 className="font-bold">{copy(rec.topic.title,lang)}</h3><p className="text-sm text-slate-600">{tr(lang,'Gai honetan berrikusteko erantzunak dituzu.','Tienes respuestas de este tema para revisar.','You have answers to review in this topic.')}</p><div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>onNavigate('gramatika',rec.topic.cardId)}>{tr(lang,'Ikusi araua','Consultar regla','Look up rule')}</button><button type="button" className={primary} onClick={()=>onNavigate('bira-lab','topic:'+rec.topic.id)}>{tr(lang,'Landu gaia','Practicar este tema','Practise this topic')}</button></div></article>)}
    {(compact?missionRecs.slice(0,1):missionRecs).map(rec=><article key={rec.mission.id} className="rounded-xl border border-slate-200 p-3 space-y-2"><h3 className="font-bold">{copy(rec.mission.title,lang)}</h3><p className="text-sm">{tr(lang,'Abenturako lehen erantzun batzuk berrikusi.','Revisa las dificultades de esta aventura.','Review difficulties from this adventure.')} ({rec.errors})</p><div className="flex flex-wrap gap-2">{rec.cardIds.map(id=><button key={id} type="button" className={secondary} onClick={()=>onNavigate('gramatika',id)}>{copy(BIRA_GRAMMAR.find(card=>card.id===id)!.title,lang)}</button>)}<button type="button" className={primary} onClick={()=>onNavigate('abentura',rec.mission.id)}>{tr(lang,'Ikusi abentura','Ver aventura','See adventure')}</button></div></article>)}
    {(compact?storyRecs.slice(0,1):storyRecs).map(rec=><article key={rec.chapter.id} className="rounded-xl bg-[#F0F7F6] p-3 space-y-2"><h3 className="font-bold text-sm">{copy(rec.chapter.title,lang)}</h3><p className="text-sm">{tr(lang,'Ataleko erantzunak berrikusi.','Revisa las respuestas de este capítulo.','Review the answers to this chapter.')}</p><button type="button" className={secondary} onClick={()=>onNavigate('bira-istorioa',rec.chapter.id)}>{tr(lang,'Berrirakurri atala','Releer capítulo','Reread chapter')}</button></article>)}
    {compact&&<button className={secondary} type="button" onClick={()=>onNavigate('bira-tutorea')}>{tr(lang,'Ireki Bira tutorea','Abrir tutor de Bira','Open Bira tutor')}<ArrowRight className="h-4 w-4"/></button>}
    {!compact&&<p className="text-xs text-slate-500">{tr(lang,'Praktika egiteak ez du esan nahi gaia menperatu duzunik.','Completar el refuerzo no elimina los errores anteriores ni acredita dominio.','Finishing practice does not erase previous errors or certify mastery.')}</p>}
  </section>;
}
export function BiraTutorView({progress,onNavigate}:Props){
  const lang=progress.supportLanguage;
  return <div className={layout}><button className={secondary} type="button" onClick={()=>onNavigate('hasiera')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Hasiera','Inicio','Home')}</button><h1 className="font-display text-2xl font-bold">{tr(lang,'Birarekin indartu','Refuerza con Bira','Practise with Bira')}</h1>
    <BiraTutorPanel progress={progress} onNavigate={onNavigate}/>
    <button className={primary} type="button" onClick={()=>onNavigate('bira-lab')}>{tr(lang,'Ireki ariketa-laborategia','Abrir laboratorio','Open laboratory')}<ArrowRight className="h-4 w-4"/></button>
    <section className={panel+' space-y-3'}><h2 className="font-bold">{tr(lang,'Aukeratu praktika','Elige una práctica','Choose a practice')}</h2><div className="grid gap-2">{BIRA_TOPICS.map(topic=><button type="button" key={topic.id} className={secondary+' justify-between text-left'} onClick={()=>onNavigate('bira-praktika',topic.id)}><span>{copy(topic.title,lang)}</span><ArrowRight className="h-4 w-4 shrink-0"/></button>)}</div></section>
  </div>;
}
function ExerciseForm({item,lang,onSubmit,buttonLabel}:{item:BiraExercise;lang:SupportLanguage;onSubmit:(value:string)=>void;buttonLabel:Copy}){
  const [answer,setAnswer]=useState('');
  return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(answer.trim()){onSubmit(answer);setAnswer('');}}}>
    <div><p lang="eu" className="font-semibold text-slate-900">{item.prompt[0]}</p>{lang!=='eu'&&<p lang={lang} className="mt-1 text-sm text-slate-600">{copy(item.prompt,lang)}</p>}</div>
    {item.sentence&&<p lang="eu" className="rounded-xl bg-[#E8F4F1] p-4 text-xl font-bold text-[#0B636A]">{item.sentence}</p>}
    {item.options?<fieldset className="grid gap-2"><legend className="sr-only">{tr(lang,'Aukeratu erantzuna','Elige la respuesta','Choose an answer')}</legend>{item.options.map(option=><label key={option} className={'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold '+(answer===option?'border-[#0F7E86] bg-[#E8F4F1]':'border-slate-200')}><input type="radio" name={item.id} checked={answer===option} onChange={()=>setAnswer(option)}/><span lang="eu">{option}</span></label>)}</fieldset>:<label className="block text-sm font-semibold">{tr(lang,'Zure erantzuna','Tu respuesta','Your answer')}<input lang="eu" maxLength={120} className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-lg" value={answer} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" onChange={e=>setAnswer(e.target.value)}/></label>}
    <button className={primary} type="submit" disabled={!answer.trim()}>{copy(buttonLabel,lang)}</button>
  </form>;
}
export function BiraReadingView({progress,onNavigate,onChange}:ActivityProps){
  const lang=progress.supportLanguage,s=readingStatus(progress.biraLearning);
  const headingRef=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{headingRef.current?.focus({preventScroll:true});},[s.records.length]);
  return <div className={layout}>
    <button className={secondary} type="button" onClick={()=>onNavigate('irakurmena')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Irakurmen-txokoa','Rincón de lectura','Reading corner')}</button>
    <section className={panel+' space-y-4'}>
      <div><p className="text-xs font-bold uppercase text-[#0B636A]">Irakurmena · Kaixo, Bira!</p><h1 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{copy(BIRA_READING.title,lang)}</h1></div>
      {!s.unlocked?<><p>{tr(lang,'Amaitu lehen abentura.','Completa primero la aventura.','Complete the adventure first.')}</p><button className={primary} type="button" onClick={()=>onNavigate('abentura')}>{tr(lang,'Ireki abentura','Abrir aventura','Open adventure')}</button></>:<>
        <p className="text-sm text-slate-600">{copy(BIRA_READING.intro,lang)}</p>
        <div className="space-y-3 rounded-xl bg-[#F0F7F6] p-4" lang="eu">{BIRA_READING.paragraphs.map((p,i)=><div key={i} className="rounded-lg bg-white p-3"><p className="mb-1 text-xs font-bold text-[#0B636A]">{i+1}. mezua</p><p className="text-base leading-relaxed text-slate-900">{p}</p></div>)}</div>
        <details className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold">{tr(lang,'Hiztegi-laguntza','Ayuda de vocabulario','Vocabulary help')}</summary><div className="mt-2 grid gap-2">{BIRA_READING.glosses.map(g=><p key={g.eu} className="text-sm"><strong lang="eu">{g.eu}</strong> — {copy(g.meaning,lang)}</p>)}</div></details>
        {s.complete?<div className="space-y-3"><h2 className="text-lg font-bold">{s.records.filter(x=>x.correct).length}/{BIRA_READING.questions.length} {tr(lang,'zuzen','aciertos de lectura','reading answers correct')}</h2><p className="text-sm text-slate-600">{tr(lang,'Ikusi testuko aztarnak.','Consulta las pistas del texto que justifican las respuestas.','Review the evidence from the text.')}</p>{BIRA_READING.questions.map((q,i)=><article key={q.id} className={'rounded-xl border p-3 '+(s.records[i]?.correct?'border-[#B8DAD0] bg-[#F0F7F6]':'border-amber-200 bg-amber-50')}><p className="text-xs font-bold">{s.records[i]?.correct?tr(lang,'Ongi','Correcto','Correct'):tr(lang,'Berrikusi','Para repasar','Review this')}</p><p className="text-sm font-semibold">{copy(q.prompt,lang)}</p><p className="mt-1 font-bold" lang="eu">{q.correct}</p><p className="text-sm text-slate-700">{copy(q.feedback,lang)}</p></article>)}<button className={primary} type="button" onClick={()=>onNavigate('bira-tutorea')}>{tr(lang,'Bira tutorea','Tutor de Bira','Bira tutor')}</button><button type="button" className={primary} onClick={()=>onNavigate('bira-istorioa')}>{tr(lang,'Jarraitu istorioa','Continuar la historia','Continue the story')}<ArrowRight className="h-4 w-4"/></button></div>:s.current&&<><p className="text-xs font-bold text-[#0B636A]">{s.records.length+1}/{BIRA_READING.questions.length}</p><ExerciseForm key={s.current.id} item={s.current} lang={lang} onSubmit={value=>onChange(submitBiraReading(progress.biraLearning,s.current!.id,value))} buttonLabel={['Gorde erantzuna','Guardar respuesta','Save answer']}/><p className="text-xs text-slate-500">{tr(lang,'Zuzenketak amaieran ikusiko dituzu.','Las correcciones se muestran al terminar.','Corrections are shown at the end.')}</p></>}
      </>}
    </section>
  </div>;
}
export function BiraPracticeView({progress,onNavigate,onChange,focusId}:ActivityProps&{focusId?:string}){
  const lang=progress.supportLanguage,s=practiceStatus(progress.biraLearning,focusId??''),topic=s.topic;
  if(!topic)return <BiraTutorView progress={progress} onNavigate={onNavigate}/>;
  const previous=s.records[s.index-1],prevItem=topic.exercises[s.index-1];
  return <div className={layout}>
    <button className={secondary} type="button" onClick={()=>onNavigate('bira-tutorea')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Bira tutorea','Tutor de Bira','Bira tutor')}</button>
    <section className={panel+' space-y-4'}>
      <p className="text-xs font-bold uppercase text-[#0B636A]">{tr(lang,'Indartzeko praktika','Práctica de refuerzo','Reinforcement practice')}</p>
      <h1 className="font-display text-2xl font-bold">{copy(topic.title,lang)}</h1><p className="text-sm text-slate-600">{copy(topic.description,lang)}</p>
      {topic.cardId&&<button type="button" className={secondary} onClick={()=>onNavigate('gramatika',topic.cardId)}><BookOpen className="h-4 w-4"/>{tr(lang,'Kontsultatu araua','Consultar regla','Look up rule')}</button>}
      {s.complete?<div className="space-y-3"><p className="flex items-center gap-2 font-bold text-[#0B636A]"><CheckCircle2 className="h-5 w-5"/>{tr(lang,'Praktika amaituta','Refuerzo realizado','Practice completed')}</p><p>{s.records.filter(r=>r.firstCorrect).length}/{topic.exercises.length} {tr(lang,'lehen saiakeran zuzen','aciertos al primer intento','correct on first try')}</p><p className="text-sm text-slate-600">{tr(lang,'Aurreko emaitzak ez dira aldatu.','Los resultados originales de aventura y repaso no se modifican.','Your original adventure and review results are unchanged.')}</p><button className={secondary} type="button" onClick={()=>onChange(restartBiraPractice(progress.biraLearning,topic.id))}><RotateCcw className="h-4 w-4"/>{tr(lang,'Errepikatu praktika','Repetir práctica','Repeat practice')}</button></div>:s.current&&<>
        {s.evidence&&!s.evidence.passed?<div role="status" className="rounded-xl bg-amber-50 p-3 text-sm"><strong>{tr(lang,'Saiatu berriro.','Inténtalo otra vez.','Try again.')}</strong><p>{copy(s.current.feedback,lang)}</p></div>:previous?.passed&&prevItem?<div role="status" className="rounded-xl bg-[#F0F7F6] p-3 text-sm"><strong>{tr(lang,'Oso ondo!','¡Muy bien!','Well done!')}</strong><p>{copy(prevItem.feedback,lang)}</p></div>:null}
        <p className="text-xs font-bold text-[#0B636A]">{s.index+1}/{topic.exercises.length}</p><ExerciseForm key={s.current.id} item={s.current} lang={lang} onSubmit={value=>onChange(submitBiraPractice(progress.biraLearning,topic.id,s.current!.id,value))} buttonLabel={['Egiaztatu','Comprobar','Check']}/>
      </>}
    </section>
  </div>;
}
