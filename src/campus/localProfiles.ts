/** Browser-local pupil separation. This is NOT authentication or an access-control boundary.
 * The legacy profile keeps its original keys. New profiles use disjoint namespaces.
 * Active identity is immutable for a loaded app; switching requires a full reload.
 */
export const LOCAL_PROFILES_KEY='ikasigune_local_profiles_v1';
export const LOCAL_ACTIVE_KEY='ikasigune_active_profile_v1';
export const PRIMARY_PROFILE='principal';
export const PROFILE_LIMIT=12;
export const PROFILE_EVENT='ikasigune:local-profiles-changed';
const ID=/^p_[a-f0-9]{32}$/;
type StorageLike=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export type LocalProfile={id:string;alias:string};
export type LocalProfileRegistry={version:1;ids:string[]};
export function validProfileId(id:unknown):id is string{return id===PRIMARY_PROFILE||typeof id==='string'&&ID.test(id);}
export function normalizeProfileRegistry(raw:unknown):LocalProfileRegistry{
 const v=raw as Partial<LocalProfileRegistry>|null;
 const ids=v?.version===1&&Array.isArray(v.ids)?v.ids.filter(validProfileId):[];
 return {version:1,ids:[...new Set([PRIMARY_PROFILE,...ids])].slice(0,PROFILE_LIMIT)};
}
export function parseProfileRegistry(storage:StorageLike):LocalProfileRegistry{
 try{return normalizeProfileRegistry(JSON.parse(storage.getItem(LOCAL_PROFILES_KEY)??'null'));}catch{return normalizeProfileRegistry(null);}
}
export function scopedKey(key:string,id:string):string{
 if(!validProfileId(id))throw new Error('Invalid local pupil profile');
 return id===PRIMARY_PROFILE?key:'ikasigune_pupil:'+id+':'+key;
}
export function readActiveProfile(session:Pick<Storage,'getItem'>|undefined):string{
 try{const id=session?.getItem(LOCAL_ACTIVE_KEY);return validProfileId(id)?id:PRIMARY_PROFILE;}catch{return PRIMARY_PROFILE;}
}
function initialIdentity(){try{return typeof window==='undefined'?PRIMARY_PROFILE:readActiveProfile(window.sessionStorage);}catch{return PRIMARY_PROFILE;}}
export const ACTIVE_PROFILE_ID=initialIdentity();
export const profileStorageKey=(key:string)=>scopedKey(key,ACTIVE_PROFILE_ID);
export const profileDbName=(key:string)=>profileStorageKey(key);
export function createScopedStorage(storage:StorageLike,id:string):StorageLike{
 return {
  getItem:key=>storage.getItem(scopedKey(key,id)),
  setItem:(key,value)=>storage.setItem(scopedKey(key,id),value),
  removeItem:key=>storage.removeItem(scopedKey(key,id)),
 };
}
/** Only for a multi-key backup replacement; the caller emits a single
 * event after verification or recovery. The active namespace is unchanged. */
export function profileStorageForRestore():StorageLike{
 return createScopedStorage(window.localStorage,ACTIVE_PROFILE_ID);
}
const SUBJECT_PROGRESS_KEYS = new Set([
 'abaco_vivo_progress_v1', 'musikalab_progress_v1', 'euskara_gunea_progress_v1', 'ikasigune_transfer_v1',
]);
/** A same-tab storage write does not emit a browser storage event. Notify the
 * campus only after a changed subject value has been persisted successfully. */
