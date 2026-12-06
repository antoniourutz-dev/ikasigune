import assert from 'node:assert/strict';
import test from 'node:test';
import { createCampusReportApi } from './professionalReportTransport';
import type { RemoteReport } from './professionalReport';
const pupil='10000000-0000-0000-0000-000000000001';
const cfg={projectUrl:'https://testcampus.supabase.co',publishableKey:'sb_publishable_fake_test_key',getAccessToken:async()=> 'header.payload.signature'};
const report:RemoteReport={pupil_id:pupil,subject:'euskara',revision:1,source_day:'2026-12-06',observed:2,initial:1,retained:0,due:1,long_verified:0,recurrent:0,with_trace:1,evidence_days:1};
test('report adapter requires a supplied authenticated session and refuses secret keys and untrusted URLs',async()=>{
 let calls=0;const mock:typeof fetch=async()=>{calls++;return new Response('[]');};
 assert.throws(()=>createCampusReportApi({...cfg,publishableKey:'sb_secret_not_allowed'},mock),/publishable/);
 assert.throws(()=>createCampusReportApi({...cfg,projectUrl:'https://testcampus.supabase.co.attacker.invalid'},mock),/project/);
 const api=createCampusReportApi({...cfg,getAccessToken:async()=>null},mock);
 await assert.rejects(api.linkedPupils(),/session/);assert.equal(calls,0);
});
test('report adapter selects only scoped fields, uses bearer token in headers, and recognizes version conflicts without retry',async()=>{
 const seen:{url:string;init:RequestInit|undefined}[]=[];
 const mock:typeof fetch=async(url,init)=>{seen.push({url:String(url),init});if(init?.method==='POST')return new Response(JSON.stringify({code:'40001'}),{status:409});return new Response(JSON.stringify([report]));};
 const api=createCampusReportApi(cfg,mock);
 assert.deepEqual(await api.latest(pupil,'euskara'),report);
 assert.equal(await api.append({...report,revision:2}),'conflict');assert.equal(seen.length,2);
 assert.ok(seen[0].url.includes('pupil_id=eq.'+pupil));
 const headers=new Headers(seen[0].init?.headers);assert.equal(headers.get('Authorization'),'Bearer header.payload.signature');assert.equal(headers.get('Accept-Profile'),'campus_api');
 assert.equal(new Headers(seen[1].init?.headers).get('Content-Profile'),'campus_api');
 assert.ok(!seen[0].url.includes('signature'));assert.equal(seen[1].init?.redirect,'error');
 const foreign=createCampusReportApi(cfg,async()=>new Response(JSON.stringify([{...report,pupil_id:'20000000-0000-0000-0000-000000000002'}])));
 await assert.rejects(foreign.latest(pupil,'euskara'),/identity/);
});
