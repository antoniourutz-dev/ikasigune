import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { contextFor,filledContext } from '../logic/catalogContexts';
import { AUXILIARY_FORMS, DECLENSION_CASES, DECLENSION_MODELS, DECLENSION_SOURCES, DETERMINATIONS,
  ROLE_LABELS, SYNTHETIC_FORMS, VERB_MODES, VERB_SYSTEMS, auxiliaryPractice, checkCatalogAnswer,
  getDeclension, selectAuxiliary, syntheticPractice } from '../logic/hitzbiraCatalog';
import type { CatalogPracticeItem, Determination, VerbMode, VerbSystem } from '../logic/hitzbiraCatalogTypes';
import type { SupportLanguage } from '../types';
import { speakBasqueText, euskaraSfx } from '../logic/soundFx';

type Props = { lang: SupportLanguage; soundOn: boolean };
type Translate = (eu: string, es: string, en: string) => string;
const field = 'w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600';
const button = 'rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600';
const box = 'rounded-2xl border border-zinc-200 bg-white p-4 text-zinc-900 sm:p-5';
const labels: Record<Determination,string> = {sg:'Mugatu singularra',pl:'Mugatu plurala',ind:'Mugagabea',fixed:'Forma berezia'};
function Audio({form,soundOn,t}: {form:string;soundOn:boolean;t:Translate}) {
  return soundOn ? <button type="button" className={button} aria-label={t('Entzun','Escuchar','Listen')+' '+form} onClick={()=>speakBasqueText(form,true)}><Volume2 size={16}/></button> : null;
}
function Practice({item,soundOn,t}: {item:CatalogPracticeItem;soundOn:boolean;t:Translate}) {
  const [answer,setAnswer]=useState('');
  const [result,setResult]=useState<'correct'|'wrong'|'revealed'|null>(null);
  return <section className={box}>
    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Praktikatu</p>
    <h3 className="mt-2 text-lg font-bold">{item.label} · {item.promptParts.map(p=>labels[p as Determination]??p).join(' · ')}</h3>
    <form className="mt-3 space-y-3" onSubmit={e=>{e.preventDefault();const correct=checkCatalogAnswer(item,answer);setResult(correct?'correct':'wrong');if(correct)euskaraSfx.correct(soundOn);else euskaraSfx.retry(soundOn);}}>
      <label className="block text-sm font-semibold" htmlFor="bira-answer">{t('Idatzi forma','Escribe la forma','Enter the form')}</label>
      <input id="bira-answer" className={field} value={answer} autoComplete="off" spellCheck={false} onChange={e=>{setAnswer(e.target.value);setResult(null);}}/>
      <div className="flex flex-wrap gap-2"><button className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white" disabled={!answer.trim()}>{t('Egiaztatu','Comprobar','Check')}</button>
      <button type="button" className={button} onClick={()=>setResult('revealed')}>{t('Ikusi erantzuna','Ver solución','Reveal answer')}</button></div>
    </form>
    <div aria-live="polite" className="mt-3 text-sm">
      {result==='wrong' && <p className="font-semibold text-amber-800">{t('Saiatu berriro.','Inténtalo otra vez.','Try again.')}</p>}
      {(result==='correct'||result==='revealed')&&<div className="flex flex-wrap items-center gap-2"><strong className="text-emerald-800">{result==='correct'?t('Oso ondo!','¡Correcto!','Correct!'):t('Erantzuna','Solución','Answer')}: {item.answer}</strong>
      {item.variants.length>0&&<span>{t('Aldaerak','Variantes','Variants')}: {item.variants.join(' / ')}</span>}<Audio form={item.answer} soundOn={soundOn} t={t}/></div>}
    </div>
  </section>;
}

