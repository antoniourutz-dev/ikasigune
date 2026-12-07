import { profileStorageKey } from '../localProfiles';
import { useMemo, useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, Clock, ListChecks } from 'lucide-react';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { SUBJECT_GUARDIANS, GUARDIANS } from '../../guardians/guardianCatalog';
import { CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import { CampusDisclosure } from '../ui/CampusDisclosure';
import { CampusProgressBar } from '../ui/Primitives';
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
  const nextRow=next>=0?rows[next]:null;
  const nextInfo=nextRow?.info;
  return <div className="space-y-3">
    <section data-testid="kimu-today" className="space-y-3 rounded-2xl border border-[#C7D8B7] bg-[#F7FAF3] p-2.5 sm:p-5 dark:border-[#354B34] dark:bg-[#151F16]" aria-labelledby="kimu-director-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="kimu-director-title" className="flex items-center gap-2 font-display text-base font-bold text-slate-950 dark:text-white"><ListChecks size={18} aria-hidden="true"/>{t('Tu plan de hoy','Gaurko plana','Your plan today')}</h3>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#3F5F22] dark:text-[#A9CE7A]"><Clock size={15} aria-hidden="true"/> ~{minutes} min · {saved?t('Guardado','Gordeta','Saved'):t('Propuesto','Proposatuta','Suggested')}</span>
      </div>
      {!saved&&week.today.optional&&<p className="text-sm text-slate-700 dark:text-slate-200">{t('Hoy es un día flexible. Puedes descansar o hacer un repaso corto si te apetece.','Gaur egun malgua da. Atseden hartu edo errepaso laburra egin dezakezu.','Today is a flexible day. You can rest or do a short review if you like.')}</p>}
      {!saved&&!week.today.optional&&week.shortened&&<p className="text-sm text-slate-700 dark:text-slate-200">{t('Kimu propone una sesión más corta. Puedes elegir otro tiempo.','Kimuk saio laburragoa proposatzen du. Beste denbora bat hauta dezakezu.','Kimu suggests a shorter session. You can choose a different duration.')}</p>}
      {nextRow&&nextInfo?<div className="space-y-3 rounded-xl border border-[#C7D8B7] bg-white p-3 sm:flex sm:items-center sm:gap-4 sm:space-y-0 sm:p-4 dark:border-[#354B34] dark:bg-slate-900">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="hidden shrink-0 min-[375px]:block"><GuardianAvatar guardian={SUBJECT_GUARDIANS[nextRow.b.subject]} mood="encourage" size={40}/></span>
          <div className="min-w-0">
            <p className={'text-xs font-bold '+SUBJECT_CHROMATIC_THEMES[nextRow.b.subject].accentTextClass}>{t('Siguiente actividad','Hurrengo jarduera','Next activity')} · ~{nextRow.b.minutes} min · {GUARDIANS[SUBJECT_GUARDIANS[nextRow.b.subject]].name}</p>
            <p className="mt-1 font-display text-lg font-bold leading-snug text-slate-950 dark:text-white">{nextInfo.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{nextInfo.reason}</p>
            <p data-testid="kimu-next-objective" className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">{nextInfo.goal.objective}</p>
          </div>
        </div>
        <a data-testid="kimu-next-action" href={nextInfo.href} onClick={e=>{if(!startPlan())e.preventDefault();}} className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} min-h-[48px] w-full justify-between text-left sm:w-auto`}><span>{saved?t('Continuar con Kimu','Kimurekin jarraitu','Continue with Kimu'):t('Empezar mi recorrido','Hasi nire ibilbidea','Start my learning path')}</span><ArrowRight size={18} aria-hidden="true"/></a>
      </div>:<p role="status" className="rounded-xl bg-white p-3 text-sm font-bold text-[#3F5F22] dark:bg-slate-900 dark:text-[#A9CE7A]">{rows.length?t('Has registrado la práctica prevista. Puedes descansar o explorar otro mundo.','Aurreikusitako praktika erregistratu duzu. Atseden hartu edo beste mundu bat araka dezakezu.','Your planned practice is recorded. You can rest or explore another world.'):t('No hay nuevos bloques necesarios según los datos de hoy. Puedes descansar o explorar los mundos.','Gaurko datuen arabera ez da bloke berririk behar. Atseden hartu edo munduak araka ditzakezu.','No additional blocks are needed based on today’s records. Rest or explore the worlds.')}</p>}
      {saveError&&<p role="alert" className="text-sm text-slate-700 dark:text-slate-200">{t('No se pudo guardar el itinerario en este navegador. Comprueba el almacenamiento local.','Ezin izan da ibilbidea gorde. Egiaztatu tokiko biltegiratzea.','The itinerary could not be saved in this browser. Check local storage.')}</p>}
      {rows.length>0&&<div className="space-y-1.5"><p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{completed}/{rows.length} {t('bloques con práctica registrada','praktika erregistratutako bloke','blocks with recorded practice')}</p><CampusProgressBar percent={100*completed/rows.length} barClass="bg-[#4B6E2A] dark:bg-[#84B354]" label={t('Práctica registrada del itinerario','Ibilbideko praktika erregistratua','Recorded practice in the learning path')}/></div>}
      <CampusDisclosure testId="kimu-plan-details" title={saved?t('Ver recorrido completo','Ikusi ibilbide osoa','View full learning path'):t('Ajustar tiempo y ver recorrido','Egokitu denbora eta ikusi ibilbidea','Adjust time and view learning path')}>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{t('Kimu ordena tus actividades según tus intentos, los repasos pendientes y el tiempo desde la última práctica.','Kimuk zure saiakerak, egiteke dauden errepasoak eta azken praktikatik igarotako denbora kontuan hartuta antolatzen ditu jarduerak.','Kimu orders activities using your attempts, due reviews and time since last practice.')}</p>
        {!saved&&<div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t('Tiempo disponible','Eskura duzun denbora','Time available')}</span>{DIRECTOR_BUDGETS.map(n=><button type="button" key={n} aria-pressed={budget===n} onClick={()=>setBudgetOverride(n)} className={CAMPUS_UI_CLASSES.navigationControl+' border px-3 text-sm font-semibold '+(budget===n?'border-[#4B6E2A] bg-[#4B6E2A] text-white':'border-stone-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200')}>{n} min</button>)}</div>}
        <ol className="space-y-2">{rows.map((r,i)=>{
          const guardian=SUBJECT_GUARDIANS[r.b.subject];const theme=SUBJECT_CHROMATIC_THEMES[r.b.subject];const done=r.evidence>=r.b.target;
          return <li key={r.b.subject} className="flex items-start gap-2 rounded-xl border border-stone-200 p-3 dark:border-slate-700">
            <GuardianAvatar guardian={guardian} mood={done?'celebrate':'encourage'} size={40}/>
            <div className="min-w-0 flex-1"><p className={'text-xs font-bold '+theme.accentTextClass}>{i+1}. {GUARDIANS[guardian].name} · ~{r.b.minutes} min</p><p className="mt-1 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">{r.info.title}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{r.info.reason} · {r.info.detail}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{r.info.goal.criterion}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{r.evidence}/{r.b.target} {r.info.evidenceLabel}</p></div>
            {done?<CheckCircle2 size={20} className="shrink-0 text-[#4B6E2A]" aria-label={t('Práctica registrada','Praktika erregistratua','Practice recorded')}/>:i===next?<span className="shrink-0 text-xs font-bold text-[#3F5F22] dark:text-[#A9CE7A]">{t('Ahora','Orain','Now')}</span>:null}
          </li>;
        })}</ol>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{t('Los tiempos son orientativos. Solo cuentan respuestas, actividades o retos registrados; abrir una pantalla no completa un bloque. El recorrido se guarda en este navegador y no certifica el dominio.','Denborak orientagarriak dira. Erregistratutako erantzun, jarduera eta erronkak soilik zenbatzen dira; pantaila irekitzeak ez du blokea osatzen. Ibilbidea nabigatzailean gordetzen da, eta ez du maila ziurtatzen.','Times are estimates. Only recorded answers, activities or challenges count; opening a screen does not complete a block. This path is saved in this browser and does not certify mastery.')}</p>
      </CampusDisclosure>
    </section>
    <CampusDisclosure testId="kimu-week" title={t('Mi semana con Kimu','Nire astea Kimurekin','My week with Kimu')} description={t('Calendario, días de estudio y ritmo habitual.','Egutegia, ikasteko egunak eta ohiko erritmoa.','Calendar, study days and usual pace.')}>
      <KimuWeeklyPanel week={week} settings={weekly.settings} todayPlan={plan} language={language} onSettings={changeSettings} storageError={weekError}/>
    </CampusDisclosure>
  </div>;
}
