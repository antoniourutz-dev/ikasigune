import { TOPIC_INDEX as TOPICS } from '../../modules/abaco/math/topicIndex';
import { getDoinuSkill } from '../../modules/musika/logic/doinuCompetencies';
import { resolveCatalogItem } from '../../modules/euskara/logic/catalogContexts';
import { catalogPrompt } from '../../modules/euskara/logic/catalogGameAdapter';
import { CalendarDays, CheckCircle2 } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import type { ActiveSubjectId } from '../studentAggregator';
import { DIRECTOR_BUDGETS, DIRECTOR_SUBJECTS, type DirectorSession } from '../kimuDirector';
import { WEEKLY_DAYS, type WeeklyPlan, type WeeklySettings, type DueItem } from '../kimuWeekly';
const names:Record<ActiveSubjectId,string>={matematicas:'Ku',musica:'Doinu',euskara:'Bira'};
const colors:Record<ActiveSubjectId,string>={matematicas:'bg-[#EEEAF6] text-[#58527A]',musica:'bg-[#FAF1DF] text-[#965414]',euskara:'bg-[#E9F5F4] text-[#0B666D]'};
type Props={week:WeeklyPlan;settings:WeeklySettings;todayPlan:DirectorSession;language:CampusLanguage;onSettings:(settings:WeeklySettings)=>void;storageError:boolean};
export function KimuWeeklyPanel({week,settings,todayPlan,language,onSettings,storageError}:Props){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const locale=language==='eu'?'eu-ES':language==='en'?'en-GB':'es-ES';
 const date=(day:string,opts:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat(locale,{...opts,timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
 const range=date(week.start,{day:'numeric',month:'short'})+' – '+date(week.end,{day:'numeric',month:'short'});
 const weekday=(day:string)=>date(day,{weekday:'short',day:'numeric'});
 const button=(active:boolean)=>'min-h-[40px] rounded-lg border px-3 text-xs font-semibold '+(active?'border-[#4B6E2A] bg-[#4B6E2A] text-white':'border-stone-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200');
 const targetName=(item:DueItem)=>{
   if(item.subject==='matematicas')return TOPICS.find(x=>x.id===item.id)?.shortTitle??names[item.subject];
   if(item.subject==='musica')return getDoinuSkill(item.id)?.title[language]??names[item.subject];
   const form=resolveCatalogItem(item.id);return form?catalogPrompt(form,language):names[item.subject];
 };
 const nextRange=date(week.nextWeek[0].day,{day:'numeric',month:'short'})+' – '+date(week.nextWeek[6].day,{day:'numeric',month:'short'});
 const units:Record<ActiveSubjectId,string>={matematicas:t('temas','gai','topics'),musica:t('objetivos','helburu','goals'),euskara:t('formas','forma','forms')};
 return <section className="rounded-2xl border border-[#C7D8B7] bg-white p-4 sm:p-5 dark:border-[#354B34] dark:bg-[#151F16]" aria-labelledby="kimu-week-title">
  <div className="flex items-start gap-3"><CalendarDays size={23} className="mt-1 shrink-0 text-[#4B6E2A] dark:text-[#A9CE7A]"/><div className="min-w-0 flex-1"><h3 id="kimu-week-title" className="text-xl font-bold text-slate-900 dark:text-white">{t('Mi semana con Kimu','Nire astea Kimurekin','My week with Kimu')}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{range} · {week.completedBlocks} {t('bloques completados con evidencia','ebidentzia duten bloke osatu','completed blocks with evidence')}</p></div></div>
  <div className="mt-3 grid grid-cols-7 gap-1" aria-label={t('Resumen semanal','Asteko laburpena','Weekly overview')}>
   {week.days.map(d=>{
    const checked=d.record?.blocks.filter(b=>b.evidence>=b.target).length??0;
    const complete=!!d.record&&checked===d.record.blocks.length;
    return <div key={d.day} className={'min-w-0 rounded-lg border p-1.5 text-center '+(d.day===week.today.day?'border-[#4B6E2A] bg-[#F0F6E9] dark:bg-[#243023]':'border-stone-100 bg-stone-50 dark:border-slate-800 dark:bg-slate-900')} aria-label={weekday(d.day)+(complete?' · '+t('recorrido completado','ibilbidea osatuta','path completed'):'')}>
      <p className="truncate text-[10px] font-semibold text-slate-600 dark:text-slate-300">{date(d.day,{weekday:'short'})}</p>
      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{Number(d.day.slice(-2))}</p>
      <div className="mt-1 flex min-h-3 items-center justify-center gap-0.5">{complete?<CheckCircle2 size={13} className="text-[#4B6E2A]"/>:d.study?<span className="h-1.5 w-1.5 rounded-full bg-[#759950]"/>:<span className="text-[9px] text-slate-500">–</span>}{Object.values(d.due).some(n=>n>0)&&<span className="h-1.5 w-1.5 rounded-full bg-[#A25E18]" title={t('Hay repasos programados','Errepasoak daude','Reviews scheduled')}/>}</div>
    </div>;
   })}
  </div>
  <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">{t('El calendario muestra los repasos conocidos; los próximos objetivos se ajustan después de practicar. No acumulas una deuda de minutos si descansas.','Egutegiak ezagutzen diren errepasoak erakusten ditu; hurrengo helburuak praktikaren ondoren egokitzen dira. Atseden hartzeak ez du minutu-zorrik sortzen.','The calendar shows known reviews; future goals adapt after practice. Rest days do not create a debt of study minutes.')}</p>
  <details className="mt-4 rounded-xl border border-stone-200 dark:border-slate-800">
   <summary className="cursor-pointer p-3 text-sm font-bold text-[#3F5F22] dark:text-[#A9CE7A]">{t('Ver semana y ajustar mi ritmo','Astea ikusi eta erritmoa egokitu','View week and adjust my pace')}</summary>
   <div className="space-y-4 border-t border-stone-200 p-3 dark:border-slate-800">
    <div><p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t('Días de estudio por semana','Ikasteko egunak astean','Study days per week')}</p><div className="mt-2 flex flex-wrap gap-2">{WEEKLY_DAYS.map(n=><button key={n} type="button" className={button(n===settings.days)} aria-pressed={n===settings.days} onClick={()=>onSettings({...settings,days:n})}>{n} {t('días','egun','days')} · {n===3?t('L/X/V','Al/Az/Or','Mon/Wed/Fri'):n===5?t('L–V','Al–Or','Mon–Fri'):t('todos','denak','all')}</button>)}</div></div>
    <div><p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t('Tiempo habitual disponible','Ohiko denbora','Usual available time')}</p><div className="mt-2 flex gap-2">{DIRECTOR_BUDGETS.map(n=><button key={n} type="button" className={button(n===settings.budget)} aria-pressed={n===settings.budget} onClick={()=>onSettings({...settings,budget:n})}>{n} min</button>)}</div><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t('Los ajustes no sustituyen un recorrido de hoy ya iniciado.','Aldaketek ez dute gaur hasitako ibilbidea ordezkatzen.','Settings do not replace a path already started today.')}</p></div>
    {storageError&&<p role="alert" className="text-sm text-slate-700 dark:text-slate-200">{t('No se pudieron guardar los ajustes o el registro semanal.','Ezin izan dira asteko ezarpenak edo erregistroa gorde.','Weekly settings or history could not be saved.')}</p>}
    <div><p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t('Práctica registrada esta semana','Aste honetan erregistratutako praktika','Recorded practice this week')}</p><div className="mt-2 grid grid-cols-3 gap-2">{DIRECTOR_SUBJECTS.map(s=>{
     const done=week.days.reduce((n,d)=>n+(d.record?.blocks.filter(b=>b.subject===s&&b.evidence>=b.target).length??0),0);
     return <div key={s} className={'rounded-lg p-2 text-center '+colors[s]}><p className="text-lg font-bold tabular-nums">{done}</p><p className="text-xs font-semibold">{names[s]}</p></div>;
    })}</div><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{week.observedDays} {t('días con práctica registrada en el itinerario. No incluye toda la exploración libre.','ibilbidean praktika erregistratutako egun. Ez du arakatze libre guztia jasotzen.','days with recorded path practice. Does not include all free exploration.')}</p></div>
    <div className="divide-y divide-stone-100 dark:divide-slate-800">{week.days.map(d=>{
     const today=d.day===week.today.day,past=d.day<week.today.day;
     const focus=today?todayPlan.blocks.map(b=>b.subject):d.focus;
     const mins=today?todayPlan.blocks.reduce((n,b)=>n+b.minutes,0):d.record?d.record.blocks.reduce((n,b)=>n+b.minutes,0):d.study?d.budget:0;
     const done=d.record?.blocks.filter(b=>b.evidence>=b.target).length??0;
     return <div key={d.day} className="flex flex-wrap items-start gap-2 py-3"><div className="w-20 shrink-0"><p className="text-sm font-bold text-slate-900 dark:text-slate-100">{weekday(d.day)}</p>{today&&<p className="text-xs font-semibold text-[#4B6E2A] dark:text-[#A9CE7A]">{t('Hoy','Gaur','Today')}</p>}</div><div className="min-w-0 flex-1">
       <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{past?(d.record?done+'/'+d.record.blocks.length+' '+t('bloques registrados','bloke erregistratu','recorded blocks'):t('Sin registro del recorrido','Ibilbide-erregistrorik ez','No path record')):d.optional?t('Día flexible · descanso o repaso opcional','Egun malgua · atsedena edo aukerako errepasoa','Flexible day · rest or optional review'):t('Enfoque previsto','Aurreikusitako helburua','Suggested focus')+(mins?' · ~'+mins+' min':'')}</p>
       {focus.length>0&&<div className="mt-1 flex flex-wrap gap-1">{focus.map(s=><span key={s} className={'rounded px-2 py-0.5 text-xs font-semibold '+colors[s]}>{names[s]}</span>)}</div>}
       {!past&&DIRECTOR_SUBJECTS.some(s=>d.due[s]>0)&&<><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t('Repasos conocidos:','Ezagutzen diren errepasoak:','Known reviews:')} {DIRECTOR_SUBJECTS.filter(s=>d.due[s]>0).map(s=>names[s]+' '+d.due[s]+' '+units[s]).join(' · ')}</p>{d.targets.map(item=><p key={item.subject} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{names[item.subject]} · {targetName(item)}</p>)}</>}
     </div></div>;
    })}</div>
    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('El registro refleja lo comprobado al volver al campus durante el día; no se inventan actividades ni resultados de días anteriores. Los tiempos son estimaciones, no minutos medidos.','Erregistroak egunean zehar campusera itzultzean egiaztatutakoa jasotzen du; ez dira aurreko egunetako jarduerak edo emaitzak asmatzen. Denborak estimazioak dira.','History reflects what was checked on returning to campus that day; past activities and results are not invented. Times are estimates, not measured minutes.')}</p>
   </div>
  </details>
  <details className="mt-3 rounded-xl border border-stone-200 dark:border-slate-800"><summary className="cursor-pointer p-3 text-sm font-bold text-[#3F5F22] dark:text-[#A9CE7A]">{t('Próxima semana','Hurrengo astea','Next week')} · {nextRange}</summary><div className="divide-y divide-stone-100 border-t border-stone-200 px-3 dark:divide-slate-800 dark:border-slate-800">{week.nextWeek.map(d=><div key={d.day} className="flex gap-2 py-3"><p className="w-20 shrink-0 text-sm font-semibold text-slate-900 dark:text-slate-100">{weekday(d.day)}</p><div className="min-w-0 flex-1"><p className="text-xs text-slate-600 dark:text-slate-300">{d.study?t('Enfoque previsto','Aurreikusitako helburua','Suggested focus')+' · ~'+d.budget+' min':t('Día flexible','Egun malgua','Flexible day')}{d.focus.length?' · '+d.focus.map(s=>names[s]).join(' / '):''}</p>{d.targets.map(item=><p key={item.subject} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{names[item.subject]} · {targetName(item)}{d.due[item.subject]>1?' +'+(d.due[item.subject]-1):''}</p>)}</div></div>)}</div><p className="px-3 pb-3 text-xs text-slate-500 dark:text-slate-400">{t('Previsión, no tareas cerradas. Se actualizará con la práctica real.','Aurreikuspena, ez zeregin itxiak. Benetako praktikarekin eguneratuko da.','Forecast, not fixed tasks. Updated from actual practice.')}</p></details>
 </section>;
}
