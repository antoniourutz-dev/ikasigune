import React,{useEffect,useMemo,useRef,useState} from 'react';
import { useI18n } from '../../i18n';
import { PILOT_REPERTOIRE } from '../../library/pilotRepertoire';
import { MUSIKA_CATALOG_PREVIEW } from '../../library/sharedCatalog';
import { IMPORT_LIMITS } from '../../library/repertoireImport';
import { openRepertoireLibrary,type LocalRights,type RepertoireRecord,type RepertoirePayload } from '../../library/repertoireDb';
import { getPianoPractice,getReadingPractice,getRhythmPractices,type ReadingPractice } from '../../library/repertoirePractice';
import type { InteractivePianoSong } from '../../logic/interactivePianoLogic';
import type { RhythmLabPreset } from '../../logic/rhythmLabLogic';

interface Props{
  onPiano:(song:InteractivePianoSong)=>void;
  onReading:(practice:ReadingPractice)=>void;
  onRhythm:(preset:RhythmLabPreset)=>void;
}
const EMPTY:LocalRights={creator:'',sourceUrl:'',license:''};
const BUTTON='rounded-lg px-3 py-2 text-sm font-semibold border border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-sky-950 disabled:opacity-40 disabled:cursor-not-allowed';
const FIELD='rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm w-full';
const BOX='rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3';
const GROOVE={
  name:'groove-funk-138.mid',url:'/musika/pilot/groove-funk-138.mid',
  rights:{creator:'Google LLC · Groove MIDI Dataset v1.0.0',sourceUrl:'https://magenta.withgoogle.com/datasets/groove',license:'CC BY 4.0'},
};

