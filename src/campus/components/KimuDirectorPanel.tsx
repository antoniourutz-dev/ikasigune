import { profileStorageKey } from '../localProfiles';
import { useMemo, useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, Clock, ListChecks } from 'lucide-react';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { SUBJECT_GUARDIANS, GUARDIANS } from '../../guardians/guardianCatalog';
import { SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import { DIRECTOR_BUDGETS, KIMU_DIRECTOR_KEY, buildDirectorSession, blockEvidence, describeBlock, normalizeDirectorSession, readDirectorSession, saveDirectorSession, type DirectorBudget, type DirectorContext } from '../kimuDirector';
import type { CampusLanguage } from '../i18n';
import { KIMU_WEEK_KEY, buildWeeklyPlan, readWeeklyState, saveWeeklyState, recordWeeklySession, type WeeklySettings } from '../kimuWeekly';
import { KimuWeeklyPanel } from './KimuWeeklyPanel';

export function KimuDirectorPanel({context,language}:{context:DirectorContext;language:CampusLanguage}){
  const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
  const [stored,setStored]=useState(()=>readDirectorSession(context));
  const [weekly,setWeekly]=useState(()=>readWeeklyState(context.today));
  const [budgetOverride,setBudgetOverride]=useState<DirectorBudget|null>(null);
  const [saveError,setSaveError]=useState(false);
  const [weekError,setWeekError]=useState(false);
  useEffect(()=>{
    const sync=(e:StorageEvent)=>{
      if(e.key===profileStorageKey(KIMU_DIRECTOR_KEY)||e.key===null)setStored(readDirectorSession(context));
      if(e.key===profileStorageKey(KIMU_WEEK_KEY)||e.key===null)setWeekly(readWeeklyState(context.today));
    };
    const restored=()=>{setStored(readDirectorSession(context));setWeekly(readWeeklyState(context.today));};
    window.addEventListener('storage',sync);window.addEventListener('ikasigune:backup-restored',restored);
    return()=>{window.removeEventListener('storage',sync);window.removeEventListener('ikasigune:backup-restored',restored);};
  },[context]);
  // Capture on return to the campus, and when its real progress snapshot changes.
  // Never extrapolate yesterday's evidence from today's counters.
  useEffect(()=>{
    const session=normalizeDirectorSession(stored,context);
    if(!session)return;
    const before=readWeeklyState(context.today);
    const next=recordWeeklySession(before,session,context);
    if(JSON.stringify(before)!==JSON.stringify(next)){
      if(saveWeeklyState(next)){setWeekly(next);setWeekError(false);}else setWeekError(true);
    }
  },[context,stored]);
  const saved=normalizeDirectorSession(stored,context);
  const week=useMemo(()=>buildWeeklyPlan(weekly,context),[weekly,context]);
  const budget=saved?.budget??budgetOverride??week.recommendedBudget;
  const plan=useMemo(()=>saved??buildDirectorSession(context,budget,week.policy),[saved,context,budget,week.policy]);
  const changeSettings=(settings:WeeklySettings)=>{
    const next={...readWeeklyState(context.today),settings};
    if(saveWeeklyState(next)){setWeekly(next);setBudgetOverride(null);setWeekError(false);}else setWeekError(true);
  };
  const startPlan=()=>{
    if(saved)return true;
    if(!saveDirectorSession(plan)){setSaveError(true);return false;}
    setStored(plan);setSaveError(false);
    const next=recordWeeklySession(readWeeklyState(context.today),plan,context);
    if(saveWeeklyState(next)){setWeekly(next);setWeekError(false);}else setWeekError(true);
    return true;
  };
  const rows=plan.blocks.map(b=>({b,info:describeBlock(b,context,language),evidence:Math.min(b.target,blockEvidence(b,context))}));
  const next=rows.findIndex(r=>r.evidence<r.b.target);
  const completed=rows.filter(r=>r.evidence>=r.b.target).length;
  const minutes=rows.reduce((sum,r)=>sum+r.b.minutes,0);
  const nextInfo=next>=0?rows[next].info:null;
  return <div className="space-y-3"><section className="space-y-4 rounded-2xl border border-[#C7D8B7] bg-[#F7FAF3] p-4 sm:p-5 dark:border-[#354B34] dark:bg-[#151F16]" aria-labelledby="kimu-director-title">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]"><ListChecks size={15}/>{t('TU ITINERARIO','ZURE IBILBIDEA','YOUR LEARNING PATH')}</p>
        <h3 id="kimu-director-title" className="mt-1 font-display text-xl font-bold text-slate-950 dark:text-white">{t('Tu plan de hoy','Gaurko plana','Your plan today')}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t('Kimu ordena tus actividades según tus intentos, los repasos pendientes y el tiempo desde la última práctica.','Kimuk zure saiakerak, egiteke dauden errepasoak eta azken praktikatik igarotako denbora kontuan hartuta antolatzen ditu jarduerak.','Kimu orders activities using your attempts, due reviews and time since last practice.')}</p>
      </div>
      <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-bold text-[#3F5F22] dark:bg-slate-900 dark:text-[#A9CE7A]"><Clock size={16}/> ~{minutes} min</span>
    </div>
    {!saved&&week.today.optional&&<p className="rounded-xl bg-white p-3 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-200">{t('Hoy es un día flexible. Puedes descansar o hacer un repaso corto si te apetece.','Gaur egun malgua da. Atseden hartu edo errepaso laburra egin dezakezu.','Today is a flexible day. You can rest or do a short review if you like.')}</p>}
    {!saved&&!week.today.optional&&week.shortened&&<p className="rounded-xl bg-white p-3 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-200">{t('Kimu propone una sesión más corta porque varios recorridos recientes quedaron parcialmente registrados. Puedes elegir otro tiempo.','Kimuk saio laburragoa proposatzen du azken ibilbide batzuk partzialki erregistratu direlako. Beste denbora bat hauta dezakezu.','Kimu suggests a shorter session because several recent paths were partly recorded. You can choose a different duration.')}</p>}
    {!saved&&<div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('Tiempo disponible','Eskura duzun denbora','Time available')}</span>{DIRECTOR_BUDGETS.map(n=><button type="button" key={n} aria-pressed={budget===n} onClick={()=>setBudgetOverride(n)} className={'min-h-[40px] rounded-lg border px-3 text-sm font-semibold '+(budget===n?'border-[#4B6E2A] bg-[#4B6E2A] text-white':'border-stone-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200')}>{n} min</button>)}</div>}
    {rows.length>0?<><div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><span>{completed}/{rows.length} {t('bloques con práctica registrada','praktika erregistratutako bloke','blocks with recorded practice')}</span><span>{saved?t('Itinerario guardado','Ibilbidea gordeta','Saved itinerary'):t('Propuesta para hoy','Gaurko proposamena','Suggested today')}</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#DFE9D4] dark:bg-slate-700"><div className="h-full rounded-full bg-[#4B6E2A]" style={{width:100*completed/rows.length+'%'}}/></div>
      <div className="space-y-2">{rows.map((r,i)=>{
        const guardian=SUBJECT_GUARDIANS[r.b.subject];const theme=SUBJECT_CHROMATIC_THEMES[r.b.subject];
        const done=r.evidence>=r.b.target;
        return <div key={r.b.subject} className={'flex items-start gap-3 rounded-xl border bg-white p-3 dark:bg-slate-900 '+(i===next?'border-[#4B6E2A] dark:border-[#84B354]':'border-stone-200 dark:border-slate-800')}>
          <div className="shrink-0"><GuardianAvatar guardian={guardian} mood={done?'celebrate':'encourage'} size={46}/></div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className={'text-xs font-bold '+theme.accentTextClass}>{i+1}. {GUARDIANS[guardian].name} · ~{r.b.minutes} min</span><span className="text-xs text-slate-500 dark:text-slate-400">{r.info.reason}</span></div>
            <p className="mt-1 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">{r.info.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{r.info.detail}</p><p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{r.evidence}/{r.b.target} {r.info.evidenceLabel}</p></div>
          {done?<CheckCircle2 size={20} className="mt-1 shrink-0 text-[#4B6E2A]" aria-label={t('Práctica registrada','Praktika erregistratua','Practice recorded')}/>:i===next?<span className="mt-1 shrink-0 rounded-md bg-[#E4EDD9] px-2 py-1 text-xs font-bold text-[#3F5F22]">{t('Ahora','Orain','Now')}</span>:null}
        </div>;
      })}</div>
      {nextInfo?<a href={nextInfo.href} onClick={e=>{if(!startPlan())e.preventDefault();}} className="flex min-h-[48px] w-full items-center justify-between rounded-xl bg-[#4B6E2A] px-4 py-3 text-sm font-bold text-white hover:bg-[#3F5F22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B6E2A]"><span>{saved?t('Continuar con Kimu','Kimurekin jarraitu','Continue with Kimu'):t('Empezar mi recorrido','Hasi nire ibilbidea','Start my learning path')}</span><ArrowRight size={18}/></a>:<p role="status" className="rounded-xl bg-white p-3 text-sm font-bold text-[#3F5F22] dark:bg-slate-900 dark:text-[#A9CE7A]">{t('Has registrado la práctica prevista. Puedes descansar o explorar otro mundo.','Aurreikusitako praktika erregistratu duzu. Atseden hartu edo beste mundu bat araka dezakezu.','Your planned practice is recorded. You can rest or explore another world.')}</p>}
      {saveError&&<p role="alert" className="text-sm text-slate-700 dark:text-slate-200">{t('No se pudo guardar el itinerario en este navegador. Comprueba el almacenamiento local.','Ezin izan da ibilbidea gorde. Egiaztatu tokiko biltegiratzea.','The itinerary could not be saved in this browser. Check local storage.')}</p>}
      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('Los tiempos son orientativos. Solo cuentan respuestas, actividades o retos registrados; abrir una pantalla no completa un bloque. El recorrido se guarda en este navegador y no certifica el dominio.','Denborak orientagarriak dira. Erregistratutako erantzun, jarduera eta erronkak soilik zenbatzen dira; pantaila irekitzeak ez du blokea osatzen. Ibilbidea nabigatzailean gordetzen da, eta ez du maila ziurtatzen.','Times are estimates. Only recorded answers, activities or challenges count; opening a screen does not complete a block. This path is saved in this browser and does not certify mastery.')}</p>
    </>:<p className="rounded-xl bg-white p-3 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">{t('No hay nuevos bloques necesarios según los datos de hoy. Puedes descansar o explorar los mundos.','Gaurko datuen arabera ez da bloke berririk behar. Atseden hartu edo munduak araka ditzakezu.','No additional blocks are needed based on today’s records. Rest or explore the worlds.')}</p>}
  </section><KimuWeeklyPanel week={week} settings={weekly.settings} todayPlan={plan} language={language} onSettings={changeSettings} storageError={weekError}/></div>;
}
