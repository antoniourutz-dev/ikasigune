import React,{useEffect,useMemo,useState} from 'react';
import { useI18n } from '../../i18n';
import { loadSharedCatalog,loadSharedPiece,MUSIKA_CATALOG_PREVIEW,type SharedCatalog,type SharedCatalogResource } from '../../library/sharedCatalog';
import type { RepertoirePiece } from '../../library/repertoireImport';
import { getPianoPractice,getReadingPractice,getRhythmPractices,type ReadingPractice } from '../../library/repertoirePractice';
import type { InteractivePianoSong } from '../../logic/interactivePianoLogic';
import type { RhythmLabPreset } from '../../logic/rhythmLabLogic';

interface Props{
  onPiano:(song:InteractivePianoSong)=>void;
  onReading:(practice:ReadingPractice)=>void;
  onRhythm:(preset:RhythmLabPreset)=>void;
}
const BOX='rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3';
const BUTTON='rounded-lg px-3 py-2 text-sm font-semibold border border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-sky-950 disabled:opacity-40 disabled:cursor-not-allowed';
const FIELD='w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm';
export const SharedCatalogPanel:React.FC<Props>=({onPiano,onReading,onRhythm})=>{
  const {language}=useI18n();
  const tr=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
  const [catalog,setCatalog]=useState<SharedCatalog>();
  const [error,setError]=useState('');
  const [indexAttempt,setIndexAttempt]=useState(0);
  const [query,setQuery]=useState('');
  const [collection,setCollection]=useState('all');
  const [level,setLevel]=useState('all');
  const [style,setStyle]=useState('all');
  const [format,setFormat]=useState('all');
  const [page,setPage]=useState(0);
  const [selectedId,setSelectedId]=useState('');
  const [piece,setPiece]=useState<RepertoirePiece>();
  const [pieceError,setPieceError]=useState('');
  const [pieceAttempt,setPieceAttempt]=useState(0);
  const [requested,setRequested]=useState(false);
  const [loading,setLoading]=useState(false);
  const [bar,setBar]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setError('');setCatalog(undefined);setSelectedId('');setRequested(false);
    void loadSharedCatalog(MUSIKA_CATALOG_PREVIEW,controller.signal).then(c=>{if(!controller.signal.aborted)setCatalog(c);}).catch(e=>{if(!controller.signal.aborted)setError(String(e instanceof Error?e.message:e));});
    return()=>controller.abort();
  },[indexAttempt]);
  const selected=catalog?.resources.find(r=>r.id===selectedId);
  useEffect(()=>{
    const controller=new AbortController();
    setPiece(undefined);setPieceError('');setBar(0);setLoading(false);
    if(selected&&requested){
      setLoading(true);
      void loadSharedPiece(selected,controller.signal).then(p=>{if(!controller.signal.aborted)setPiece(p);}).catch(e=>{if(!controller.signal.aborted)setPieceError(String(e instanceof Error?e.message:e));}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    }
    return()=>controller.abort();
  },[selected,requested,pieceAttempt]);
  const projections=useMemo(()=>{
    if(!piece||!selected)return null;
    const id=selected.id+'-r'+selected.revision;
    const piano=getPianoPractice(piece,id),reading=getReadingPractice(piece);
    if(piano)piano.title=selected.title;
    if(reading)reading.title=selected.title[language];
    return {piano,reading,rhythms:getRhythmPractices(piece,id)};
  },[piece,selected,language]);
  const styles=[...new Set((catalog?.resources||[]).map(r=>r.style).filter((s):s is string=>!!s))].sort();
  const filtered=(catalog?.resources||[]).filter(r=>(collection==='all'||r.collections.includes(collection))&&(level==='all'||String(r.suggestedDifficulty)===level)&&(format==='all'||r.format===format)&&(style==='all'||r.style===style)&&[...Object.values(r.title),r.creator,r.source.name,r.style||'',r.bpm||''].join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const maxPage=Math.max(0,Math.ceil(filtered.length/20)-1),currentPage=Math.min(page,maxPage);
  const rhythm=projections?.rhythms[bar]||projections?.rhythms[0];
  const choose=(r:SharedCatalogResource)=>{setSelectedId(r.id);setRequested(false);setPiece(undefined);setPieceError('');setBar(0);};
  return <div className="space-y-4" data-testid="musika-shared-catalog">
    <section className={BOX}>
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="text-xl font-bold">{tr('Biblioteca común','Liburutegi komuna','Shared library')}</h2>
        {catalog&&<span className="text-xs text-slate-500">v{catalog.catalogVersion} · {catalog.resources.length} {tr('recursos','baliabide','resources')}</span>}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">{tr('Repertorio editorial compartido. Los archivos se descargan únicamente cuando eliges una actividad; no se copian al perfil personal.','Errepertorio editorial partekatua. Fitxategiak jarduera aukeratzean soilik deskargatzen dira; ez dira profil pertsonalera kopiatzen.','Shared editorial repertoire. Files are downloaded only when you choose an activity; no personal-profile copies.')}</p>
      {MUSIKA_CATALOG_PREVIEW&&<p className="rounded-lg border border-amber-300 dark:border-amber-800 p-2 text-xs text-amber-800 dark:text-amber-300">{tr('Previsualización editorial: incluye candidatos pendientes. No es el catálogo publicado ni una evaluación curricular.','Aurrebista editoriala: hautagaiak ere badaude. Ez da argitaratutako katalogoa, ezta curriculum-ebaluazioa ere.','Editorial preview: includes pending candidates. Not a published catalogue or curriculum assessment.')}</p>}
      {error?<div className="space-y-2"><p role="alert" className="text-sm text-rose-700 dark:text-rose-400">{tr('No se pudo cargar el catálogo.','Ezin izan da katalogoa kargatu.','Could not load catalogue.')} ({error})</p><button type="button" className={BUTTON} onClick={()=>setIndexAttempt(n=>n+1)}>{tr('Reintentar','Saiatu berriro','Retry')}</button></div>:!catalog?<p role="status" className="text-sm">{tr('Cargando catálogo…','Katalogoa kargatzen…','Loading catalogue…')}</p>:<>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3">
          {catalog.collections.map(c=><button type="button" key={c.id} aria-pressed={collection===c.id} onClick={()=>{setCollection(collection===c.id?'all':c.id);setPage(0);}} className={'rounded-xl p-3 border text-left text-sm '+(collection===c.id?'border-sky-600 bg-sky-50 dark:bg-sky-950':'border-slate-200 dark:border-slate-800')}><span className="block font-semibold">{c.name[language]}</span><span className="text-xs text-slate-500">{catalog.resources.filter(r=>r.collections.includes(c.id)).length} {tr('recursos','baliabide','resources')}</span></button>)}
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_180px]">
          <input className={FIELD} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} aria-label={tr('Buscar recurso','Bilatu baliabidea','Search resource')} placeholder={tr('Título, autor o fuente','Izenburua, egilea edo iturria','Title, creator or source')}/>
          <select className={FIELD} value={level} onChange={e=>{setLevel(e.target.value);setPage(0);}} aria-label={tr('Nivel','Maila','Level')}><option value="all">{tr('Todos los niveles','Maila guztiak','All levels')}</option><option value="1">{tr('Iniciación','Hasiera','Beginner')}</option><option value="2">{tr('Intermedio','Erdikoa','Intermediate')}</option><option value="3">{tr('Avanzado','Aurreratua','Advanced')}</option></select>
        </div>
        {!!catalog.resources.length&&<div className="grid grid-cols-2 gap-2">
          <select className={FIELD} value={format} onChange={e=>{setFormat(e.target.value);setStyle('all');setPage(0);}} aria-label={tr('Formato','Formatua','Format')}><option value="all">{tr('Todos los formatos','Formatu guztiak','All formats')}</option><option value="musicxml">MusicXML</option><option value="midi">MIDI</option></select>
          <select className={FIELD} value={style} onChange={e=>{setStyle(e.target.value);if(e.target.value!=='all')setFormat('midi');setPage(0);}} aria-label={tr('Estilo rítmico','Erritmo-estiloa','Rhythm style')}><option value="all">{tr('Todos los estilos','Estilo guztiak','All styles')}</option>{styles.map(s=><option key={s} value={s}>{s}</option>)}</select>
        </div>}
        {!catalog.resources.length&&<p className="text-sm text-slate-500">{tr('Todavía no hay recursos autorizados en la biblioteca común.','Liburutegi komunean ez dago oraindik baimendutako baliabiderik.','No resources have been approved for the shared library yet.')}</p>}
      </>}
    </section>
    {!!catalog?.resources.length&&<div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_2fr]">
      <section className={BOX}>
        <h3 className="font-bold">{tr('Recursos','Baliabideak','Resources')} ({filtered.length})</h3>
        {!filtered.length&&<p className="text-sm text-slate-500">{tr('No hay coincidencias.','Ez dago emaitzarik.','No matching resources.')}</p>}
        {filtered.slice(currentPage*20,currentPage*20+20).map(r=><button type="button" key={r.id} onClick={()=>choose(r)} aria-pressed={r.id===selectedId} className={'text-left block w-full rounded-lg border p-2 text-sm '+(r.id===selectedId?'border-sky-500 bg-sky-50 dark:bg-sky-950':'border-slate-200 dark:border-slate-800')}><span className="block font-semibold">{r.title[language]}</span><span className="text-xs text-slate-500">{r.creator} · {r.format.toUpperCase()} · {tr('Nivel','Maila','Level')} {r.suggestedDifficulty} · r{r.revision}</span>{r.state==='candidate'&&<span className="block text-xs text-amber-700 dark:text-amber-400">{tr('Candidato','Hautagaia','Candidate')}</span>}</button>)}
        {maxPage>0&&<div className="flex items-center justify-between"><button type="button" className={BUTTON} disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>←</button><span className="text-xs">{currentPage+1}/{maxPage+1}</span><button type="button" className={BUTTON} disabled={currentPage===maxPage} onClick={()=>setPage(currentPage+1)}>→</button></div>}
      </section>
      <section className={BOX}>
        {!selected?<p className="text-sm text-slate-500">{tr('Selecciona una obra o un ritmo.','Aukeratu obra edo erritmo bat.','Select a piece or rhythm.')}</p>:<>
          <h3 className="font-bold text-lg">{selected.title[language]}</h3>
          <p className="text-sm">{selected.creator}</p>
          <p className="text-xs text-slate-500">{selected.style&&`${selected.style} · ${selected.bpm} BPM · `}{selected.measures} {tr('compases','konpas','measures')} · {selected.notes} {tr('notas/eventos','nota/gertaera','notes/events')} · {(selected.asset.sizeBytes/1024).toFixed(1)} KiB</p>
          <p className="text-xs"><a href={selected.source.url} target="_blank" rel="noopener noreferrer" className="underline">{selected.source.name}</a> · <a href={selected.rights.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{selected.rights.license}</a></p>
          <p className="text-xs text-slate-500">{selected.rights.attribution}</p>
          {selected.state==='candidate'&&<p className="text-xs text-amber-700 dark:text-amber-300">{selected.source.upstreamReview==='verified'?tr('Revisado en la fuente; revisión interna pendiente.','Iturrian berrikusita; barne-berrikuspena egiteke.','Upstream reviewed; internal review pending.'):tr('Procedencia documentada; revisión interna pendiente.','Jatorria dokumentatuta; barne-berrikuspena egiteke.','Provenance documented; internal review pending.')}</p>}
          {!requested&&<button type="button" className={BUTTON} onClick={()=>setRequested(true)}>{tr('Preparar actividades','Jarduerak prestatu','Prepare activities')}</button>}
          {loading&&<p role="status" className="text-sm">{tr('Verificando y preparando el recurso…','Baliabidea egiaztatzen eta prestatzen…','Verifying and preparing resource…')}</p>}
          {pieceError&&<div className="space-y-2"><p role="alert" className="text-sm text-rose-700 dark:text-rose-400">{tr('No se pudo preparar el archivo.','Ezin izan da fitxategia prestatu.','Could not prepare file.')} ({pieceError})</p><button type="button" className={BUTTON} onClick={()=>setPieceAttempt(n=>n+1)}>{tr('Reintentar','Saiatu berriro','Retry')}</button></div>}
          {piece&&projections&&<>
            <p className="text-sm font-semibold">{tr('Nivel estimado por el motor','Motorrak zenbatetsitako maila','Engine-estimated level')}: {piece.difficulty}</p>
            <p className="text-xs text-slate-500">{tr('Práctica libre, sin acreditación de competencias. Solo se habilitan actividades compatibles.','Praktika librea, gaitasunak egiaztatu gabe. Jarduera bateragarriak soilik gaitzen dira.','Free practice without competency certification. Only compatible activities are enabled.')}</p>
            {piece.warnings.length>0&&<details className="text-xs text-slate-500"><summary>{tr('Limitaciones del análisis','Analisiaren mugak','Analysis limitations')}</summary><ul className="list-disc ml-5">{piece.warnings.map(w=><li key={w}>{w.replaceAll('_',' ')}</li>)}</ul></details>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={BUTTON} disabled={!projections.piano} onClick={()=>{if(projections.piano)onPiano(projections.piano);}}>{tr('Piano interactivo','Piano interaktiboa','Interactive piano')}</button>
              <button type="button" className={BUTTON} disabled={!projections.reading} onClick={()=>{if(projections.reading)onReading(projections.reading);}}>{tr('Lectura musical','Musika-irakurketa','Note reading')}</button>
              <a className={BUTTON} href={selected.asset.url} download>{tr('Descargar original catalogado','Katalogoko jatorrizkoa deskargatu','Download catalogued source')}</a>
            </div>
            {rhythm&&<div className="space-y-2 rounded-lg bg-slate-50 dark:bg-slate-950 p-3 text-xs">
              <p>{tr('Adaptación a una cuadrícula de 16 pasos; no reproduce todos los timbres originales.','16 urratseko sarera egokitua; ez ditu jatorrizko tinbre guztiak erreproduzitzen.','16-step grid adaptation; does not reproduce every original voice.')}</p>
              <select className={FIELD} aria-label={tr('Compás','Konpasa','Measure')} value={bar} onChange={e=>setBar(Number(e.target.value))}>{projections.rhythms.map((r,i)=><option key={r.measure} value={i}>{tr('Compás','Konpasa','Measure')} {r.measure} · {r.preset.bpm} BPM</option>)}</select>
              <p>{tr('Golpes representados / originales','Irudikatutako / jatorrizko kolpeak','Represented / original hits')}: {rhythm.mappedHits} / {rhythm.sourceHits} · {tr('Omitidos','Kenduak','Omitted')}: {rhythm.omittedHits} · {tr('Fusionados','Bateratuak','Merged')}: {rhythm.mergedHits}.</p>
              <button type="button" className={BUTTON} onClick={()=>onRhythm(rhythm.preset)}>{tr('Laboratorio de ritmos','Erritmo laborategia','Rhythm Lab')}</button>
            </div>}
          </>}
        </>}
      </section>
    </div>}
  </div>;
};
