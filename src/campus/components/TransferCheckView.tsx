import { useState } from 'react';
import { TRANSFER_CHECKS, TRANSFER_KEY, readTransfer, submitTransfer, eligibleTransfer } from '../transferChecks';
import { profileStorage } from '../localProfiles';
import type { PedagogicalPanelData } from '../pedagogicalPanel';
import type { CampusLanguage } from '../i18n';
import { panelSubjectName } from '../pedagogicalPanel';
import { ActivityFeedback } from '../ui/ActivityUI';
import { activityStyles } from '../ui/activityStyles';
export function TransferCheckView({data,language,audience}:{data:PedagogicalPanelData;language:CampusLanguage;audience:'student'|'family'|'teacher'}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const [failed,setFailed]=useState(false);
 const missions=data.missions.filter(m=>!!m.completedOn).map(m=>m.id);
 const submit=(id:string)=>{
  setFailed(false);
  try{
   const next=submitTransfer(readTransfer(profileStorage,data.profile.today),id,answers[id]??'',data.profile,missions);
   if(!next.records.some(r=>r.id===id))return;
   profileStorage.setItem(TRANSFER_KEY,JSON.stringify(next));setAnswers(a=>({...a,[id]:''}));
  }catch{setFailed(true);}
 };
 return <div data-testid="transfer-checks" className="space-y-3">
  <p className="text-sm text-slate-600 dark:text-slate-300">{t('Piloto: aplicar lo practicado en una situación distinta. Una respuesta inicial por actividad y versión; no suma XP, no modifica el tutor y no prueba retención ni autonomía fuera de la aplicación.','Proba: landutakoa beste egoera batean erabiltzea. Hasierako erantzun bat jarduera eta bertsio bakoitzeko; ez du XPrik gehitzen, tutorea aldatzen edo aplikaziotik kanpoko atxikipena edo autonomia frogatzen.','Pilot: apply practice in a different situation. One first response per activity version; no XP or tutor changes, and no proof of retention or independence outside the app.')}</p>
  {failed&&<p role="alert" className="text-sm">{t('No se pudo guardar la respuesta.','Ezin izan da erantzuna gorde.','Could not save the response.')}</p>}
  {TRANSFER_CHECKS.map(item=>{
   const recorded=data.transfer.records.find(r=>r.id===item.id),ready=eligibleTransfer(item,data.profile,missions),style=activityStyles(item.subject);
   return <article key={item.id} data-testid={'transfer-'+item.id} className={style.surface+' min-w-0 space-y-3'}>
    <p className="text-xs font-semibold">{panelSubjectName(item.subject,language)}</p><h4 className="text-base font-bold">{item.title[language]}</h4>
    {recorded?<><ActivityFeedback outcome={recorded.correct?'correct':'incorrect'} title={recorded.correct?t('Primera respuesta correcta','Lehen erantzuna zuzena','First response correct'):t('Primera respuesta para revisar','Lehen erantzuna berrikusteko','First response to revisit')} detail={recorded.day}>{audience==='student'?item.explanation[language]:t('Comprobación puntual en contexto nuevo.','Egiaztapen puntuala testuinguru berrian.','Single check in a new context.')}</ActivityFeedback></>
    :audience!=='student'?<p className="text-sm">{t('Sin respuesta registrada.','Erantzunik erregistratu gabe.','No recorded response.')}</p>
    :!ready?<p className="text-sm text-slate-600 dark:text-slate-300">{t('Disponible después de alcanzar el criterio inicial del objetivo relacionado o completar la aventura correspondiente.','Lotutako helburuaren hasierako irizpidea bete edo dagokion abentura amaitu ondoren erabilgarri.','Available after meeting the related initial criterion or completing the corresponding adventure.')}</p>
    :<form className="space-y-3" onSubmit={e=>{e.preventDefault();submit(item.id);}}>
     <p className={style.prompt}>{item.prompt[language]}</p>
     <label className="block text-sm font-medium">{item.instruction[language]}<input maxLength={120} className={style.input+' mt-2'} value={answers[item.id]??''} onChange={e=>setAnswers(a=>({...a,[item.id]:e.target.value}))} autoComplete="off" spellCheck={false}/></label>
     <button type="submit" className={style.primary} disabled={!answers[item.id]?.trim()}>{t('Registrar primera respuesta','Lehen erantzuna erregistratu','Record first response')}</button>
    </form>}
   </article>;
  })}
 </div>;
}
