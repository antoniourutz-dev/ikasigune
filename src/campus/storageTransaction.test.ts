import test from 'node:test';
import assert from 'node:assert/strict';
import {replaceStorage} from './storageTransaction';
import {createScopedStorage} from './localProfiles';
import {createCampusBackupPayload,parseCampusBackupJson,applyCampusBackupToStorage,STORAGE_KEYS} from './backupManager';
const port=(initial:Record<string,string>)=>{
 const map=new Map(Object.entries(initial));let writes=0,failAt=Infinity,permanent=false;
 return {map,fail(n:number,p=false){writes=0;failAt=n;permanent=p;},getItem(k:string){return map.get(k)??null;},setItem(k:string,v:string){if(++writes===failAt||permanent&&writes>=failAt)throw Error('quota');map.set(k,v);},removeItem(k:string){if(++writes===failAt||permanent&&writes>=failAt)throw Error('quota');map.delete(k);}};
};
test('storage replacement restores previous values including removed keys when an intermediate write fails',()=>{
 const s=port({a:'old',b:'old b',other:'untouched'});
 const old=[...s.map].sort();s.fail(3);
 assert.deepEqual(replaceStorage(s,new Map([['a','new'],['b',null],['c','new']])),{ok:false,reason:'write',rolledBack:true});
 assert.deepEqual([...s.map].sort(),old);
});
test('read preflight failure performs no mutations; permanent write failure is not reported as success',()=>{
 const s=port({a:'old',b:'old b'});const old=[...s.map];
 assert.deepEqual(replaceStorage({...s,getItem(){throw Error('denied');}},new Map([['a','new']])),{ok:false,reason:'read',rolledBack:true});
 assert.deepEqual([...s.map],old);s.fail(2,true);
 assert.deepEqual(replaceStorage(s,new Map([['a','new'],['b','new']])),{ok:false,reason:'write',rolledBack:false});
});
test('backup parser rejects oversized and malformed supplied sections',()=>{
 const b=createCampusBackupPayload({profile:{displayName:'Ane'}});
 for(const subjects of [{matematicas:[]},{musica:null},{euskara:'invalid'}])assert.equal(parseCampusBackupJson(JSON.stringify({...b,subjects})).ok,false);
 assert.equal(parseCampusBackupJson(JSON.stringify({...b,learning:{transfer:'invalid'}})).ok,false);
 assert.equal(parseCampusBackupJson(' '.repeat(5*1024*1024)+'{}').ok,false);
});
test('backup replaces only the selected local profile and reports failed writes without false success',()=>{
 const s=port({unrelated:'keep'});
 const a=createScopedStorage(s,'principal'),b=createScopedStorage(s,'p_'+'a'.repeat(32));
 a.setItem(STORAGE_KEYS.abaco,'{"xp":42}');b.setItem(STORAGE_KEYS.abaco,'{"xp":77}');
 const payload=createCampusBackupPayload({language:'es',profile:{displayName:'Restored'},matematicas:{xp:9}});
 const old=[...s.map].sort();s.fail(2);
 assert.deepEqual(applyCampusBackupToStorage(payload,a),{ok:false,reason:'write',rolledBack:true});assert.deepEqual([...s.map].sort(),old);
 assert.deepEqual(applyCampusBackupToStorage(payload,a),{ok:true});
 assert.equal(JSON.parse(a.getItem(STORAGE_KEYS.abaco)!).xp,9);assert.equal(JSON.parse(b.getItem(STORAGE_KEYS.abaco)!).xp,77);assert.equal(s.getItem('unrelated'),'keep');
});
