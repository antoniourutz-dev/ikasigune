import { STORY_CHAPTERS, getStoryChapter } from '../data/biraStory';
import { evaluateLabExercise } from './biraLab';

export type StoryRecord={itemId:string;itemVersion:number;correct:boolean;helpBeforeAnswer:boolean};
export type StoryChapterState={version:number;records:StoryRecord[];help:boolean};
export type StoryState={version:1;chapters:Record<string,StoryChapterState>};
/** Keep valid sequential chapter prefixes only; the original prologue is separate. */
export function normalizeStory(raw:unknown,prologueComplete:boolean):StoryState|undefined{
  if(!prologueComplete||!raw||typeof raw!=='object')return undefined;
  const previous=raw as Partial<StoryState>;
  if(previous.version!==1||!previous.chapters||typeof previous.chapters!=='object'||Array.isArray(previous.chapters))return undefined;
  const chapters:StoryState['chapters']={};
  for(const chapter of STORY_CHAPTERS){
    const row=previous.chapters[chapter.id];
    if(!row||row.version!==chapter.version||!Array.isArray(row.records)||typeof row.help!=='boolean')break;
    const records:StoryRecord[]=[];
    for(let i=0;i<chapter.questions.length&&i<row.records.length;i++){
      const record=row.records[i],item=chapter.questions[i].exercise;
      if(!record||record.itemId!==item.id||record.itemVersion!==item.version||typeof record.correct!=='boolean'||typeof record.helpBeforeAnswer!=='boolean')break;
      records.push({itemId:item.id,itemVersion:item.version,correct:record.correct,helpBeforeAnswer:record.helpBeforeAnswer});
    }
    chapters[chapter.id]={version:chapter.version,records,help:row.help||records.some(r=>r.helpBeforeAnswer)};
    if(records.length!==chapter.questions.length)break;
  }
  return {version:1,chapters};
}
const cleanStory=(raw:unknown,ready:boolean):StoryState=>normalizeStory(raw,ready)??{version:1,chapters:{}};
export function storyStatus(raw:unknown,ready:boolean,id:string){
  const state=cleanStory(raw,ready),chapter=getStoryChapter(id),index=STORY_CHAPTERS.findIndex(c=>c.id===id);
  const unlocked=ready&&index>=0&&STORY_CHAPTERS.slice(0,index).every(c=>state.chapters[c.id]?.records.length===c.questions.length);
  const row=state.chapters[id],records=row?.records??[],complete=!!chapter&&unlocked&&records.length===chapter.questions.length;
  return {chapter,unlocked,complete,records,help:row?.help??false,current:unlocked&&!complete?chapter?.questions[records.length]:undefined};
}
export function nextStoryChapter(raw:unknown,ready:boolean){
  return STORY_CHAPTERS.find(chapter=>{const s=storyStatus(raw,ready,chapter.id);return s.unlocked&&!s.complete;});
}
export function markStoryHelp(raw:unknown,ready:boolean,id:string):StoryState{
  const state=cleanStory(raw,ready),status=storyStatus(state,ready,id);
  if(!status.chapter||!status.current)return state;
  state.chapters[id]={version:status.chapter.version,records:status.records,help:true};
  return state;
}
export function submitStoryAnswer(raw:unknown,ready:boolean,id:string,itemId:string,answer:unknown):StoryState{
  const state=cleanStory(raw,ready),status=storyStatus(state,ready,id),item=status.current?.exercise;
  if(!status.chapter||!item||item.id!==itemId)return state;
  const evaluation=evaluateLabExercise(item,answer);
  if(!evaluation)return state;
  state.chapters[id]={version:status.chapter.version,help:status.help,records:[...status.records,{itemId:item.id,itemVersion:item.version,correct:evaluation.correct,helpBeforeAnswer:status.help}]};
  return state;
}
export function storyRecommendations(raw:unknown,ready:boolean){
  return STORY_CHAPTERS.map(chapter=>({chapter,status:storyStatus(raw,ready,chapter.id)}))
    .filter(x=>x.status.complete&&x.status.records.some(row=>!row.correct))
    .map(x=>({chapter:x.chapter,errors:x.status.records.filter(row=>!row.correct).length}));
}
