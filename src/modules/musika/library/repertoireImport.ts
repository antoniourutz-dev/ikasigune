import * as ToneMidiModule from '@tonejs/midi';
import type { MusicalNote, PitchClass } from '../types/music';

const Midi = ToneMidiModule.Midi ??
  (ToneMidiModule as unknown as { default: { Midi: typeof ToneMidiModule.Midi } }).default.Midi;

export const IMPORT_LIMITS = { fileBytes: 2 * 1024 * 1024, batchBytes: 20 * 1024 * 1024, batchFiles: 100, tracks: 32, notes: 12000, quarters: 2048, catalogItems: 500 } as const;

export type Meter = { beat: number; numerator: number; denominator: number };
export type Tempo = { beat: number; bpm: number };
export interface RepertoireNote {
  midi: number; beat: number; duration: number; velocity: number;
  spelling?: { step: PitchClass; alter: number; octave: number };
  /** Original MIDI timing is retained, independently of any grid projection. */
  ticks?: number; durationTicks?: number;
}
export interface RepertoireTrack {
  id: string; name: string; percussion: boolean; program: number | null;
  hand?: 'right' | 'left'; notes: RepertoireNote[];
}
export interface RepertoirePiece {
  version: 1;
  format: 'midi' | 'musicxml';
  title: string; composer: string;
  tracks: RepertoireTrack[]; meters: Meter[]; tempos: Tempo[];
  totalQuarters: number; ppq?: number;
  /** Measure starts from written XML; MIDI uses meter map. */
  measureStarts?: number[];
  warnings: string[];
  difficulty: 1 | 2 | 3;
  metrics: { notes: number; pitchSpan: number; notesPerBeat: number; shortest: number; maxSimultaneous: number; alteredRatio: number };
}
type DraftPiece = Omit<RepertoirePiece, 'version' | 'difficulty' | 'metrics'>;
const EPS = 1e-6;
const PITCH: Record<PitchClass, number> = { C:0,D:2,E:4,F:5,G:7,A:9,B:11 };
const fail = (code: string): never => { throw new Error(code); };
const finite = (n: number) => Number.isFinite(n);

