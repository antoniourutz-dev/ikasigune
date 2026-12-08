import { basqueAudioSource, playBasqueAudio, type AudioSource } from '../logic/basqueAudio';
import { LearningGoalCard } from '../../../campus/ui/LearningGoalCard';
import { ActivityFeedback, ActivityHint, ActivityMetrics, ActivityProgress, ActivitySurface } from '../../../campus/ui/ActivityUI';
import { activityStyles } from '../../../campus/ui/activityStyles';
import { BiraGrammarDeepStudy } from './BiraGrammarDeepStudy';
import { SUMMIT_TOPICS } from '../data/biraSummit';
import { PLAZA_TOPICS } from '../data/biraPlaza';
import { FOREST_TOPICS } from '../data/biraForest';
import { BiraStoryEntry } from './BiraStoryView';
import { BiraReadingEntry, BiraTutorPanel, type BiraNavigation } from './BiraEnrichmentViews';
import { TOPIC_BY_STEP, BIRA_TOPICS, getBiraTopic } from '../data/biraEnrichment';
import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Compass, Headphones, Lightbulb, Map, Mic, Play, Search, Sparkles } from 'lucide-react';
import { BIRA_CURRICULUM, BIRA_GRAMMAR, BIRA_MISSIONS, FIRST_BIRA_MISSION, BIRA_PHASES, copy, type DialogueLine, type BiraStep, type BiraMission, type Copy, type GrammarCard } from '../data/biraCurriculum';
import { EUSKARA_WORLDS } from '../data/c1AndWorldsContent';
import { advanceBiraStep, isQuestion, recommendedBiraAction, missionStatus, missionSummary, notebookCards, submitBiraAnswer, guidedRecallEvidence, biraReviewStatus, submitBiraReview, markBiraTranscript, biraTranscriptRevealed, biraReviewHelpIds, type BiraLearningState, type EvidenceMode, type StepEvidence } from '../logic/biraLearning';
import { stopBasqueSpeech } from '../logic/soundFx';
import type { EuskaraLevelId, EuskaraProgress, EuskaraViewId, EuskaraWorldId, SupportLanguage } from '../types';
import { EuskaraCompanionAvatar } from './EuskaraCompanionAvatar';
import { scrollBehavior } from '../../../campus/motion';

const LazyEuskaraPlacementQuiz = lazy(() =>
  import('./EuskaraPlacementQuiz').then((m) => ({ default: m.EuskaraPlacementQuiz }))
);

