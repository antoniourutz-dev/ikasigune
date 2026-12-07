/** Prefer reviewed local recordings; never silently pronounce Basque using
 * another language. Listening evidence means playback completed, not proof
 * that the learner heard it. No learner voice, remote audio API or recording. */
export type BasqueRecording={text:string;path:string;language:'eu';license:string;source:string;reviewedBy:string;reviewedOn:string};
export type AudioSource='recording'|'synthesis';
export type AudioOutcome='completed'|'unavailable'|'failed';
/** Intentionally empty until native-speaker review and rights clearance.
 * A missing recording remains missing; a TTS voice is not an approved recording. */
export const APPROVED_BASQUE_RECORDINGS:readonly BasqueRecording[]=[];
export function recordingFor(text:string,manifest=APPROVED_BASQUE_RECORDINGS){
 return manifest.find(r=>r.text===text&&r.language==='eu'&&
  /^\/euskara\/audio\/v1\/[a-z0-9][a-z0-9-]*\.(?:mp3|ogg|wav)$/.test(r.path)&&
  !!r.license.trim()&&!!r.source.trim()&&!!r.reviewedBy.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(r.reviewedOn));
}
export function selectBasqueVoice<T extends {lang:string;localService?:boolean}>(voices:readonly T[]):T|undefined{
 // Only on-device voices: network voices (e.g. Chrome's "Google …" voices)
 // would send the learner's text to a third-party service (see privacidad.html).
 return voices.find(v=>/^eu(?:[-_]|$)/i.test(v.lang)&&v.localService===true);
}
function voice(){
 try{return typeof window!=='undefined'&&'speechSynthesis' in window?selectBasqueVoice(window.speechSynthesis.getVoices()):undefined;}catch{return undefined;}
}
export function basqueAudioSource(text:string):AudioSource|null{
 if(typeof window==='undefined')return null;
 if(recordingFor(text)&&typeof Audio!=='undefined')return 'recording';
 return voice()&&typeof SpeechSynthesisUtterance!=='undefined'?'synthesis':null;
}
/** Only started and finished playback can complete. Late callbacks from
 * cancelled/stale attempts never create listening evidence. */
export function playbackGate(notify:(result:AudioOutcome)=>void){
 let started=false,closed=false;
 return {
  start(){if(!closed)started=true;},
  finish(){if(closed)return;closed=true;notify(started?'completed':'failed');},
  fail(result:'failed'|'unavailable'='failed'){if(closed)return;closed=true;notify(result);},
  cancel(){closed=true;},
 };
}
let cancelCurrent:(()=>void)|undefined;
export function stopBasqueAudio(){cancelCurrent?.();cancelCurrent=undefined;}
export function playBasqueAudio(text:string,onResult:(result:AudioOutcome)=>void=()=>{}):AudioSource|null{
 stopBasqueAudio();
 const source=basqueAudioSource(text);
 if(!source){onResult('unavailable');return null;}
 let timeout:ReturnType<typeof setTimeout>|undefined,cleanup=()=>{};
 const close=()=>{if(timeout!==undefined)clearTimeout(timeout);try{cleanup();}catch{/* platform cleanup cannot create a success */}if(cancelCurrent===cancel)cancelCurrent=undefined;};
 const gate=playbackGate(result=>{close();onResult(result);});
 const cancel=()=>{gate.cancel();close();};
 cancelCurrent=cancel;
 // A platform that never invokes an end/error callback must not trap a
 // learner in "playing". Longer sentences have proportionally more time.
 timeout=setTimeout(()=>gate.fail(),Math.min(60000,Math.max(15000,text.length*220)));
 try{
  if(source==='recording'){
   const clip=recordingFor(text)!;
   const audio=new Audio(clip.path);
   cleanup=()=>{audio.onplaying=null;audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');};
   audio.onplaying=()=>gate.start();audio.onended=()=>gate.finish();audio.onerror=()=>gate.fail();
   void audio.play().catch(()=>gate.fail());
  }else{
   const selected=voice();
   if(!selected){gate.fail('unavailable');return null;}
   const synth=window.speechSynthesis;
   const utterance=new SpeechSynthesisUtterance(text);
   utterance.voice=selected;utterance.lang=selected.lang;utterance.rate=.9;
   cleanup=()=>{utterance.onstart=null;utterance.onend=null;utterance.onerror=null;synth.cancel();};
   utterance.onstart=()=>gate.start();utterance.onend=()=>gate.finish();utterance.onerror=()=>gate.fail();
   synth.speak(utterance);
  }
  return source;
 }catch{gate.fail();return null;}
}