export const RepertoireImportPanel:React.FC<Props>=({onPiano,onReading,onRhythm})=>{
  const {language}=useI18n();
  const tr=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
  const [library]=useState(openRepertoireLibrary);
  const [rows,setRows]=useState<RepertoireRecord[]>([]);
  const [selectedId,setSelectedId]=useState<string>('');
  const [payload,setPayload]=useState<RepertoirePayload>();
  const [rights,setRights]=useState<LocalRights>(EMPTY);
  const [confirmed,setConfirmed]=useState(false);
  const [busy,setBusy]=useState(false);
  const running=useRef(false);
  const [messages,setMessages]=useState<string[]>([]);
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState<'all'|'draft'|'local_practice'>('all');
  const [page,setPage]=useState(0);
  const [bar,setBar]=useState(0);
  const selected=rows.find(r=>r.id===selectedId);
  const refresh=async()=>{const r=await library.list();setRows(r);};
  useEffect(()=>{void refresh().catch(e=>setMessages([String(e)]));},[library]);
  useEffect(()=>{
    let live=true;setPayload(undefined);setBar(0);setConfirmed(false);
    if(selectedId)void library.read(selectedId).then(p=>{if(live)setPayload(p);}).catch(e=>{if(live)setMessages([String(e)]);});
    return()=>{live=false;};
  },[selectedId,library]);
  useEffect(()=>{if(selected)setRights(selected.rights);else setRights(EMPTY);},[selected]);
  const projections=useMemo(()=>{
    if(!payload||payload.id!==selectedId)return null;
    const piece=payload.piece;
    return {piano:getPianoPractice(piece,payload.id),reading:getReadingPractice(piece),rhythms:getRhythmPractices(piece,payload.id)};
  },[payload,selectedId]);
  const filtered=rows.filter(r=>(filter==='all'||r.status===filter)&&[r.title,r.fileName,r.composer].join(' ').toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  const maxPage=Math.max(0,Math.ceil(filtered.length/20)-1),currentPage=Math.min(page,maxPage);
  const rhythm=projections?.rhythms[bar]||projections?.rhythms[0];

  const run=async(task:()=>Promise<void>)=>{
    if(running.current)return;running.current=true;setBusy(true);setMessages([]);
    try{await task();await refresh();}
    catch(e){setMessages(prev=>[...prev,String(e instanceof Error?e.message:e)]);}
    finally{running.current=false;setBusy(false);}
  };
  const intake=async(name:string,bytes:Uint8Array,metadata?:LocalRights)=>{
    try{
      const res=await library.importFile(name,bytes,metadata);
      setMessages(prev=>[...prev,name+': '+(res.status==='duplicate'?tr('ya existe','lehendik dago','already exists'):tr('importado como borrador','zirriborro gisa inportatua','imported as draft'))]);
      return res.id;
    }catch(e){setMessages(prev=>[...prev,name+': '+String(e instanceof Error?e.message:e)]);return undefined;}
  };
  const importFiles=(files:File[])=>void run(async()=>{
    if(!files.length)return;
    if(files.length>IMPORT_LIMITS.batchFiles||files.reduce((sum,f)=>sum+f.size,0)>IMPORT_LIMITS.batchBytes)throw new Error(tr('Lote máximo: 100 archivos y 20 MiB.','Gehienez 100 fitxategi eta 20 MiB.','Batch maximum: 100 files and 20 MiB.'));
    let last:string|undefined;
    for(const f of files){
      if(f.size>IMPORT_LIMITS.fileBytes){setMessages(prev=>[...prev,f.name+': '+tr('Supera 2 MiB','2 MiB baino handiagoa','Over 2 MiB')]);continue;}
      try{last=await intake(f.name,new Uint8Array(await f.arrayBuffer()))||last;}
      catch(e){setMessages(prev=>[...prev,f.name+': '+String(e)]);}
    }
    if(last)setSelectedId(last);
  });
  const importExamples=(groove:boolean)=>void run(async()=>{
    const inputs=groove?[GROOVE]:PILOT_REPERTOIRE.flatMap(w=>w.musicXml.url?[{name:w.id+'.musicxml',url:w.musicXml.url,rights:{creator:w.composer+' · '+w.sourceName,sourceUrl:w.sourceUrl,license:'Public Domain (declared source edition; educational excerpt)'}}]:[]);
    let last:string|undefined;
    for(const input of inputs){
      try{
        const res=await fetch(input.url,{credentials:'same-origin'});
        if(!res.ok)throw new Error('HTTP '+res.status);
        last=await intake(input.name,new Uint8Array(await res.arrayBuffer()),input.rights)||last;
      }catch(e){setMessages(prev=>[...prev,input.name+': '+String(e)]);}
    }
    if(last)setSelectedId(last);
  });
  const saveReview=(approved:boolean)=>void run(async()=>{
    if(!selected)return;
    if(approved&&!confirmed)throw new Error(tr('Confirma la revisión local.','Berretsi tokiko berrikuspena.','Confirm local review.'));
    await library.review(selected.id,rights,approved);setConfirmed(false);
    setMessages([tr('Revisión guardada en este perfil. No es una publicación comercial.','Berrikuspena profil honetan gordeta. Ez da argitalpen komertziala.','Review saved in this profile. Not a commercial publication.')]);
  });
  const approved=selected?.status==='local_practice'&&payload?.id===selectedId&&rights.creator===selected.rights.creator&&rights.sourceUrl===selected.rights.sourceUrl&&rights.license===selected.rights.license;
  return <div className="space-y-4" data-testid="musika-repertoire-import">
    <section className={BOX}>
      <h2 className="text-xl font-bold">{tr('Repertorio y lotes','Errepertorioa eta sortak','Repertoire and batches')}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">{tr('Importa MusicXML sin comprimir o MIDI estándar. Cada original queda en este perfil como borrador hasta la revisión. El uso local no equivale a autorización de publicación comercial.','Inportatu konprimitu gabeko MusicXML edo MIDI estandarra. Jatorrizkoak profil honetako zirriborroak dira berrikusi arte. Tokiko erabilera ez da argitalpen komertzialerako baimena.','Import uncompressed MusicXML or standard MIDI. Originals remain drafts in this profile until review. Local use does not authorize commercial publication.')}</p>
      <input type="file" multiple accept=".musicxml,.xml,.mid,.midi" disabled={busy} aria-label={tr('Importar lote','Sorta inportatu','Import batch')} onChange={e=>{const files=Array.from(e.currentTarget.files||[]);e.currentTarget.value='';importFiles(files);}} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-sky-700 file:px-3 file:py-2 file:text-white"/>
      {MUSIKA_CATALOG_PREVIEW && <div className="flex flex-wrap gap-2">
        <button type="button" className={BUTTON} disabled={busy} onClick={()=>importExamples(false)}>{tr('Importar 5 partituras piloto','5 partitura pilotu inportatu','Import 5 pilot scores')}</button>
        <button type="button" className={BUTTON} disabled={busy} onClick={()=>importExamples(true)}>{tr('Importar funk · Groove MIDI','Funk inportatu · Groove MIDI','Import funk · Groove MIDI')}</button>
      </div>}
      <p className="text-xs text-slate-500">{tr('100 archivos / lote · 20 MiB / lote · 2 MiB / archivo · 500 recursos por perfil','100 fitxategi / sorta · 20 MiB / sorta · 2 MiB / fitxategi · 500 baliabide profileko','100 files / batch · 20 MiB / batch · 2 MiB / file · 500 resources per profile')}</p>
      {busy&&<p role="status" className="text-sm">{tr('Procesando…','Prozesatzen…','Processing…')}</p>}
      {!!messages.length&&<div role="log" className="max-h-40 overflow-auto rounded-lg bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-1">{messages.map((m,i)=><p key={i}>{m}</p>)}</div>}
    </section>
    <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_2fr]">
      <section className={BOX}>
        <h3 className="font-bold">{tr('Catálogo local','Tokiko katalogoa','Local catalog')} ({rows.length})</h3>
        <input className={FIELD} value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}} placeholder={tr('Buscar título o autor','Bilatu izenburua edo egilea','Search title or author')}/>
        <select className={FIELD} value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setPage(0);}}>
          <option value="all">{tr('Todos','Guztiak','All')}</option><option value="draft">{tr('Borradores','Zirriborroak','Drafts')}</option><option value="local_practice">{tr('Práctica local','Tokiko praktika','Local practice')}</option>
        </select>
        {!filtered.length&&<p className="text-sm text-slate-500">{tr('No hay recursos.','Ez dago baliabiderik.','No resources.')}</p>}
        {filtered.slice(currentPage*20,currentPage*20+20).map(r=><button type="button" key={r.id} disabled={busy} onClick={()=>setSelectedId(r.id)} className={'text-left block w-full rounded-lg border p-2 text-sm '+(r.id===selectedId?'border-sky-500 bg-sky-50 dark:bg-sky-950':'border-slate-200 dark:border-slate-800')}>
          <span className="font-semibold block truncate">{r.title}</span><span className="text-xs text-slate-500">{r.format.toUpperCase()} · {tr('Nivel','Maila','Level')} {r.difficulty} · {r.metrics.notes} {tr('notas','nota','notes')} · {r.status==='draft'?tr('Borrador','Zirriborroa','Draft'):tr('Local','Tokikoa','Local')}</span>
        </button>)}
        {maxPage>0&&<div className="flex items-center justify-between"><button type="button" className={BUTTON} disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>←</button><span className="text-xs">{currentPage+1}/{maxPage+1}</span><button type="button" className={BUTTON} disabled={currentPage===maxPage} onClick={()=>setPage(currentPage+1)}>→</button></div>}
      </section>
      <section className={BOX}>
        {!selected?<p className="text-sm text-slate-500">{tr('Selecciona un recurso para revisar sus datos y actividades compatibles.','Aukeratu baliabide bat haren datuak eta jarduerak berrikusteko.','Select a resource to review its data and compatible activities.')}</p>:<>
          <h3 className="font-bold text-lg">{selected.title}</h3>
          <p className="text-xs text-slate-500">{selected.fileName} · {selected.composer||'—'}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[[tr('Nivel estimado','Maila estimatua','Estimated level'),selected.difficulty],[tr('Notas','Notak','Notes'),selected.metrics.notes],[tr('Extensión (semitonos)','Hedadura (tonu-erdiak)','Span (semitones)'),selected.metrics.pitchSpan],[tr('Polifonía','Polifonia','Polyphony'),selected.metrics.maxSimultaneous]].map(([label,v])=><div key={label} className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2"><div className="text-slate-500">{label}</div><div className="text-xl font-semibold">{v}</div></div>)}
          </div>
          {selected.warnings.length>0&&<details className="text-xs text-amber-800 dark:text-amber-300"><summary className="cursor-pointer">{tr('Limitaciones del análisis','Analisiaren mugak','Analysis limitations')} ({selected.warnings.length})</summary><ul className="list-disc ml-5 mt-1">{selected.warnings.map(w=><li key={w}>{w.replaceAll('_',' ')}</li>)}</ul></details>}
          <h4 className="font-semibold text-sm">{tr('Procedencia y revisión','Jatorria eta berrikuspena','Provenance and review')}</h4>
          <label className="block text-xs">{tr('Autor / titular / editor','Egilea / titularra / editorea','Creator / rights holder / editor')}<input className={FIELD} disabled={busy} value={rights.creator} onChange={e=>{setRights({...rights,creator:e.target.value});setConfirmed(false);}}/></label>
          <label className="block text-xs">{tr('URL HTTPS de la fuente','Iturriaren HTTPS URLa','HTTPS source URL')}<input className={FIELD} disabled={busy} value={rights.sourceUrl} onChange={e=>{setRights({...rights,sourceUrl:e.target.value});setConfirmed(false);}}/></label>
          <label className="block text-xs">{tr('Licencia o autorización','Lizentzia edo baimena','License or permission')}<input className={FIELD} disabled={busy} value={rights.license} onChange={e=>{setRights({...rights,license:e.target.value});setConfirmed(false);}}/></label>
          <label className="flex gap-2 text-xs items-start"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>{tr('He revisado la procedencia y la adecuación del material y tengo permiso para esta práctica local.','Jatorria eta materialaren egokitasuna berrikusi ditut, eta tokiko praktikarako baimena dut.','I reviewed provenance and suitability and have permission for this local practice.')}</label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={BUTTON} disabled={busy||!confirmed||!rights.creator.trim()||!rights.license.trim()||!/^https:\/\/[^ ]+$/i.test(rights.sourceUrl.trim())} onClick={()=>saveReview(true)}>{tr('Habilitar práctica local','Tokiko praktika gaitu','Enable local practice')}</button>
            <button type="button" className={BUTTON} disabled={busy} onClick={()=>saveReview(false)}>{tr('Guardar borrador','Zirriborroa gorde','Save draft')}</button>
            <button type="button" className={BUTTON} disabled={busy} onClick={()=>{if(window.confirm(tr('¿Eliminar este recurso local?','Tokiko baliabidea ezabatu?','Delete this local resource?')))void run(async()=>{await library.remove(selected.id);setSelectedId('');});}}>{tr('Eliminar','Ezabatu','Delete')}</button>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
            <h4 className="font-semibold text-sm">{tr('Actividades derivadas','Jarduera eratorriak','Derived activities')}</h4>
            <p className="text-xs text-slate-500">{tr('Práctica sin XP ni acreditación curricular. Piano: hasta 8 compases compatibles. Lectura: alturas extraídas.','Praktika XPrik eta curriculum-egiaztapenik gabe. Pianoa: gehienez 8 konpas bateragarri. Irakurketa: ateratako altuerak.','Practice without XP or curriculum credit. Piano: up to 8 compatible bars. Reading: extracted pitches.')}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={BUTTON} disabled={busy||!approved||!projections?.piano} onClick={()=>{if(projections?.piano&&approved)onPiano(projections.piano);}}>{tr('Piano interactivo','Piano interaktiboa','Interactive piano')}</button>
              <button type="button" className={BUTTON} disabled={busy||!approved||!projections?.reading} onClick={()=>{if(projections?.reading&&approved)onReading(projections.reading);}}>{tr('Juego de lectura','Irakurketa-jokoa','Reading game')}</button>
            </div>
            {rhythm&&<div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 space-y-2 text-xs">
              <p className="font-semibold">{tr('Ritmos: adaptación cuantizada de 16 pasos','Erritmoak: 16 urratseko egokitzapen kuantizatua','Rhythms: quantized 16-step adaptation')}</p>
              <select className={FIELD} value={bar} onChange={e=>setBar(Number(e.target.value))}>{projections?.rhythms.map((r,i)=><option key={r.measure} value={i}>{tr('Compás','Konpasa','Measure')} {r.measure} · {r.preset.bpm} BPM</option>)}</select>
              <p>{tr('Golpes originales / representados / omitidos / fusionados','Jatorrizko / irudikatutako / kendutako / bateratutako kolpeak','Original / represented / omitted / merged hits')}: {rhythm.sourceHits} / {rhythm.mappedHits} / {rhythm.omittedHits} / {rhythm.mergedHits}. {tr('Desplazados','Desplazatuak','Shifted')}: {rhythm.shiftedHits}. {tr('Timbres aproximados','Hurbileko tinbreak','Approximated voices')}: {rhythm.approximateHits}.</p>
              <p>{tr('El MIDI original conserva la intensidad y el tiempo; la cuadrícula no reproduce la interpretación exacta.','Jatorrizko MIDIak intentsitatea eta denbora gordetzen ditu; sareak ez du interpretazio zehatza erreproduzitzen.','Original MIDI preserves velocity and timing; the grid is not an exact performance.')}</p>
              <button type="button" disabled={busy||!approved} className={BUTTON} onClick={()=>{if(approved)onRhythm(rhythm.preset);}}>{tr('Abrir en laboratorio de ritmos','Ireki erritmo laborategian','Open in Rhythm Lab')}</button>
            </div>}
          </div>
        </>}
      </section>
    </div>
  </div>;
};
