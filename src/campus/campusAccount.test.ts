import test from 'node:test';
import assert from 'node:assert/strict';
import { accountRequest, normalizeAccountResponse, validAccountPassword, validateAccountForm } from './campusAccount';
const account={id:'12345678-1234-1234-1234-123456789abc',username:'izar'};
test('registration password constraints preserve exact password and bound bytes',()=>{
 assert.equal(validAccountPassword('a'.repeat(12)),true);
 assert.equal(validAccountPassword('a'.repeat(11)),false);
 assert.equal(validAccountPassword('á'.repeat(65)),false);
 assert.equal(validAccountPassword('a'.repeat(12)+'\u0000'),false);
});
test('account client strips all unrecognized fields and refuses malformed response',()=>{
 assert.deepEqual(normalizeAccountResponse({ok:true,account:{...account,email:'izar@hitzbira.app',token:'secret'},session:'secret'}),{ok:true,account});
 assert.deepEqual(normalizeAccountResponse({ok:true,account:{...account,username:'X@else.net'}}),{ok:false,code:'unavailable'});
 assert.deepEqual(normalizeAccountResponse({ok:false,code:'limited',details:'private'}),{ok:false,code:'limited'});
 assert.deepEqual(normalizeAccountResponse({ok:true,account,recovery:'bad'}),{ok:false,code:'unavailable'});
});
test('account client uses same-origin POST; no token or password persisted by JS',async()=>{
 const password='  password-test  ';
 const req:typeof fetch=async(url,init)=>{
  assert.equal(url,'/api/ikasigune-account');assert.equal(init?.method,'POST');assert.equal(init?.credentials,'same-origin');assert.equal(init?.cache,'no-store');assert.equal(init?.redirect,'error');
  assert.deepEqual(JSON.parse(String(init?.body)),{action:'login',username:'izar',password});
  return new Response(JSON.stringify({ok:true,account}));
 };
 assert.deepEqual(await accountRequest({action:'login',username:'izar',password},req),{ok:true,account});
 assert.deepEqual(await accountRequest({action:'session'},async()=>new Response('invalid HTML')),{ok:false,code:'unavailable'});
});

test('registration gives specific feedback instead of a silent disabled submit',()=>{
 const empty={username:'',password:'',confirm:'',recovery:'',adult:false};
 const valid={...empty,username:'izar01',password:'synthetic-pass-123',confirm:'synthetic-pass-123',adult:true};
 assert.equal(validateAccountForm('register',empty),'username-required');
 assert.equal(validateAccountForm('register',{...empty,username:'izar01'}),'password-required');
 assert.equal(validateAccountForm('register',{...valid,username:'izar@example.com'}),'username-format');
 assert.equal(validateAccountForm('register',{...valid,password:'short'}),'password-format');
 assert.equal(validateAccountForm('register',{...valid,confirm:'different'}),'password-confirm');
 assert.equal(validateAccountForm('register',{...valid,adult:false}),'adult-required');
 assert.equal(validateAccountForm('register',valid),null);
 assert.equal(validateAccountForm('login',{...valid,confirm:'',adult:false}),null);
 assert.equal(validateAccountForm('recover',valid),'recovery-format');
 assert.equal(validateAccountForm('recover',{...valid,recovery:'a'.repeat(64)}),null);
 assert.equal(validateAccountForm('logout',empty),null);
});

test('shared account responses keep the provider and never accept a recovery code',()=>{
 const shared={...account,provider:'hitzbira'};
 assert.deepEqual(normalizeAccountResponse({ok:true,account:shared}),{ok:true,account:shared});
 assert.deepEqual(normalizeAccountResponse({ok:true,account:shared,recovery:'a'.repeat(64)}),{ok:false,code:'unavailable'});
 const fields={username:'izar',password:'legacy123',confirm:'',recovery:'',adult:false};
 assert.equal(validateAccountForm('login',fields),null);
 assert.equal(validateAccountForm('register',fields),'password-format');
});
