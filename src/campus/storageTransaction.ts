/** Synchronous localStorage replacement with a full preflight snapshot.
 * Best-effort rollback is not ACID: process termination or simultaneous tabs
 * can interrupt it, and storage can become unwritable even during rollback. */
export type StoragePort=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export type ReplaceResult={ok:true}|{ok:false;reason:'read'|'write';rolledBack:boolean};
export function replaceStorage(storage:StoragePort,entries:ReadonlyMap<string,string|null>):ReplaceResult{
 const previous=new Map<string,string|null>();
 try{for(const key of entries.keys())previous.set(key,storage.getItem(key));}
 catch{return {ok:false,reason:'read',rolledBack:true};}
 const changed=[...entries].filter(([key,value])=>previous.get(key)!==value);
 const touched:string[]=[];
 try{
  for(const [key,value] of changed.sort((a,b)=>Number(b[1]===null)-Number(a[1]===null))){
   touched.push(key);
   if(value===null)storage.removeItem(key);else storage.setItem(key,value);
   if(storage.getItem(key)!==value)throw Error('Storage did not persist value');
  }
  return {ok:true};
 }catch{
  for(const key of touched)try{if(storage.getItem(key)!==previous.get(key))storage.removeItem(key);}catch{/* verify below */}
  for(const key of touched)try{
   const value=previous.get(key)??null;
   if(storage.getItem(key)!==value){if(value===null)storage.removeItem(key);else storage.setItem(key,value);}
  }catch{/* verify below */}
  let rolledBack=false;
  try{rolledBack=[...previous].every(([key,value])=>storage.getItem(key)===value);}catch{/* storage inaccessible */}
  return {ok:false,reason:'write',rolledBack};
 }
}
