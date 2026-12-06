export default function BiraCatalogUnavailable(){
 return <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center">
  <h1 className="font-display text-xl font-bold">Bira · Katalogoa ez dago erabilgarri</h1>
  <p className="mt-3 text-sm text-slate-600">El catálogo publicado no está disponible. Ez da zure aurrerapena aldatu. No se ha modificado tu progreso.</p>
  <button type="button" className="mt-4 rounded-xl bg-[#0F7E86] px-4 py-3 font-semibold text-white" onClick={()=>window.location.reload()}>Saiatu berriro / Volver a intentar</button>
 </section>;
}
