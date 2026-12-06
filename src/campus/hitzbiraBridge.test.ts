import test from 'node:test';
import assert from 'node:assert/strict';
import { createHitzbiraBridge, verifiedHitzbiraUser } from '../../supabase/functions/ikasigune-account/hitzbiraBridge';
const user={id:'12345678-1234-1234-1234-123456789abc',email:'izar@hitzbira.app',role:'hitzbira_isolated',app_metadata:{hitzbira_pilot:true},is_anonymous:false,email_confirmed_at:'2026-01-01T00:00:00Z'};
const config={base:'https://synthetic.supabase.co',anon:'public-test',adminHeaders:{apikey:'server-test'}};
const identity={id:user.id,username:'izar',provider:'hitzbira'};
test('existing identity is accepted only with administrative role, pilot flag, email and current status',()=>{
 assert.deepEqual(verifiedHitzbiraUser(user,'izar'),identity);
 for(const u of [{...user,role:'authenticated'},{...user,app_metadata:{},user_metadata:{hitzbira_pilot:true}},{...user,is_anonymous:true},{...user,email_confirmed_at:null},{...user,deleted_at:'2026-01-01'},{...user,banned_until:'2099-01-01T00:00:00Z'},{...user,email:'other@hitzbira.app'}])assert.equal(verifiedHitzbiraUser(u,'izar'),null);
});
test('shared login uses the existing credentials and revokes only the temporary Auth session',async()=>{
 const paths:string[]=[];
 const mock:typeof fetch=async(url,init)=>{
  const path=new URL(String(url)).pathname+new URL(String(url)).search;paths.push(path);
  if(path.includes('/token?')){assert.deepEqual(JSON.parse(String(init?.body)),{email:user.email,password:'synthetic-pass'});assert.equal(new Headers(init?.headers).get('apikey'),'public-test');return Response.json({user,access_token:'temporary-test-token',refresh_token:'never-returned'});}
  if(path.endsWith('/factors'))return Response.json([]);
  if(path.includes('/admin/users/')){assert.equal(new Headers(init?.headers).get('apikey'),'server-test');return Response.json(user);}
  assert.equal(path,'/auth/v1/logout?scope=local');assert.equal(new Headers(init?.headers).get('Authorization'),'Bearer temporary-test-token');return new Response(null,{status:204});
 };
 assert.deepEqual(await createHitzbiraBridge(config,mock).authenticate('izar','synthetic-pass'),identity);
 assert.deepEqual(paths,['/auth/v1/token?grant_type=password','/auth/v1/admin/users/'+user.id,'/auth/v1/admin/users/'+user.id+'/factors','/auth/v1/logout?scope=local']);
});
test('incorrect password does not create an identity; verified MFA or disabled account is denied',async()=>{
 assert.equal(await createHitzbiraBridge(config,async()=>new Response('{}',{status:400})).authenticate('izar','incorrect'),null);
 let logout=0;
 const mock:typeof fetch=async(url)=>{
  const path=String(url);
  if(path.includes('/token?'))return Response.json({user,access_token:'test'});
  if(path.endsWith('/factors'))return Response.json([{status:'verified'}]);
  if(path.includes('/admin/users/'))return Response.json(user);
  logout++;return new Response(null,{status:204});
 };
 assert.equal(await createHitzbiraBridge(config,mock).authenticate('izar','synthetic-pass'),null);assert.equal(logout,1);
 assert.equal(await createHitzbiraBridge(config,async()=>new Response('{}',{status:404})).current(user.id,'izar'),null);
});
