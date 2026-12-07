import { musicLearningGoal } from '../../../../campus/learningGoals';
import { LearningGoalCard } from '../../../../campus/ui/LearningGoalCard';
import { activityStyles } from '../../../../campus/ui/activityStyles';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Headphones, Music2 } from 'lucide-react';
import { GuardianAvatar } from '../../../../guardians/GuardianAvatar';
import { useI18n } from '../../i18n';
import type { GameLaunchConfig, UserProgress } from '../../types/music';
import { DOINU_DOMAINS, DOINU_SKILLS, DOINU_TOLERANCE, getDoinuSkill, type DoinuDomain } from '../../logic/doinuCompetencies';
import { doinuDueSkills, doinuNextSkill, doinuPrerequisite, doinuStatus, normalizeDoinu } from '../../logic/doinuTutor';
import { getTodayDateString } from '../../store/progressLogic';
import { scrollBehavior } from '../../../../campus/motion';

const activity=activityStyles('musica');
const card=activity.surface;
const button=activity.primary;
const secondary=activity.secondary;
type Props={progress:UserProgress;initialSkill?:string;onLaunch:(config:GameLaunchConfig,skillId:string)=>void;onBack:()=>void};
export function DoinuTutorView({progress,initialSkill,onLaunch,onBack}:Props){
 const {language}=useI18n();
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const day=getTodayDateString();
 const state=useMemo(()=>normalizeDoinu(progress.doinuTutor),[progress.doinuTutor]);
 const due=useMemo(()=>doinuDueSkills(progress,day),[progress.doinuTutor,day]);
 const [selected,setSelected]=useState(()=>getDoinuSkill(initialSkill)?.id??due[0]?.skillId??'read:treble:1');
 const skill=getDoinuSkill(selected)!;
 const row=state.entries.find(e=>e.skillId===selected);
 const base=doinuPrerequisite(selected,progress,day);
 const nextSkill=doinuNextSkill(selected,progress,day);
 const future=state.entries.filter(e=>e.dueDay>day).sort((a,b)=>a.dueDay.localeCompare(b.dueDay));
 const fmt=(d:string)=>new Intl.DateTimeFormat(language==='eu'?'eu-ES':language==='en'?'en-GB':'es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
 const status=(id:string)=>{const s=doinuStatus(state.entries.find(e=>e.skillId===id),day);return s==='unobserved'?t('Por explorar','Aztertzeke','Not yet observed'):s==='due'?t('Repaso pendiente','Errepasatzeko','Review due'):s==='retention'?t('Evidencia de retención','Atxikipen-ebidentzia','Retention evidence'):t('En aprendizaje','Ikasten','Learning');};
 const select=(id:string)=>{setSelected(id);window.scrollTo({top:0,behavior: scrollBehavior()});};
 return <div className="space-y-4">
  <button type="button" className={secondary} onClick={onBack}><ArrowLeft size={16}/>{t('Volver a música','Musikara itzuli','Back to music')}</button>
  <section className={card}>
   <div className="flex items-start gap-3"><GuardianAvatar guardian="doinu" mood="encourage" size={62}/><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-[#965414] dark:text-[#F0B469]">Doinu · {t('Tutor musical','Musika-tutorea','Music tutor')}</p><h1 className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{t('Tu siguiente paso','Zure hurrengo pausoa','Your next step')}</h1><p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t('Escucha, comprende, practica y vuelve a recuperar lo aprendido cuando corresponda.','Entzun, ulertu, praktikatu eta ikasitakoa dagokionean gogoratu.','Listen, understand, practise and revisit what you learned when it is due.')}</p></div><div className="shrink-0 rounded-xl bg-[#FAF3E6] px-3 py-2 text-center dark:bg-[#261D14]"><p className="text-2xl font-bold text-[#965414] dark:text-[#F0B469]">{due.length}</p><p className="text-xs text-slate-600 dark:text-slate-300">{t('repasos hoy','gaurko errepasoak','due today')}</p></div></div>
   <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t('Piloto: evidencias de las actividades realizadas en este navegador. No equivale a certificar un nivel musical.','Proba: nabigatzaile honetan egindako jardueren ebidentziak. Ez da musika-mailaren ziurtagiria.','Pilot: evidence from activities in this browser, not a music level certificate.')}</p>
   {due.length>0&&<div className="mt-4 flex flex-wrap gap-2">{due.slice(0,5).map(e=><button type="button" key={e.skillId} className={secondary} onClick={()=>select(e.skillId)}>{getDoinuSkill(e.skillId)!.title[language]}</button>)}</div>}
   {future.length>0&&<p className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><CalendarDays size={16}/>{t('Próximo repaso','Hurrengo errepasoa','Next review')}: {fmt(future[0].dueDay)}</p>}
  </section>
  <section className={card}>
   <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t('Practicar con Doinu','Doinurekin praktikatu','Practise with Doinu')}</h2>
   <label className="mt-3 block text-sm font-semibold text-slate-700 dark:text-slate-200">{t('Objetivo','Helburua','Goal')}<select value={selected} onChange={e=>setSelected(e.target.value)} className="mt-1 block w-full rounded-xl border border-[#EBDCB8] bg-white p-3 text-sm text-slate-900 dark:border-[#3B2E1E] dark:bg-slate-900 dark:text-slate-100">{Object.entries(DOINU_DOMAINS).map(([domain,label])=><optgroup key={domain} label={label[language]}>{DOINU_SKILLS.filter(s=>s.domain===domain).map(s=><option key={s.id} value={s.id}>{s.title[language]}</option>)}</optgroup>)}</select></label>
   <div className="mt-3 rounded-xl bg-[#FAF3E6] p-3 dark:bg-[#261D14]"><p className="text-sm font-bold text-[#965414] dark:text-[#F0B469]">{status(selected)}</p>{row&&<p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{row.sessions} {t('bloques registrados','bloke erregistratu','recorded blocks')} · {t('Último resultado','Azken emaitza','Last result')}: {row.lastScore}% · {t('Etapa de repaso','Errepaso-etapa','Review stage')} {row.stage}/5</p>}{row?.dueDay&&<p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t('Repaso','Errepasoa','Review')}: {row.dueDay<=day?t('hoy','gaur','today'):fmt(row.dueDay)}</p>}</div>
   <div className="mt-3"><LearningGoalCard subject="musica" goal={musicLearningGoal(skill,language)} language={language}/></div>
   {nextSkill&&<div data-testid="doinu-next-skill" className="mt-3 space-y-2 rounded-xl border border-[#EBDCB8] p-3 dark:border-[#3B2E1E]"><p className="text-sm font-bold">{t('Siguiente objetivo sugerido','Hurrengo helburu gomendatua','Suggested next goal')}: {nextSkill.title[language]}</p><p className="text-xs text-slate-600 dark:text-slate-300">{t('El objetivo actual y sus bases tienen evidencia de retención vigente. Puedes explorar un objetivo relacionado sin cambiar el calendario de repaso.','Uneko helburuak eta oinarriek atxikipen-ebidentzia indarrean dute. Lotutako helburua araka dezakezu errepaso-egutegia aldatu gabe.','Current goal and prerequisites have current retention evidence. You may explore a related goal without changing the review calendar.')}</p><button type="button" className={secondary} onClick={()=>select(nextSkill.id)}>{t('Explorar objetivo','Helburua arakatu','Explore goal')}</button></div>}
   {base&&<div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EBDCB8] p-3 text-sm dark:border-[#3B2E1E]"><div><p className="font-bold text-slate-800 dark:text-slate-100">{t('Comprobar una base','Oinarria egiaztatu','Check a prerequisite')}: {base.title[language]}</p><p className="text-xs text-slate-600 dark:text-slate-300">{t('Recomendación, no bloqueo de acceso.','Gomendioa, ez sarbide-blokeoa.','Recommendation, not an access gate.')}</p></div><button type="button" className={secondary} onClick={()=>select(base.id)}>{t('Seleccionar','Hautatu','Select')}</button></div>}
   {(skill.domain==='ear'||skill.domain==='rhythm')&&<p className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"><Headphones size={18} className="shrink-0"/>{t('Activa el sonido y escucha cada estímulo completo antes de responder. Los bloques sin reproducción registrada no avanzan el repaso.','Aktibatu soinua eta entzun estimulu osoa erantzun aurretik. Erreprodukzioa erregistratu gabe, errepasoak ez du aurrera egiten.','Turn on sound and listen to each full stimulus before responding. Blocks without playback evidence do not advance review.')}</p>}
   {skill.domain==='performance'&&<div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300"><p>{t('Para comparar la interpretación: 80 BPM, tolerancia','Interpretazioa alderatzeko: 80 BPM, tolerantzia','For comparable performance: 80 BPM, tolerance')} ±{DOINU_TOLERANCE[skill.config.level??1]} ms. {t('Puedes calibrar la latencia; la medición depende del dispositivo.','Latentzia kalibra dezakezu; neurketa gailuaren araberakoa da.','You can calibrate latency; measurements depend on the device.')}</p>{row?.timing&&<p>{t('Última ejecución','Azken interpretazioa','Last performance')}: {row.timing.correct} {t('a tiempo','garaiz','on time')} · {row.timing.early} {t('adelantadas','aurreratu','early')} · {row.timing.late} {t('tardías','berandu','late')} · {row.timing.missed} {t('omitidas','falta','missed')} · {row.timing.extra} {t('extra','soberan','extra')}</p>}</div>}
   <button type="button" className={button+' mt-4'} onClick={()=>onLaunch({...skill.config},skill.id)}>{t('Empezar actividad','Hasi jarduera','Start activity')}<ArrowRight size={17}/></button>
   <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('El tutor registra bloques completos del objetivo. Para avanzar, debe superarse el criterio de la actividad en un día de repaso. Intervalos: 1, 3, 7, 14 y 30 días.','Tutoreak helburuko bloke osoak erregistratzen ditu. Aurrera egiteko, jardueraren irizpidea bete behar da errepaso-egunean. Tarteak: 1, 3, 7, 14 eta 30 egun.','The tutor records complete blocks for the target. Advance by meeting the activity criterion on a review day. Intervals: 1, 3, 7, 14 and 30 days.')}</p>
  </section>
  <section className={card}><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100"><Music2 size={20} className="text-[#965414] dark:text-[#F0B469]"/>{t('Mapa de competencias','Gaitasunen mapa','Competence map')}</h2><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t('La lectura, el oído, el ritmo, la teoría y la ejecución se observan por separado. La interpretación evaluada aquí es rítmica, no instrumental.','Irakurketa, entzumena, erritmoa, teoria eta interpretazioa bereizita behatzen dira. Hemen erritmo-interpretazioa ebaluatzen da, ez instrumentala.','Reading, ear, rhythm, theory and performance are tracked separately. Performance here is rhythmic, not instrumental.')}</p>
  <div className="mt-4 space-y-2">{Object.entries(DOINU_DOMAINS).map(([domain,label])=>{
    const skills=DOINU_SKILLS.filter(s=>s.domain===domain as DoinuDomain);
    const observed=state.entries.filter(e=>skills.some(s=>s.id===e.skillId));
    const retained=observed.filter(e=>doinuStatus(e,day)==='retention').length;
    return <details key={domain} className="rounded-xl border border-[#EBDCB8] dark:border-[#3B2E1E]"><summary className="cursor-pointer p-3 text-sm font-bold text-slate-900 dark:text-slate-100">{label[language]} <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">· {observed.length}/{skills.length} {t('observados','behatuak','observed')} · {retained} {t('con retención','atxikipenarekin','with retention evidence')}</span></summary><div className="divide-y divide-stone-100 border-t border-[#EBDCB8] dark:divide-slate-800 dark:border-[#3B2E1E]">{skills.map(s=><div key={s.id} className="flex items-center justify-between gap-2 p-3"><div className="min-w-0"><p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{s.title[language]}</p><p className="text-xs text-slate-500 dark:text-slate-400">{status(s.id)}</p></div><button type="button" className={secondary} onClick={()=>select(s.id)}>{t('Practicar','Landu','Practise')}</button></div>)}</div></details>;
  })}</div></section>
 </div>;
}