type Navigation = BiraNavigation;
const m=FIRST_BIRA_MISSION;
const coast=EUSKARA_WORLDS.find(w=>w.id===m.world);
const activity=activityStyles('euskara');
const primary=activity.primary;
const secondary=activity.secondary;
const panel=activity.surface;
const layout='mx-auto space-y-5 px-4 py-6 pb-24 sm:px-6 md:pb-12';
const tr=(lang:SupportLanguage,eu:string,es:string,en:string)=>copy([eu,es,en],lang);
const stateOf=(p:EuskaraProgress)=>p.biraLearning;
function MissionAction({progress,onNavigate,mission:m}:{progress:EuskaraProgress;onNavigate:Navigation;mission:BiraMission}){
  const lang=progress.supportLanguage,s=missionStatus(stateOf(progress),m.id),review=biraReviewStatus(stateOf(progress),m.id);
  if(review.available)return <button className={primary} type="button" onClick={()=>onNavigate('gogoratu',m.id)}>{tr(lang,'Gogoratu','Repasar lo aprendido','Review what you learned')}<ArrowRight className="h-4 w-4"/></button>;
  return <button type="button" className={primary} onClick={()=>onNavigate('abentura',m.id)}>
    {s.complete?tr(lang,'Ikusi egindakoa','Ver lo aprendido','See what you learned'):s.index>0?tr(lang,'Jarraitu ikasten','Continuar aprendiendo','Continue learning'):tr(lang,'Hasi abentura','Empezar aventura','Start adventure')}
    <ArrowRight className="h-4 w-4" aria-hidden="true"/>
  </button>;
}
function MissionCard({progress,onNavigate}:{progress:EuskaraProgress;onNavigate:Navigation}){
  const m=recommendedBiraAction(stateOf(progress)).mission;
  const lang=progress.supportLanguage,s=missionStatus(stateOf(progress),m.id);
  return <section className={panel+' relative overflow-hidden'}>
    <div className="grid items-center gap-5 md:grid-cols-[1.3fr_1fr]">
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#0B636A]">{tr(lang,'Itsasaldeko herria · Gaurko saioa','Pueblo costero · Sesión guiada','Coastal village · Guided session')}</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">{copy(m.title,lang)}</h1>
        <LearningGoalCard subject="euskara" language={lang} goal={{objective:copy(m.goal,lang),criterion:tr(lang,'Landu urratsak eta erantzun galderei; gero, egin oroimenaren egiaztapena dagokionean.','Completa los pasos y responde a las preguntas; después realiza la comprobación de recuerdo cuando corresponda.','Complete the steps and answer the questions; then take the recall check when due.'),scope:tr(lang,'Irakurketa, entzumena eta ahozko praktika bereizten dira.','Lectura, escucha y práctica oral se distinguen; finalizar la aventura no certifica el nivel.','Reading, listening and speaking practice are distinct; completing the adventure does not certify a level.')}}/>
        <div className="max-w-sm">
          <div className="mb-1 flex justify-between text-xs font-medium text-slate-600"><span>{tr(lang,'Egindako urratsak','Pasos realizados','Steps completed')}</span><span>{s.index}/{m.steps.length}</span></div>
          <div role="progressbar" aria-label={tr(lang,'Abenturaren aurrerapena','Avance de la aventura','Adventure progress')} aria-valuenow={s.index} aria-valuemax={m.steps.length} className="h-2 overflow-hidden rounded-full bg-[#E3F0F0]"><div className="h-full rounded-full bg-[#0F7E86]" style={{width:(100*s.index/m.steps.length)+'%'}}/></div>
        </div>
        <MissionAction progress={progress} onNavigate={onNavigate} mission={m}/>
      </div>
      <div className="relative overflow-hidden rounded-xl bg-[#E8F4F1] aspect-[16/9] md:aspect-[4/3]">
        {coast&&<img src={coast.mapImage} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute bottom-3 left-3 rounded-xl shadow-md"><EuskaraCompanionAvatar companionId="lur" accessory="ninguno" size="lg"/></div>
      </div>
    </div>
  </section>;
}
export function BiraStudyHome({progress,onNavigate,onOpenWorld,onSelectLanguage,onSelectLevel}:{progress:EuskaraProgress;onNavigate:Navigation;onOpenWorld:(world:EuskaraWorldId)=>void;onSelectLanguage:(lang:SupportLanguage)=>void;onSelectLevel?:(level:EuskaraLevelId)=>void}){
  const lang=progress.supportLanguage;
  const [placementOpen,setPlacementOpen]=useState(false);
  const links:{id:EuskaraViewId;title:Copy;description:Copy;icon:typeof BookOpen}[]=[
    {id:'ibilbidea',title:['Nire ibilbidea','Mi recorrido','My path'],description:['Ikusi hurrengo gaiak.','Descubre las próximas misiones.','Discover the upcoming topics.'],icon:Compass},
    {id:'gramatika',title:['Nire gramatika','Mi cuaderno de gramática','My grammar notebook'],description:['Kontsultatu hizkuntza-gakoak.','Consulta y repasa las reglas aprendidas.','Look up and review the rules.'],icon:BookOpen},
    {id:'bira-liburutegia',title:['Biraren liburutegia','Biblioteca de Bira','Bira’s library'],description:['Gramatika, artikuluak eta ipuinak, zure erritmoan.','Consulta gramática, artículos e historias a tu ritmo.','Explore grammar, articles and stories at your own pace.'],icon:BookOpen},
    {id:'bira-lab',title:['Ariketa-laborategia','Laboratorio de ejercicios','Exercise laboratory'],description:['Hitzak, esaldiak eta testuak landu.','Practica vocabulario, gramática y lectura.','Practise vocabulary, grammar and reading.'],icon:Sparkles},
    {id:'tailerra',title:['Praktika-tailerra','Taller de práctica','Practice studio'],description:['Landu aditzak eta deklinabidea.','Practica verbos y declinación.','Practise verbs and declension.'],icon:Sparkles},
  ];
  return <div className={layout+' max-w-practice'}>
    {placementOpen && onSelectLevel && (
      <Suspense fallback={null}>
        <LazyEuskaraPlacementQuiz
          open={placementOpen}
          supportLanguage={lang}
          soundEnabled={progress.soundEnabled}
          onApplyLevel={(lvl) => onSelectLevel(lvl)}
          onClose={() => setPlacementOpen(false)}
        />
      </Suspense>
    )}
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-wider text-[#0B636A]">Bira · Hitzen ibaia</p><h2 className="font-display text-2xl font-bold text-slate-900">{tr(lang,'Gaur Birarekin','Hoy con Bira','Today with Bira')}</h2></div>
      <div className="flex flex-wrap items-center gap-2">
        {onSelectLevel && (
          <button
            type="button"
            onClick={() => setPlacementOpen(true)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#CCE6E7] bg-white px-3 text-xs font-bold text-[#0B636A] transition-colors hover:border-[#0F7E86] hover:bg-[#F0FAFA] cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tr(lang,'Maila-proba','Prueba de orientación','Placement test')}</span>
          </button>
        )}
        <div role="group" aria-label={tr(lang,'Laguntza-hizkuntza','Idioma de ayuda','Support language')} className="flex rounded-xl border border-[#CCE6E7] bg-white p-1">
          {(['eu','es','en'] as const).map(l=><button key={l} type="button" aria-pressed={lang===l} onClick={()=>onSelectLanguage(l)} className={'min-h-10 rounded-lg px-3 text-xs font-bold '+(lang===l?'bg-[#0F7E86] text-white':'text-slate-600')}>{l==='eu'?'EU':l==='es'?'EU + ES':'EU + EN'}</button>)}
        </div>
      </div>
    </div>
    <MissionCard progress={progress} onNavigate={onNavigate}/>
    <div className="grid gap-3 sm:grid-cols-2 min-[100rem]:grid-cols-3">{links.map(({id,title,description,icon:Icon})=><button type="button" key={id} onClick={()=>onNavigate(id)} className={panel+' flex items-start gap-3 text-left hover:border-[#0F7E86]'}>
      <Icon className="h-5 w-5 shrink-0 text-[#0F7E86]" aria-hidden="true"/><span><span className="block font-bold text-slate-900">{copy(title,lang)}</span><span className="mt-1 block text-sm text-slate-600">{copy(description,lang)}</span></span>
    </button>)}</div>
    <BiraTutorPanel compact progress={progress} onNavigate={onNavigate}/>
    <BiraReadingEntry progress={progress} onNavigate={onNavigate}/>
    <BiraStoryEntry progress={progress} onNavigate={onNavigate}/>
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-bold text-slate-900">{tr(lang,'Esploratu munduak','Explora los mundos','Explore the worlds')}</h2><button className={secondary} type="button" onClick={()=>onNavigate('munduak')}><Map className="h-4 w-4"/>{tr(lang,'Mapa','Mapa','Map')}</button></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{EUSKARA_WORLDS.map(w=><button key={w.id} type="button" className="overflow-hidden rounded-2xl border border-[#CCE6E7] bg-white text-left shadow-sm hover:border-[#0F7E86]" onClick={()=>onOpenWorld(w.id)}><img className="aspect-[16/10] w-full object-cover" src={w.mapImage} alt=""/><span className="block p-3 text-sm font-bold text-slate-800">{tr(lang,w.nameEu,w.nameEs,w.nameEn)}</span></button>)}</div>
      <p className="text-xs text-slate-500">{tr(lang,'Jolasak libreki araka ditzakezu; ibilbidean ikasiko dugu urratsez urrats.','Puedes explorar los juegos libremente; el recorrido guía tu aprendizaje paso a paso.','Explore games freely; the learning path guides you step by step.')}</p>
    </section>
  </div>;
}
export function BiraPathView({progress,onNavigate}:{progress:EuskaraProgress;onNavigate:Navigation}){
  const lang=progress.supportLanguage;
  return <div className={layout+' max-w-practice'}>
    <header><h1 className="font-display text-2xl font-bold text-slate-900">{tr(lang,'Nire ibilbidea','Mi recorrido','My learning path')}</h1><p className="mt-2 text-sm text-slate-600">{tr(lang,'Birarekin egoera errealetan ikasiko dugu.','Aprende con Bira a través de situaciones reales.','Learn with Bira through real-life situations.')}</p></header>
    <MissionCard progress={progress} onNavigate={onNavigate}/>
    <section className={panel}><h2 className="font-display text-lg font-bold">{tr(lang,'Herriko gaiak','Temas del pueblo','Village topics')}</h2>
      <div className="mt-3 divide-y divide-slate-100">{BIRA_CURRICULUM[0].themes.map((theme,i)=>{
        const mission='missionId' in theme?BIRA_MISSIONS.find(m=>m.id===theme.missionId):undefined;
        const status=mission?missionStatus(stateOf(progress),mission.id):undefined;
        return <div key={theme.title[0]} className="flex items-center justify-between gap-3 py-3"><span className="flex items-center gap-3 text-sm font-medium"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F4F1] text-[#0B636A]">{i+1}</span>{copy(theme.title,lang)}</span>{mission&&status?.unlocked?<button type="button" className={secondary} aria-label={copy(theme.title,lang)+' — '+(status.complete?tr(lang,'Eginda','Realizada','Completed'):tr(lang,'Ireki','Abrir','Open'))} onClick={()=>onNavigate('abentura',mission.id)}>{status.complete?tr(lang,'Eginda','Realizada','Completed'):tr(lang,'Ireki','Abrir','Open')}</button>:<span className="text-xs text-slate-500">{mission?tr(lang,'Aurreko abentura amaitu','Termina la aventura anterior','Finish the previous adventure'):tr(lang,'Prestatzen','En preparación','In preparation')}</span>}</div>;
      })}</div>
    </section>
  </div>;
}
function GrammarCardContent({card,lang}:{card:GrammarCard;lang:SupportLanguage}){
  return <div className="space-y-3">
    <h3 className="text-lg font-bold text-slate-900">{copy(card.title,lang)}</h3>
    <p className="text-sm leading-relaxed text-slate-700">{copy(card.rule,lang)}</p>
    <div className="space-y-2 rounded-xl bg-[#EEF7F5] p-3">{card.examples.map(e=><div key={e.eu}><p lang="eu" className="font-semibold text-[#0B636A]">{e.eu}</p>{lang!=='eu'&&<p className="text-sm text-slate-600">{copy(e.translation,lang)}</p>}</div>)}</div>
    <p className="text-sm text-slate-600">{copy(card.contrast,lang)}</p>
  </div>;
}
export function BiraGrammarNotebook({progress,onNavigate,focusId,returnView='abentura',returnFocus}:{progress:EuskaraProgress;onNavigate:Navigation;focusId?:string;returnView?:EuskaraViewId;returnFocus?:string}){
  const lang=progress.supportLanguage,[query,setQuery]=useState(''),[onlyStudied,setOnlyStudied]=useState(false);
  const all=notebookCards(stateOf(progress));
  const [selectedCard,setSelectedCard]=useState(focusId&&all.some(c=>c.id===focusId)?focusId:undefined);
  const q=query.toLocaleLowerCase().trim();
  const cards=all.filter(card=>(!selectedCard||card.id===selectedCard)&&(!onlyStudied||card.studied)&&(!q||[...card.title,...card.category,...card.rule,...card.examples.map(e=>e.eu)].join(' ').toLocaleLowerCase().includes(q)));
  return <div className={layout+' max-w-5xl'}>
    <header><p className="text-xs font-bold uppercase tracking-wider text-[#0B636A]">Biraren koadernoa</p><h1 className="font-display text-2xl font-bold">{tr(lang,'Nire gramatika','Mi cuaderno de gramática','My grammar notebook')}</h1><p className="mt-2 text-sm text-slate-600">{tr(lang,'Abenturetan landutako gakoak hemen geratuko dira.','Las reglas trabajadas en las aventuras se quedan aquí para poder consultarlas cuando quieras.','Rules practised in adventures stay here for you to look up whenever you want.')}</p></header>
    <div className={panel+' space-y-3'}>
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-bold text-[#0B636A]">{all.filter(c=>c.studied).length} / {all.length} {tr(lang,'gako landuta','reglas trabajadas','rules studied')}</p><button className={secondary} type="button" onClick={()=>onNavigate('tailerra')}>{tr(lang,'Ireki gramatika-tailerra','Abrir taller de gramática','Open grammar lab')}</button></div>
      <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2"><Search className="h-4 w-4 text-slate-500"/><input className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr(lang,'Bilatu arau edo adibide bat','Buscar regla o ejemplo','Find a rule or example')} aria-label={tr(lang,'Bilatu','Buscar','Search')}/></label>
      <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={onlyStudied} onChange={e=>setOnlyStudied(e.target.checked)}/>{tr(lang,'Landutakoak bakarrik','Solo las trabajadas','Studied only')}</label>
    </div>
    {selectedCard&&<button type="button" className={secondary} onClick={()=>{setSelectedCard(undefined);setQuery('');setOnlyStudied(false);}}>{tr(lang,'Ikusi gramatika guztia','Ver toda la gramática','See all grammar')}</button>}
    {cards.length===0&&<p className={panel}>{tr(lang,'Ez dago emaitzarik.','No hay fichas que coincidan.','No matching cards.')}</p>}
    <div className={selectedCard?"grid gap-3":"grid gap-3 md:grid-cols-2"}>{cards.map(card=><article key={card.id} className={panel+' space-y-3'}><div className="flex items-center justify-between gap-2 text-xs"><span className="font-bold text-[#0B636A]">{copy(card.category,lang)}</span><span className="text-slate-500">{card.studied?tr(lang,'Landuta','Trabajada','Studied'):tr(lang,'Ikusteko','Por descubrir','To discover')}</span></div>{selectedCard?<BiraGrammarDeepStudy card={card} lang={lang} onNavigate={onNavigate}/>:<><GrammarCardContent card={card} lang={lang}/><button type="button" className={secondary} onClick={()=>{setSelectedCard(card.id);setQuery('');setOnlyStudied(false);window.scrollTo({top:0,behavior: scrollBehavior()});}}>{tr(lang,'Sakondu','Profundizar','Study in depth')}</button></>}{BIRA_TOPICS.find(t=>t.cardId===card.id)&&<button className={secondary} type="button" onClick={()=>onNavigate('bira-praktika',BIRA_TOPICS.find(t=>t.cardId===card.id)!.id)}>{tr(lang,'Praktikatu araua','Practicar esta regla','Practise this rule')}</button>}{[...BIRA_TOPICS,...FOREST_TOPICS,...PLAZA_TOPICS,...SUMMIT_TOPICS].find(t=>t.cardId===card.id)&&<button className={secondary} type="button" onClick={()=>onNavigate('bira-lab','topic:'+([...BIRA_TOPICS,...FOREST_TOPICS,...PLAZA_TOPICS,...SUMMIT_TOPICS].find(t=>t.cardId===card.id)!.id))}>{tr(lang,'Ariketa-laborategia','Ejercicios de esta regla','Exercises for this rule')}</button>}{BIRA_MISSIONS.slice(1).filter(m=>m.steps.some(s=>s.kind==='grammar'&&s.cardId===card.id)&&missionStatus(stateOf(progress),m.id).unlocked).map(m=><button key={m.id} className={secondary} type="button" onClick={()=>onNavigate('abentura',m.id)}>{tr(lang,'Abentura','Aventura','Adventure')}: {copy(m.title,lang)}</button>)}</article>)}</div>
    <button className={secondary} type="button" onClick={()=>onNavigate(returnView,returnFocus)}><ArrowLeft className="h-4 w-4"/>{returnView==='abentura'?tr(lang,'Itzuli abenturara','Volver a la aventura','Return to adventure'):tr(lang,'Itzuli','Volver','Back')}</button>
  </div>;
}
function AdventurePhases({step,lang}:{step:BiraStep;lang:SupportLanguage}){
  const active=BIRA_PHASES.findIndex(p=>p.id===step.phase);
  return <ol aria-label={tr(lang,'Abenturaren atalak','Fases de la aventura','Adventure phases')} className="grid grid-cols-3 gap-1.5">
    {BIRA_PHASES.map((phase,i)=><li key={phase.id} aria-current={i===active?'step':undefined} className={'min-w-0 rounded-lg border px-2 py-2 text-center text-xs font-semibold '+(i===active?'border-[#0F7E86] bg-[#0F7E86] text-white':i<active?'border-[#B8DAD0] bg-[#E8F4F1] text-[#0B636A]':'border-slate-200 bg-white text-slate-500')}>
      <span className="flex items-center justify-center gap-1">{i<active?<CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true"/>:null}{copy(phase.title,lang)}</span>
    </li>)}
  </ol>;
}
function StoryDialogue({story,lang}:{story:DialogueLine[];lang:SupportLanguage}){
  const [translated,setTranslated]=useState(false);
  return <div className="space-y-3">
    {coast&&<img src={coast.mapImage} alt="" className="aspect-[16/7] w-full rounded-xl object-cover" />}
    <div className="space-y-3 rounded-xl bg-[#F0F7F6] p-3 sm:p-4">
      {story.map((line,i)=><div key={i} className={'flex items-start gap-2 '+(line.speaker==='Bira'?'':'justify-end')}>
        {line.speaker==='Bira'&&<EuskaraCompanionAvatar companionId="lur" size="xs"/>}
        <div className={'max-w-[85%] rounded-2xl border px-3 py-2.5 '+(line.speaker==='Bira'?'border-[#CCE6E7] bg-white':'border-[#D1E8E2] bg-[#DFEFE9]')}>
          <p className="mb-1 text-[11px] font-bold text-[#0B636A]">{line.speaker}</p>
          <p lang="eu" className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">{line.eu}</p>
          {translated&&lang!=='eu'&&<p lang={lang} className="mt-1 text-xs leading-relaxed text-slate-600">{copy(line.translation,lang)}</p>}
        </div>
      </div>)}
      {lang!=='eu'&&<button type="button" className={secondary+' w-full sm:w-auto'} aria-expanded={translated} onClick={()=>setTranslated(v=>!v)}>{translated?tr(lang,'Ezkutatu itzulpena','Ocultar traducción','Hide translation'):tr(lang,'Ikusi itzulpena','Ver traducción','Show translation')}</button>}
    </div>
  </div>;
}

type QuestionStep=Extract<BiraStep,{kind:'choice'|'write'|'listen'}>;
function QuestionActivity({step,evidence,helpConsulted,lang,onSubmit,onContinue,transcriptRevealed,onRevealTranscript}:{step:QuestionStep;evidence?:StepEvidence;helpConsulted:boolean;lang:SupportLanguage;onSubmit:(value:string,mode:EvidenceMode)=>void;onContinue:()=>void;transcriptRevealed:boolean;onRevealTranscript:()=>void}){
  const [answer,setAnswer]=useState(''),[transcript,setTranscript]=useState(transcriptRevealed||evidence?.mode==='reading'),[heard,setHeard]=useState(false),[playing,setPlaying]=useState(false),[audioError,setAudioError]=useState(false),[audioSource,setAudioSource]=useState<AudioSource|null>(null);
  useEffect(()=>{
    if(step.kind!=='listen'||typeof window==='undefined')return;
    const update=()=>setAudioSource(basqueAudioSource(step.audioText));
    update();
    const synth='speechSynthesis' in window?window.speechSynthesis:undefined;
    synth?.addEventListener('voiceschanged',update);
    return ()=>{synth?.removeEventListener('voiceschanged',update);stopBasqueSpeech();};
  },[step]);
  const play=()=>{
    if(step.kind!=='listen')return;
    setPlaying(true);setAudioError(false);
    playBasqueAudio(step.audioText,result=>{
      setPlaying(false);
      if(result==='completed')setHeard(true);
      else setAudioError(true);
    });
  };
  const passed=evidence?.passed===true;
  const canAnswer=step.kind!=='listen'||heard||transcript;
  const mode:EvidenceMode=step.kind==='listen'?(transcript||evidence?.mode==='reading'?'reading':'listening'):step.kind==='write'?'recall':step.reading?'reading':'recognition';
  const feedback=evidence?(passed?tr(lang,'Oso ondo!','¡Muy bien!','Well done!'):tr(lang,'Saiatu berriro.','Inténtalo otra vez.','Try again.')):null;
  return <div className="space-y-4">
    <p className={activity.prompt}>{copy(step.prompt,lang)}</p>
    {step.kind==='choice'&&step.reading?<div aria-label={tr(lang,'Irakurgaia','Texto de lectura','Reading passage')} lang="eu" className="space-y-3 rounded-xl bg-[#F0F7F6] p-4 text-base leading-relaxed">{step.reading.paragraphs.map((p,i)=><p key={i} className={passed&&p===step.reading?.evidence?'rounded-lg bg-white p-2 ring-2 ring-[#0F7E86]':''}>{p}</p>)}</div>:<p lang="eu" className="rounded-xl bg-[#E8F4F1] p-4 text-xl font-bold text-[#0B636A]">{step.sentence}</p>}
    {step.kind==='listen'&&!passed&&<div className="space-y-2 rounded-xl border border-[#CCE6E7] p-3">
      <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={play} disabled={!audioSource||playing}><Headphones className="h-4 w-4"/>{playing?tr(lang,'Entzuten…','Reproduciendo…','Playing…'):tr(lang,'Entzun','Escuchar','Listen')}</button><button type="button" className={secondary} onClick={()=>{stopBasqueSpeech();setPlaying(false);setTranscript(true);onRevealTranscript();}}>{tr(lang,'Irakurri ordez','Leer en su lugar','Read instead')}</button></div>
      {audioSource&&<p data-testid="bira-audio-source" className="text-xs text-slate-600 dark:text-slate-300">{audioSource==='recording'?tr(lang,'Berrikusitako grabazioa','Grabación revisada','Reviewed recording'):tr(lang,'Nabigatzaileko euskarazko ahots sintetikoa','Voz sintética vasca del navegador','Browser Basque synthetic voice')}</p>}
      {(!audioSource||audioError)&&<ActivityHint>{tr(lang,'Ez dago euskarazko audiorik erabilgarri edo erreprodukzioak huts egin du. Saiatu berriro edo irakurri testua; irakurketa ez da entzumen gisa zenbatuko.','No hay audio vasco disponible o la reproducción ha fallado. Puedes reintentar o leer el texto; la lectura no contará como comprensión oral.','Basque audio is unavailable or playback failed. Retry or read the text; reading will not count as listening evidence.')}</ActivityHint>}
      {transcript&&<p lang="eu" className="font-semibold text-[#0B636A]">{step.audioText}</p>}
    </div>}
    {!passed&&<form data-activity-ui="answer" className="space-y-3" onSubmit={e=>{e.preventDefault();if(answer.trim()&&canAnswer){onSubmit(answer,mode);setAnswer('');}}}>
      {step.kind==='write'?<label className="block text-sm font-semibold text-slate-700">{tr(lang,'Zure erantzuna','Tu respuesta','Your answer')}<input lang="eu" autoComplete="off" maxLength={120} className={activity.input+' mt-2 text-lg'} value={answer} onChange={e=>setAnswer(e.target.value)} autoCorrect="off" spellCheck={false} autoCapitalize="none" /></label>:<fieldset disabled={!canAnswer} className="grid gap-2"><legend className="sr-only">{tr(lang,'Aukeratu erantzuna','Elige la respuesta','Choose an answer')}</legend>{step.options.map(option=><label key={option} className={activity.choice+' flex min-h-12 cursor-pointer items-center gap-3 border p-3 text-sm font-semibold focus-within:ring-2 focus-within:ring-[#0B636A] '+(answer===option?'border-[#0B636A] bg-[#E8F4F1] dark:bg-[#122427]':'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900')}><input name={step.id} type="radio" checked={answer===option} onChange={()=>setAnswer(option)} value={option}/><span lang="eu">{option}</span></label>)}</fieldset>}
      <button type="submit" className={primary} disabled={!answer.trim()||!canAnswer}>{tr(lang,'Egiaztatu','Comprobar','Check')}</button>
    </form>}
    {feedback&&<ActivityFeedback outcome={passed?(helpConsulted||(evidence?.attempts??0)>1?'assisted':'correct'):'retry'} title={feedback}
      detail={passed?<>{helpConsulted&&<span className="block">{tr(lang,'Koadernoa kontsultatuta','Consulta del cuaderno registrada','Notebook consultation recorded')}</span>}{(evidence?.attempts??0)>1&&<span className="block">{tr(lang,'Berriro saiatuta','Tras un reintento','After a retry')}</span>}{step.kind==='listen'&&evidence?.mode==='reading'&&<span className="block">{tr(lang,'Irakurmena, ez entzumena','Lectura, no escucha','Reading, not listening')}</span>}</>:undefined}
      action={passed?<button type="button" className={primary} onClick={onContinue}>{tr(lang,'Jarraitu','Continuar','Continue')} <ArrowRight className="h-4 w-4" aria-hidden="true"/></button>:undefined}>
      <p>{copy(!passed&&(evidence?.attempts??0)===1?step.hint:step.feedback,lang)}</p>
    </ActivityFeedback>}
  </div>;
}
export function BiraAdventureView({progress,onNavigate,onChange,missionId}:{progress:EuskaraProgress;onNavigate:Navigation;onChange:(state:BiraLearningState)=>void;missionId?:string}){
  const raw=stateOf(progress),m=BIRA_MISSIONS.find(m=>m.id===missionId)??recommendedBiraAction(raw).mission;
  const lang=progress.supportLanguage,status=missionStatus(raw,m.id),step=status.current;
  const headingRef=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{window.scrollTo({top:0,behavior:'auto'});headingRef.current?.focus({preventScroll:true});return ()=>stopBasqueSpeech();},[m.id,status.index]);
  const next=()=>{if(step)onChange(advanceBiraStep(raw,m.id,step.id));};
  if(!status.unlocked)return <div className={layout+' max-w-5xl'}><section className={panel}><h1 className="font-display text-xl font-bold">{copy(m.title,lang)}</h1><p className="my-3 text-sm">{tr(lang,'Aurreko abentura amaitu lehenik.','Termina primero la aventura anterior.','Finish the previous adventure first.')}</p><button className={secondary} onClick={()=>onNavigate('ibilbidea')}>{tr(lang,'Ibilbidea','Mi recorrido','My path')}</button></section></div>;
  if(status.complete){
    const following=BIRA_MISSIONS[BIRA_MISSIONS.findIndex(x=>x.id===m.id)+1];
    const summary=missionSummary(raw,m.id), recall=guidedRecallEvidence(raw,m.id), review=biraReviewStatus(raw,m.id);
    return <div className={layout+' max-w-5xl'}><ActivitySurface subject="euskara" kind="result" className="space-y-4">
      <CheckCircle2 className="h-10 w-10 text-[#0F7E86]"/>
      <h1 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tr(lang,'Zorionak!','¡Misión realizada!','Mission completed!')}</h1>
      <p className="text-slate-700">{m.id===FIRST_BIRA_MISSION.id?tr(lang,'Agurrak eta aurkezpenak landu dituzu.','Has practicado los saludos, las presentaciones y las preguntas sobre otras personas.','You practised greetings, introductions and questions about other people.'):copy(m.title,lang)+' · '+copy(m.goal,lang)}</p>
      <ActivityMetrics subject="euskara" metrics={[
        {label:tr(lang,'Ariketa zuzenduta','Ejercicios resueltos','Exercises solved'),value:`${summary.correct}/${summary.questions}`,kind:'evidence'},
        {label:tr(lang,'Lehen saiakeran','Al primer intento','First attempt'),value:`${summary.firstCorrect}/${summary.questions}`,kind:'evidence'},
      ]}/>
      <p className="text-sm text-slate-600">{tr(lang,'Idatzizko lehen saiakerak, koadernoa erabili dela erregistratu gabe:','Respuestas escritas correctas al primer intento, sin consulta del cuaderno registrada:','Written first-attempt successes without a recorded notebook visit:')} {recall.firstTryWithoutNotebook}/{recall.total}.</p>
      {m.steps.some(s=>s.kind==='speak')&&<p className="text-sm text-slate-600">{tr(lang,'Ahozkoa norberaren praktika izan da.','La actividad oral es práctica personal, sin evaluación automática.','Speaking was self-practice, not automatically assessed.')}</p>}
      {m.steps.some(s=>s.kind==='listen')&&!summary.listeningFirstAttempt&&<p className="text-sm text-slate-600">{tr(lang,'Ez da lehen saiakerako entzumen-ebidentziarik jaso.','No se registró un acierto auditivo al primer intento.','No first-attempt listening success was recorded.')}</p>}
      <div className="flex flex-wrap gap-2"><button className={primary} type="button" onClick={()=>onNavigate('gramatika')}><BookOpen className="h-4 w-4"/>{tr(lang,'Nire gramatika','Consultar mi gramática','My grammar notebook')}</button><button className={secondary} type="button" onClick={()=>onNavigate('ibilbidea')}>{tr(lang,'Nire ibilbidea','Mi recorrido','My path')}</button></div>
      <section className="rounded-xl border border-[#CCE6E7] p-4 space-y-2">
        <h2 className="font-bold text-slate-900">{tr(lang,'Gogoratu','Repasar','Review')}</h2>
        {review.available||review.complete?<button type="button" className={primary} onClick={()=>onNavigate('gogoratu',m.id)}>{review.complete?tr(lang,'Ikusi errepasoa','Ver repaso','See review'):tr(lang,'Hasi errepasoa','Empezar repaso','Start review')}</button>:<p className="text-sm text-slate-600">{tr(lang,'Bihar berriro landuko ditugu egoera berriak.','Mañana podrás repasar con situaciones nuevas.','Tomorrow you can review with new situations.')}</p>}
      </section>
      {m.id===FIRST_BIRA_MISSION.id?<><BiraReadingEntry progress={progress} onNavigate={onNavigate}/><BiraStoryEntry progress={progress} onNavigate={onNavigate}/></>:<section className="rounded-xl border border-[#CCE6E7] p-4 space-y-3"><h2 className="font-bold">{tr(lang,'Irakurgaiak eta zuzenketak','Lecturas y correcciones','Readings and corrections')}</h2>{m.steps.filter((s):s is Extract<BiraStep,{kind:'choice'}>=>s.kind==='choice'&&!!s.reading).map(s=><details key={s.id} className="rounded-xl bg-[#F0F7F6] p-3"><summary className="cursor-pointer font-semibold">{copy(s.title,lang)}</summary><div className="space-y-2 pt-3" lang="eu">{s.reading!.paragraphs.map((p,i)=><p key={i} className={p===s.reading!.evidence?'font-semibold text-[#0B636A]':''}>{p}</p>)}<p className="text-sm">{copy(s.prompt,lang)} — {s.correct}</p></div></details>)}</section>}
      {m.id!==FIRST_BIRA_MISSION.id&&<details className="rounded-xl border border-[#CCE6E7] p-4"><summary className="cursor-pointer font-bold">{tr(lang,'Ariketen berrikuspena','Revisar ejercicios','Review exercises')}</summary><div className="mt-3 space-y-3">{m.steps.filter(isQuestion).map(s=><article key={s.id} className="rounded-lg bg-[#F0F7F6] p-3"><h3 className="text-sm font-bold">{copy(s.title,lang)}</h3><p className="text-xs text-slate-600">{status.records.find(r=>r.stepId===s.id)?.firstCorrect?tr(lang,'Lehen saiakeran zuzen','Correcto al primer intento','Correct on first attempt'):tr(lang,'Berrikusteko','Para repasar','Review this')}</p>{s.sentence&&<p className="mt-1 text-sm" lang="eu">{s.sentence}</p>}<p className="font-semibold text-[#0B636A]" lang="eu">{s.correct}</p><p className="text-sm">{copy(s.feedback,lang)}</p>{s.cardId&&<button className={secondary+' mt-2'} type="button" onClick={()=>onNavigate('gramatika',s.cardId)}>{tr(lang,'Ikusi araua','Consultar regla','Look up rule')}</button>}</article>)}</div></details>}
      <BiraTutorPanel compact progress={progress} onNavigate={onNavigate}/>
      {following?<button className={primary} type="button" onClick={()=>onNavigate('abentura',following.id)}>{tr(lang,'Hurrengo abentura','Siguiente aventura','Next adventure')}: {copy(following.title,lang)}<ArrowRight className="h-4 w-4"/></button>:<p className="text-xs text-slate-500">{tr(lang,'Hurrengo abentura prestatzen ari gara.','La siguiente aventura está en preparación. Puedes seguir practicando en los mundos y el taller.','The next adventure is in preparation. Keep practising in the worlds and lab.')}</p>}
    </ActivitySurface></div>;
  }
  if(!step)return null;
  const card=step.kind==='grammar'?BIRA_GRAMMAR.find(c=>c.id===step.cardId):undefined;
  return <div className={layout+' max-w-3xl'}>
    <div className="flex items-center justify-between gap-3"><button type="button" className={secondary} onClick={()=>onNavigate('ibilbidea')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Ibilbidea','Recorrido','Path')}</button></div>
    <ActivityProgress subject="euskara" label={tr(lang,'Abenturaren aurrerapena','Avance de la aventura','Adventure progress')} completed={status.index} total={m.steps.length} detail={`${status.index+1} / ${m.steps.length}`}/>
    <AdventurePhases step={step} lang={lang}/>
    <ActivitySurface subject="euskara" className="space-y-4"><div className="flex items-center gap-3"><EuskaraCompanionAvatar companionId="lur" accessory="ninguno" size="sm"/><div><p className="text-xs font-bold uppercase text-[#0B636A]">{copy(m.title,lang)}</p><h1 ref={headingRef} tabIndex={-1} className="font-display text-xl font-bold text-slate-900 outline-none">{copy(step.title,lang)}</h1></div></div>
      {step.kind==='learn'&&<><p className="text-sm text-slate-700">{copy(step.help,lang)}</p><StoryDialogue story={step.story} lang={lang}/><div className="grid gap-2 sm:grid-cols-2">{step.vocab.map(v=><div key={v.eu} className="rounded-xl border border-slate-200 p-3"><p lang="eu" className="font-bold">{v.eu}</p><p className="text-sm text-slate-600">{copy(v.gloss,lang)}</p></div>)}</div></>}
      {step.kind==='grammar'&&card&&<><GrammarCardContent card={card} lang={lang}/><p className="text-xs text-[#0B636A]">{tr(lang,'Gako hau zure koadernoan gordeko da.','Esta regla quedará guardada en tu cuaderno.','This rule will be saved in your notebook.')}</p></>}
      {step.kind==='speak'&&<><p className="flex items-center gap-2 text-sm text-slate-700"><Mic className="h-5 w-5 shrink-0 text-[#0B636A]"/>{copy(step.prompt,lang)}</p><p lang="eu" className="rounded-xl bg-[#E8F4F1] p-4 text-xl font-bold text-[#0B636A]">{step.model}</p></>}
      {isQuestion(step)?<QuestionActivity key={step.id} step={step} evidence={status.currentEvidence} helpConsulted={raw?.missions[m.id]?.helpStepIds?.includes(step.id)??false} lang={lang} onSubmit={(value,mode)=>onChange(submitBiraAnswer(raw,m.id,step.id,value,mode))} onContinue={next} transcriptRevealed={biraTranscriptRevealed(raw,m.id,step.id)} onRevealTranscript={()=>onChange(markBiraTranscript(raw,m.id))}/>:<button className={primary} type="button" onClick={next}>{step.kind==='speak'?tr(lang,'Amaitu ahozko praktika','Terminar práctica oral','Finish speaking practice'):tr(lang,'Jarraitu','Continuar','Continue')}<ArrowRight className="h-4 w-4"/></button>}
      {isQuestion(step)&&status.currentEvidence?.passed===false&&(step.cardId??getBiraTopic(TOPIC_BY_STEP[step.id])?.cardId)&&<button type="button" className={secondary} onClick={()=>onNavigate('gramatika',step.cardId??getBiraTopic(TOPIC_BY_STEP[step.id])?.cardId)}><Lightbulb className="h-4 w-4"/>{tr(lang,'Ikusi arau hau','Consultar esta regla','Look up this rule')}</button>}
    </ActivitySurface>
    <button className={secondary} type="button" onClick={()=>onNavigate('gramatika')}><BookOpen className="h-4 w-4"/>{tr(lang,'Kontsultatu nire gramatika','Consultar mi gramática','Look up my grammar')}</button>
    <p className="text-center text-xs text-slate-500">{tr(lang,'Aurrerapena gailu honetan gordetzen da.','Tu avance se guarda en este dispositivo.','Your progress is saved on this device.')}</p>
  </div>;
}

/** Delayed transfer is separate from the guided mission score. */
export function BiraReviewView({progress,onNavigate,onChange,missionId}:{progress:EuskaraProgress;onNavigate:Navigation;onChange:(state:BiraLearningState)=>void;missionId?:string}){
  const lang=progress.supportLanguage, raw=stateOf(progress),m=BIRA_MISSIONS.find(m=>m.id===missionId)??recommendedBiraAction(raw).mission, review=biraReviewStatus(raw,m.id);
  const [answer,setAnswer]=useState('');
  const item=review.current,helpIds=biraReviewHelpIds(raw,m.id);
  return <div className={layout+' max-w-5xl'}>
    <button className={secondary} type="button" onClick={()=>onNavigate('abentura',m.id)}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Itzuli','Volver','Back')}</button>
    <section className={panel+' space-y-4'}>
      <h1 className="font-display text-2xl font-bold">{tr(lang,'Gogoratu Birarekin','Repasa con Bira','Review with Bira')}</h1>
      <p className="text-sm text-slate-600">{tr(lang,'Egoera berriak: saiatu gogoratzen. Lehen erantzuna gordeko da.','Situaciones nuevas: intenta recordar. Se conserva solo la primera respuesta de cada reto, no el texto escrito.','New situations: try to remember. Only the first result of each task is kept, not your written text.')}</p>
      {item&&<p role="status" className="text-sm text-[#0B636A]">{tr(lang,'Erantzunak amaieran ikusiko dituzu.','Verás las correcciones al terminar los tres retos.','You will see corrections after finishing the three tasks.')}</p>}
      {review.complete?<div className="space-y-4">
        <ActivityMetrics subject="euskara" metrics={[{label:tr(lang,'Errepasoaren emaitza','Resultado del repaso','Review result'),value:`${review.records.filter(x=>x.correct).length}/${review.items.length} ${tr(lang,'zuzen','aciertos','correct')}`,kind:'evidence'}]}/>
        <p className="text-sm text-slate-600">{tr(lang,'Errepaso bakarra da, ez mailaren egiaztagiria.','Es una comprobación puntual de recuerdo, no una acreditación de nivel.','This is a single recall check, not a proficiency certificate.')}</p>
        <div className="space-y-2">{review.items.map((task,i)=>{const correct=review.records[i]?.correct;return <article key={task.id} className={'rounded-xl border p-3 '+(correct?'border-[#B8DAD0] bg-[#F0F7F6]':'border-amber-200 bg-amber-50')}>
          <p className="text-xs font-bold">{correct?tr(lang,'Ongi','Correcto','Correct'):tr(lang,'Berrikusi','Para repasar','Review this')}{helpIds.includes(task.id)?' · '+tr(lang,'Laguntza erregistratuta','Consulta registrada','Help recorded'):''}</p>
          <p className="mt-1 text-sm font-semibold">{copy(task.prompt,lang)}</p><p lang="eu" className="mt-2 text-lg font-bold text-[#0B636A]">{task.correct}</p><p className="text-sm text-slate-600">{copy(task.feedback,lang)}</p>{!correct&&(task.cardId??getBiraTopic(TOPIC_BY_STEP[task.id])?.cardId)&&<button type="button" className={secondary+' mt-2'} onClick={()=>onNavigate('gramatika',task.cardId??getBiraTopic(TOPIC_BY_STEP[task.id])?.cardId)}>{tr(lang,'Ikusi arau hau','Consultar esta regla','Look up this rule')}</button>}
        </article>;})}</div>
        <button className={secondary} type="button" onClick={()=>onNavigate('gramatika')}>{tr(lang,'Nire gramatika','Mi gramática','My grammar')}</button>
        <BiraTutorPanel compact progress={progress} onNavigate={onNavigate}/>
      </div>:item?<form className="space-y-3" onSubmit={e=>{e.preventDefault();if(answer.trim()){onChange(submitBiraReview(raw,m.id,item.id,answer));setAnswer('');}}}>
        <ActivityProgress subject="euskara" label={tr(lang,'Errepasoa','Repaso','Review')} completed={review.records.length} total={review.items.length} detail={`${review.records.length+1}/${review.items.length}`}/>
        <p className="text-sm">{copy(item.prompt,lang)}</p><p lang="eu" className="rounded-xl bg-[#F0F7F6] p-4 text-xl font-bold">{item.sentence}</p>
        <label className="block text-sm font-semibold">{tr(lang,'Zure erantzuna','Tu respuesta','Your answer')}<input lang="eu" className={activity.input+' mt-2 text-lg'} maxLength={120} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" value={answer} onChange={e=>setAnswer(e.target.value)}/></label>
        <button className={primary} type="submit" disabled={!answer.trim()}>{tr(lang,'Gorde erantzuna','Comprobar','Check')}</button>
      </form>:<p>{tr(lang,'Errepasoa hurrengo egunean irekitzen da, abentura amaitu ondoren.','El repaso se abre al día siguiente de finalizar la aventura.','The review opens on the day after completing the adventure.')}</p>}
    </section>
  </div>;
}
