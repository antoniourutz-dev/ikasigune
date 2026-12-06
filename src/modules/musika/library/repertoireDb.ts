import { profileDbName } from '../../../campus/localProfiles';
import { importRepertoire, IMPORT_LIMITS, sha256, type RepertoirePiece } from './repertoireImport';

export interface LocalRights {
  creator:string; sourceUrl:string; license:string;
}
export interface RepertoireRecord {
  id:string; fileName:string; title:string; composer:string; format:RepertoirePiece['format'];
  difficulty:RepertoirePiece['difficulty']; metrics:RepertoirePiece['metrics'];
  sizeBytes:number; warnings:string[]; rights:LocalRights;
  status:'draft'|'local_practice'; createdAt:number;
}
export interface RepertoirePayload { id:string; bytes:ArrayBuffer; piece:RepertoirePiece }
const DB='musikalab-repertoire-v1',INDEX='index',PAYLOAD='payload';
function openDb(name:string):Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(name,1);
    req.onupgradeneeded=()=>{req.result.createObjectStore(INDEX,{keyPath:'id'});req.result.createObjectStore(PAYLOAD,{keyPath:'id'});};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('database_blocked'));
  });
}
function request<T>(req:IDBRequest<T>):Promise<T>{return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function done(tx:IDBTransaction):Promise<void>{return new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new Error('database_aborted'));tx.onerror=()=>reject(tx.error||new Error('database_error'));});}
export function openRepertoireLibrary(){
  // Capture profile before any async work, preventing a mid-import profile change from redirecting writes.
  const name=profileDbName(DB);
  const withDb=async<T>(fn:(db:IDBDatabase)=>Promise<T>)=>{const db=await openDb(name);try{return await fn(db);}finally{db.close();}};
  return {
    list:()=>withDb(async db=>{const records=await request(db.transaction(INDEX).objectStore(INDEX).getAll()) as RepertoireRecord[];return records.sort((a,b)=>b.createdAt-a.createdAt);}),
    read:(id:string)=>withDb(async db=>(await request(db.transaction(PAYLOAD).objectStore(PAYLOAD).get(id))) as RepertoirePayload|undefined),
    importFile:async(fileName:string,bytes:Uint8Array,rights:LocalRights={creator:'',sourceUrl:'',license:''})=>{
      const id=await sha256(bytes);
      const piece=importRepertoire(fileName,bytes);
      const record:RepertoireRecord={id,fileName,title:piece.title,composer:piece.composer,format:piece.format,difficulty:piece.difficulty,metrics:piece.metrics,sizeBytes:bytes.byteLength,warnings:piece.warnings,rights,status:'draft',createdAt:Date.now()};
      return withDb(async db=>{
        const tx=db.transaction([INDEX,PAYLOAD],'readwrite'),finished=done(tx),index=tx.objectStore(INDEX);
        // Keep the transaction active across IDB requests and use add, never overwrite by hash.
        try{
          if(await request(index.get(id))){await finished;return {status:'duplicate' as const,id};}
          if(await request(index.count())>=IMPORT_LIMITS.catalogItems){await finished;throw new Error('catalog_limit');}
          index.add(record);tx.objectStore(PAYLOAD).add({id,bytes:new Uint8Array(bytes).buffer,piece});
          await finished;return {status:'imported' as const,id};
        }catch(e){try{tx.abort();}catch{}await finished.catch(()=>{});throw e;}
      });
    },
    review:(id:string,rights:LocalRights,approved:boolean)=>withDb(async db=>{
      const clean={creator:rights.creator.trim(),sourceUrl:rights.sourceUrl.trim(),license:rights.license.trim()};
      if(approved&&(!clean.creator||!/^https:\/\/[^ ]+$/i.test(clean.sourceUrl)||!clean.license))throw new Error('rights_metadata_required');
      const tx=db.transaction(INDEX,'readwrite'),finished=done(tx),store=tx.objectStore(INDEX);
      try {
        const current=await request(store.get(id)) as RepertoireRecord|undefined;
        if(!current){await finished;throw new Error('not_found');}
        store.put({...current,rights:clean,status:approved?'local_practice':'draft'});
        await finished;
      } catch(e) {try{tx.abort();}catch{}await finished.catch(()=>{});throw e;}
    }),
    remove:(id:string)=>withDb(async db=>{const tx=db.transaction([INDEX,PAYLOAD],'readwrite'),finished=done(tx);tx.objectStore(INDEX).delete(id);tx.objectStore(PAYLOAD).delete(id);await finished;}),
  };
}
