export {};
declare const Deno:{env:{get(name:string):string|undefined};serve(handler:(req:Request)=>Promise<Response>):unknown};
// Isolated app-specific account gateway. No Supabase Auth users or JWTs.
const ORIGIN='https://ikasigune.vercel.app';
const COOKIE='__Host-ikasigune_session';
const BASE=Deno.env.get('SUPABASE_URL')??'';
const LEGACY=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??'';
let SECRET='';
try{SECRET=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')??'{}').default??'';}catch{/* legacy fallback */}
const encoder=new TextEncoder();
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
async function rpc(name:'prepare'|'finish'|'session',body:Record<string,unknown>){
 if(!BASE||(!SECRET&&!LEGACY))throw Error('config');
 const headers:Record<string,string>={apikey:SECRET||LEGACY,'Content-Type':'application/json',Accept:'application/json'};
 if(!SECRET)headers.Authorization='Bearer '+LEGACY;
 const response=await fetch(BASE+'/rest/v1/rpc/ikasigune_account_'+name,{method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('database');
 const data=await response.json();
 if(!data||typeof data.ok!=='boolean')throw Error('response');
 return data;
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
  if(action==='session'||action==='logout'){
   if(!currentHash)return reply(200,{ok:true,account:null},null);
   const result=await rpc('session',{p_action:action,p_token_hash:currentHash});
   if(action==='logout')return reply(200,{ok:true,account:null},null);
   return result.ok?reply(200,{ok:true,account:result.account}):reply(200,{ok:true,account:null},null);
  }
  if(action!=='register'&&action!=='login'&&action!=='recover'&&action!=='delete')return reply(400,{ok:false,code:'invalid'});
  const username=typeof b.username==='string'?b.username.trim().toLowerCase():'';
  const password=typeof b.password==='string'?b.password:'';
  if(!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)||password.length<12||encoder.encode(password).length>128||password.includes('\u0000'))return reply(400,{ok:false,code:'invalid'});
  if(action==='register'&&b.adult!==true)return reply(400,{ok:false,code:'invalid'});
  const proof=typeof b.recovery==='string'?b.recovery.trim().toLowerCase():'';
  if(action==='recover'&&!/^[a-f0-9]{64}$/.test(proof)||action==='delete'&&!currentHash)return reply(400,{ok:false,code:'invalid'});
  const prepared=await rpc('prepare',{p_action:action,p_username:username});
  if(!prepared.ok)return reply(prepared.limited?429:400,{ok:false,code:prepared.limited?'limited':'invalid'});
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
  return reply(200,{ok:true,account:result.account,...(recovery?{recovery}: {})},token);
 }catch{return reply(503,{ok:false,code:'unavailable'});}
});
