import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, UserRound, X } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import { StudentAvatar, StudentAvatarPicker } from './StudentAvatar';
import { accountHint, accountRequest, setAccountHint, validateAccountForm, type AccountFormIssue, type AccountAction, type CampusAccount } from '../campusAccount';
const primary='inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#4B6E2A] px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const secondary='inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200 disabled:opacity-50';
const field='block min-h-[44px] w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white';
type View='login'|'register'|'recover'|'delete'|'account'|null;
export function CampusAccountPanel({language}:{language:CampusLanguage}){
 const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
 const [view,setView]=useState<View>(null);
 const [account,setAccount]=useState<CampusAccount|null>(null);
 const [username,setUsername]=useState('');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [recovery,setRecovery]=useState('');
 const [issued,setIssued]=useState('');
 const [adult,setAdult]=useState(false);
 const [show,setShow]=useState(false);
 const [campusOnly,setCampusOnly]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const lock=useRef(false);
 const revision=useRef(0);
 useEffect(()=>{
  let active=true;
  const refresh=async()=>{
   if(lock.current)return;
   if(!accountHint()){if(active)setAccount(null);return;}
   const before=revision.current;
   const r=await accountRequest({action:'session'});
   if(active&&!lock.current&&before===revision.current&&r.ok){setAccount(r.account);setAccountHint(!!r.account);if(!r.account)setView(v=>v==='account'||v==='delete'?null:v);}
  };
  void refresh();
  window.addEventListener('focus',refresh);
  return()=>{active=false;window.removeEventListener('focus',refresh);};
 },[]);
 const reset=()=>{setPassword('');setConfirm('');setRecovery('');setAdult(false);setShow(false);setCampusOnly(false);setError('');setNotice('');};
 const open=(v:View)=>{if(lock.current||issued)return;reset();setView(v);if(v==='delete'&&account)setUsername(account.username);else setUsername('');};
 const err=(code:string)=>code==='limited'?t('Demasiados intentos. Prueba más adelante.','Saiakera gehiegi. Saiatu geroago.','Too many attempts. Try later.'):code==='credentials'?t('No se pudo completar la operación. Comprueba usuario y contraseña. Si ya tienes cuenta de HitzBira, inicia sesión con ella.','Ezin izan da eragiketa burutu. Egiaztatu datuak edo aukeratu beste erabiltzaile bat.','Could not complete the request. Check the details or choose another username.'):code==='invalid'?t('Revisa los datos del formulario.','Berrikusi inprimakiko datuak.','Check the form details.'):t('El servicio de cuentas no está disponible. Puedes seguir como invitado.','Kontu-zerbitzua ez dago erabilgarri. Gonbidatu gisa jarrai dezakezu.','Account service unavailable. You can continue as a guest.');
 const formError=(issue:AccountFormIssue)=>{
  switch(issue){
   case 'username-required':return t('Escribe un nombre de usuario.','Idatzi erabiltzaile-izena.','Enter a username.');
   case 'username-format':return t('El usuario debe tener entre 3 y 24 caracteres, empezar por letra o número y no incluir espacios, tildes ni @.','Erabiltzaile-izenak 3–24 karaktere izan behar ditu, letraz edo zenbakiz hasi, eta ez du tarterik, azenturik edo @ ikurrik izan behar.','Use 3–24 characters, starting with a letter or number; no spaces, accents or @.');
   case 'password-required':return t('Escribe la contraseña.','Idatzi pasahitza.','Enter your password.');
   case 'password-format':return view==='login'?t('La contraseña supera el tamaño permitido.','Pasahitzak baimendutako luzera gainditzen du.','Password exceeds the permitted length.'):t('La contraseña necesita al menos 12 caracteres y no puede superar 128 bytes.','Pasahitzak gutxienez 12 karaktere eta gehienez 128 byte izan behar ditu.','Use at least 12 characters and no more than 128 bytes.');
   case 'password-confirm':return t('Repite la misma contraseña en los dos campos.','Errepikatu pasahitz bera bi eremuetan.','Enter the same password in both fields.');
   case 'adult-required':return t('El adulto responsable debe marcar la casilla de autorización.','Heldu arduradunak baimenaren laukia markatu behar du.','The responsible adult must check the authorization box.');
   case 'recovery-format':return t('Introduce el código de recuperación completo de 64 caracteres.','Idatzi 64 karaktereko berreskuratze-kode osoa.','Enter the full 64-character recovery code.');
  }
 };
 const run=async(action:AccountAction)=>{
  if(lock.current)return;
  const issue=validateAccountForm(action,{username,password,confirm,recovery,adult});
  if(issue){setError(formError(issue));return;}
  lock.current=true;revision.current++;setBusy(true);setError('');setNotice('');
  try{
   const r=await accountRequest(action==='logout'?{action}:{action,username,password,...(action==='register'?{adult}:{}),...(action==='recover'?{recovery}: {}),...(action==='login'&&campusOnly?{provider:'campus' as const}:{})});
   if(!r.ok){setError(err(r.code));return;}
   reset();setAccount(r.account);setAccountHint(!!r.account);
   if(r.recovery){setIssued(r.recovery);setView('account');setNotice(action==='register'?t('Cuenta creada correctamente. Ya has iniciado sesión.','Kontua ongi sortu da. Saioa hasita dago.','Account created successfully. You are signed in.'):t('Contraseña cambiada correctamente. Guarda el nuevo código.','Pasahitza ongi aldatu da. Gorde kode berria.','Password changed successfully. Save the new code.'));}
   else if(r.account){setView('account');setNotice(t('Sesión iniciada correctamente.','Saioa ongi hasi da.','Signed in successfully.'));}
   else{setView(null);setNotice(action==='delete'?t('Cuenta eliminada.','Kontua ezabatu da.','Account deleted.'):t('Sesión cerrada.','Saioa itxi da.','Signed out.'));}
  }finally{setPassword('');setConfirm('');setRecovery('');lock.current=false;setBusy(false);}
 };
 const saveAvatar=async(avatarId:number|null)=>{
  if(lock.current||!account||account.avatarId===avatarId)return;
  lock.current=true;revision.current++;setBusy(true);setError('');setNotice('');
  try{
   const r=await accountRequest({action:'avatar',avatarId});
   if(!r.ok){setError(t('No se pudo guardar el avatar. Inténtalo de nuevo.','Ezin izan da avatarra gorde. Saiatu berriro.','Could not save your avatar. Try again.'));return;}
   if(!r.account){setAccount(null);setAccountHint(false);setView('login');setError(t('La sesión ha caducado. Inicia sesión de nuevo.','Saioa iraungi da. Hasi saioa berriro.','Your session expired. Sign in again.'));return;}
   if(r.account.id!==account.id||r.account.provider!==account.provider||r.account.avatarId!==avatarId){
    setError(t('No se pudo confirmar el cambio.','Ezin izan da aldaketa baieztatu.','Could not confirm the change.'));return;
   }
   setAccount(r.account);
   setNotice(t('Avatar guardado correctamente.','Avatarra ongi gorde da.','Avatar saved successfully.'));
  }finally{lock.current=false;setBusy(false);}
 };
 return <section className="no-print border-b border-[#DCE4CE] bg-white dark:border-[#354B34] dark:bg-[#151F16]">
  <div className="mx-auto max-w-campus px-4 py-2 sm:px-6">
   <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex min-w-0 max-w-full items-center gap-3">{account?<button type="button" onClick={()=>open('account')} disabled={busy||!!issued} aria-label={t('Cambiar avatar','Avatarra aldatu','Change avatar')} title={t('Cambiar avatar','Avatarra aldatu','Change avatar')} aria-expanded={view==='account'} className="grid size-11 shrink-0 place-items-center rounded-full p-0.5 leading-none ring-1 ring-[#C7D8B7] transition hover:ring-2 hover:ring-[#4B6E2A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B6E2A] sm:size-12"><StudentAvatar id={account.avatarId} className="size-full"/></button>:<UserRound size={18} className="shrink-0 text-[#4B6E2A]"/>}<div className="min-w-0"><p className="break-words text-sm font-bold text-slate-900 dark:text-white">{account?account.username:t('Mi cuenta · acceso opcional','Nire kontua · aukerako sarbidea','My account · optional access')}</p><p className="text-xs text-slate-600 dark:text-slate-300">{account?t('Sesión de cuenta activa; el progreso sigue siendo local.','Kontu-saioa aktibo; aurrerapena tokikoa da.','Account session active; progress is still local.'):t('Puedes estudiar y jugar sin registrarte.','Erregistratu gabe ikasi eta jolastu dezakezu.','Study and play without registering.')}</p></div></div>
    <div className="flex flex-wrap gap-2">{account?<button type="button" className={secondary} disabled={busy} onClick={()=>open('account')}>{t('Mi cuenta','Nire kontua','My account')}</button>:<><button type="button" className={secondary} disabled={busy} onClick={()=>open('login')}>{t('Iniciar sesión','Saioa hasi','Sign in')}</button><button type="button" className={primary} disabled={busy} onClick={()=>open('register')}>{t('Registrarse','Erregistratu','Register')}</button></>}</div>
   </div>
   {notice&&<p role="status" className="mt-2 rounded-lg border border-[#C7D8B7] bg-[#F0F6E9] p-3 text-sm font-bold text-[#3F5F22] dark:bg-[#243023] dark:text-[#A9CE7A]">{notice}</p>}
   {view&&<div className="mt-3 max-w-lg space-y-3 rounded-xl border border-[#C7D8B7] p-4 dark:border-[#354B34]">
    <div className="flex items-start justify-between gap-2"><h2 className="text-lg font-bold">{view==='register'?t('Crear cuenta','Kontua sortu','Create account'):view==='login'?t('Iniciar sesión','Saioa hasi','Sign in'):view==='recover'?t('Recuperar cuenta','Kontua berreskuratu','Recover account'):view==='delete'?t('Eliminar cuenta','Kontua ezabatu','Delete account'):t('Mi cuenta','Nire kontua','My account')}</h2><button type="button" aria-label={t('Cerrar','Itxi','Close')} className={secondary} disabled={busy||!!issued} onClick={()=>open(null)}><X size={16}/></button></div>
    {view==='account'?<div className="space-y-3">
     {issued&&<div className="rounded-xl border border-[#C7D8B7] bg-[#F0F6E9] p-3 dark:bg-[#243023]"><p className="flex items-center gap-2 text-sm font-bold"><KeyRound size={16}/>{t('Guarda tu código de recuperación','Gorde berreskuratze-kodea','Save your recovery code')}</p><p className="mt-1 text-xs">{t('Solo se muestra ahora. Guárdalo de forma privada; permite cambiar la contraseña.','Orain bakarrik erakusten da. Gorde modu pribatuan; pasahitza aldatzeko balio du.','Shown only now. Keep it private; it allows a password reset.')}</p><p className="mt-2 select-all break-all font-mono text-sm">{issued}</p><button type="button" className={primary+' mt-3'} onClick={()=>setIssued('')}>{t('Ya lo he guardado','Gorde dut','I have saved it')}</button></div>}
     <p className="text-sm">{account?.provider==='hitzbira'?t('Has entrado con tu cuenta de HitzBira. Tu contraseña se gestiona allí; el aprendizaje sigue guardándose localmente.','HitzBirako kontuarekin sartu zara. Pasahitza han kudeatzen da; ikaskuntza tokian gordetzen da.','Signed in with your HitzBira account. Manage its password there; learning stays local.'):t('La cuenta identifica al usuario en IkasiGune. Todavía no sincroniza el aprendizaje ni concede acceso a HitzBira.','Kontuak IkasiGuneko erabiltzailea identifikatzen du. Oraindik ez du ikaskuntza sinkronizatzen, ezta HitzBirarako sarbiderik ematen ere.','The account identifies the IkasiGune user. It does not yet sync learning or grant access to HitzBira.')}</p>
     {!issued&&account&&<StudentAvatarPicker language={language} selected={account.avatarId} busy={busy} onChoose={id=>void saveAvatar(id)}/>}
     {!issued&&<div className="flex flex-wrap gap-2"><button type="button" className={secondary} disabled={busy} onClick={()=>void run('logout')}>{t('Cerrar sesión','Saioa itxi','Sign out')}</button>{account?.provider!=='hitzbira'&&<button type="button" className={secondary} disabled={busy} onClick={()=>open('delete')}>{t('Eliminar cuenta','Kontua ezabatu','Delete account')}</button>}</div>}
    </div>:<form noValidate className="space-y-3" onSubmit={e=>{e.preventDefault();void run(view);}}>
     <label className="block text-sm font-semibold">{t('Usuario','Erabiltzailea','Username')}<input className={field+' mt-1'} name="username" placeholder={t("Ej. izar01","Adib. izar01","E.g. izar01")} value={username} disabled={busy||view==='delete'} maxLength={24} autoComplete="username" autoCapitalize="none" spellCheck={false} onChange={e=>{setUsername(e.target.value);setError("");}} required/></label>
     <p className="text-xs text-slate-500">{t('3–24 caracteres: letras sin tilde, números, punto, guion o guion bajo. No necesitas correo.','3–24 karaktere: letrak, zenbakiak, puntua, marratxoa edo azpimarra. Ez duzu e-postarik behar.','3–24 characters: ASCII letters, numbers, dot, hyphen or underscore. No email needed.')}</p>
     {view==='recover'&&<label className="block text-sm font-semibold">{t('Código de recuperación','Berreskuratze-kodea','Recovery code')}<input className={field+' mt-1'} value={recovery} onChange={e=>{setRecovery(e.target.value);setError("");}} autoComplete="off" disabled={busy} required/></label>}
     <label className="block text-sm font-semibold">{view==='recover'?t('Nueva contraseña','Pasahitz berria','New password'):t('Contraseña','Pasahitza','Password')}<div className="mt-1 flex gap-2"><input className={field} name="password" type={show?'text':'password'} value={password} autoComplete={view==='register'||view==='recover'?'new-password':'current-password'} disabled={busy} onChange={e=>{setPassword(e.target.value);setError("");}} required/><button type="button" className={secondary} aria-label={show?t('Ocultar contraseña','Pasahitza ezkutatu','Hide password'):t('Mostrar contraseña','Pasahitza erakutsi','Show password')} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
     {(view==='register'||view==='recover')&&<><p className="text-xs text-slate-500">{t('Usa una contraseña única de al menos 12 caracteres.','Erabili gutxienez 12 karaktereko pasahitz bakarra.','Use a unique password of at least 12 characters.')}</p><label className="block text-sm font-semibold">{t('Repetir contraseña','Pasahitza errepikatu','Repeat password')}<input className={field+' mt-1'} type="password" value={confirm} autoComplete="new-password" disabled={busy} name="confirm-password" onChange={e=>{setConfirm(e.target.value);setError("");}} required/></label></>}
     {view==='login'&&<div className="rounded-lg bg-[#F0F6E9] p-3 text-xs dark:bg-[#243023]"><p>{t('¿Ya tienes cuenta de HitzBira? Usa tu usuario y contraseña habituales. No necesitas registrarte.','HitzBirako kontua baduzu, erabili ohiko erabiltzailea eta pasahitza. Ez duzu erregistratu behar.','Already have a HitzBira account? Use your usual username and password. No registration required.')}</p><details className="mt-2"><summary className="cursor-pointer font-semibold">{t('Acceso a una cuenta independiente de IkasiGune','IkasiGuneko kontu independentea','Independent IkasiGune account')}</summary><label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={campusOnly} onChange={e=>setCampusOnly(e.target.checked)} disabled={busy}/>{t('Usar mi cuenta independiente','Nire kontu independentea erabili','Use my independent account')}</label></details></div>}
     {view==='register'&&<p className="text-xs text-slate-600 dark:text-slate-300">{t('Solo para usuarios que no tienen cuenta. Si ya tienes cuenta de HitzBira, inicia sesión. Para una nueva cuenta de IkasiGune, guarda el código de recuperación.','Konturik ez dutenentzat. HitzBirako kontua baduzu, hasi saioa. Kontu berria sortzean, gorde berreskuratze-kodea.','Only for new users. Already have a HitzBira account? Sign in. Save the recovery code for a new IkasiGune account.')}</p>}
     {view==='register'&&<label className="flex items-start gap-2 text-xs leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={adult} onChange={e=>{setAdult(e.target.checked);setError("");}} required/>{t('Soy adulto y creo esta cuenta para mí o como responsable autorizado del alumno. Usaré un alias sin datos personales. Lexikoa conserva la cuenta y un verificador criptográfico de la contraseña; no se sube el historial de estudio.','Heldua naiz eta niretzat edo ikaslearen arduradun baimendu gisa sortzen dut kontua. Izengoitia erabiliko dut, datu pertsonalik gabe. Kontua eta pasahitza Lexikoan babestuta gordetzen dira; ikaskuntza-historia ez da igotzen.','I am an adult creating this account for myself or as the pupil’s authorized guardian. I will use a nickname without personal details. Account credentials are protected in Lexikoa; learning history is not uploaded.')}</label>}
     {view==='delete'&&<p className="text-xs">{t('Elimina las credenciales y sesiones remotas de esta cuenta. No borra los perfiles locales del navegador.','Kontuaren urruneko kredentzialak eta saioak ezabatzen ditu. Ez ditu tokiko profilak ezabatzen.','Delete the account’s remote credentials and sessions. Local browser profiles are not deleted.')}</p>}
     <button type="submit" className={primary} disabled={busy}>{busy?t('Comprobando…','Egiaztatzen…','Checking…'):view==='register'?t('Crear cuenta','Kontua sortu','Create account'):view==='recover'?t('Cambiar contraseña','Pasahitza aldatu','Reset password'):view==='delete'?t('Eliminar definitivamente','Behin betiko ezabatu','Delete permanently'):t('Entrar','Sartu','Sign in')}</button>
     {view==='recover'&&<p className="text-xs text-slate-600 dark:text-slate-300">{t('Si tu cuenta es de HitzBira, solicita la recuperación a su responsable. Este código solo corresponde a cuentas nuevas de IkasiGune.','HitzBirako kontua baduzu, eskatu berreskurapena arduradunari. Kode hau IkasiGuneko kontu berrietarako da.','For a HitzBira account, request recovery from its administrator. This code is for independent IkasiGune accounts only.')}</p>}
     {view==='login'&&<button type="button" className={secondary+' ml-2'} disabled={busy} onClick={()=>open('recover')}>{t('Recuperar contraseña','Pasahitza berreskuratu','Recover password')}</button>}
    </form>}
    {error&&<p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">{error}</p>}
    {!issued&&!account&&<button type="button" className={secondary} disabled={busy} onClick={()=>open(null)}>{t('Continuar como invitado','Gonbidatu gisa jarraitu','Continue as guest')}</button>}
   </div>}
  </div>
 </section>;
}
