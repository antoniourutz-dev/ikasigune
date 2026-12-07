import type { ReactNode } from 'react';
import { CheckCircle2, BookOpen, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import type { ActiveSubjectId } from '../studentAggregator';
import { activityStyles, ACTIVITY_OUTCOME_CLASSES, type ActivityOutcome } from './activityStyles';

/** Presentation only: callers own assessment, attempts, audio evidence, rewards and persistence. */
export function ActivitySurface({subject,kind='question',className='',children,testId}:{
  subject:ActiveSubjectId;kind?:'question'|'answer'|'result';className?:string;children:ReactNode;testId?:string;
}){
  return <div data-activity-ui={kind} data-activity-subject={subject} data-testid={testId}
    className={activityStyles(subject).surface+' '+className}>{children}</div>;
}

export function ActivityProgress({subject,label,completed,total,detail}:{
  subject:ActiveSubjectId;label:string;completed:number;total:number;detail?:ReactNode;
}){
  const max=Number.isFinite(total)&&total>0?total:1;
  const current=Number.isFinite(completed)?Math.max(0,Math.min(max,completed)):0;
  return <div data-activity-ui="progress" data-activity-subject={subject} className="space-y-1.5">
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
      <span>{label}</span>{detail!=null&&<span className="tabular-nums">{detail}</span>}
    </div>
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={current} className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <div className={'h-full rounded-full motion-safe:transition-[width] motion-safe:duration-200 '+activityStyles(subject).progress}
        style={{width:(100*current/max)+'%'}}/>
    </div>
  </div>;
}

export function ActivityFeedback({outcome,title,children,action,detail,className=''}:{
  outcome:ActivityOutcome;title:ReactNode;children?:ReactNode;action?:ReactNode;detail?:ReactNode;className?:string;
}){
  const Icon=outcome==='correct'?CheckCircle2:outcome==='incorrect'?XCircle:outcome==='retry'?RotateCcw:outcome==='revealed'?BookOpen:Lightbulb;
  return <div data-activity-ui="feedback" data-outcome={outcome} className={'min-w-0 space-y-3 rounded-xl border p-3 sm:p-4 '+ACTIVITY_OUTCOME_CLASSES[outcome]+' '+className}>
    <div role="status" aria-live="polite" aria-atomic="true" className="space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2 text-sm font-bold leading-relaxed">
          <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true"/><div className="min-w-0 break-words">{title}</div>
        </div>
        {detail!=null&&<div className="min-w-0 max-w-full break-words text-xs font-semibold tabular-nums">{detail}</div>}
      </div>
      {children!=null&&<div className="space-y-2 text-sm leading-relaxed">{children}</div>}
    </div>
    {action!=null&&<div className="flex flex-wrap items-center gap-2">{action}</div>}
  </div>;
}

export function ActivityHint({title,children}:{title?:ReactNode;children:ReactNode}){
  return <div data-activity-ui="hint" role="note" className="flex min-w-0 items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
    <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden="true"/>
    <div className="min-w-0 flex-1 space-y-2 leading-relaxed">{title!=null&&<p className="font-bold">{title}</p>}{children}</div>
  </div>;
}

export type ActivityMetric={label:string;value:ReactNode;detail?:ReactNode;kind?:'evidence'|'reward'|'neutral'};
export function ActivityMetrics({subject,metrics}:{subject:ActiveSubjectId;metrics:ActivityMetric[]}){
  return <dl data-activity-ui="metrics" data-activity-subject={subject} className={'grid min-w-0 grid-cols-1 gap-2 '+(metrics.length===2?'min-[375px]:grid-cols-2':metrics.length===3?'sm:grid-cols-3':'sm:grid-cols-2')}>
    {metrics.map((metric,i)=><div key={i} data-metric-kind={metric.kind??'neutral'} className={'flex min-w-0 flex-col gap-1 rounded-xl p-3 '+(metric.kind==='reward'?'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100':activityStyles(subject).metric)}>
      <dt className="text-xs font-semibold leading-snug">{metric.label}</dt>
      <dd className="font-display text-xl font-bold tabular-nums sm:text-2xl">{metric.value}</dd>
      {metric.detail!=null&&<dd className="text-xs leading-relaxed">{metric.detail}</dd>}
    </div>)}
  </dl>;
}
