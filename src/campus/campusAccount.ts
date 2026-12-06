import { campusLoginEmail } from './campusLogin';
import { validAvatarId } from './studentAvatars';
export type AccountAction='register'|'login'|'recover'|'delete'|'session'|'logout'|'avatar';
export type CampusAccount={id:string;username:string;provider?:'hitzbira';avatarId?:number|null};
export type AccountResult={ok:true;account:CampusAccount|null;recovery?:string}|{ok:false;code:'invalid'|'credentials'|'limited'|'unavailable'};
export type AccountRequest={action:AccountAction;username?:string;password?:string;adult?:boolean;recovery?:string;provider?:'campus';avatarId?:number|null};
export function validAccountPassword(value:string){return value.length>=12&&new TextEncoder().encode(value).length<=128&&!value.includes('\u0000');}
export type AccountFormFields={username:string;password:string;confirm:string;recovery:string;adult:boolean};
export type AccountFormIssue='username-required'|'username-format'|'password-required'|'password-format'|'password-confirm'|'adult-required'|'recovery-format';
export function validateAccountForm(action:AccountAction,fields:AccountFormFields):AccountFormIssue|null{
 if(action==='logout'||action==='session'||action==='avatar')return null;
 if(!fields.username.trim())return 'username-required';
 if(!campusLoginEmail(fields.username))return 'username-format';
 if(!fields.password)return 'password-required';
 if(action==='login'?(new TextEncoder().encode(fields.password).length>128||fields.password.includes('\u0000')):!validAccountPassword(fields.password))return 'password-format';
 if((action==='register'||action==='recover')&&fields.password!==fields.confirm)return 'password-confirm';
 if(action==='register'&&!fields.adult)return 'adult-required';
 if(action==='recover'&&!/^[a-fA-F0-9]{64}$/.test(fields.recovery.trim()))return 'recovery-format';
 return null;
}
export function normalizeAccountResponse(raw:unknown):AccountResult{
 const invalid:AccountResult={ok:false,code:'unavailable'};
 if(!raw||typeof raw!=='object')return invalid;
 const r=raw as Record<string,unknown>;
 if(r.ok===false)return {ok:false,code:r.code==='invalid'||r.code==='credentials'||r.code==='limited'?r.code:'unavailable'};
 if(r.ok!==true)return invalid;
 const a=r.account;
 if(a===null)return {ok:true,account:null};
 if(!a||typeof a!=='object')return invalid;
 const obj=a as Record<string,unknown>;
 if(typeof obj.id!=='string'||!/^[a-f0-9-]{36}$/.test(obj.id)||typeof obj.username!=='string'||campusLoginEmail(obj.username)!==obj.username+'@hitzbira.app')return invalid;
 if(obj.provider!==undefined&&obj.provider!=='hitzbira')return invalid;
 if(obj.provider==='hitzbira'&&r.recovery!==undefined)return invalid;
 if(r.recovery!==undefined&&(typeof r.recovery!=='string'||!/^[a-f0-9]{64}$/.test(r.recovery)))return invalid;
 return {ok:true,account:{id:obj.id,username:obj.username,...(obj.provider==='hitzbira'?{provider:'hitzbira' as const}:{}),...(obj.avatarId===null||validAvatarId(obj.avatarId)?{avatarId:obj.avatarId}:{})},...(typeof r.recovery==='string'?{recovery:r.recovery}:{})};
}
export async function accountRequest(body:AccountRequest,request:typeof fetch=fetch):Promise<AccountResult>{
 try{
  const response=await request('/api/ikasigune-account',{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
  const result=normalizeAccountResponse(await response.json());
  return !response.ok&&result.ok?{ok:false,code:'unavailable'}:result;
 }catch{return {ok:false,code:'unavailable'};}
}
// A non-secret cookie only avoids session requests for guests. Actual session
// credentials are issued as HttpOnly cookies and are never read by JS.
export function accountHint(){return typeof document!=='undefined'&&document.cookie.split(';').some(v=>v.trim()==='ikasigune_account_hint=1');}
export function setAccountHint(on:boolean){if(typeof document!=='undefined')document.cookie='ikasigune_account_hint='+(on?'1':'')+'; Path=/; Secure; SameSite=Strict; Max-Age='+(on?43200:0);}