export function midiAsNote(midi: number): MusicalNote {
  const names: [PitchClass, '' | '#'][] = [['C',''],['C','#'],['D',''],['D','#'],['E',''],['F',''],['F','#'],['G',''],['G','#'],['A',''],['A','#'],['B','']];
  const [pitchClass, accidental] = names[midi % 12];
  return { pitchClass, accidental, octave: Math.floor(midi / 12) - 1 };
}
export function asReadingNote(note: RepertoireNote): MusicalNote {
  const s = note.spelling;
  if (s && s.alter >= -1 && s.alter <= 1) return {
    pitchClass: s.step, octave: s.octave, accidental: s.alter === 1 ? '#' : s.alter === -1 ? 'b' : '',
  };
  return midiAsNote(note.midi);
}
function sortedMap<T extends {beat:number}>(events: T[]): T[] {
  return [...events].sort((a,b)=>a.beat-b.beat);
}
export function normalizePiece(draft: DraftPiece): RepertoirePiece {
  const tracks = draft.tracks.filter(t=>t.notes.length).map(t=>({...t,notes:[...t.notes].sort((a,b)=>a.beat-b.beat||a.midi-b.midi)}));
  if (!tracks.length || tracks.length > IMPORT_LIMITS.tracks) fail('track_limit_or_empty');
  const notes = tracks.flatMap(t=>t.notes);
  if (!notes.length || notes.length > IMPORT_LIMITS.notes) fail('note_limit_or_empty');
  if (!finite(draft.totalQuarters) || draft.totalQuarters <= 0 || draft.totalQuarters > IMPORT_LIMITS.quarters) fail('duration_limit');
  for (const n of notes) {
    if (!Number.isInteger(n.midi)||n.midi<0||n.midi>127||!finite(n.beat)||n.beat<0||!finite(n.duration)||n.duration<=0||n.beat+n.duration>draft.totalQuarters+EPS||!finite(n.velocity)||n.velocity<1||n.velocity>127) fail('invalid_note');
  }
  const allMeters = sortedMap(draft.meters), allTempos = sortedMap(draft.tempos);
  const meters = allMeters.filter((m,i)=>i===0||m.numerator!==allMeters[i-1].numerator||m.denominator!==allMeters[i-1].denominator);
  const tempos = allTempos.filter((t,i)=>i===0||Math.abs(t.bpm-allTempos[i-1].bpm)>EPS);
  if (!meters.length || meters[0].beat!==0 || !tempos.length || tempos[0].beat!==0) fail('missing_initial_meter_or_tempo');
  for (const m of meters) if(!finite(m.beat)||m.beat<0||m.beat>draft.totalQuarters+EPS||!Number.isInteger(m.numerator)||m.numerator<1||m.numerator>32||![1,2,4,8,16,32].includes(m.denominator)) fail('invalid_meter');
  for (const t of tempos) if(!finite(t.beat)||t.beat<0||t.beat>draft.totalQuarters+EPS||!finite(t.bpm)||t.bpm<10||t.bpm>400) fail('invalid_tempo');
  const pitched = tracks.filter(t=>!t.percussion).flatMap(t=>t.notes);
  const pitchSpan = pitched.length ? Math.max(...pitched.map(n=>n.midi))-Math.min(...pitched.map(n=>n.midi)) : 0;
  const shortest = pitched.length ? Math.min(...pitched.map(n=>n.duration)) : 0;
  const alteredRatio = pitched.length ? pitched.filter(n=>asReadingNote(n).accidental!=='').length/pitched.length : 0;
  const edges = notes.flatMap(n=>[{beat:n.beat,change:1},{beat:n.beat+n.duration,change:-1}]).sort((a,b)=>a.beat-b.beat||a.change-b.change);
  let live=0,maxSimultaneous=0;
  for(const e of edges){live+=e.change;maxSimultaneous=Math.max(maxSimultaneous,live);}
  const notesPerBeat=notes.length/draft.totalQuarters;
  const score = (pitchSpan>24?1:0)+(pitchSpan>36?1:0)+(shortest>0&&shortest<0.5?1:0)+(shortest>0&&shortest<0.25?1:0)+(notesPerBeat>3?1:0)+(notesPerBeat>5?1:0)+(alteredRatio>0.15?1:0)+(maxSimultaneous>2?1:0)+(maxSimultaneous>4?1:0)+(meters.length>1||tempos.length>1?2:0)+(tempos[0].bpm>130?1:0);
  return {...draft,version:1,tracks,meters,tempos,warnings:[...new Set(draft.warnings)],difficulty:score<=1?1:score<=4?2:3,metrics:{notes:notes.length,pitchSpan,notesPerBeat,shortest,maxSimultaneous,alteredRatio}};
}

