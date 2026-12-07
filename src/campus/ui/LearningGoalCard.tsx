import { Target } from 'lucide-react';
import type { ActiveSubjectId } from '../studentAggregator';
import type { CampusLanguage } from '../i18n';
import type { LearningGoal } from '../learningGoals';
import { SUBJECT_CHROMATIC_THEMES } from '../designTokens';
export function LearningGoalCard({subject,goal,language='es'}:{subject:ActiveSubjectId;goal:LearningGoal;language?:CampusLanguage}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const theme=SUBJECT_CHROMATIC_THEMES[subject];
 return <section data-testid="learning-goal" className={'min-w-0 space-y-2 rounded-xl border p-3 '+theme.softBorderClass+' '+theme.softSurfaceClass}>
  <p className={'flex items-center gap-2 text-xs font-bold '+theme.accentTextClass}><Target size={17} aria-hidden="true"/>{t('Objetivo de aprendizaje','Ikaskuntza-helburua','Learning objective')}</p>
  <p className="break-words text-sm font-bold text-slate-950 dark:text-slate-100">{goal.objective}</p>
  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200"><strong>{t('Qué vamos a comprobar:','Zer egiaztatuko dugu:','What we will check:')}</strong> {goal.criterion}</p>
  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{goal.scope}</p>
 </section>;
}
