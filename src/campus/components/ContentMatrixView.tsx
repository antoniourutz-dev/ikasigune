import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { buildContentMatrix, contentMatrixCsv } from '../contentMatrix';
import type { ActiveSubjectId } from '../studentAggregator';
import type { CampusLanguage } from '../i18n';
import { CAMPUS_UI_CLASSES } from '../designTokens';
import { PANEL_SUBJECTS, panelSubjectName } from '../pedagogicalPanel';
export function ContentMatrixView({language}:{language:CampusLanguage}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const [subject,setSubject]=useState<ActiveSubjectId>('matematicas');
 const [query,setQuery]=useState('');
 const rows=useMemo(()=>buildContentMatrix(language),[language]);
 const filtered=rows.filter(r=>r.subject===subject&&[r.title,r.id,r.competency,r.goal].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
 const btn=CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonSecondary;
 const download=()=>{const url=URL.createObjectURL(new Blob([contentMatrixCsv(rows)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ikasigune-matriz-curricular.csv';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);};
 return <div data-testid="content-matrix" className="space-y-3">
  <p className="text-sm text-slate-600 dark:text-slate-300">{t('Inventario interno para revisión docente. Las relaciones son orientativas: ninguna fila implica homologación, aprobación lingüística o dominio del alumno. Las unidades no se suman como nota.','Barne-inbentarioa irakasleen berrikuspenerako. Loturak orientagarriak dira; ez dute homologaziorik, hizkuntza-onarpenik edo ikaslearen menderatzerik adierazten. Unitateak ez dira nota gisa batzen.','Internal inventory for teacher review. Links are advisory: no row implies accreditation, linguistic approval or student mastery. Units are not added into a grade.')}</p>
  <div className="grid gap-2 sm:grid-cols-3">{PANEL_SUBJECTS.map(id=><button type="button" className={btn} aria-pressed={subject===id} key={id} onClick={()=>{setSubject(id);setQuery('');}}>{panelSubjectName(id,language)} · {rows.filter(r=>r.subject===id).length}</button>)}</div>
  <label className="block text-sm font-semibold">{t('Buscar objetivo o contenido','Bilatu helburua edo edukia','Find objective or content')}<input className="mt-1 block w-full min-h-11 rounded-xl border border-stone-300 bg-white p-2 text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-white" value={query} onChange={e=>setQuery(e.target.value)}/></label>
  <button type="button" className={btn+' no-print'} onClick={download}><Download size={16} aria-hidden="true"/>{t('Exportar matriz CSV','Matrizea CSV esportatu','Export matrix CSV')}</button>
  <p className="text-xs text-slate-600 dark:text-slate-300" role="status">{filtered.length} {t('filas de contenido','eduki-errenkada','content rows')} · {t('Revisión humana pendiente','Giza berrikuspena egiteke','Human review pending')}</p>
  <div className="divide-y divide-stone-200 dark:divide-slate-700">{filtered.map(r=><details key={r.id} className="py-2">
   <summary className={'cursor-pointer py-2 text-sm font-bold '+CAMPUS_UI_CLASSES.focusRing}>{r.title} <span className="font-normal text-xs text-slate-600 dark:text-slate-300">· {r.kind}</span></summary>
   <dl className="space-y-2 py-2 text-sm break-words">{[[t('Competencia interna','Barne-gaitasuna','Internal competency'),r.competency],[t('Objetivo','Helburua','Goal'),r.goal],[t('Comprender','Ulertu','Understand'),r.understand],[t('Practicar','Praktikatu','Practise'),r.practice],[t('Aplicar','Aplikatu','Apply'),r.apply],[t('Comprobar','Egiaztatu','Check'),r.check],[t('Referencia técnica','Erreferentzia teknikoa','Technical reference'),r.source]].map(([label,value])=><div key={label}><dt className="font-bold">{label}</dt><dd className="text-slate-600 dark:text-slate-300">{value}</dd></div>)}</dl>
  </details>)}</div>
 </div>;
}