export function parseMidiRepertoire(bytes: Uint8Array, fallbackTitle: string): RepertoirePiece {
  if(bytes.length<14||bytes.length>IMPORT_LIMITS.fileBytes||String.fromCharCode(...bytes.slice(0,4))!=='MThd') fail('invalid_midi_header');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(view.getUint32(4)!==6||view.getUint16(8)>1||(view.getUint16(12)&0x8000)!==0||view.getUint16(10)>IMPORT_LIMITS.tracks+1) fail('unsupported_midi_format');
  const midi=new Midi(bytes);
  const ppq=midi.header.ppq;
  if(!finite(ppq)||ppq<=0) fail('invalid_ppq');
  const warnings:string[]=['midi_not_a_recording','midi_controller_data_not_projected'];
  const tracks:RepertoireTrack[]=midi.tracks.map((t,i)=>{
    const name=t.name||t.instrument.name||'Track '+(i+1);
    const hand=/^(right hand|rh|mano derecha|eskuineko eskua)$/i.test(name.trim())?'right':/^(left hand|lh|mano izquierda|ezkerreko eskua)$/i.test(name.trim())?'left':undefined;
    return {id:'midi-'+i,name,percussion:t.channel===9||t.instrument.percussion,program:t.instrument.number,hand,
      notes:t.notes.map(n=>({midi:n.midi,beat:n.ticks/ppq,duration:n.durationTicks/ppq,velocity:Math.max(1,Math.min(127,Math.round(n.velocity*127))),ticks:n.ticks,durationTicks:n.durationTicks}))};
  });
  const tempos:Tempo[]=midi.header.tempos.map(t=>({beat:t.ticks/ppq,bpm:t.bpm}));
  const meters:Meter[]=midi.header.timeSignatures.map(t=>({beat:t.ticks/ppq,numerator:t.timeSignature[0],denominator:t.timeSignature[1]}));
  if(!tempos.length||tempos[0].beat>0){tempos.unshift({beat:0,bpm:120});warnings.push('default_tempo_120');}
  if(!meters.length||meters[0].beat>0){meters.unshift({beat:0,numerator:4,denominator:4});warnings.push('default_meter_4_4');}
  const all=tracks.flatMap(t=>t.notes);
  if(!all.length||all.length>IMPORT_LIMITS.notes) fail('note_limit_or_empty');
  const totalQuarters=Math.max(...all.map(n=>n.beat+n.duration),...meters.map(m=>m.beat),...tempos.map(t=>t.beat));
  // Source ticks, velocity, tempo and meter remain intact. Projections may simplify them.
  return normalizePiece({format:'midi',title:midi.header.name||fallbackTitle,composer:'',tracks,meters,tempos,totalQuarters,ppq,warnings});
}
const kids=(e:Element,name:string)=>Array.from(e.children).filter(n=>n.localName===name);
const child=(e:Element,name:string)=>kids(e,name)[0];
const value=(e:Element|undefined,name:string)=>e?child(e,name)?.textContent?.trim()||'':'';
const number=(s:string)=>s===''?NaN:Number(s);
const positive=(s:string)=>{const n=number(s);if(!finite(n)||n<=0)fail('invalid_xml_duration');return n;};

