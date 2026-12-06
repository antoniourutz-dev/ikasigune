import { useState } from 'react';
import { BookOpen, CheckCircle2, ArrowRight, Lightbulb } from 'lucide-react';
import { copy, type Copy, type GrammarCard } from '../data/biraCurriculum';
import { getGrammarDetail, type GrammarDetail } from '../data/biraGrammarDetails';
import { grammarResources, checkGrammarPractice } from '../logic/biraGrammarStudy';
import type { BiraNavigation } from './BiraEnrichmentViews';
import type { SupportLanguage } from '../types';
const tr=(lang:SupportLanguage,eu:string,es:string,en:string)=>copy([eu,es,en] as Copy,lang);
const link='flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#CCE6E7] bg-white px-3 py-2 text-left text-sm font-semibold text-[#0B636A] hover:border-[#0F7E86] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F7E86]';
const head='font-display text-lg font-bold text-slate-900';
function Practice({detail,lang}:{detail:GrammarDetail;lang:SupportLanguage}){
 const [selected,setSelected]=useState<number|null>(null),[checked,setChecked]=useState(false);
 const result=checked?checkGrammarPractice(detail,selected):null;
 return <section className="space-y-3 rounded-2xl border border-[#CCE6E7] bg-white p-4">
  <h4 className={head}>{tr(lang,'Probatu zeuk','Pruébalo tú','Try it yourself')}</h4>
  <p className="text-sm text-slate-600">{tr(lang,'Praktika librea: ez du abenturen emaitza aldatzen.','Práctica libre: no modifica los resultados de las aventuras.','Free practice: does not change adventure results.')}</p>
  <fieldset className="space-y-2"><legend className="mb-2 font-semibold">{copy(detail.practice.prompt,lang)}</legend>
   {detail.practice.options.map((o,i)=><label key={i} className={'flex min-h-11 items-center gap-3 rounded-xl border p-3 text-sm '+(selected===i?'border-[#0F7E86] bg-[#E8F4F1]':'border-slate-200')}><input type="radio" name={'study-'+detail.id} checked={selected===i} onChange={()=>{setSelected(i);setChecked(false);}}/><span lang="eu">{o}</span></label>)}
  </fieldset>
  <button type="button" className="min-h-11 rounded-xl bg-[#0F7E86] px-4 py-2 font-semibold text-white disabled:opacity-40" disabled={selected===null} onClick={()=>setChecked(true)}>{tr(lang,'Egiaztatu','Comprobar respuesta','Check answer')}</button>
  {result!==null&&<div role="status" className={'rounded-xl p-3 text-sm '+(result?'bg-[#E8F4F1] text-[#0B636A]':'bg-amber-50 text-amber-900')}><p className="font-bold">{result?tr(lang,'Ondo!','¡Correcto!','Correct!'):tr(lang,'Berrikusi eredua','Revisa el modelo','Review the model')}</p><p className="mt-1">{copy(detail.practice.feedback,lang)}</p><button type="button" className="mt-2 underline underline-offset-2" onClick={()=>{setChecked(false);setSelected(null);}}>{tr(lang,'Berriro saiatu','Intentar de nuevo','Try again')}</button></div>}
 </section>;
}
export function BiraGrammarDeepStudy({card,lang,onNavigate}:{card:GrammarCard;lang:SupportLanguage;onNavigate:BiraNavigation}){
 const detail=getGrammarDetail(card.id);
 const resources=grammarResources(card.id);
 return <div className="space-y-5">
  <header className="space-y-2"><h3 className="font-display text-2xl font-bold text-slate-900">{copy(card.title,lang)}</h3>{lang!=='eu'&&<p lang="eu" className="font-semibold text-[#0B636A]">{card.title[0]}</p>}</header>
  <section className="rounded-2xl bg-[#E8F4F1] p-4"><h4 className="mb-2 flex items-center gap-2 text-base font-bold text-[#0B636A]"><Lightbulb className="h-5 w-5 shrink-0"/>{tr(lang,'Gakoa','La clave','The key')}</h4><p className="leading-relaxed text-slate-800">{copy(card.rule,lang)}</p></section>
  {detail&&<section className="space-y-2"><h4 className={head}>{tr(lang,'Ereduen mapa','Mapa de estructuras','Pattern map')}</h4><div className="grid gap-2 sm:grid-cols-2">{detail.model.map((m,i)=><div key={i} className="min-w-0 rounded-xl border border-[#CCE6E7] p-3"><p lang="eu" className="break-words font-bold text-[#0B636A]">{m.form}</p><p className="mt-1 text-sm text-slate-700">{copy(m.meaning,lang)}</p></div>)}</div></section>}
  <section className="space-y-2"><h4 className={head}>{tr(lang,'Adibideak','Ejemplos comparados','Examples side by side')}</h4>
   <div className="overflow-hidden rounded-xl border border-slate-200"><table className="w-full table-fixed text-left text-sm"><thead className="bg-[#EEF7F5] text-[#0B636A]"><tr><th scope="col" className="p-3">{tr(lang,'Euskaraz','En euskera','In Basque')}</th>{lang!=='eu'&&<th scope="col" className="p-3">{tr(lang,'Esanahia','Significado','Meaning')}</th>}</tr></thead><tbody className="divide-y divide-slate-200">{card.examples.map((e,i)=><tr key={i}><td lang="eu" className="break-words p-3 align-top font-semibold">{e.eu}</td>{lang!=='eu'&&<td className="break-words p-3 align-top text-slate-700">{copy(e.translation,lang)}</td>}</tr>)}</tbody></table></div>
  </section>
  <section className="rounded-xl border-l-4 border-[#0F7E86] bg-[#F0F7F6] p-4"><h4 className="font-bold">{tr(lang,'Bereizi','Fíjate en la diferencia','Notice the difference')}</h4><p className="mt-2 text-sm leading-relaxed">{copy(card.contrast,lang)}</p></section>
  {detail&&<section className="space-y-3"><h4 className={head}>{tr(lang,'Kontuz ereduarekin','Errores y contrastes de uso','Errors and usage contrasts')}</h4>{detail.contrastPairs.map((p,i)=><div key={i} className="space-y-2 rounded-xl border border-slate-200 p-3"><div className="grid gap-2 sm:grid-cols-2"><div className="rounded-lg bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-900">{tr(lang,'Berrikusteko eredua','Modelo que conviene revisar','Pattern to review')}</p><p lang="eu" className="mt-1 break-words font-semibold">{p.avoid}</p></div><div className="rounded-lg bg-[#E8F4F1] p-3"><p className="flex items-center gap-1 text-xs font-semibold text-[#0B636A]"><CheckCircle2 className="h-4 w-4"/>{tr(lang,'Eredu egokia hemen','Modelo adecuado aquí','Suitable pattern here')}</p><p lang="eu" className="mt-1 break-words font-semibold">{p.use}</p></div></div><p className="text-sm leading-relaxed text-slate-700">{copy(p.reason,lang)}</p></div>)}</section>}
  {detail&&<Practice key={card.id} detail={detail} lang={lang}/>}
  {resources.exercises.length>0&&<section className="space-y-2"><h4 className={head}>{tr(lang,'Landu araua','Practica esta estructura','Practise this structure')}</h4>{resources.exercises.map(e=><button key={e.id} type="button" className={link} onClick={()=>onNavigate('bira-lab',e.id)}><span>{copy(e.title,lang)}</span><ArrowRight className="h-4 w-4 shrink-0"/></button>)}</section>}
  {resources.readings.length>0&&<section className="space-y-2"><h4 className={head}>{tr(lang,'Lotutako irakurgaiak','Lecturas relacionadas','Related readings')}</h4>{resources.readings.map(r=><button key={r.id} type="button" className={link} onClick={()=>onNavigate('bira-liburutegia','reading:'+r.id)}><BookOpen className="h-4 w-4 shrink-0"/><span className="flex-1">{copy(r.title,lang)}</span><ArrowRight className="h-4 w-4 shrink-0"/></button>)}</section>}
  {!detail&&!resources.exercises.length&&!resources.readings.length&&<p className="text-sm text-slate-600">{tr(lang,'Erabili adibideak zure esaldiak sortzeko.','Usa los ejemplos para construir tus propias frases.','Use the examples to build your own sentences.')}</p>}
 </div>;
}
