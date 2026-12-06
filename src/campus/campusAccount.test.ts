import test from 'node:test';
import assert from 'node:assert/strict';
import { accountRequest, normalizeAccountResponse, validAccountPassword } from './campusAccount';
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
