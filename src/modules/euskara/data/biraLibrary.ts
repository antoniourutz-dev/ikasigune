import type { Copy } from './biraCurriculum';

export const LIBRARY_TOPICS=[
 {id:'everyday',title:['Egunerokoa','Vida cotidiana','Everyday life'] as Copy},
 {id:'nature',title:['Natura','Naturaleza','Nature'] as Copy},
 {id:'science',title:['Zientzia','Ciencia','Science'] as Copy},
 {id:'culture',title:['Kultura','Cultura','Culture'] as Copy},
 {id:'sport',title:['Kirola','Deporte','Sport'] as Copy},
 {id:'society',title:['Gizartea','Sociedad','Society'] as Copy},
 {id:'stories',title:['Istorioak','Historias','Stories'] as Copy},
] as const;
export type LibraryTopic=typeof LIBRARY_TOPICS[number]['id'];
export type LibraryReading={
 id:string;version:number;kind:'original'|'adapted'|'licensed'|'external';
 title:Copy;summary:Copy;topic:LibraryTopic;paragraphs:string[];
 glosses:{word:string;meaning:Copy}[];grammarIds:string[];
 sourceUrl?:string;sourceLabel?:string;
};
// Loaded only from an approved catalog. The original guided and story texts are
// derived from their existing records, not duplicated here.
export const BIRA_LIBRARY_READINGS:LibraryReading[]=[];
export function isAllowedPressUrl(value:unknown):value is string{
 if(typeof value!=='string'||value.length>500)return false;
 try{
  const u=new URL(value);
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&
   ((u.hostname==='www.berria.eus'&&u.pathname.startsWith('/iritzia/'))||
    (u.hostname==='www.deia.eus'&&u.pathname.startsWith('/opinion/')));
 }catch{return false;}
}