export function BiraCatalogLab({lang,soundOn,initialKind='declension'}: Props & {initialKind?:'declension'|'aux'|'synthetic'}) {
  const t:Translate=(eu,es,en)=>lang==='eu'?eu:lang==='en'?en:es;
  const [kind,setKind]=useState(initialKind);
  const [practice,setPractice]=useState(false);
  const [lemma,setLemma]=useState('etxe');
  const [group,setGroup]=useState('all');
  const [caseId,setCaseId]=useState('NON');
  const [determination,setDetermination]=useState<Determination>('sg');
  const [system,setSystem]=useState<VerbSystem>(0);
  const [mode,setMode]=useState<VerbMode>(0);
  const [hika,setHika]=useState(false);
  const [auxId,setAuxId]=useState('');
  const [syntheticLemma,setSyntheticLemma]=useState('joan');
  const [syntheticMode,setSyntheticMode]=useState<0|1>(0);
  const [syntheticId,setSyntheticId]=useState('');
  const models=useMemo(()=>DECLENSION_MODELS.filter(m=>group==='all'||m.group===group),[group]);
  const model=models.find(m=>m.lemma===lemma)??models[0];
  const columns:readonly Determination[]=model.fixed?['fixed']:DETERMINATIONS;
  const declItems=DECLENSION_CASES.flatMap(c=>columns.flatMap(d=>{const item=getDeclension(model.lemma,c,d);return item?[item]:[];}));
  const declSelected=declItems.find(i=>i.promptParts[0]===caseId&&i.promptParts[1]===determination)??declItems.find(i=>i.promptParts[0]===caseId)??declItems[0];
  const auxRows=useMemo(()=>selectAuxiliary(system,mode,hika),[system,mode,hika]);
  const auxSelected=auxRows.find(r=>r.id===auxId)??auxRows[0];
  const synRows=useMemo(()=>SYNTHETIC_FORMS.filter(r=>r.lemma===syntheticLemma&&r.mode===syntheticMode),[syntheticLemma,syntheticMode]);
  const synSelected=synRows.find(r=>r.id===syntheticId)??synRows[0];
  const selected=kind==='declension'?declSelected:kind==='aux'?(auxSelected?auxiliaryPractice(auxSelected):undefined):(synSelected?syntheticPractice(synSelected):undefined);
  const example=selected?contextFor(selected):undefined;
  const choose=(k:typeof kind)=>{setKind(k);setPractice(false);};
  return <div className="space-y-4">
    <section className={box}>
      <div className="flex flex-wrap justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Bira · HitzBira</p><h2 className="mt-1 text-xl font-bold">{t('Hizkuntza-laborategia','Laboratorio lingüístico','Language laboratory')}</h2></div>
      <span className="self-start rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">{t('Proba-edukia','Contenido piloto','Pilot content')}</span></div>
      <p className="mt-2 text-sm text-zinc-600">{t('Iturriaren azken berrikuspena egiteke.','Banco de consulta provisional, pendiente de revisión lingüística final.','Provisional reference bank, awaiting final linguistic review.')}</p>
      <div className="mt-4 flex flex-wrap gap-2">{([['declension','Deklinabidea'],['aux','Aditz laguntzaileak'],['synthetic','Aditz trinkoak']] as const).map(([k,label])=><button type="button" key={k} aria-pressed={kind===k} className={kind===k?'rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white':button} onClick={()=>choose(k)}>{label}</button>)}</div>
      <div className="mt-3 flex gap-2">{[false,true].map(p=><button type="button" key={String(p)} aria-pressed={p===practice} className={p===practice?'rounded-xl bg-zinc-900 px-3 py-2 text-sm font-semibold text-white':button} onClick={()=>setPractice(p)}>{p?t('Praktikatu','Practicar','Practice'):t('Behatu','Consultar','Explore')}</button>)}</div>
    </section>
    {kind==='declension'&&<section className={box}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold">{t('Multzoa','Grupo','Group')}<select className={field} value={group} onChange={e=>{setGroup(e.target.value);setLemma('');}}><option value="all">{t('Guztiak','Todos','All')}</option>{[...new Set(DECLENSION_MODELS.map(m=>m.group))].map(g=><option key={g}>{g}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold">{t('Hitza','Palabra','Word')}<select className={field} value={model.lemma} onChange={e=>setLemma(e.target.value)}>{models.map(m=><option key={m.lemma}>{m.lemma}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold">{t('Kasua','Caso','Case')}<select className={field} value={declSelected?.promptParts[0]??''} onChange={e=>setCaseId(e.target.value)}>{DECLENSION_CASES.filter(c=>declItems.some(i=>i.promptParts[0]===c)).map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="space-y-1 text-sm font-semibold">{t('Mugaketa','Determinación','Determination')}<select className={field} value={declSelected?.promptParts[1]??''} onChange={e=>setDetermination(e.target.value as Determination)}>{columns.filter(d=>declItems.some(i=>i.promptParts[0]===declSelected?.promptParts[0]&&i.promptParts[1]===d)).map(d=><option key={d} value={d}>{labels[d]}</option>)}</select></label>
      </div>
      {!practice&&<><div className="my-4 flex flex-wrap items-center gap-3"><strong className="text-3xl text-emerald-800">{declSelected?.answer}</strong>{declSelected&&<Audio form={declSelected.answer} soundOn={soundOn} t={t}/>}<span className="text-sm">{declSelected?.variants.join(' / ')}</span></div>
      <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="border-b bg-zinc-50"><th className="p-3">Kasua</th>{columns.map(d=><th className="p-3" key={d}>{labels[d]}</th>)}</tr></thead><tbody>{DECLENSION_CASES.filter(c=>declItems.some(i=>i.promptParts[0]===c)).map(c=><tr key={c} className="border-b border-zinc-100"><th scope="row" className="p-3">{c}</th>{columns.map(d=>{const i=getDeclension(model.lemma,c,d);return <td key={d} className="p-2">{i?<button type="button" className={i.id===declSelected?.id?'rounded-lg bg-emerald-100 p-2 font-bold text-emerald-900':'rounded-lg p-2 hover:bg-zinc-100'} onClick={()=>{setCaseId(c);setDetermination(d);}}>{i.answer}</button>:'—'}</td>;})}</tr>)}</tbody></table></div></>}
      <details className="mt-4 text-xs text-zinc-600"><summary className="cursor-pointer font-semibold">{t('Iturriak','Fuentes','Sources')}</summary>{model.refs.map(ref=>{const s=DECLENSION_SOURCES[ref];return s?<p key={ref}><a className="underline" href={s[1]} target="_blank" rel="noreferrer">{s[0]}</a></p>:null;})}</details>
    </section>}
    {kind==='aux'&&<section className={box}>
      <div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm font-semibold">Aditz-sistema<select className={field} value={system} onChange={e=>{setSystem(Number(e.target.value) as VerbSystem);setAuxId('');}}>{VERB_SYSTEMS.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>
      <label className="space-y-1 text-sm font-semibold">{t('Aldia eta modua','Tiempo y modo','Tense and mood')}<select className={field} value={mode} onChange={e=>{setMode(Number(e.target.value) as VerbMode);setAuxId('');}}>{VERB_MODES.map((m,i)=><option key={i} value={i}>{m}</option>)}</select></label></div>
      <label className="mt-3 flex gap-2 text-sm"><input type="checkbox" checked={hika} onChange={e=>setHika(e.target.checked)}/> Hitanoa</label>
      <label className="mt-3 block space-y-1 text-sm font-semibold">{t('Pertsonak','Personas','Persons')}<select className={field} value={auxSelected?.id??''} onChange={e=>setAuxId(e.target.value)}>{auxRows.map(r=><option value={r.id} key={r.id}>{r.roles.map((role,i)=>ROLE_LABELS[system][i]+': '+role).join(' · ')}</option>)}</select></label>
      {!practice&&auxSelected&&<div className="my-4 flex flex-wrap items-center gap-3"><strong className="text-3xl text-emerald-800">{auxSelected.form}</strong><Audio form={auxSelected.form} soundOn={soundOn} t={t}/><span className="text-sm">{auxSelected.variants.join(' / ')}</span></div>}
      {!practice&&<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="bg-zinc-50">{ROLE_LABELS[system].map(role=><th key={role} className="p-3">{role}</th>)}<th className="p-3">Aditza</th></tr></thead><tbody>{auxRows.map(r=><tr key={r.id} className="border-b border-zinc-100">{r.roles.map((role,i)=><td key={i} className="p-3">{role}</td>)}<td className="p-2"><button className={r.id===auxSelected?.id?'rounded-lg bg-emerald-100 p-2 font-bold':'rounded-lg p-2 hover:bg-zinc-100'} onClick={()=>setAuxId(r.id)}>{r.form}</button></td></tr>)}</tbody></table></div>}
      {auxSelected?.sourceUrl&&<details className="mt-4 text-xs text-zinc-600"><summary className="cursor-pointer font-semibold">{t('Iturria','Fuente','Source')}</summary><a className="underline" href={auxSelected.sourceUrl} target="_blank" rel="noreferrer">{auxSelected.source}</a><p>{auxSelected.reviewStatus}</p></details>}
    </section>}
    {kind==='synthetic'&&<section className={box}><div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm font-semibold">Aditza<select className={field} value={syntheticLemma} onChange={e=>setSyntheticLemma(e.target.value)}>{[...new Set(SYNTHETIC_FORMS.map(r=>r.lemma))].map(l=><option key={l}>{l}</option>)}</select></label>
      <label className="space-y-1 text-sm font-semibold">{t('Aldia','Tiempo','Tense')}<select className={field} value={syntheticMode} onChange={e=>setSyntheticMode(Number(e.target.value) as 0|1)}><option value={0}>Oraina</option><option value={1}>Iragana</option></select></label></div>
      <label className="mt-3 block space-y-1 text-sm font-semibold">{t('Pertsona','Persona','Person')}<select className={field} value={synSelected?.id??''} onChange={e=>setSyntheticId(e.target.value)}>{synRows.map(r=><option key={r.id} value={r.id}>{r.person}{r.obj?' · NOR: '+(r.obj==='sg'?'hura':'haiek'):''}</option>)}</select></label>
      {!practice&&synSelected&&<div className="my-4 flex items-center gap-3"><strong className="text-3xl text-emerald-800">{synSelected.form}</strong><Audio form={synSelected.form} soundOn={soundOn} t={t}/></div>}
      {!practice&&<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="bg-zinc-50"><th className="p-3">{t('Pertsona','Persona','Person')}</th><th className="p-3">NOR</th><th className="p-3">Aditza</th></tr></thead><tbody>{synRows.map(r=><tr key={r.id} className="border-b border-zinc-100"><td className="p-3">{r.person}</td><td className="p-3">{r.obj==='sg'?'hura':r.obj==='pl'?'haiek':'—'}</td><td className="p-2"><button className={r.id===synSelected?.id?'rounded-lg bg-emerald-100 p-2 font-bold':'rounded-lg p-2 hover:bg-zinc-100'} onClick={()=>setSyntheticId(r.id)}>{r.form}</button></td></tr>)}</tbody></table></div>}
      {synSelected?.sourceUrl&&<p className="mt-3 text-xs"><a className="underline" href={synSelected.sourceUrl} target="_blank" rel="noreferrer">{synSelected.source??'HitzBira'}</a></p>}
    </section>}
    {!practice&&selected&&example&&<section className={box}><p className="text-xs font-bold uppercase text-emerald-800">{t('Testuingurua','En contexto','In context')}</p><p className="mt-2 text-lg font-bold">{filledContext(selected,example)}</p><p className="mt-2 text-xs text-zinc-500">{example.origin??'HitzBira'} · {t('Proba-adibidea','Ejemplo piloto','Pilot example')}</p></section>}
    {practice&&selected&&<Practice key={selected.id} item={selected} soundOn={soundOn} t={t}/>}
    {!selected&&<p className="text-sm">{t('Ez dago forma erabilgarririk.','No hay formas disponibles.','No forms available.')}</p>}
    <p className="text-xs text-zinc-500">{AUXILIARY_FORMS.length} aditz laguntzaile · {SYNTHETIC_FORMS.length} aditz trinko · {DECLENSION_MODELS.length} paradigma · HitzBira</p>
  </div>;
}
