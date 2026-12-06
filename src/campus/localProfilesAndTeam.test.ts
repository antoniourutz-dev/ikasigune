import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { addLocalProfile, createScopedStorage, listLocalProfiles, LOCAL_ACTIVE_KEY, LOCAL_PROFILES_KEY, normalizeProfileRegistry, PRIMARY_PROFILE, readActiveProfile, scopedKey, switchLocalProfile } from './localProfiles';
import { answerTeam, createTeamGame, defaultTeamSettings, nextTeamRound, teamSummary, TEAM_SUBJECTS, type TeamSettings, type TeamRound, type TeamQuestion } from './teamGame';
const A='p_'+ 'a'.repeat(32), B='p_'+'b'.repeat(32);
function mem(){
 const map=new Map<string,string>();
 return {map,getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v);},removeItem:(k:string)=>{map.delete(k);}};
}
const keys=['abaco_vivo_progress_v1','musikalab_progress_v1','euskara_gunea_progress_v1','ikasigune_bira_tutor_v2','ikasigune_bira_pilot_review_v1','ikasigune_kimu_week_v1','ikasigune_kimu_director_v1','ikasigune_hoy_session_v1','ikasigune_profile_v1','ikasigune_lang_v1','ikasigune_last_subject_v1','musikalab_prefs_v1','musikalab-sound-library-v1'];
test('legacy keys stay in place and new profiles have disjoint namespaces including audio media and every tutor',()=>{
 const storage=mem(),primary=createScopedStorage(storage,PRIMARY_PROFILE);
 for(const k of keys)primary.setItem(k,'legacy:'+k);
 assert.ok(addLocalProfile(storage,'Izar',A,'eu'));
 assert.ok(addLocalProfile(storage,'Lur',B,'es'));
 const a=createScopedStorage(storage,A),b=createScopedStorage(storage,B);
 for(const k of keys){
  if(k!=='ikasigune_profile_v1'&&k!=='ikasigune_lang_v1'){assert.equal(a.getItem(k),null);assert.equal(b.getItem(k),null);}
  a.setItem(k,'a:'+k);b.setItem(k,'b:'+k);
  assert.equal(primary.getItem(k),'legacy:'+k);assert.equal(a.getItem(k),'a:'+k);assert.equal(b.getItem(k),'b:'+k);
  a.removeItem(k);assert.equal(a.getItem(k),null);assert.equal(b.getItem(k),'b:'+k);
  assert.notEqual(scopedKey(k,A),scopedKey(k,B));
 }
 assert.throws(()=>scopedKey('anything','../../invalid'));
});
test('profile creation starts without copied progress, aliases are local, and tabs can select different pupils',()=>{
 const storage=mem(),one=mem(),two=mem();
 assert.deepEqual(normalizeProfileRegistry({version:1,ids:['bad',A,A]}).ids,[PRIMARY_PROFILE,A]);
 assert.equal(addLocalProfile(storage,'  ',A),null);
 assert.ok(addLocalProfile(storage,'  Izar  ',A,'eu'));assert.ok(addLocalProfile(storage,'Lur',B));
 assert.equal(addLocalProfile(storage,'Reuse',A),null);
 assert.equal(listLocalProfiles(storage).find(x=>x.id===A)?.alias,'Izar');
 assert.equal(createScopedStorage(storage,A).getItem('abaco_vivo_progress_v1'),null);
 assert.equal(readActiveProfile(one),PRIMARY_PROFILE);
 assert.ok(switchLocalProfile(storage,one,A));assert.ok(switchLocalProfile(storage,two,B));
 assert.equal(readActiveProfile(one),A);assert.equal(readActiveProfile(two),B);
 assert.equal(switchLocalProfile(storage,one,'p_'+'c'.repeat(32)),false);assert.equal(readActiveProfile(one),A);
 assert.equal(storage.getItem(LOCAL_ACTIVE_KEY),null);
 assert.ok(storage.getItem(LOCAL_PROFILES_KEY));
});
test('failed profile creation rolls back only its own namespace',()=>{
 const storage=mem();storage.setItem('abaco_vivo_progress_v1','keep');
 const fail={...storage,setItem:(k:string,v:string)=>{if(k===LOCAL_PROFILES_KEY)throw Error('quota');storage.setItem(k,v);}};
 assert.equal(addLocalProfile(fail,'Izar',A),null);
 assert.equal(storage.getItem(scopedKey('ikasigune_profile_v1',A)),null);assert.equal(storage.getItem('abaco_vivo_progress_v1'),'keep');
});
function rng(seed:number){let n=seed;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
test('all supported group sizes, stages, languages and Bira levels have twelve unique balanced rounds',()=>{
 for(const mode of ['cooperative','duel'] as const)for(const seats of [2,3,4] as const)for(const mathTrack of ['exploradores','constructores'] as const)for(const biraLevel of ['hasiberriak','esploratzaileak','bidelariak'] as const)for(const lang of ['es','eu','en'] as const){
  const settings:TeamSettings={mode,seats,mathTrack,biraLevel};
  const game=createTeamGame(settings,lang,rng(42));assert.ok(game,JSON.stringify(settings));
  const size=mode==='duel'?2:seats;
  assert.equal(game.rounds.length,12);assert.equal(new Set(game.rounds.map(r=>r.question.id)).size,12);
  for(const s of TEAM_SUBJECTS)assert.equal(game.rounds.filter(r=>r.question.subject===s).length,4);
  for(let seat=0;seat<size;seat++){
   const turns:TeamRound[]=game.rounds.filter(r=>r.seat===seat);assert.equal(turns.length,12/size);assert.equal(new Set(turns.map(r=>r.question.subject)).size,3);
  }
  for(const r of game.rounds)if(r.question.kind==='choice'){
   assert.ok(r.question.options[r.question.correctIndex]);assert.equal(new Set(r.question.options).size,r.question.options.length);
  }
 }
});
test('group game counts one answer per turn, handles passes and finishes without writing to storage',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'window');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{get localStorage(){throw Error('Team play must not access progress');}}});
 try{
  let game=createTeamGame(defaultTeamSettings(),'es',rng(17));assert.ok(game);
  assert.equal(nextTeamRound(game),game);
  const first=game.rounds[0].question;assert.equal(first.kind,'number');
  assert.equal(answerTeam(game,'bad input'),game);
  for(let i=0;i<12;i++){
   const q:TeamQuestion=game.rounds[game.index].question;
   const ans:string|number=i===1?'pass':q.kind==='number'?q.item.display:q.correctIndex;
   game=answerTeam(game,ans);assert.equal(answerTeam(game,ans),game);
   game=nextTeamRound(game);
  }
  assert.equal(game.finished,true);assert.equal(teamSummary(game).points,11);assert.equal(teamSummary(game).answered,12);
  assert.equal(nextTeamRound(game),game);assert.equal(answerTeam(game,'pass'),game);
 }finally{if(original)Object.defineProperty(globalThis,'window',original);else Reflect.deleteProperty(globalThis,'window');}
});
test('runtime sources use the profile adapter instead of unscoped localStorage',()=>{
 const violations:string[]=[];
 function scan(dir:string){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
   const path=join(dir,entry.name);if(entry.isDirectory()){scan(path);continue;}
   if(!/\.(ts|tsx|js|jsx)$/.test(path)||/\.test\.|\.generated\.|localProfiles\.ts$/.test(path))continue;
   const c=readFileSync(path,'utf8');
   if(/\bwindow\s*\.\s*localStorage\b|\blocalStorage\s*\.\s*(getItem|setItem|removeItem|clear)\s*\(/.test(c))violations.push(path);
  }
 }
 scan('src');assert.deepEqual(violations,[],'Unscoped storage would mix student records');
});
