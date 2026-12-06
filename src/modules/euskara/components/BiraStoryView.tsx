import React,{useEffect,useRef,useState} from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lock, Map } from 'lucide-react';
import { copy, BIRA_GRAMMAR } from '../data/biraCurriculum';
import { BIRA_STORY, STORY_CHAPTERS, getStoryChapter, type StoryChapter, type StoryQuestion } from '../data/biraStory';
import { EUSKARA_WORLDS } from '../data/c1AndWorldsContent';
import { readingStatus } from '../logic/biraEnrichment';
import { storyStatus,nextStoryChapter,markStoryHelp,submitStoryAnswer } from '../logic/biraStory';
import { evaluateLabExercise,type LabAnswer } from '../logic/biraLab';
import { AnswerControls,emptyAnswer } from './BiraLabView';
import type { BiraLearningState } from '../logic/biraLearning';
import type { EuskaraProgress,SupportLanguage } from '../types';
import type { BiraNavigation } from './BiraEnrichmentViews';
const coast=EUSKARA_WORLDS.find(w=>w.id==='kostaldea');
const tr=(lang:SupportLanguage,eu:string,es:string,en:string)=>copy([eu,es,en],lang);
const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-3 text-sm font-bold text-white hover:bg-[#0B636A] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86]';
const secondary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#CCE6E7] bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-[#0F7E86] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F7E86]';
const panel='rounded-2xl border border-[#CCE6E7] bg-white p-4 shadow-sm sm:p-6';
const layout='mx-auto max-w-3xl space-y-4 px-4 py-6 pb-24 sm:px-6 md:pb-12';
type Props={progress:EuskaraProgress;onNavigate:BiraNavigation;onChange:(state:BiraLearningState)=>void;focusId?:string};
function storyTitle(lang:SupportLanguage){return copy(BIRA_STORY.title,lang);}
function Cover({world='kostaldea'}:{world?:'kostaldea'|'basoa'|'plaza'|'gailurra'}){const scene=EUSKARA_WORLDS.find(w=>w.id===world)??coast;return scene?<img src={scene.mapImage} alt="" className="aspect-[16/7] w-full rounded-xl object-cover"/>:null;}
export function BiraStoryEntry({progress,onNavigate}:Pick<Props,'progress'|'onNavigate'>){
  const lang=progress.supportLanguage,ready=readingStatus(progress.biraLearning).complete;
  const raw=progress.biraLearning?.story;
  const complete=STORY_CHAPTERS.filter(c=>storyStatus(raw,ready,c.id).complete).length;
  return <section className={panel+' space-y-3'}>
    <p className="text-xs font-bold uppercase text-[#0B636A]">Biraren istorioak</p>
    <Cover/>
    <h2 className="font-display text-lg font-bold">{storyTitle(lang)}</h2>
    <p className="text-sm text-slate-600">{copy(BIRA_STORY.description,lang)}</p>
    <p className="text-xs font-medium text-[#0B636A]">{complete}/{STORY_CHAPTERS.length} {tr(lang,'atal irakurrita','capítulos completados','chapters completed')}</p>
    <button className={primary} type="button" onClick={()=>onNavigate('bira-istorioa')}>{tr(lang,'Ireki istorioa','Abrir historia','Open story')}<ArrowRight className="h-4 w-4"/></button>
  </section>;
}
function StoryLibrary({progress,onNavigate}:Props){
  const lang=progress.supportLanguage,prologue=readingStatus(progress.biraLearning),ready=prologue.complete,raw=progress.biraLearning?.story;
  const next=nextStoryChapter(raw,ready);
  return <div className={layout}>
    <button className={secondary} type="button" onClick={()=>onNavigate('irakurmena')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Irakurmen-txokoa','Rincón de lectura','Reading corner')}</button>
    <section className={panel+' space-y-3'}>
      <p className="text-xs font-bold uppercase tracking-wider text-[#0B636A]">Biraren istorioak</p>
      <Cover/>
      <h1 className="font-display text-2xl font-bold">{storyTitle(lang)}</h1>
      <p className="text-sm text-slate-700">{copy(BIRA_STORY.description,lang)}</p>
      {next&&<button type="button" className={primary} onClick={()=>onNavigate('bira-istorioa',next.id)}>{tr(lang,'Jarraitu istorioa','Continuar historia','Continue story')}<ArrowRight className="h-4 w-4"/></button>}
    </section>
    <ol className="space-y-3" aria-label={tr(lang,'Istorioaren atalak','Capítulos de la historia','Story chapters')}>
      <li className={panel+' space-y-2'}><div className="flex items-center gap-2 text-sm font-bold text-[#0B636A]">{ready?<CheckCircle2 className="h-5 w-5"/>:<BookOpen className="h-5 w-5"/>}{tr(lang,'Hitzaurrea','Prólogo','Prologue')}</div><h2 className="font-bold">{tr(lang,'Portuko mezuak','Mensajes del puerto','Messages from the harbour')}</h2><p className="text-sm text-slate-600">{tr(lang,'Ezagutu Lide eta Peru.','Conoce a Lide y a Peru.','Meet Lide and Peru.')}</p><button className={secondary} type="button" onClick={()=>onNavigate(prologue.unlocked?'bira-irakurri':'abentura')}>{ready?tr(lang,'Berrirakurri hitzaurrea','Releer prólogo','Reread prologue'):prologue.unlocked?tr(lang,'Irakurri hitzaurrea','Leer prólogo','Read prologue'):tr(lang,'Hasi abentura','Empezar aventura','Start adventure')}</button></li>
      {STORY_CHAPTERS.map((chapter,i)=>{
        const status=storyStatus(raw,ready,chapter.id);
        return <li key={chapter.id} className={panel+' space-y-2'}>
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B636A]">{status.complete?<CheckCircle2 className="h-5 w-5"/>:status.unlocked?<BookOpen className="h-5 w-5"/>:<Lock className="h-5 w-5"/>}{i+1}. {tr(lang,'atala','capítulo','chapter')} · {copy(chapter.genre,lang)}</div>
          <h2 className="font-display text-lg font-bold">{copy(chapter.title,lang)}</h2>
          {status.unlocked?<><p className="text-sm text-slate-600">{copy(chapter.teaser,lang)}</p><button className={status.complete?secondary:primary} type="button" onClick={()=>onNavigate('bira-istorioa',chapter.id)}>{status.complete?tr(lang,'Berrirakurri','Releer','Reread'):status.records.length?tr(lang,'Jarraitu','Continuar','Continue'):tr(lang,'Irakurri','Leer','Read')}<ArrowRight className="h-4 w-4"/></button></>:<p className="text-sm text-slate-500">{tr(lang,'Aurreko atala amaitzean irekiko da.','Se abre al terminar el capítulo anterior.','Opens after finishing the previous chapter.')}</p>}
        </li>;
      })}
    </ol>
    <p className="text-xs text-slate-500">{tr(lang,'Akatsak egiteak ez du istorioa geldiarazten.','Los errores no bloquean la historia: aprende de las correcciones y sigue leyendo.','Mistakes do not block the story: learn from corrections and keep reading.')}</p>
  </div>;
}
function ChapterQuestion({question,lang,onSubmit}:{question:StoryQuestion;lang:SupportLanguage;onSubmit:(answer:LabAnswer)=>void}){
  const item=question.exercise,[answer,setAnswer]=useState<LabAnswer>(()=>emptyAnswer(item));
  const valid=!!evaluateLabExercise(item,answer);
  return <form className="space-y-3" onSubmit={event=>{event.preventDefault();if(valid)onSubmit(answer);}}>
    <p lang="eu" className="font-bold">{item.prompt[0]}</p>{lang!=='eu'&&<p lang={lang} className="text-sm text-slate-600">{copy(item.prompt,lang)}</p>}
    <AnswerControls exercise={item} answer={answer} onChange={setAnswer} evaluation={null} lang={lang}/>
    <button className={primary} type="submit" disabled={!valid}>{tr(lang,'Gorde erantzuna','Guardar respuesta','Save answer')}</button>
  </form>;
}
function ChapterView({progress,onNavigate,onChange,chapter}:Props&{chapter:StoryChapter}){
  const lang=progress.supportLanguage,ready=readingStatus(progress.biraLearning).complete,raw=progress.biraLearning;
  const status=storyStatus(raw?.story,ready,chapter.id);
  const titleRef=useRef<HTMLHeadingElement>(null);
  const [evidence,setEvidence]=useState<string[]>([]);
  useEffect(()=>{titleRef.current?.focus({preventScroll:true});},[chapter.id]);
  const save=(story:NonNullable<BiraLearningState['story']>)=>onChange({...raw,version:1,missions:raw?.missions??{},story});
  const i=STORY_CHAPTERS.findIndex(c=>c.id===chapter.id),next=STORY_CHAPTERS[i+1];
  if(!status.unlocked)return <StoryLibrary progress={progress} onNavigate={onNavigate} onChange={onChange}/>;
  return <div className={layout}>
    <button className={secondary} type="button" onClick={()=>onNavigate('bira-istorioa')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Itzuli istoriora','Volver a la historia','Back to story')}</button>
    <section className={panel+' space-y-3'}>
      <p className="text-xs font-bold text-[#0B636A]">{storyTitle(lang)} · {i+1}/{STORY_CHAPTERS.length}</p>
      <h1 ref={titleRef} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{copy(chapter.title,lang)}</h1>
      {(i===0||chapter.world)&&<Cover world={chapter.world}/>}
      <div lang="eu" className="space-y-3 rounded-xl bg-[#F0F7F6] p-4 text-base leading-relaxed sm:text-lg">
        {chapter.paragraphs.map(p=><p key={p.id} data-paragraph={p.id} className={evidence.includes(p.id)?'rounded bg-[#D0E8E1] ring-2 ring-[#0F7E86] p-1':''}>{p.text}</p>)}
      </div>
      <details className="rounded-xl border border-slate-200 p-3" onToggle={event=>{if(event.currentTarget.open&&!status.complete&&!status.help)save(markStoryHelp(raw?.story,ready,chapter.id));}}>
        <summary className="cursor-pointer font-semibold text-sm">{tr(lang,'Hitz lagungarriak','Vocabulario de ayuda','Helpful vocabulary')}</summary>
        <dl className="mt-3 space-y-2">{chapter.glosses.map(g=><div key={g.word} className="flex flex-wrap gap-2 text-sm"><dt lang="eu" className="font-bold">{g.word}</dt><dd>{copy(g.meaning,lang)}</dd></div>)}</dl>
      </details>
      {!status.complete&&<p className="text-xs text-slate-500">{tr(lang,'Testua kontsulta dezakezu galderetan.','Puedes consultar el texto al responder. Si abres el vocabulario, se registra como ayuda de lectura.','You can refer to the text while answering. Opening vocabulary is recorded as reading support.')}</p>}
    </section>
    {status.complete?<section className={panel+' space-y-4'}>
      <p className="flex items-center gap-2 font-bold text-[#0B636A]"><CheckCircle2 className="h-5 w-5"/>{tr(lang,'Atala amaituta','Capítulo completado','Chapter completed')}</p>
      <p className="text-lg font-bold">{status.records.filter(r=>r.correct).length}/{chapter.questions.length} {tr(lang,'zuzen','aciertos de comprensión','reading answers correct')}</p>
      {chapter.questions.map((q,j)=><article key={q.exercise.id} className={'space-y-2 rounded-xl border p-3 '+(status.records[j]?.correct?'border-[#B8DAD0] bg-[#F0F7F6]':'border-amber-200 bg-amber-50')}>
        <p className="text-xs font-bold">{status.records[j]?.correct?tr(lang,'Ongi','Correcto','Correct'):tr(lang,'Berrikusi','Para revisar','Review')}</p>
        <p className="font-semibold text-sm">{copy(q.exercise.prompt,lang)}</p>
        <p className="text-sm">{copy(q.exercise.feedback,lang)}</p>
        <blockquote lang="eu" className="border-l-4 border-[#0F7E86] pl-3 text-sm">{chapter.paragraphs.filter(p=>q.evidence.includes(p.id)).map(p=><p key={p.id}>{p.text}</p>)}</blockquote>
        <button type="button" className={secondary} onClick={()=>{setEvidence(q.evidence);titleRef.current?.scrollIntoView({block:'start'});}}>{tr(lang,'Ikusi testuan','Localizar en el texto','Find in text')}</button>
      </article>)}
      <div className="rounded-xl bg-[#E8F4F1] p-4 space-y-2"><p className="flex items-center gap-2 text-xs font-bold text-[#0B636A]"><Map className="h-4 w-4"/>{tr(lang,'Hurrengo pista','La siguiente pista','The next clue')}</p><p className="font-semibold">{copy(chapter.ending,lang)}</p>
        {next?<button type="button" className={primary} onClick={()=>onNavigate('bira-istorioa',next.id)}>{tr(lang,'Hurrengo atala','Siguiente capítulo','Next chapter')}<ArrowRight className="h-4 w-4"/></button>:<p className="text-sm text-slate-600">{tr(lang,'Hurrengo istorioa prestatzen ari gara.','La continuación está en preparación.','The continuation is in preparation.')}</p>}
      </div>
      <div className="space-y-2"><h2 className="font-bold">{tr(lang,'Istorioarekin ikasi','Aprende con la historia','Learn with the story')}</h2><div className="flex flex-wrap gap-2">{chapter.grammarIds.map(id=><button type="button" key={id} className={secondary} onClick={()=>onNavigate('gramatika',id)}><BookOpen className="h-4 w-4"/>{copy(BIRA_GRAMMAR.find(card=>card.id===id)!.title,lang)}</button>)}<button type="button" className={secondary} onClick={()=>onNavigate('bira-lab','topic:'+chapter.practiceTopic)}>{tr(lang,'Praktikatu','Practicar','Practise')}</button></div></div>
      {status.help&&<p className="text-xs text-slate-600">{tr(lang,'Hitz lagungarriak kontsultatu dituzu.','Has consultado vocabulario de ayuda.','You consulted vocabulary support.')}</p>}
    </section>:status.current&&<section className={panel+' space-y-3'}>
      <h2 className="text-lg font-bold">{tr(lang,'Irakurri eta ulertu','Lee y comprende','Read and understand')}</h2>
      <p className="text-xs font-bold text-[#0B636A]">{status.records.length+1}/{chapter.questions.length}</p>
      <ChapterQuestion key={status.current.exercise.id} question={status.current} lang={lang} onSubmit={answer=>save(submitStoryAnswer(raw?.story,ready,chapter.id,status.current!.exercise.id,answer))}/>
      <p className="text-xs text-slate-500">{tr(lang,'Zuzenketak amaieran ikusiko dituzu.','Verás las correcciones al terminar el capítulo.','See corrections after finishing the chapter.')}</p>
    </section>}
  </div>;
}
export function BiraStoryView(props:Props){
  const chapter=getStoryChapter(props.focusId);
  return chapter?<ChapterView key={chapter.id} {...props} chapter={chapter}/>:<StoryLibrary {...props}/>;
}
