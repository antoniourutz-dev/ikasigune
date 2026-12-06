import { ArrowLeft } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { CAMPUS_UI_CLASSES } from '../designTokens';
import { routeToHref } from '../subjectRegistry';
import { TeamPlayLauncher } from './TeamPlayLauncher';

/** Independent social area; the campus landing never mounts the Arena catalog. */
export default function CampusArenaView({language,initialName}:{language:CampusLanguage;initialName?:string}){
 const back=language==='eu'?'Kanpusera itzuli':language==='en'?'Back to campus':'Volver al campus';
 return <main className={CAMPUS_UI_CLASSES.container+' space-y-4 py-5 sm:py-7'} data-testid="campus-arena">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <h1 className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">IkasiGune Arena</h1>
   <a href={routeToHref('inicio')} className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><ArrowLeft className="h-4 w-4" aria-hidden="true"/>{back}</a>
  </div>
  <TeamPlayLauncher language={language} initialName={initialName}/>
 </main>;
}
