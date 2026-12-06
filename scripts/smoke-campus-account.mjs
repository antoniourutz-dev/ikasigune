// Explicit one-off synthetic account smoke test. Never print credentials,
// cookies, recovery codes or response bodies. Deletes the test account.
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
const endpoint=process.env.CAMPUS_SMOKE_URL??'https://ikasigune.vercel.app/api/ikasigune-account';
const allowed=new Set(['https://ikasigune.vercel.app/api/ikasigune-account','https://awdajwrzxceqazmaorxc.supabase.co/functions/v1/ikasigune-account']);
if(!allowed.has(endpoint))throw Error('Invalid smoke endpoint');
const username='ci_'+randomBytes(8).toString('hex');
let password=randomBytes(24).toString('hex'),cookie='',recovery='',created=false,stage='initial';
async function send(action,fields={},useCookie=true){
 stage=action;
 const headers={'Content-Type':'application/json',Origin:'https://ikasigune.vercel.app',...(useCookie&&cookie?{Cookie:cookie}:{})};
 const r=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({action,...fields}),redirect:'error',signal:AbortSignal.timeout(20000)});
 const setCookie=r.headers.getSetCookie().find(c=>c.startsWith('__Host-ikasigune_session='));
 const noStore=/no-store/i.test(r.headers.get('cache-control')??'');
 console.log('Account smoke stage: '+action+' HTTP '+r.status+'; no-store='+noStore+'; session-cookie='+Boolean(setCookie));
 if(setCookie){
  if(!/HttpOnly/i.test(setCookie)||!/Secure/i.test(setCookie)||!/SameSite=Strict/i.test(setCookie)||!/;\s*Path=\//i.test(setCookie)||/;\s*Domain=/i.test(setCookie))throw Error('cookie flags');
  cookie=setCookie.split(';')[0];if(cookie.endsWith('='))cookie='';
 }
 if(!noStore)throw Error('cache policy');
 const data=await r.json();return {status:r.status,data};
}
try{
 // Git integration builds concurrently with CI. Probe only an empty session
 // until the official rewrite is serving JSON. Do not retry registration.
 if(endpoint.includes('ikasigune.vercel.app')){
  stage='production readiness';
  let ready=false;
  for(let i=0;i<24;i++){
   try{
    const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://ikasigune.vercel.app'},body:'{"action":"session"}',redirect:'error',signal:AbortSignal.timeout(5000)});
    if(r.ok&&/no-store/i.test(r.headers.get('cache-control')??'')){
      const v=await r.json();if(v?.ok===true&&v.account===null){ready=true;break;}
    }
   }catch{/* old deployment or transient network error */}
   await new Promise(resolve=>setTimeout(resolve,5000));
  }
  if(!ready)throw Error('Production account endpoint not ready');
  console.log('Production rewrite ready.');
 }
 let r=await send('register',{username,password,adult:true},false);
 if(r.status!==200||!r.data.ok||!r.data.account||!r.data.recovery)throw Error('registration failed, HTTP '+r.status);
 created=true;
 assert.equal(r.data.account.username,username);assert.ok(cookie);recovery=r.data.recovery;
 assert.ok(!('token' in r.data));assert.ok(!('verifier' in r.data));
 r=await send('session');assert.equal(r.data.account?.username,username);
 const old=cookie;
 r=await send('logout');assert.equal(r.data.ok,true);assert.equal(cookie,'');
 cookie=old;r=await send('session');assert.equal(r.data.account,null);assert.equal(cookie,'');
 r=await send('login',{username,password:'wrong-password-000'});assert.equal(r.data.ok,false);
 r=await send('login',{username,password});assert.equal(r.data.account?.username,username);
 const newPass=randomBytes(24).toString('hex');
 r=await send('recover',{username,password:newPass,recovery});assert.equal(r.data.account?.username,username);password=newPass;recovery=r.data.recovery;
 r=await send('delete',{username,password});assert.equal(r.data.ok,true);created=false;assert.equal(cookie,'');
 r=await send('login',{username,password});assert.equal(r.data.ok,false);
 console.log('Live account smoke: registration, session, logout, login, recovery, deletion passed.');
}catch{
 console.error('Live account smoke failed at '+stage+'; no secret details logged.');
 process.exitCode=1;
}finally{
 if(created){
  try{if(!cookie)await send('login',{username,password});const r=await send('delete',{username,password});if(!r.data.ok)throw Error('cleanup');}catch{console.error('Synthetic account cleanup needs manual verification.');process.exitCode=1;}
 }
}
