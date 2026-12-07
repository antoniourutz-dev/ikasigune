/** Internal catalogue traceability. Rows describe content, never student results,
 * official curriculum compliance, or an approval by a human reviewer. */
import { TOPICS, LABS } from '../modules/abaco/math/curriculum';
import { INTERACTIVE_ACTIVITY_BANK } from '../modules/abaco/math/activityCatalog';
import { COURSE_LEVELS, GAME_CATALOG } from '../modules/musika/data/curriculum';
import { DOINU_SKILLS } from '../modules/musika/logic/doinuCompetencies';
import { getMusicGameTitle } from '../modules/musika/logic/conceptCatalog';
import { BIRA_MISSIONS, BIRA_GRAMMAR, copy } from '../modules/euskara/data/biraCurriculum';
import { BIRA_LAB, LAB_TOPICS } from '../modules/euskara/data/biraLab';
import { BIRA_BANK_CHECKS } from '../modules/euskara/data/biraBank';
import { mathLearningGoal, musicLearningGoal, KU_GOALS } from './learningGoals';
import type { ActiveSubjectId } from './studentAggregator';
import type { CampusLanguage } from './i18n';
const tr=(l:CampusLanguage,es:string,eu:string,en:string)=>l==='eu'?eu:l==='en'?en:es;
export type MatrixRow={id:string;subject:ActiveSubjectId;kind:string;competency:string;title:string;goal:string;understand:string;practice:string;apply:string;check:string;source:string;review:'pending-human-review';href:string};
const category={
 numeros:['Sentido numérico y cálculo','Zenbakiak eta kalkulua','Number sense and calculation'],
 'medidas-geometria':['Medida y geometría','Neurria eta geometria','Measurement and geometry'],
 'algebra-funciones':['Álgebra y datos','Aljebra eta datuak','Algebra and data'],
 problemas:['Resolución de problemas','Problemak ebaztea','Problem solving']
} as const;
export function buildContentMatrix(language:CampusLanguage):MatrixRow[]{
 const t=(es:string,eu:string,en:string)=>tr(language,es,eu,en);
 const pending=t('Sin comprobación específica en esta fila','Ez dago egiaztapen espezifikorik errenkada honetan','No specific check in this row');
 const rows:MatrixRow[]=[];
 const add=(r:Omit<MatrixRow,'review'>)=>rows.push({...r,review:'pending-human-review'});
 for(const topic of TOPICS){
  const lab=LABS.find(l=>l.id===topic.labId);
  const related=INTERACTIVE_ACTIVITY_BANK.filter(a=>a.topicId===topic.id);
  const diagnostic=KU_GOALS[topic.id];
  add({id:'math-topic:'+topic.id,subject:'matematicas',kind:t('Tema','Gaia','Topic'),competency:category[topic.category][language==='eu'?1:language==='en'?2:0],
   title:topic.title,goal:mathLearningGoal(topic.id).objective,understand:topic.cpaStages.concreto+' → '+topic.cpaStages.pictorico,
   practice:topic.cpaStages.abstracto+' · '+related.length+' '+t('actividades de taller','tailer-jarduera','workshop activities'),
   apply:lab?t('Laboratorio vinculado: ','Lotutako laborategia: ','Linked lab: ')+lab.title:pending,
   check:diagnostic?diagnostic+' '+mathLearningGoal(topic.id,true).criterion:pending+'; '+t('práctica habitual','ohiko praktika','ordinary practice'),
   source:'curriculum / '+topic.id,href:'#/matematicas?view=practica&topic='+encodeURIComponent(topic.id)});
 }
 for(const lab of LABS)add({id:'math-lab:'+lab.id,subject:'matematicas',kind:t('Laboratorio','Laborategia','Lab'),competency:lab.branch,title:lab.title,
  goal:lab.guidedInquiry.conclusion,understand:lab.guidedInquiry.hypothesisQuestion,practice:lab.guidedInquiry.experimentStep,apply:t('Manipulación guiada','Manipulazio gidatua','Guided manipulation'),
  check:t('Hipótesis y conclusión; explorar no demuestra retención','Hipotesia eta ondorioa; arakatzeak ez du atxikipena frogatzen','Hypothesis and conclusion; exploration does not establish retention'),source:'LABS / '+lab.id,href:'#/matematicas?view=laboratorios&lab='+encodeURIComponent(lab.id)});
 for(const level of COURSE_LEVELS)for(const lesson of level.lessons)add({id:'music-lesson:'+lesson.id,subject:'musica',kind:t('Lección','Ikasgaia','Lesson'),competency:t('Lenguaje y práctica musical','Musika-hizkuntza eta praktika','Musical language and practice'),
  title:lesson.title[language],goal:lesson.keyTakeaway[language],understand:lesson.summary[language],practice:getMusicGameTitle(lesson.practiceConfig.gameId,language),
  apply:t('Actividad vinculada; no garantiza transferencia','Lotutako jarduera; ez du transferentzia bermatzen','Linked activity; not proof of transfer'),
  check:lesson.quickCheck?lesson.quickCheck.question[language]:pending,source:'COURSE_LEVELS / '+lesson.id,href:'#/musica?section=courses'});
 for(const skill of DOINU_SKILLS){const g=musicLearningGoal(skill,language);
  add({id:'music-skill:'+skill.id,subject:'musica',kind:t('Objetivo de tutor','Tutore-helburua','Tutor goal'),competency:skill.domain,title:skill.title[language],goal:g.objective,
   understand:skill.prerequisites.map(id=>DOINU_SKILLS.find(x=>x.id===id)?.title[language]??id).join(' · ')||t('Sin requisito previo definido','Aurrebaldintzarik gabe','No defined prerequisite'),
   practice:getMusicGameTitle(skill.config.gameId,language),apply:pending,check:g.criterion,source:'DOINU_SKILLS / '+skill.id,href:'#/musica?section=tutor&skill='+encodeURIComponent(skill.id)});
 }
 for(const game of GAME_CATALOG)add({id:'music-game:'+game.id,subject:'musica',kind:t('Juego','Jokoa','Game'),competency:game.category,title:getMusicGameTitle(game.id,language),
  goal:t('Practicar el ámbito del juego','Jokoaren eremua landu','Practise the game scope'),understand:pending,practice:getMusicGameTitle(game.id,language),apply:pending,
  check:DOINU_SKILLS.some(s=>s.config.gameId===game.id)?t('Solo los bloques que cumplen el ámbito y criterio de Doinu cuentan como su evidencia','Doinuren eremua eta irizpidea betetzen dituzten blokeak soilik dira haren ebidentzia','Only blocks matching Doinu scope and criterion count as its evidence'):t('Contadores de actividad; no retención del tutor','Jarduera-kontagailuak; ez tutorearen atxikipena','Activity counters; not tutor retention'),
  source:'GAME_CATALOG / '+game.id,href:'#/musica?game='+encodeURIComponent(game.id)});
 for(const mission of BIRA_MISSIONS){
  const phase=(id:string)=>mission.steps.filter(s=>s.phase===id).map(s=>copy(s.title,language)).join(' · ')||pending;
  add({id:'bira-mission:'+mission.id,subject:'euskara',kind:t('Aventura guiada','Abentura gidatua','Guided adventure'),competency:t('Uso comunicativo y formas lingüísticas','Komunikazio-erabilera eta hizkuntza-formak','Communicative use and language forms'),
   title:copy(mission.title,language),goal:copy(mission.goal,language),understand:phase('discover'),practice:phase('practice'),apply:phase('apply'),
   check:mission.reviewItems.length+' '+t('ítems de recuerdo posterior; práctica oral no evaluada','ondorengo oroimen-item; ahozko praktika ebaluatu gabe','later recall items; speaking practice not assessed'),
   source:'BIRA_MISSIONS / '+mission.id+' v'+mission.version,href:'#/euskara?view=abentura&mission='+encodeURIComponent(mission.id)});
 }
 for(const card of BIRA_GRAMMAR)add({id:'bira-grammar:'+card.id,subject:'euskara',kind:t('Gramática','Gramatika','Grammar'),competency:copy(card.category,language),title:copy(card.title,language),
  goal:copy(card.rule,language),understand:card.examples.map(x=>x.eu).join(' · '),practice:t('Consulta y ejemplos','Kontsulta eta adibideak','Reference and examples'),apply:pending,check:pending,
  source:'BIRA_GRAMMAR / '+card.id,href:'#/euskara?view=gramatika'});
 for(const topic of LAB_TOPICS)add({id:'bira-lab:'+topic.id,subject:'euskara',kind:t('Tema de laboratorio','Laborategiko gaia','Lab topic'),competency:t('Práctica lingüística','Hizkuntza-praktika','Language practice'),title:copy(topic.title,language),
  goal:t('Practicar formas del tema','Gaiko formak landu','Practise forms in this topic'),understand:pending,
  practice:BIRA_LAB.filter(x=>x.topic===topic.id).length+' '+t('ejercicios de laboratorio','laborategiko ariketa','lab exercises'),apply:pending,
  check:BIRA_BANK_CHECKS.filter(x=>x.topic===topic.id).length+' '+t('comprobaciones del banco; no acreditación','bankuko egiaztapen; ez egiaztagiria','bank checks; not certification'),
  source:'LAB_TOPICS / '+topic.id,href:'#/euskara?view=bira-lab'});
 return rows;
}
export function contentMatrixCsv(rows:MatrixRow[]):string{
 const headers=['subject','id','kind','competency','title','goal','understand','practice','apply','check','source','review','href'] as const;
 const safe=(v:string)=>'"'+(/^[\s]*[=+@\-]/.test(v)?"'"+v:v).replace(/"/g,'""')+'"';
 return '\uFEFF'+[headers.join(','),...rows.map(r=>headers.map(h=>safe(r[h])).join(','))].join('\r\n');
}
