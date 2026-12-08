import { useEffect, useState } from 'react';
import { Users, Plus, ChevronDown } from 'lucide-react';
import { ACTIVE_PROFILE_ID, PRIMARY_PROFILE, PROFILE_EVENT, PROFILE_LIMIT, listDeviceProfiles, createDeviceProfile, reloadForProfile } from '../localProfiles';
import type { CampusLanguage } from '../i18n';
type Props={language:CampusLanguage;displayName:string;canSwitch:boolean};
const small='inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-stone-200 px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200';
export function LocalProfileSwitcher({language,displayName,canSwitch}:Props){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const [profiles,setProfiles]=useState(listDeviceProfiles);
 const [open,setOpen]=useState(false);
 const [alias,setAlias]=useState('');
 const [error,setError]=useState(false);
 const [switching,setSwitching]=useState(false);
 useEffect(()=>{
  const sync=()=>setProfiles(listDeviceProfiles());
  window.addEventListener('storage',sync);window.addEventListener(PROFILE_EVENT,sync);window.addEventListener('ikasigune:backup-restored',sync);
  return()=>{window.removeEventListener('storage',sync);window.removeEventListener(PROFILE_EVENT,sync);window.removeEventListener('ikasigune:backup-restored',sync);};
 },[displayName]);
 const go=(id:string)=>{if(id===ACTIVE_PROFILE_ID){setOpen(false);return;}setSwitching(true);if(!reloadForProfile(id)){setError(true);setSwitching(false);}};
 return <div className="no-print border-b border-[#DCE4CE] bg-[#F0F6E9] dark:border-[#354B34] dark:bg-[#151F16]">
   <div className="mx-auto max-w-campus px-4 py-2 sm:px-6">
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2"><Users size={16} className="shrink-0 text-[#4B6E2A] dark:text-[#A9CE7A]"/><p className="min-w-0 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{t('Perfil local','Tokiko profila','Local profile')}: {displayName}</p></div>
    {canSwitch?<button type="button" className={small} aria-expanded={open} aria-controls="device-profiles" onClick={()=>{setOpen(v=>!v);setError(false);setProfiles(listDeviceProfiles());}}>{t('Perfiles locales','Tokiko profilak','Local profiles')}<ChevronDown size={14}/></button>:<a href="#/" className={small}>{t('Cambiar desde el campus','Campusetik aldatu','Switch from campus')}</a>}</div>
    {canSwitch&&!open&&<p className="text-[11px] leading-tight text-slate-600 dark:text-slate-300">{t('Progreso guardado en este navegador.','Aurrerapena nabigatzaile honetan gordeta.','Progress saved in this browser.')}</p>}
    {canSwitch&&open&&<p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t('Acceso libre, sin registro. Tu progreso se guarda en este navegador; crear otro perfil local es opcional.','Sarbide librea, erregistratu gabe. Zure aurrerapena nabigatzailean gordetzen da; beste tokiko profil bat sortzea aukerakoa da.','Free access, no registration. Your progress is saved in this browser; creating another local profile is optional.')}</p>}
    {canSwitch&&open&&<div id="device-profiles" className="mt-2 space-y-3 rounded-xl border border-[#C7D8B7] bg-white p-3 dark:border-[#354B34] dark:bg-[#151F16]">
      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('¿Quién va a estudiar?','Nork ikasiko du?','Who is learning?')}</p>
      <div className="grid gap-2 sm:grid-cols-3">{profiles.map(p=><button type="button" key={p.id} disabled={switching} aria-pressed={p.id===ACTIVE_PROFILE_ID} onClick={()=>go(p.id)} className={'min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm font-semibold '+(p.id===ACTIVE_PROFILE_ID?'border-[#4B6E2A] bg-[#F0F6E9] text-[#3F5F22] dark:bg-[#243023] dark:text-[#A9CE7A]':'border-stone-200 text-slate-700 hover:bg-stone-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800')}>{p.id===ACTIVE_PROFILE_ID?displayName:p.id===PRIMARY_PROFILE?(p.alias||t('Perfil inicial','Hasierako profila','Original profile')):p.alias}{p.id===ACTIVE_PROFILE_ID&&<span className="ml-1 text-xs font-normal">· {t('Activo','Aktiboa','Active')}</span>}</button>)}</div>
      {profiles.length<PROFILE_LIMIT&&<form className="space-y-2" onSubmit={e=>{e.preventDefault();setError(false);const p=createDeviceProfile(alias,language);if(!p){setError(true);return;}setAlias('');setProfiles(listDeviceProfiles());go(p.id);}}><label htmlFor="device-alias" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{t('Alias para un alumno nuevo','Ikasle berriarentzako izengoitia','New pupil nickname')}</label><div className="flex flex-wrap gap-2"><input id="device-alias" type="text" maxLength={32} value={alias} onChange={e=>setAlias(e.target.value)} className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder={t('Ej. Estrella','Adib. Izar','E.g. Star')} autoComplete="off"/><button type="submit" disabled={!alias.trim()||switching} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#4B6E2A] px-4 text-sm font-bold text-white disabled:opacity-50"><Plus size={16}/>{t('Crear perfil','Profila sortu','Create profile')}</button></div></form>}
      {error&&<p role="alert" className="text-xs font-semibold text-slate-700 dark:text-slate-200">{t('No se pudo completar el cambio. Comprueba el almacenamiento del navegador.','Ezin izan da aldaketa egin. Egiaztatu nabigatzaileko biltegiratzea.','Could not complete the switch. Check browser storage.')}</p>}
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{t('Los perfiles separan el progreso en este navegador; no son cuentas protegidas. Cualquier persona con acceso al dispositivo puede cambiarlos. Usa alias, no datos personales.','Profilek nabigatzaile honetako aurrerapena bereizten dute; ez dira babestutako kontuak. Gailua erabiltzen duen edonork alda ditzake. Erabili izengoitiak.','Profiles separate progress in this browser; they are not protected accounts. Anyone with device access can switch. Use nicknames, not personal details.')}</p>
    </div>}
   </div>
 </div>;
}
