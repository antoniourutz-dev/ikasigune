import type { RepertoirePiece } from './repertoireImport';
import { asReadingNote } from './repertoireImport';
import type { InteractivePianoSong, SongNote } from '../logic/interactivePianoLogic';
import { DRUM_VOICES, createEmptyDrumGrid, type DrumVoiceId, type RhythmLabPreset } from '../logic/rhythmLabLogic';
import type { MusicalNote } from '../types/music';

const loc=(s:string)=>({es:s,eu:s,en:s});
const EPS=1e-6;
export function getPianoPractice(piece:RepertoirePiece,id:string):InteractivePianoSong|null{
  const {meters,tempos}=piece;
  if(meters.length!==1||tempos.length!==1||meters[0].denominator!==4||![2,3,4].includes(meters[0].numerator)||piece.warnings.includes('pickup_or_partial_measure'))return null;
  if(piece.tracks.some(t=>t.percussion||t.program!==0))return null;
  const tracks=piece.tracks;
  if(tracks.length>2)return null;
  if(tracks.length===2&&(!tracks[0].hand||!tracks[1].hand||tracks[0].hand===tracks[1].hand))return null;
  const beats=meters[0].numerator,totalBeats=Math.min(8,Math.floor((piece.totalQuarters+EPS)/beats))*beats;
  if(totalBeats<beats)return null;
  const notes:SongNote[]=[];
  for(const t of tracks){
    const hand=t.hand||'right';
    let prevEnd=0;
    for(const n of t.notes){
      if(n.beat>=totalBeats-EPS)break;
      // The current one-note staff and wait mode do not claim to support polyphonic hands.
      if(n.beat<prevEnd-EPS||n.beat+n.duration>totalBeats+EPS||n.midi<21||n.midi>108)return null;
      prevEnd=n.beat+n.duration;
      notes.push({id:id+'-'+t.id+'-'+notes.length,hand,note:asReadingNote(n),midi:n.midi,startBeat:n.beat,durationBeats:n.duration,velocity:n.velocity});
    }
  }
  if(!notes.length)return null;
  // Same pitch simultaneously in both hands is ambiguous for the current single-key interface.
  const sorted=[...notes].sort((a,b)=>a.startBeat-b.startBeat||a.midi-b.midi);
  if(sorted.some((n,i)=>i>0&&n.midi===sorted[i-1].midi&&Math.abs(n.startBeat-sorted[i-1].startBeat)<EPS))return null;
  const low=Math.min(48,...notes.map(n=>n.midi)),high=Math.max(76,...notes.map(n=>n.midi));
  if(high-low>48||tempos[0].bpm<40||tempos[0].bpm>200)return null;
  return {id:'repertoire-'+id,title:loc(piece.title),composer:piece.composer||'—',difficulty:piece.difficulty,bpm:Math.round(tempos[0].bpm),timeSignature:(beats+'/4') as InteractivePianoSong['timeSignature'],beatsPerMeasure:beats,totalBeats,notes:sorted,practiceOnly:true};
}

export interface ReadingPractice { title:string; notes:MusicalNote[]; clef:'treble'|'bass' }
export function getReadingPractice(piece:RepertoirePiece):ReadingPractice|null{
  const pitched=piece.tracks.filter(t=>!t.percussion);
  const track=pitched.find(t=>t.hand==='right')||pitched[0];
  if(!track)return null;
  const clef=track.hand==='left'?'bass':'treble';
  // Limit ledger lines for the existing small staff; only exact representable spellings.
  const [low,high]=clef==='treble'?[55,84]:[36,65];
  const notes:MusicalNote[]=[];
  const unique=new Set<string>();
  for(const n of track.notes){
    if(n.midi<low||n.midi>high||Math.abs(n.spelling?.alter||0)>1)continue;
    const note=asReadingNote(n),key=note.pitchClass+note.accidental+note.octave;
    if(unique.has(key))continue;
    unique.add(key);notes.push(note);
    if(notes.length>=16)break;
  }
  return notes.length>=3?{title:piece.title,notes,clef}:null;
}

export interface RhythmProjection {
  preset:RhythmLabPreset; measure:number;
  sourceHits:number; mappedHits:number; omittedHits:number; mergedHits:number; shiftedHits:number;
  approximateHits:number;
}
/** Explicit educational simplification, not a reconstruction of the performed recording. */
const DIRECT:Partial<Record<number,DrumVoiceId>>={35:'kick',36:'kick',38:'snare',42:'hihat',75:'clave',76:'woodblock',77:'woodblock'};
const APPROX:Partial<Record<number,DrumVoiceId>>={40:'snare',44:'hihat',46:'hihat',22:'hihat',26:'hihat'};
export function getRhythmPractices(piece:RepertoirePiece,id:string):RhythmProjection[]{
  if(piece.meters.length!==1||piece.tempos.length!==1||piece.meters[0].numerator!==4||piece.meters[0].denominator!==4||piece.tempos[0].bpm<50||piece.tempos[0].bpm>180)return [];
  const drums=piece.tracks.filter(t=>t.percussion).flatMap(t=>t.notes);
  if(!drums.length)return [];
  const maxBars=Math.min(64,Math.ceil(piece.totalQuarters/4));
  const result:RhythmProjection[]=[];
  for(let bar=0;bar<maxBars;bar++){
    const grid=createEmptyDrumGrid();let sourceHits=0,mappedHits=0,omittedHits=0,mergedHits=0,shiftedHits=0,approximateHits=0;
    for(const n of drums){
      // Quantize over the entire piece, then assign to one measure; never wrap a late hit to beat 1 of the same bar.
      const index=Math.max(0,Math.round(n.beat*4));
      if(Math.floor(index/16)!==bar)continue;
      sourceHits++;
      const voice=DIRECT[n.midi]||APPROX[n.midi];
      if(!voice){omittedHits++;continue;}
      const row=DRUM_VOICES.findIndex(v=>v.id===voice);
      if(row<0){omittedHits++;continue;}
      if(!DIRECT[n.midi])approximateHits++;
      if(Math.abs(index/4-n.beat)>EPS)shiftedHits++;
      const step=index%16;
      if(grid[row][step]){mergedHits++;continue;}
      grid[row][step]=true;mappedHits++;
    }
    if(mappedHits)result.push({preset:{id:'repertoire-'+id+'-bar-'+bar,name:loc(piece.title+' · '+(bar+1)),bpm:Math.round(piece.tempos[0].bpm),steps:16,grid},measure:bar+1,sourceHits,mappedHits,omittedHits,mergedHits,shiftedHits,approximateHits});
  }
  return result;
}
