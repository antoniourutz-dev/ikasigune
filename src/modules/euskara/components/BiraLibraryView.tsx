import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Book, BookOpen, LibraryBig, Newspaper, Search } from 'lucide-react';
import { BIRA_GRAMMAR, copy, type Copy } from '../data/biraCurriculum';
import { LIBRARY_TOPICS, isAllowedPressUrl } from '../data/biraLibrary';
import { grammarMatches, grammarSection, GRAMMAR_SECTIONS, LIBRARY_PAGE_SIZE, libraryReadings, readingLength, readingMatches, readingWordCount, type LibraryEntry } from '../logic/biraLibrary';
import type { BiraNavigation } from './BiraEnrichmentViews';
import type { EuskaraProgress, SupportLanguage } from '../types';

const tr=(lang:SupportLanguage,eu:string,es:string,en:string)=>copy([eu,es,en],lang);
const panel='rounded-2xl border border-[#CCE6E7] bg-white p-4 shadow-sm sm:p-6';
const secondary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#CCE6E7] bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-[#0F7E86] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86] disabled:opacity-40';
const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F7E86] px-4 py-2 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0B636A]';
type Section='grammar'|'articles'|'stories';
const sections:{id:Section;title:Copy;icon:typeof BookOpen}[]=[
 {id:'grammar',title:['Gramatika','Gramática','Grammar'],icon:BookOpen},
 {id:'articles',title:['Artikuluak','Artículos','Articles'],icon:Newspaper},
 {id:'stories',title:['Ipuinak','Historias','Stories'],icon:Book}
];
const isStory=(r:LibraryEntry)=>r.kind==='story'||r.kind==='adventure';
const genre=(r:LibraryEntry,lang:SupportLanguage)=>r.kind==='story'?tr(lang,'Kapitulua','Capítulo','Chapter'):r.kind==='adventure'?tr(lang,'Abenturako testua','Lectura de aventura','Adventure reading'):r.kind==='adapted'?tr(lang,'Prentsako gai batean oinarritutako testu originala','Texto original inspirado en un tema de prensa','Original text inspired by a press topic'):r.kind==='external'?tr(lang,'Jatorrizko artikulua','Artículo original','Original article'):r.kind==='licensed'?tr(lang,'Baimendutako artikulua','Artículo autorizado','Licensed article'):tr(lang,'Testu originala','Texto original','Original text');
function LibraryReader({entry,lang,onNavigate}:{entry:LibraryEntry;lang:SupportLanguage;onNavigate:BiraNavigation}){
 const [font,setFont]=useState(18),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus();},[entry.id]);
 const cards=entry.grammarIds.map(id=>BIRA_GRAMMAR.find(g=>g.id===id)).filter((g):g is NonNullable<typeof g>=>!!g);
 return <article className={panel+' space-y-5'}>
  <button type="button" className={secondary} onClick={()=>onNavigate('bira-liburutegia',isStory(entry)?'stories':'articles')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Itzuli zerrendara','Volver a la lista','Back to list')}</button>
  <div className="space-y-2 border-b border-[#CCE6E7] pb-4">
   <p className="text-xs font-semibold text-[#0B636A]">{genre(entry,lang)}{entry.sequence?' · '+entry.sequence:''}</p>
   <h2 tabIndex={-1} ref={heading} className="font-display break-words text-2xl font-bold text-slate-900 sm:text-3xl">{copy(entry.title,lang)}</h2>
   {lang!=='eu'&&<p lang="eu" className="font-medium text-[#0B636A]">{entry.title[0]}</p>}
   <p className="text-sm leading-relaxed text-slate-600">{copy(entry.summary,lang)}</p>
   <div className="flex flex-wrap items-center justify-between gap-2">
    <p className="text-xs text-slate-500">{readingLength(entry,lang)}{readingWordCount(entry)>0?' · '+readingWordCount(entry)+' '+tr(lang,'hitz','palabras','words'):''}</p>
    <div role="group" aria-label={tr(lang,'Letra-tamaina','Tamaño de letra','Font size')} className="flex items-center gap-1">
     <button type="button" className={secondary} aria-label={tr(lang,'Txikitu letra','Reducir letra','Decrease font')} disabled={font<=16} onClick={()=>setFont(x=>x-2)}>A−</button>
     <button type="button" className={secondary} aria-label={tr(lang,'Handitu letra','Aumentar letra','Increase font')} disabled={font>=24} onClick={()=>setFont(x=>x+2)}>A+</button>
    </div>
   </div>
  </div>
  <div lang="eu" style={{fontSize:font}} className="mx-auto max-w-[65ch] space-y-5 break-words leading-[1.85] text-slate-800">{entry.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>
  {isAllowedPressUrl(entry.sourceUrl)&&<div className="rounded-xl border border-slate-200 p-3">
    <a className="font-semibold text-[#0B636A] underline underline-offset-2" href={entry.sourceUrl} target="_blank" rel="noopener noreferrer">{entry.sourceLabel??tr(lang,'Irakurri jatorrizko iturrian','Leer en la fuente original','Read at the original source')}</a>
    <p className="mt-1 text-xs text-slate-500">{tr(lang,'IkasiGunetik kanpoko webgunea irekitzen du.','Abre una web externa a IkasiGune.','Opens a site outside IkasiGune.')}</p>
  </div>}
  {entry.glosses.length>0&&<section className="rounded-xl bg-[#EEF7F5] p-4"><h3 className="mb-3 font-display font-bold">{tr(lang,'Hitz gakoak','Palabras clave','Key words')}</h3>
   <dl className="space-y-3">{entry.glosses.map(g=><div key={g.word} className="break-words"><dt lang="eu" className="font-semibold text-[#0B636A]">{g.word}</dt><dd className="text-sm text-slate-700">{copy(g.meaning,lang)}</dd></div>)}</dl>
  </section>}
  {cards.length>0&&<section className="space-y-2"><h3 className="font-display font-bold">{tr(lang,'Testuko gramatika','Gramática del texto','Grammar in the text')}</h3><div className="flex flex-wrap gap-2">{cards.map(c=><button key={c.id} type="button" className={secondary+' text-left'} onClick={()=>onNavigate('gramatika',c.id)}>{copy(c.title,lang)}<ArrowRight className="h-4 w-4 shrink-0"/></button>)}</div></section>}
 </article>;
}
export function BiraLibraryView({progress,onNavigate,focusId}:{progress:EuskaraProgress;onNavigate:BiraNavigation;focusId?:string}){
 const lang=progress.supportLanguage;
 const entries=libraryReadings();
 const selected=focusId?.startsWith('reading:')?entries.find(e=>e.id===focusId.slice(8)):undefined;
 const section:Section=selected?(isStory(selected)?'stories':'articles'):focusId==='articles'||focusId==='stories'?focusId:'grammar';
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[limit,setLimit]=useState(LIBRARY_PAGE_SIZE);
 const grammars=grammarMatches(query);
 const categories=GRAMMAR_SECTIONS.map(s=>({...s,count:BIRA_GRAMMAR.filter(g=>grammarSection(g)===s.id).length})).filter(s=>s.count>0);
 const grammarResults=grammars.filter(g=>category==='all'||grammarSection(g)===category);
 const articles=entries.filter(e=>!isStory(e)),stories=entries.filter(isStory);
 const list=(section==='stories'?stories:articles).filter(e=>readingMatches(e,query)&&(category==='all'||e.topic===category));
 return <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 pb-24 sm:px-6 md:pb-12">
  <header className="rounded-2xl bg-[#E8F4F1] p-5 sm:p-6">
   <div className="flex items-start gap-3"><LibraryBig aria-hidden="true" className="mt-1 h-8 w-8 shrink-0 text-[#0F7E86]"/>
    <div><p className="text-xs font-bold uppercase tracking-wider text-[#0B636A]">Biraren liburutegia</p><h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">{tr(lang,'Biraren liburutegia','Biblioteca de Bira','Bira’s library')}</h1><p className="mt-2 text-sm leading-relaxed text-slate-700">{tr(lang,'Kontsultatu, irakurri eta ezagutu zure erritmoan.','Consulta, lee y descubre a tu ritmo, sin tener que completar ninguna aventura.','Look things up, read and discover at your own pace, without completing an adventure.')}</p></div>
   </div>
  </header>
  <nav aria-label={tr(lang,'Liburutegiko atalak','Secciones de la biblioteca','Library sections')} className="grid grid-cols-3 gap-2">
   {sections.map(({id,title,icon:Icon})=><button key={id} type="button" aria-current={section===id?'page':undefined} onClick={()=>onNavigate('bira-liburutegia',id)} className={'flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center text-xs font-bold sm:flex-row sm:gap-2 sm:px-3 sm:text-sm '+(section===id?'border-[#0F7E86] bg-[#0F7E86] text-white':'border-[#CCE6E7] bg-white text-slate-700')}><Icon aria-hidden="true" className="h-4 w-4 shrink-0"/><span>{copy(title,lang)}</span></button>)}
  </nav>
  {selected?<LibraryReader entry={selected} lang={lang} onNavigate={onNavigate}/>:<>
   <div className={panel+' space-y-3'}>
    <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2"><Search aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500"/><input className="min-w-0 flex-1 bg-transparent text-base outline-none" value={query} onChange={e=>{setQuery(e.target.value);setLimit(LIBRARY_PAGE_SIZE);}} placeholder={tr(lang,'Bilatu izenburua edo hitza','Buscar un título o una palabra','Find a title or a word')} aria-label={tr(lang,'Bilatu liburutegian','Buscar en la biblioteca','Search the library')}/></label>
    {section==='grammar'&&<div role="group" aria-label={tr(lang,'Gramatikako atalak','Categorías gramaticales','Grammar categories')} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {[{id:'all',title:['Guztiak','Todos','All'] as Copy,count:BIRA_GRAMMAR.length},...categories].map(c=><button type="button" key={c.id} aria-pressed={category===c.id} onClick={()=>{setCategory(c.id);setLimit(LIBRARY_PAGE_SIZE);}} className={'flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold sm:text-sm '+(category===c.id?'border-[#0F7E86] bg-[#E8F4F1] text-[#0B636A]':'border-slate-200 bg-white text-slate-700')}><span>{copy(c.title,lang)}</span><span className="shrink-0 tabular-nums text-xs">{c.count}</span></button>)}
    </div>}
    {section==='articles'&&<label className="flex flex-col gap-1 text-sm font-semibold text-slate-700">{tr(lang,'Gaia','Tema','Topic')}<select value={category} onChange={e=>{setCategory(e.target.value);setLimit(LIBRARY_PAGE_SIZE);}} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base"><option value="all">{tr(lang,'Guztiak','Todos','All')}</option>{LIBRARY_TOPICS.filter(t=>articles.some(a=>a.topic===t.id)).map(t=><option key={t.id} value={t.id}>{copy(t.title,lang)}</option>)}</select></label>}
    <p className="text-xs text-slate-500" aria-live="polite">{section==='grammar'?grammarResults.length:list.length} {tr(lang,'emaitza','resultados','results')}</p>
   </div>
   {section==='grammar'?<div className="grid gap-3 sm:grid-cols-2">{grammarResults.slice(0,limit).map(g=><button key={g.id} type="button" className={panel+' flex flex-col items-start gap-2 text-left hover:border-[#0F7E86]'} onClick={()=>onNavigate('gramatika',g.id)}><span className="text-xs font-semibold text-[#0B636A]">{copy(GRAMMAR_SECTIONS.find(s=>s.id===grammarSection(g))?.title??g.category,lang)}</span><span className="font-display text-base font-bold text-slate-900">{copy(g.title,lang)}</span>{lang!=='eu'&&<span lang="eu" className="text-sm text-slate-600">{g.title[0]}</span>}<span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#0B636A]">{tr(lang,'Kontsultatu','Consultar tema','Read topic')}<ArrowRight aria-hidden="true" className="h-3 w-3"/></span></button>)}</div>:<div className="grid gap-3 sm:grid-cols-2">{list.slice(0,limit).map(r=><button type="button" key={r.id} onClick={()=>onNavigate('bira-liburutegia','reading:'+r.id)} className={panel+' flex flex-col items-start gap-2 text-left hover:border-[#0F7E86]'}>
    <span className="text-xs font-semibold text-[#0B636A]">{r.sequence?tr(lang,'Kapitulua','Capítulo','Chapter')+' '+r.sequence+' · ':''}{readingLength(r,lang)}</span><span className="font-display text-base font-bold text-slate-900">{copy(r.title,lang)}</span><span className="text-sm leading-relaxed text-slate-600">{copy(r.summary,lang)}</span><span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#0B636A]">{tr(lang,'Irakurri','Leer','Read')}<ArrowRight className="h-3 w-3"/></span></button>)}</div>}
   {section==='grammar'&&grammarResults.length===0&&<p className={panel}>{tr(lang,'Ez dago gai egokirik.','No hay temas que coincidan.','No matching topics.')}</p>}
   {section!=='grammar'&&list.length===0&&<p className={panel}>{section==='articles'&&articles.length===0?tr(lang,'Ez dago artikulu argitaraturik oraindik. Ipuinak irakur ditzakezu.','Todavía no hay artículos publicados. Puedes leer las historias.','No articles are published yet. You can read the stories.'):tr(lang,'Ez dago irakurgai egokirik.','No hay lecturas que coincidan.','No matching readings.')}</p>}
   {(section==='grammar'?grammarResults.length:list.length)>limit&&<div className="flex justify-center"><button type="button" className={secondary} onClick={()=>setLimit(n=>n+LIBRARY_PAGE_SIZE)}>{tr(lang,'Gehiago ikusi','Ver más','See more')} ({Math.min(limit,section==='grammar'?grammarResults.length:list.length)} / {section==='grammar'?grammarResults.length:list.length})</button></div>}
   <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>onNavigate('irakurmena')}>{tr(lang,'Irakurmen-txokoa','Rincón de lectura','Reading corner')}</button><button type="button" className={secondary} onClick={()=>onNavigate('bira-istorioa')}>{tr(lang,'Istorio gidatua','Historia guiada','Guided story')}</button><button type="button" className={secondary} onClick={()=>onNavigate('bira-lab')}>{tr(lang,'Ariketa-laborategia','Laboratorio de ejercicios','Exercise laboratory')}</button></div>
  </>}
  <button type="button" className={primary} onClick={()=>onNavigate('hasiera')}><ArrowLeft className="h-4 w-4"/>{tr(lang,'Biraren hasiera','Volver a Bira','Back to Bira')}</button>
 </div>;
}
