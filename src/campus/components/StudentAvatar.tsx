import { Check, UserRound } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { AVATAR_IDS, avatarPosition, validAvatarId } from '../studentAvatars';

const descriptions={
 es:['Melena rubia y chaqueta verde','Pelo castaño corto y chaqueta dorada','Pelo castaño despeinado y chaqueta azul','Moño, gafas y auriculares','Gorra verde y pelo rizado','Trenza castaña y chaqueta turquesa','Pelo pelirrojo y chaqueta naranja','Melena negra y bufanda morada','Rizos y diadema rosa','Pelo rubio y gafas redondas','Gorro verde y melena castaña','Rizos oscuros y chaqueta turquesa','Pelo oscuro y auriculares','Dos trenzas y chaqueta dorada','Rizos cortos y sudadera azul','Moño rubio, gafas y chaqueta azul'],
 eu:['Ile hori luzea eta jaka berdea','Ile gaztainkara motza eta jaka urre-kolorekoa','Ile gaztainkara nahasia eta jaka urdina','Mototsa, betaurrekoak eta entzungailuak','Txapel berdea eta ile kizkurra','Txirikorda gaztainkara eta jaka turkesa','Ile gorria eta jaka laranja','Ile beltza eta bufanda morea','Kizkurrak eta diadema arrosa','Ile horia eta betaurreko biribilak','Txano berdea eta ile gaztainkara luzea','Kizkur ilunak eta jaka turkesa','Ile iluna eta entzungailuak','Bi txirikorda eta jaka urre-kolorekoa','Kizkur motzak eta sudadera urdina','Motots horia, betaurrekoak eta jaka urdina'],
 en:['Long blonde hair and green jacket','Short brown hair and gold jacket','Tousled brown hair and blue jacket','Hair bun, glasses and headphones','Green cap and curly hair','Brown braid and teal jacket','Red hair and orange jacket','Black bob and purple scarf','Curly hair and pink headband','Blonde hair and round glasses','Green beanie and long brown hair','Dark curls and teal jacket','Dark hair and headphones','Two braids and gold jacket','Short curls and blue hoodie','Blonde bun, glasses and blue jacket'],
} satisfies Record<CampusLanguage,string[]>;

export function StudentAvatar({id,className=''}:{id?:number|null;className?:string}){
 const base='grid aspect-square shrink-0 place-items-center overflow-hidden rounded-full bg-[#F0F6E9] text-[#4B6E2A] dark:bg-[#243023] dark:text-[#A9CE7A]';
 return validAvatarId(id)
  ?<span aria-hidden="true" className={base+' '+className} style={{backgroundImage:"url('/avatars/ikasigune-avatars-v1.webp')",backgroundSize:'400% 400%',backgroundPosition:avatarPosition(id),backgroundRepeat:'no-repeat'}}/>
  :<span aria-hidden="true" className={base+' '+className}><UserRound className="h-1/2 w-1/2"/></span>;
}

export function StudentAvatarPicker({language,selected,busy,onChoose}:{language:CampusLanguage;selected?:number|null;busy:boolean;onChoose:(id:number|null)=>void}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 return <section className="space-y-3 rounded-xl border border-[#DCE4CE] bg-[#F7FAF3] p-3 dark:border-[#354B34] dark:bg-[#202C21] sm:p-4">
  <div className="flex items-center gap-3">
   <StudentAvatar id={selected} className="h-16 w-16 ring-2 ring-[#C7D8B7]"/>
   <div><h3 className="text-sm font-bold">{t('Tu avatar','Zure avatarra','Your avatar')}</h3>
   <p className="text-xs text-slate-600 dark:text-slate-300">{t('Elige tu personaje para todas tus aventuras. Puedes cambiarlo cuando quieras.','Aukeratu zure pertsonaia abentura guztietarako. Nahi duzunean alda dezakezu.','Choose your character for every adventure. Change it whenever you like.')}</p></div>
  </div>
  <div role="group" aria-label={t('Elegir avatar','Avatarra aukeratu','Choose an avatar')} className="grid grid-cols-4 gap-2 sm:gap-3">
   {AVATAR_IDS.map(id=>{
    const active=selected===id;
    const label=t('Avatar','Avatarra','Avatar')+' '+id+' · '+descriptions[language][id-1];
    return <button key={id} type="button" aria-label={label} aria-pressed={active} title={label} disabled={busy} onClick={()=>onChoose(id)}
     className={'relative grid aspect-square w-full min-w-0 min-h-[44px] place-items-center rounded-full border-2 p-0.5 leading-none transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B6E2A] disabled:opacity-70 '+(active?'border-[#4B6E2A] ring-2 ring-[#A9CE7A]':'border-transparent hover:border-[#A9CE7A]')}>
     <StudentAvatar id={id} className="h-full w-full"/>
     {active&&<span className="absolute bottom-0 right-0 grid h-5 w-5 place-items-center rounded-full bg-[#4B6E2A] text-white ring-2 ring-white dark:ring-[#202C21]"><Check size={13} aria-hidden="true"/></span>}
    </button>;
   })}
  </div>
  <div className="flex flex-wrap items-center justify-between gap-2">
   <p className="text-xs text-slate-600 dark:text-slate-300" aria-live="polite">{busy?t('Guardando…','Gordetzen…','Saving…'):t('La elección se guarda en tu cuenta.','Aukera zure kontuan gordetzen da.','Your choice is saved to your account.')}</p>
   {validAvatarId(selected)&&<button type="button" disabled={busy} onClick={()=>onChoose(null)} className="min-h-[40px] rounded-lg px-2 text-xs font-semibold text-[#3F5F22] underline-offset-4 hover:underline disabled:opacity-50 dark:text-[#A9CE7A]">{t('Quitar avatar','Avatarra kendu','Remove avatar')}</button>}
  </div>
 </section>;
}