export function parseMusicXmlRepertoire(xml: string, fallbackTitle: string): RepertoirePiece {
  if(xml.length>IMPORT_LIMITS.fileBytes) fail('file_limit');
  // Standard external MusicXML DTD declarations are discarded without fetching anything.
  // Internal subsets and entities are never accepted.
  const safe=xml.replace(/<!DOCTYPE\s+score-partwise\s+(?:PUBLIC\s+"[^"<>\[\]]*"\s+"[^"<>\[\]]*"|SYSTEM\s+"[^"<>\[\]]*")\s*>/i,'');
  if(/<!DOCTYPE|<!ENTITY/i.test(safe)) fail('unsafe_xml_declaration');
  if(typeof DOMParser==='undefined') fail('xml_browser_required');
  const doc=new DOMParser().parseFromString(safe,'application/xml');
  if(doc.getElementsByTagNameNS('*','parsererror').length||doc.documentElement.localName!=='score-partwise') fail('unsupported_or_invalid_partwise');
  const root=doc.documentElement;
  const parts=kids(root,'part');
  if(!parts.length||parts.length>IMPORT_LIMITS.tracks) fail('track_limit_or_empty');
  const list=child(root,'part-list');
  const declarations=new Map<string,Element>();
  if(list) for(const d of kids(list,'score-part')) declarations.set(d.getAttribute('id')||'',d);
  const tracks=new Map<string,RepertoireTrack>(),warnings:string[]=['written_order_only','xml_expression_not_rendered'];
  const meters:Meter[]=[],tempos:Tempo[]=[],measureStarts:number[]=[];
  const measureLengths:number[]=[];
  const partIds=new Set<string>();
  let total=0,noteCount=0;
  const addEvent=<T extends {beat:number}>(arr:T[],event:T)=>{
    const same=arr.find(t=>Math.abs(t.beat-event.beat)<EPS);
    if(same){if(JSON.stringify(same)!==JSON.stringify(event))fail('conflicting_score_maps');}
    else arr.push(event);
  };
  for(let pi=0;pi<parts.length;pi++){
    const part=parts[pi],id=part.getAttribute('id')||'';
    if(!id||partIds.has(id))fail('invalid_part_id');partIds.add(id);
    const decl=declarations.get(id),name=value(decl,'part-name')||id;
    const instrument=decl?child(decl,'midi-instrument'):undefined;
    const rawProgram=number(value(instrument,'midi-program'));
    const program=Number.isInteger(rawProgram)&&rawProgram>=1&&rawProgram<=128?rawProgram-1:null;
    const piano=program===0||(program===null&&/piano|pianoforte/i.test(name));
    let divisions=1,num=4,den=4,staves=1,partBeat=0;
    const measures=kids(part,'measure');
    if(!measures.length||measures.length>512)fail('measure_limit');
    if(pi&&measures.length!==measureLengths.length)fail('part_measure_count_mismatch');
    const ties=new Map<string,RepertoireNote>();
    for(let mi=0;mi<measures.length;mi++){
      const measure=measures[mi];let cursor=0,maxEnd=0,lastStart:number|null=null,previousVoice='',previousStaff='';
      if(pi===0)measureStarts.push(partBeat);
      for(const node of Array.from(measure.children)){
        const tag=node.localName;
        if(tag==='attributes'){
          const div=value(node,'divisions');if(div){if(cursor>EPS)fail('mid_measure_divisions');divisions=positive(div);}
          const st=value(node,'staves');if(st)staves=positive(st);
          const transpose=child(node,'transpose');
          if(transpose&&Number(value(transpose,'chromatic')||0)+12*Number(value(transpose,'octave-change')||0)!==0)fail('transposing_score_requires_editor');
          const time=child(node,'time');
          if(time){
            if(cursor>EPS||kids(time,'beats').length!==1||kids(time,'beat-type').length!==1)fail('unsupported_meter');
            num=positive(value(time,'beats'));den=positive(value(time,'beat-type'));
            addEvent(meters,{beat:partBeat,numerator:num,denominator:den});
          }
        }else if(tag==='backup'||tag==='forward'){
          const amount=positive(value(node,'duration'))/divisions;
          cursor+=tag==='backup'?-amount:amount;
          if(cursor<-EPS)fail('backup_before_measure');
          cursor=Math.max(0,cursor);maxEnd=Math.max(maxEnd,cursor);lastStart=null;
        }else if(tag==='direction'||tag==='sound'){
          const sound=tag==='sound'?node:child(node,'sound');
          const tempo=sound?.getAttribute('tempo');
          if(tempo){const offset=number(value(node,'offset')||'0')/divisions;addEvent(tempos,{beat:partBeat+cursor+offset,bpm:positive(tempo)});}
        }else if(tag==='note'){
          if(child(node,'grace')){warnings.push('grace_notes_omitted');continue;}
          const duration=positive(value(node,'duration'))/divisions;
          const staff=value(node,'staff')||'1',voice=value(node,'voice')||'1';
          const chord=!!child(node,'chord');
          if(chord&&(lastStart===null||voice!==previousVoice||staff!==previousStaff))fail('orphan_chord_note');
          const start: number = chord ? lastStart! : cursor;
          if(!chord){lastStart=start;previousVoice=voice;previousStaff=staff;cursor+=duration;}
          maxEnd=Math.max(maxEnd,start+duration,cursor);
          if(child(node,'rest')){if(chord)fail('chord_rest');continue;}
          if(child(node,'cue')){warnings.push('cue_notes_omitted');continue;}
          const p=child(node,'pitch');
          if(!p)fail('unpitched_xml_use_midi');
          const step=value(p,'step') as PitchClass,alter=number(value(p,'alter')||'0'),octave=number(value(p,'octave'));
          if(!(step in PITCH)||!Number.isInteger(alter)||Math.abs(alter)>2||!Number.isInteger(octave))fail('unsupported_pitch');
          const midi=(octave+1)*12+PITCH[step]+alter;
          const trackId=id+':'+staff;
          if(!tracks.has(trackId))tracks.set(trackId,{id:trackId,name:staves===2?name+' / '+staff:name,percussion:false,program:piano?0:program,hand:piano&&staves===2?(staff==='1'?'right':staff==='2'?'left':undefined):undefined,notes:[]});
          const track=tracks.get(trackId)!;
          const note:RepertoireNote={midi,beat:partBeat+start,duration,velocity:88,spelling:{step,alter,octave}};
          const tieKey=trackId+':'+voice+':'+midi;
          const tieTypes=kids(node,'tie').map(t=>t.getAttribute('type'));
          const previous=ties.get(tieKey);
          if(tieTypes.includes('stop')){
            if(!previous||Math.abs(previous.beat+previous.duration-note.beat)>EPS)throw new Error('unresolved_tie');
            previous.duration+=duration;
            if(!tieTypes.includes('start'))ties.delete(tieKey);
          }else{
            if(ties.has(tieKey))fail('unresolved_tie');
            track.notes.push(note);if(++noteCount>IMPORT_LIMITS.notes)fail('note_limit_or_empty');
            if(tieTypes.includes('start'))ties.set(tieKey,note);
          }
        }else if(tag==='barline'&&(child(node,'repeat')||child(node,'ending')))warnings.push('repeats_not_expanded');
      }
      const nominal=num*4/den;
      const implicit=measure.getAttribute('implicit')==='yes'||(mi===0&&measure.getAttribute('number')==='0');
      if(maxEnd>nominal+EPS)fail('overfull_measure');
      const length=implicit&&maxEnd>EPS?maxEnd:nominal;
      if(implicit&&Math.abs(length-nominal)>EPS)warnings.push('pickup_or_partial_measure');
      if(pi===0)measureLengths.push(length);
      else if(Math.abs(length-measureLengths[mi])>EPS)fail('part_measure_length_mismatch');
      partBeat+=length;
      if(partBeat>IMPORT_LIMITS.quarters)fail('duration_limit');
    }
    if(ties.size)fail('unresolved_tie');
    total=Math.max(total,partBeat);
  }
  if(!meters.some(m=>m.beat===0)){meters.push({beat:0,numerator:4,denominator:4});warnings.push('default_meter_4_4');}
  if(!tempos.some(t=>t.beat===0)){tempos.push({beat:0,bpm:120});warnings.push('default_tempo_120');}
  const identification=child(root,'identification');
  const composer=identification?kids(identification,'creator').find(c=>c.getAttribute('type')==='composer')?.textContent?.trim()||'':'';
  return normalizePiece({format:'musicxml',title:value(child(root,'work'),'work-title')||value(root,'movement-title')||fallbackTitle,composer,tracks:[...tracks.values()],meters,tempos,totalQuarters:total,measureStarts,warnings});
}
export function importRepertoire(fileName:string,bytes:Uint8Array):RepertoirePiece {
  if(!bytes.length||bytes.length>IMPORT_LIMITS.fileBytes)fail('file_limit');
  const title=fileName.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');
  if(/\.(mid|midi)$/i.test(fileName))return parseMidiRepertoire(bytes,title);
  if(/\.(musicxml|xml)$/i.test(fileName))return parseMusicXmlRepertoire(new TextDecoder('utf-8',{fatal:true}).decode(bytes),title);
  return fail('unsupported_format');
}
export async function sha256(bytes:Uint8Array):Promise<string>{
  const digest=await crypto.subtle.digest('SHA-256',new Uint8Array(bytes).buffer);
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
}
