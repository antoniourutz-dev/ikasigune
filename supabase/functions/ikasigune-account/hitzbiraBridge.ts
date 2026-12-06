/** Validate an existing HitzBira identity without transferring a shared
 * Auth JWT to the browser or changing any HitzBira account. */
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type SharedIdentity={id:string;username:string;provider:'hitzbira'};
export function verifiedHitzbiraUser(raw:unknown,username:string,id?:string):SharedIdentity|null{
 if(!raw||typeof raw!=='object')return null;
 const u=raw as Record<string,unknown>,meta=u.app_metadata as Record<string,unknown>|null;
 if(typeof u.id!=='string'||!UUID.test(u.id)||(id!==undefined&&u.id!==id)||u.email!==username+'@hitzbira.app'||u.role!=='hitzbira_isolated'||meta?.hitzbira_pilot!==true||u.is_anonymous!==false||typeof u.email_confirmed_at!=='string'||!Number.isFinite(Date.parse(u.email_confirmed_at))||u.deleted_at)return null;
 if(u.banned_until!==null&&u.banned_until!==undefined&&(typeof u.banned_until!=='string'||!Number.isFinite(Date.parse(u.banned_until))||Date.parse(u.banned_until)>Date.now()))return null;
 return {id:u.id,username,provider:'hitzbira'};
}
type Config={base:string;anon:string;adminHeaders:Record<string,string>};
export function createHitzbiraBridge(config:Config,request:typeof fetch=fetch){
 const send=(path:string,init:RequestInit)=>request(config.base+path,{...init,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
 async function current(id:string,username:string):Promise<SharedIdentity|null>{
  if(!UUID.test(id))return null;
  const r=await send('/auth/v1/admin/users/'+encodeURIComponent(id),{method:'GET',headers:config.adminHeaders});
  if(r.status===404||r.status===410)return null;
  if(!r.ok)throw Error('auth unavailable');
  const identity=verifiedHitzbiraUser(await r.json(),username,id);
  if(!identity)return null;
  const factors=await send('/auth/v1/admin/users/'+encodeURIComponent(id)+'/factors',{method:'GET',headers:config.adminHeaders});
  if(!factors.ok)throw Error('MFA status unavailable');
  const enrolled:unknown=await factors.json();
  if(!Array.isArray(enrolled))throw Error('MFA response');
  // Password-only sign-in cannot satisfy an enrolled second factor.
  if(enrolled.some(f=>!f||typeof f!=='object'||f.status!=='unverified'))return null;
  return identity;
 }
 async function authenticate(username:string,password:string):Promise<SharedIdentity|null>{
  if(!config.anon)throw Error('auth unavailable');
  const r=await send('/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:config.anon,'Content-Type':'application/json'},body:JSON.stringify({email:username+'@hitzbira.app',password})});
  if(r.status===400||r.status===401||r.status===403)return null;
  if(!r.ok)throw Error('auth unavailable');
  const data=await r.json();
  const access=typeof data?.access_token==='string'?data.access_token:'';
  if(!access)throw Error('auth response');
  // Revoke only the Auth session created by this request, not the user's
  // existing sessions in HitzBira. Discard its JWT and refresh token.
  try{
   const user=verifiedHitzbiraUser(data.user,username);
   if(!user)return null;
   // Do not accept an AAL1 password grant for accounts with enrolled factors.
   if(Array.isArray(data.user?.factors)&&data.user.factors.some((f:unknown)=>f&&typeof f==='object'&&(f as Record<string,unknown>).status==='verified'))return null;
   return await current(user.id,username);
  }finally{
   const logout=await send('/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:config.anon,Authorization:'Bearer '+access}});
   if(!logout.ok)throw Error('auth session cleanup');
  }
 }
 return {authenticate,current};
}
