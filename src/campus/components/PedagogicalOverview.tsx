import { TransferCheckView } from './TransferCheckView';
import { ArrowRight, BookOpenCheck, CalendarDays, Lightbulb, Printer } from 'lucide-react';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { SUBJECT_GUARDIANS } from '../../guardians/guardianCatalog';
import { CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import { CampusDisclosure } from '../ui/CampusDisclosure';
import { competencyGroups, subjectPriority, panelSubjectName, type PedagogicalPanelData } from '../pedagogicalPanel';
import type { SubjectLearning } from '../learningProfile';
import type { CampusLanguage } from '../i18n';
import { buildDirectorSession, describeBlock, readDirectorSession, blockEvidence, type DirectorContext } from '../kimuDirector';
import { buildWeeklyPlan, readWeeklyState } from '../kimuWeekly';
const card=CAMPUS_UI_CLASSES.surfaceCard+' min-w-0 space-y-3 p-3 sm:p-5';
const secondary=CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonSecondary;
const primary=CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonPrimary;
const muted='text-sm leading-relaxed text-slate-600 dark:text-slate-300';
const tr=(language:CampusLanguage,es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
const format=(day:string,language:CampusLanguage)=>new Intl.DateTimeFormat(language==='eu'?'eu-ES':language==='en'?'en-GB':'es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));

export function NextLearningStep({context,language}:{context:DirectorContext;language:CampusLanguage}){
  const t=(es:string,eu:string,en:string)=>tr(language,es,eu,en);
  const week=buildWeeklyPlan(readWeeklyState(context.today),context);
  const saved=readDirectorSession(context),plan=saved??buildDirectorSession(context,week.recommendedBudget,week.policy);
  const next=plan.blocks.find(b=>blockEvidence(b,context)<b.target);
  const info=next?describeBlock(next,context,language):null;
  return <section data-testid="student-next-step" className={card}>
    <div className="flex items-start gap-3"><GuardianAvatar guardian="kimu" size={52} mood="encourage"/><div className="min-w-0">
      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">{t('Mi próximo paso','Nire hurrengo pausoa','My next step')}</h2>
      <p className={muted}>{t('Un objetivo a la vez. Kimu utiliza tus registros, no tus puntos.','Helburu bat aldi bakoitzean. Kimuk zure erregistroak erabiltzen ditu, ez puntuak.','One goal at a time. Kimu uses your records, not your points.')}</p>
    </div></div>
    {next&&info?<div className="space-y-2 rounded-xl border border-[#DCE4CE] bg-[#F7FAF3] p-3 dark:border-[#354B34] dark:bg-[#151F16]">
      <p className="text-xs font-semibold text-[#3F5F22] dark:text-[#A9CE7A]">{panelSubjectName(next.subject,language)} · {info.reason} · ~{next.minutes} min</p>
      <p className="font-bold text-slate-900 dark:text-white">{info.title}</p><p className={muted}>{info.detail}</p><p className="text-sm font-semibold">{info.goal.objective}</p><p className={muted}>{info.goal.criterion}</p>
      <p className="text-xs text-slate-600 dark:text-slate-300">{blockEvidence(next,context)}/{next.target} {info.evidenceLabel} · {t('objetivo de práctica, no de dominio','praktika-helburua, ez menderatze-maila','practice goal, not mastery')}</p>
      <a href="#/" className={primary+' w-full sm:w-auto'}>{saved?t('Continuar con Kimu','Kimurekin jarraitu','Continue with Kimu'):t('Abrir el plan de Kimu','Kimuren plana ireki','Open Kimu’s plan')}<ArrowRight size={16} aria-hidden="true"/></a>
    </div>:<p className={muted}>{t('No hay bloques pendientes en la propuesta de hoy. Puedes descansar o explorar otra actividad.','Gaurko proposamenean ez dago egiteko blokerik. Atseden hartu edo beste jarduera bat arakatu dezakezu.','No pending blocks in today’s suggestion. You can rest or explore another activity.')}</p>}
  </section>;
}
function SubjectCard({s,language,audience}:{s:SubjectLearning;language:CampusLanguage;audience:'student'|'family'|'teacher'}){
  const t=(es:string,eu:string,en:string)=>tr(language,es,eu,en),theme=SUBJECT_CHROMATIC_THEMES[s.subject];
  const unit=s.subject==='matematicas'?t('temas','gai','topics'):s.subject==='musica'?t('objetivos','helburu','goals'):t('formas','forma','forms');
  const priority=subjectPriority(s),days=[...new Set(s.objectives.flatMap(x=>x.checks.map(d=>d.day)))].sort();
  const advice=s.subject==='matematicas'?t('Pide que explique el procedimiento y pruebe un ejemplo parecido antes de ofrecer una pista.','Eskatu prozedura azaltzeko eta antzeko adibide bat egiteko pista eman aurretik.','Ask for an explanation and a similar example before offering a hint.'):s.subject==='musica'?t('Practica el objetivo en un bloque corto, con sonido si corresponde, sin exigir velocidad.','Landu helburua bloke laburrean, behar denean soinuarekin, abiadura eskatu gabe.','Practise the goal in a short block, with sound where appropriate, without demanding speed.'):t('Invita a recuperar una forma en una frase nueva antes de consultar el modelo.','Gonbidatu forma esaldi berri batean gogoratzera eredua ikusi aurretik.','Invite recall of a form in a new sentence before looking at the model.');
  return <article data-testid={'pedagogy-subject-'+s.subject} className={card+' border-t-4 '+theme.softBorderClass}>
    <div className="flex items-center gap-2"><GuardianAvatar guardian={SUBJECT_GUARDIANS[s.subject]} size={42}/><div className="min-w-0">
      <h3 className={'font-display text-lg font-bold '+theme.accentTextClass}>{panelSubjectName(s.subject,language)}</h3>
      <p className="text-xs text-slate-600 dark:text-slate-300">{t('Tutor','Tutorea','Tutor')} · {s.objectives.length} {unit} {t('observados','behatuak','observed')}</p></div></div>
    {s.objectives.length===0?<p data-testid="pedagogy-no-evidence" className={muted}>{t('Sin observaciones de tutor todavía. No significa falta de capacidad.','Oraindik ez dago tutorearen behaketarik. Ez du gaitasunik eza adierazten.','No tutor observations yet. This does not imply a lack of ability.')}</p>:<>
      <dl className="grid grid-cols-2 gap-2 text-xs">
        {[
          [s.initial,t('Criterio inicial alcanzado','Hasierako irizpidea beteta','Initial criterion met')],
          [s.retained,t('Retención actual','Uneko atxikipena','Current retention')],
          [s.due,t('Repasos pendientes','Egiteke dauden errepasoak','Reviews due')],
          [s.longVerified,t('Comprobación histórica ≥14 días','≥14 eguneko egiaztapena','Historical check ≥14 days')],
        ].map(([value,label])=><div key={label} className={'rounded-xl p-2.5 '+theme.softSurfaceClass}><dt className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</dt><dd className={'text-xl font-bold tabular-nums '+theme.accentTextClass}>{value}</dd></div>)}
      </dl>
      <p className="text-xs text-slate-600 dark:text-slate-300">{days.length?days.length+' '+t('fechas con evidencia · última:','ebidentziadun data · azkena:','evidence dates · latest:')+' '+format(days.at(-1)!,language):t('Sin historial fechado disponible para estos registros.','Ez dago datadun historiarik erregistro hauetarako.','No dated history available for these records.')}</p>
      {s.recurrent.length>0&&<p data-testid="recurring-difficulty" className="text-sm font-semibold text-amber-900 dark:text-amber-200">{s.recurrent.length} {t('objetivo(s) con dificultad en dos o más fechas','helburu, bi datatan edo gehiagotan zailtasunekin','goal(s) with difficulties on two or more dates')}</p>}
      <details className="rounded-xl border border-stone-200 p-3 dark:border-slate-700"><summary className={'cursor-pointer py-2 text-sm font-bold '+CAMPUS_UI_CLASSES.focusRing}>{t('Competencias observadas','Behatutako gaitasunak','Observed competencies')}</summary>
        <div className="divide-y divide-stone-200 dark:divide-slate-700">{competencyGroups(s,language).map(g=><div key={g.name} className="space-y-1 py-2">
          <p className="text-sm font-semibold">{g.name}</p><p className="text-xs text-slate-600 dark:text-slate-300">{g.observed} {unit} · {g.initial} {t('criterio inicial','hasierako irizpidea','initial')} · {g.retained} {t('retención','atxikipena','retained')} · {g.due} {t('repaso pendiente','errepaso egiteke','due')} · {g.longVerified} {t('comprobación ≥14 días','≥14 eguneko egiaztapena','checks ≥14 days')}</p>
        </div>)}</div>
      </details>
      {priority&&<div data-testid="subject-priority" className="space-y-1 rounded-xl border border-stone-200 p-3 dark:border-slate-700">
        <p className="flex items-center gap-1.5 text-xs font-bold"><Lightbulb size={15} aria-hidden="true"/>{priority.reason==='due'?t('Revisar primero','Lehenik berrikusi','Review first'):priority.reason==='recurrent'?t('Reforzar con ejemplos','Adibideekin indartu','Reinforce with examples'):t('Continuar practicando','Praktikatzen jarraitu','Keep practising')}</p>
        <p className="break-words text-sm font-semibold">{priority.objective.title}</p>
        <p className="text-xs text-slate-600 dark:text-slate-300">{priority.objective.errorDays>=2?t('Resultado no satisfactorio en','Emaitza desegokia','Unsuccessful result on')+' '+priority.objective.errorDays+' '+t('fechas registradas.','data erregistratutan.','recorded dates.'):priority.objective.dueDay&&priority.reason==='due'?t('Repaso previsto:','Aurreikusitako errepasoa:','Review scheduled:')+' '+format(priority.objective.dueDay,language):t('Aún se está comprobando este objetivo.','Helburu hau egiaztatzen ari da oraindik.','This goal is still being checked.')}</p>
        {audience!=='student'&&<p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{advice}</p>}
      </div>}
      {!priority&&<p className="text-xs text-slate-600 dark:text-slate-300">{t('No hay un repaso prioritario de tutor en esta materia según los registros actuales.','Uneko erregistroen arabera ez dago lehentasunezko tutore-errepasorik ikasgai honetan.','No priority tutor review in this subject according to the current records.')}</p>}
    </>}
    {audience==='student'&&<a href={s.subject==='matematicas'?'#/matematicas?view=tutor':s.subject==='musica'?'#/musica?section=tutor':'#/euskara?view=tailerra&review=1'} className={secondary+' w-full'}>{t('Abrir tutor','Tutorea ireki','Open tutor')}<ArrowRight size={16} aria-hidden="true"/></a>}
  </article>;
}

export function GuidedBiraEvidence({data,language,allowLinks}:{data:PedagogicalPanelData;language:CampusLanguage;allowLinks:boolean}){
  const t=(es:string,eu:string,en:string)=>tr(language,es,eu,en);
  return <section data-testid="guided-bira-evidence" className={card}>
    <h3 className="font-display text-lg font-bold text-[#0B636A] dark:text-[#6FD3D8]">{t('Aventuras guiadas de Bira','Biraren abentura gidatuak','Bira guided adventures')}</h3>
    <p className={muted}>{t('Evidencias de las aventuras, separadas de las formas del tutor. Un repaso guiado es una comprobación puntual, no una acreditación de nivel ni retención del tutor.','Abenturetako ebidentziak, tutorearen formetatik bereizita. Errepaso gidatua egiaztapen puntuala da, ez mailaren egiaztagiria edo tutorearen atxikipena.','Adventure evidence, separate from tutor forms. A guided review is a single check, not a level certificate or tutor retention.')}</p>
    {!data.missions.length?<p className={muted}>{t('Todavía no hay aventuras registradas.','Oraindik ez dago abentura erregistraturik.','No recorded adventures yet.')}</p>:<div className="space-y-2">{data.missions.map(m=><details key={m.id} data-testid={'bira-mission-'+m.id} className="rounded-xl border border-[#CCE6E7] p-3 dark:border-[#1E3B40]">
      <summary className={'cursor-pointer py-2 text-sm font-bold '+CAMPUS_UI_CLASSES.focusRing}>{m.title} · {m.completedOn?t('Finalizada','Amaituta','Completed'):`${m.stepsConfirmed}/${m.stepsTotal} ${t('pasos','urrats','steps')}`}{m.reviewAvailable?' · '+t('Repaso pendiente','Errepasatzeko','Review due'):''}</summary>
      <div className="space-y-3 pt-2"><p className={muted}>{m.goal}</p>
        {m.completedOn&&<p className="text-xs">{t('Fecha de finalización','Amaiera-data','Completion date')}: {format(m.completedOn,language)}</p>}
        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-[#EBF6F6] p-3 dark:bg-[#122427]"><dt>{t('Ejercicios resueltos','Ariketa ebatziak','Exercises solved')}</dt><dd className="text-xl font-bold tabular-nums">{m.solved}/{m.questionTotal}</dd></div>
          <div className="rounded-xl bg-[#EBF6F6] p-3 dark:bg-[#122427]"><dt>{t('Al primer intento (respondidos)','Lehen saiakeran (erantzundakoak)','First attempt (answered)')}</dt><dd className="text-xl font-bold tabular-nums">{m.attempted?m.firstCorrect+'/'+m.attempted:'—'}</dd></div>
        </dl>
        <p className={muted}>{t('Respuestas escritas correctas a la primera sin consulta del cuaderno registrada:','Lehen saiakeran zuzen idatzitako erantzunak, koaderno-kontsulta erregistratu gabe:','First-try written successes without recorded notebook consultation:')} {m.written.attempted?m.written.firstWithoutNotebook+'/'+m.written.attempted:'—'}</p>
        <p className={muted}>{t('Aciertos de escucha al primer intento:','Lehen saiakerako entzumen-asmatzeak:','First-attempt listening successes:')} {m.listening.attempted?m.listening.firstCorrect+'/'+m.listening.attempted:t('sin evidencia auditiva registrada','entzumen-ebidentziarik gabe','no recorded listening evidence')}.</p>
        {m.fallbackReading>0&&<p className={muted}>{m.fallbackReading} {t('actividad(es) de escucha realizadas como lectura; no cuentan como escucha.','entzumen-jarduera irakurketaz eginda; ez dira entzumen gisa zenbatzen.','listening activity/activities completed as reading; not listening evidence.')}</p>}
        {m.oralSelfPractice&&<p className={muted}>{t('Práctica oral personal, sin evaluación automática.','Norberaren ahozko praktika, ebaluazio automatikorik gabe.','Speaking self-practice, not automatically assessed.')}</p>}
        {m.review&&<div data-testid="bira-delayed-review" className="rounded-xl border border-stone-200 p-3 dark:border-slate-700"><p className="font-bold">{t('Comprobación de recuerdo','Oroimenaren egiaztapena','Recall check')} · {m.review.answered===m.review.total?t('Completa','Osatuta','Complete'):t('En curso','Abian','In progress')}</p>
          <p className={muted}>{m.review.correct}/{m.review.answered} {t('aciertos registrados','asmatze erregistratu','recorded successes')} · {m.review.answered}/{m.review.total} {t('respuestas','erantzun','answers')}</p><p className="text-xs text-slate-600 dark:text-slate-300">{format(m.review.day,language)} · {m.review.gap} {t('días desde el final de la aventura (fecha del registro)','egun abentura amaitu zenetik (erregistroaren data)','days since adventure completion (record date)')} · {m.review.helpConsulted} {t('consultas de ayuda registradas','laguntza-kontsulta erregistratu','recorded help consultations')}</p></div>}
        {m.reviewDueDay&&!m.review&&<p className={muted}>{t('Repaso previsto desde','Errepasoa aurreikusita','Review scheduled from')} {format(m.reviewDueDay,language)}.</p>}
        {allowLinks&&<a className={secondary} href={'#/euskara?view='+(m.reviewAvailable?'gogoratu':'abentura')+'&mission='+encodeURIComponent(m.id)}>{m.reviewAvailable?t('Abrir repaso','Errepasoa ireki','Open review'):t('Ver aventura','Abentura ikusi','View adventure')}<ArrowRight size={15} aria-hidden="true"/></a>}
      </div>
    </details>)}</div>}
  </section>;
}
export function PedagogicalOverview({data,language,audience,name}:{data:PedagogicalPanelData;language:CampusLanguage;audience:'student'|'family'|'teacher';name?:string}){
  const t=(es:string,eu:string,en:string)=>tr(language,es,eu,en);
  return <section data-testid={'pedagogical-overview-'+audience} className="space-y-4">
    <div className="space-y-1"><div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-950 dark:text-white"><BookOpenCheck size={20} aria-hidden="true"/>{audience==='family'?t('Acompañar el aprendizaje','Ikaskuntzan lagundu','Support learning'):t('Evidencias de aprendizaje','Ikaskuntza-ebidentziak','Learning evidence')}{name?' · '+name:''}</h2>
      {audience==='family'&&<button type="button" className={'no-print '+secondary} onClick={()=>window.print()}><Printer size={16} aria-hidden="true"/>{t('Imprimir seguimiento','Jarraipena inprimatu','Print progress')}</button>}
    </div><p className={muted}>{t('Los temas, objetivos musicales y formas lingüísticas son unidades distintas. No se combinan en una nota. La retención sigue criterios piloto del tutor; una comprobación histórica puede coexistir con un repaso pendiente.','Gaiak, musika-helburuak eta hizkuntza-formak unitate desberdinak dira. Ez dira nota bakarrean batzen. Atxikipenak tutorearen proba-irizpideak jarraitzen ditu; egiaztapen historikoa eta egiteke dagoen errepasoa batera ager daitezke.','Topics, musical goals and language forms are different units, not a single grade. Retention follows tutor pilot criteria; historical checks may coexist with a due review.')}</p></div>
    <div className="grid min-w-0 gap-3 lg:grid-cols-3">{data.profile.subjects.map(s=><SubjectCard key={s.subject} s={s} language={language} audience={audience}/>)}</div>
    {audience==='family'&&<section className={card}><h3 className="flex items-center gap-2 font-display text-lg font-bold"><CalendarDays size={18} aria-hidden="true"/>{t('Cómo ayudar esta semana','Nola lagundu aste honetan','How to help this week')}</h3><p className={muted}>{t('Elegid una prioridad de las observadas. Haced sesiones cortas y dejad que explique lo que recuerda antes de ayudarle. Volved a comprobarlo en otra fecha. Si faltan registros, empezad por practicar, no por sacar conclusiones.','Aukeratu behatutako lehentasun bat. Egin saio laburrak eta utzi gogoratzen duena azaltzen lagundu aurretik. Egiaztatu berriro beste data batean. Erregistrorik ez badago, hasi praktikatzen, ez ondorioak ateratzen.','Choose one observed priority. Keep sessions short and let the learner explain what they recall before helping. Check again on another date. If records are missing, start with practice rather than conclusions.')}</p><a href="#/" className={secondary}>{t('Consultar el plan de Kimu','Kimuren plana ikusi','View Kimu’s plan')}<ArrowRight size={16} aria-hidden="true"/></a></section>}
    <CampusDisclosure testId="transfer-disclosure" defer title={t('Aplicación en situaciones nuevas · piloto','Egoera berrietan aplikatu · proba','Apply in new situations · pilot')} description={t('Comprobaciones separadas de los resultados del tutor.','Tutorearen emaitzetatik bereizitako egiaztapenak.','Checks separate from tutor results.')}><TransferCheckView data={data} language={language} audience={audience}/></CampusDisclosure>
    <GuidedBiraEvidence data={data} language={language} allowLinks={audience!=='teacher'}/>
  </section>;
}
