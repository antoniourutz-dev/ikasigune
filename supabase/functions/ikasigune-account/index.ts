import { createHitzbiraBridge } from './hitzbiraBridge.ts';
declare const Deno:{env:{get(name:string):string|undefined};serve(handler:(req:Request)=>Promise<Response>):unknown};
// Isolated app-specific account gateway. Existing HitzBira identities can sign in; no shared JWT reaches the browser.
const ORIGIN='https://ikasigune.vercel.app';
const COOKIE='__Host-ikasigune_session';
const BASE=Deno.env.get('SUPABASE_URL')??'';
const LEGACY=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??'';
let SECRET='';
try{SECRET=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')??'{}').default??'';}catch{/* legacy fallback */}
const encoder=new TextEncoder();
const sharedKey=SECRET||LEGACY;
const shared=createHitzbiraBridge({
 base:BASE,anon:Deno.env.get('SUPABASE_ANON_KEY')??'',
 adminHeaders:SECRET?{apikey:SECRET,Accept:'application/json'}:{apikey:sharedKey,Authorization:'Bearer '+sharedKey,Accept:'application/json'}
});
const DUMMY_SALT='00112233445566778899aabbccddeeff';
const IP_WINDOW_MS=60_000;
const IP_MAX_AUTH_REQUESTS=20;
const ipHits=new Map<string,{count:number;resetAt:number}>();
function checkIpRateLimit(req:Request):boolean{
 const forwarded=(req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
 const now=Date.now();
 if(ipHits.size>1024){for(const [k,v] of ipHits)if(v.resetAt<=now)ipHits.delete(k);}
 const bucket=ipHits.get(forwarded);
 if(!bucket||bucket.resetAt<=now){ipHits.set(forwarded,{count:1,resetAt:now+IP_WINDOW_MS});return true;}
 if(bucket.count>=IP_MAX_AUTH_REQUESTS)return false;
 bucket.count+=1;
 return true;
}
const hex=(bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const randomHex=(n:number)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async(s:string)=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))));
async function derive(password:string,salt:string){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const bytes=Uint8Array.from(salt.match(/../g)!,x=>parseInt(x,16));
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:600000},key,256)));
}
function reply(status:number,body:Record<string,unknown>,token?:string|null){
 const headers=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Vercel-CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'});
 if(token!==undefined)headers.set('Set-Cookie',COOKIE+'='+(token??'')+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+(token?43200:0));
 return new Response(JSON.stringify(body),{status,headers});
}
function cookie(req:Request){
 const matches=(req.headers.get('cookie')??'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(COOKIE+'='));
 if(matches.length!==1)return null;
 const token=matches[0].slice(COOKIE.length+1);
 return /^[a-f0-9]{64}$/.test(token)?token:null;
}
async function rpc(name:'prepare'|'finish'|'session'|'hitzbira'|'avatar',body:Record<string,unknown>){
 if(!BASE||(!SECRET&&!LEGACY))throw Error('config');
 const headers:Record<string,string>={apikey:SECRET||LEGACY,'Content-Type':'application/json',Accept:'application/json'};
 if(!SECRET)headers.Authorization='Bearer '+LEGACY;
 const response=await fetch(BASE+'/rest/v1/rpc/ikasigune_account_'+name,{method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('database');
 const data=await response.json();
 if(!data||typeof data.ok!=='boolean')throw Error('response');
 return data;
}
function sharedRpc(action:'lookup'|'open'|'session',username:string|null=null,userId:string|null=null,tokenHash:string|null=null,currentHash:string|null=null){
 return rpc('hitzbira',{p_action:action,p_username:username,p_user_id:userId,p_token_hash:tokenHash,p_current_hash:currentHash});
}
function validAvatarId(value:unknown):value is number|null{
 return value===null||(typeof value==='number'&&Number.isInteger(value)&&value>=1&&value<=16);
}
async function resolveAccount(tokenHash:string):Promise<Record<string,unknown>|null>{
 const own=await rpc('session',{p_action:'session',p_token_hash:tokenHash});
 if(own.ok)return own.account;
 const linked=await sharedRpc('session',null,null,tokenHash);
 if(linked.ok&&await shared.current(linked.account.id,linked.account.username))return linked.account;
 return null;
}
async function withAvatar(account:Record<string,unknown>,tokenHash:string){
 // Avatar preferences must not prevent an otherwise valid login.
 try{
  const result=await rpc('avatar',{p_action:'read',p_token_hash:tokenHash,p_avatar_id:null});
  if(result.ok&&validAvatarId(result.avatarId))return {...account,avatarId:result.avatarId};
 }catch{/* Leave the original account response intact during an avatar service outage. */}
 return account;
}
async function readBody(req:Request):Promise<Record<string,unknown>|null>{
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return null;
 const reader=req.body?.getReader();if(!reader)return null;
 const decoder=new TextDecoder('utf-8',{fatal:true});let size=0,body='';
 try{
  for(;;){const r=await reader.read();if(r.done)break;size+=r.value.byteLength;if(size>4096){await reader.cancel();return null;}body+=decoder.decode(r.value,{stream:true});}
  body+=decoder.decode();const parsed=JSON.parse(body);
  return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:null;
 }catch{return null;}
}
Deno.serve(async(req:Request)=>{
 // Browser requests are same-origin via the production rewrite. Origin is
 // CSRF protection, not authentication. Non-browser callers still need the
 // correct credentials or an opaque session; no privileged data is returned.
 if(req.method!=='POST'||req.headers.get('origin')!==ORIGIN)return reply(403,{ok:false,code:'forbidden'});
 try{
  const b=await readBody(req);if(!b)return reply(400,{ok:false,code:'invalid'});
  const action=b.action,old=cookie(req),currentHash=old?await sha(old):null;
  if(action==='session'||action==='logout'||action==='avatar'){
   if(action==='avatar'&&!validAvatarId(b.avatarId))return reply(400,{ok:false,code:'invalid'});
   if(!currentHash)return reply(200,{ok:true,account:null},null);
   if(action==='logout'){
    await rpc('session',{p_action:'logout',p_token_hash:currentHash});
    return reply(200,{ok:true,account:null},null);
   }
   const account=await resolveAccount(currentHash);
   if(!account){
    await rpc('session',{p_action:'logout',p_token_hash:currentHash});
    return reply(200,{ok:true,account:null},null);
   }
   if(action==='session')return reply(200,{ok:true,account:await withAvatar(account,currentHash)});
   const saved=await rpc('avatar',{p_action:'write',p_token_hash:currentHash,p_avatar_id:b.avatarId});
   if(!saved.ok||!validAvatarId(saved.avatarId)||saved.avatarId!==b.avatarId)return reply(409,{ok:false,code:'unavailable'});
   return reply(200,{ok:true,account:{...account,avatarId:saved.avatarId}});
  }
  if(action!=='register'&&action!=='login'&&action!=='recover'&&action!=='delete')return reply(400,{ok:false,code:'invalid'});
  if(!checkIpRateLimit(req))return reply(429,{ok:false,code:'limited'});
  const username=typeof b.username==='string'?b.username.trim().toLowerCase():'';
  const password=typeof b.password==='string'?b.password:'';
  if(!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)||!password.length||encoder.encode(password).length>128||password.includes('\u0000'))return reply(400,{ok:false,code:'invalid'});
  if(action!=='login'&&password.length<12)return reply(400,{ok:false,code:'invalid'});
  if(action==='register'&&b.adult!==true)return reply(400,{ok:false,code:'invalid'});
  const proof=typeof b.recovery==='string'?b.recovery.trim().toLowerCase():'';
  if(action==='recover'&&!/^[a-f0-9]{64}$/.test(proof)||action==='delete'&&!currentHash)return reply(400,{ok:false,code:'invalid'});
  const prepared=await rpc('prepare',{p_action:action,p_username:username});
  if(!prepared.ok)return reply(prepared.limited?429:400,{ok:false,code:prepared.limited?'limited':'invalid'});
  if(action==='register'||action==='login'){
   const existing=await sharedRpc('lookup',username);
   if(!existing.ok)throw Error('identity lookup');
   if(action==='register'&&existing.reserved){
    await derive(password,DUMMY_SALT);
    return reply(400,{ok:false,code:'credentials'});
   }
   if(action==='login'&&existing.reserved&&b.provider!=='campus'){
    const identity=await shared.authenticate(username,password);
    if(!identity){
     await derive(password,DUMMY_SALT);
     return reply(400,{ok:false,code:'credentials'});
    }
    const token=randomHex(32);
    const opened=await sharedRpc('open',username,identity.id,await sha(token),currentHash);
    return opened.ok?reply(200,{ok:true,account:await withAvatar(opened.account,await sha(token))},token):reply(400,{ok:false,code:'credentials'});
   }
  }
  if(password.length<12){
   await derive(password,DUMMY_SALT);
   return reply(400,{ok:false,code:'credentials'});
  }
  if(typeof prepared.salt!=='string'||!/^[a-f0-9]{32}$/.test(prepared.salt))throw Error('salt');
  const salt=prepared.salt;
  const verifier=await derive(password,salt);
  const token=action==='delete'?null:randomHex(32);
  const recovery=action==='register'||action==='recover'?randomHex(32):null;
  const result=await rpc('finish',{
   p_action:action,p_username:username,p_salt:salt,p_verifier:verifier,
   p_token_hash:token?await sha(token):null,p_recovery_hash:recovery?await sha(recovery):null,
   p_recovery_proof:action==='recover'?await sha(proof):null,p_current_hash:currentHash
  });
  if(!result.ok)return reply(result.limited?429:400,{ok:false,code:result.limited?'limited':'credentials'});
  if(action==='delete')return reply(200,{ok:true,account:null},null);
  // Revoke the prior browser session on account changes. Never send tokens
  // or password verifiers in JSON. Recovery code is shown only once.
  return reply(200,{ok:true,account:token?await withAvatar(result.account,await sha(token)):result.account,...(recovery?{recovery}: {})},token);
 }catch{return reply(503,{ok:false,code:'unavailable'});}
});
