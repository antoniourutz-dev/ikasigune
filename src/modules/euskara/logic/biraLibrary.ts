import { BIRA_GRAMMAR, BIRA_MISSIONS, copy, type Copy, type GrammarCard } from '../data/biraCurriculum';
import { BIRA_READING } from '../data/biraEnrichment';
import { BIRA_STORY, STORY_CHAPTERS } from '../data/biraStory';
import { BIRA_LIBRARY_READINGS, type LibraryReading } from '../data/biraLibrary';
import type { SupportLanguage } from '../types';

export type LibraryEntry=Omit<LibraryReading,'kind'>&{kind:LibraryReading['kind']|'story'|'adventure';collection?:Copy;sequence?:number};
export function libraryReadings():LibraryEntry[]{
 const narrative:LibraryEntry[]=STORY_CHAPTERS.map((c,i)=>({
  id:'story:'+c.id,version:c.version,kind:'story',title:c.title,summary:c.teaser,topic:'stories',
  paragraphs:c.paragraphs.map(p=>p.text),glosses:c.glosses,grammarIds:c.grammarIds,
  collection:BIRA_STORY.title,sequence:i+1,
 }));
 const adventures:LibraryEntry[]=BIRA_MISSIONS.flatMap(m=>m.steps.flatMap(s=>
  s.kind==='choice'&&s.reading?[{
   id:'mission:'+m.id+':'+s.id,version:m.version,kind:'adventure' as const,title:s.title,
   summary:m.title,topic:'stories' as const,paragraphs:s.reading.paragraphs,glosses:[],
   grammarIds:s.cardId?[s.cardId]:[],collection:m.title,
  }]:[]));
 const messages:LibraryEntry={
  id:'supplemental:'+BIRA_READING.id,version:BIRA_READING.version,kind:'adventure',
  title:BIRA_READING.title,summary:['Portuko mezu laburrak','Mensajes breves del puerto','Short harbour messages'],
  topic:'stories',paragraphs:BIRA_READING.paragraphs,glosses:BIRA_READING.glosses.map(g=>({word:g.eu,meaning:g.meaning})),
  grammarIds:['izan-singular','nor-galdera']
 };
 return [...BIRA_LIBRARY_READINGS,...narrative,...adventures,messages];
}
// The same eight public sections cover both existing and newly approved cards.
export const GRAMMAR_SECTIONS=[
 {id:'verbs',title:['Aditzak','Verbos','Verbs'] as Copy},
 {id:'declension',title:['Deklinabidea','Declinación','Declension'] as Copy},
 {id:'nouns',title:['Izenak eta izenondoak','Nombres y adjetivos','Nouns and adjectives'] as Copy},
 {id:'sentences',title:['Joskera','Construcción de frases','Sentence building'] as Copy},
 {id:'connectors',title:['Lokailuak','Conectores','Connectors'] as Copy},
 {id:'spelling',title:['Ortografia','Ortografía','Spelling'] as Copy},
 {id:'punctuation',title:['Puntuazioa','Puntuación','Punctuation'] as Copy},
 {id:'texts',title:['Testuak','Textos','Texts'] as Copy},
] as const;
export type GrammarSection=typeof GRAMMAR_SECTIONS[number]['id'];
const CATEGORY_SECTION:Record<string,GrammarSection>={
 'Aditzak':'verbs','Deklinabidea':'declension','Determinatzaileak':'nouns','Lexikoa':'nouns',
 'Izenak eta izenondoak':'nouns','Izenak eta zenbakiak':'nouns','Galderak':'sentences',
 'Joskerak':'sentences','Joskera':'sentences','Denbora':'sentences',
 'Juntagailuak':'connectors','Lokailuak':'connectors','Ortografia':'spelling',
 'Puntuazioa':'punctuation','Testuak':'texts',
};
export function grammarSection(card:Pick<GrammarCard,'category'>):GrammarSection{
 return CATEGORY_SECTION[card.category[0]]??'sentences';
}
export const cleanLibrarySearch=(v:string)=>v.normalize('NFD').replace(/\p{M}/gu,'').trim().toLocaleLowerCase('eu');
function searchable(fields:readonly string[]){
 // Optional vowel notation should also match either actual suffix spelling.
 return fields.map(field=>field+' '+field.replace(/-\(e\)/g,'-')+' '+field.replace(/-\(e\)/g,'-e'));
}
export const LIBRARY_PAGE_SIZE=12;
export function librarySearch(fields:readonly string[],query:string):boolean{
 const terms=cleanLibrarySearch(query).split(/\s+/).filter(Boolean);
 const content=cleanLibrarySearch(fields.join(' '));
 return terms.every(t=>content.includes(t));
}
export function readingMatches(r:LibraryEntry,query:string){
 return librarySearch([...r.title,...r.summary,...(r.collection??[]),...r.paragraphs,...r.glosses.flatMap(g=>[g.word,...g.meaning])],query);
}
export function grammarMatches(query:string){
 return BIRA_GRAMMAR.filter(c=>librarySearch(searchable([c.id,c.id.replaceAll('-',' '),...c.title,...c.category,...(GRAMMAR_SECTIONS.find(section=>section.id===grammarSection(c))?.title??[]),...c.rule,...c.contrast,...c.examples.flatMap(e=>[e.eu,...e.translation])]),query));
}
export function readingWordCount(r:LibraryEntry){
 return r.paragraphs.join(' ').trim().split(/\s+/u).filter(Boolean).length;
}
export function readingLength(r:LibraryEntry,lang:SupportLanguage){
 const words=readingWordCount(r);
 return words===0?copy(['Jatorrizko artikulua','Artículo original','Original article'],lang):
  words<=80?copy(['Laburra','Breve','Short'],lang):
  words<=200?copy(['Ertaina','Medio','Medium'],lang):copy(['Luzea','Largo','Long'],lang);
}