export function withProgressNotifications(storage:StorageLike,notify:()=>void):StorageLike{
 return {
  getItem:key=>storage.getItem(key),
  setItem:(key,value)=>{
   const changed=SUBJECT_PROGRESS_KEYS.has(key)&&storage.getItem(key)!==value;
   storage.setItem(key,value);
   if(changed)notify();
  },
  removeItem:key=>{
   const changed=SUBJECT_PROGRESS_KEYS.has(key)&&storage.getItem(key)!==null;
   storage.removeItem(key);
   if(changed)notify();
  },
 };
}
export const profileStorage:StorageLike=withProgressNotifications({
 getItem:key=>window.localStorage.getItem(profileStorageKey(key)),
 setItem:(key,value)=>window.localStorage.setItem(profileStorageKey(key),value),
 removeItem:key=>window.localStorage.removeItem(profileStorageKey(key)),
},()=>window.dispatchEvent(new Event('ikasigune:progress-changed')));
export function listLocalProfiles(storage:StorageLike,active=ACTIVE_PROFILE_ID):LocalProfile[]{
 const registry=parseProfileRegistry(storage);
 const ids=registry.ids.includes(active)||!validProfileId(active)?registry.ids:[...registry.ids,active];
 return ids.map((id,i)=>{
  let alias='';
  try{
   const raw=JSON.parse(storage.getItem(scopedKey('ikasigune_profile_v1',id))??'null');
   if(typeof raw?.displayName==='string')alias=raw.displayName.trim().slice(0,32);
  }catch{/* no inferred identity */}
  return {id,alias:alias|| (id===PRIMARY_PROFILE?'':String(i+1))};
 });
}
export function addLocalProfile(storage:StorageLike,alias:string,id:string,language:'es'|'eu'|'en'='es'):LocalProfile|null{
 const name=alias.trim().slice(0,32),registry=parseProfileRegistry(storage);
 if(!name||!validProfileId(id)||id===PRIMARY_PROFILE||registry.ids.includes(id)||registry.ids.length>=PROFILE_LIMIT)return null;
 const profileKey=scopedKey('ikasigune_profile_v1',id),langKey=scopedKey('ikasigune_lang_v1',id);
 try{
  // Reject orphan namespace reuse. Never clone the previous pupil's records.
  if(storage.getItem(profileKey)!==null||storage.getItem(langKey)!==null)return null;
  storage.setItem(profileKey,JSON.stringify({displayName:name}));
  storage.setItem(langKey,language);
  storage.setItem(LOCAL_PROFILES_KEY,JSON.stringify({version:1,ids:[...registry.ids,id]}));
  return {id,alias:name};
 }catch{
  try{storage.removeItem(profileKey);storage.removeItem(langKey);}catch{/* no overwrite of legacy profile */}
  return null;
 }
}
export function switchLocalProfile(storage:StorageLike,session:StorageLike,id:string):boolean{
 if(!validProfileId(id)||!parseProfileRegistry(storage).ids.includes(id))return false;
 try{session.setItem(LOCAL_ACTIVE_KEY,id);return session.getItem(LOCAL_ACTIVE_KEY)===id;}catch{return false;}
}
export function reloadForProfile(id:string):boolean{
 try{
  if(!switchLocalProfile(window.localStorage,window.sessionStorage,id))return false;
  window.history.replaceState(null,'',window.location.pathname+window.location.search+'#/');
  window.location.reload();
  return true;
 }catch{return false;}
}
export function listDeviceProfiles(){try{return listLocalProfiles(window.localStorage);}catch{return [{id:ACTIVE_PROFILE_ID,alias:''}];}}
export function createDeviceProfile(alias:string,language:'es'|'eu'|'en'){
 try{
  const id='p_'+crypto.randomUUID().replace(/-/g,'');
  const profile=addLocalProfile(window.localStorage,alias,id,language);
  if(profile)window.dispatchEvent(new Event(PROFILE_EVENT));
  return profile;
 }catch{return null;}
}
export function readDeviceProfilesWithStorage(
 storageOverride?:StorageLike,
 active:string=ACTIVE_PROFILE_ID
):{profile:LocalProfile;storage:StorageLike}[]{
 try{
  const ls=storageOverride??(typeof window!=='undefined'?window.localStorage:null);
  if(!ls)return [];
  return listLocalProfiles(ls,active).map(profile=>({
   profile,
   storage:createScopedStorage(ls,profile.id),
  }));
 }catch{return [];}
}
