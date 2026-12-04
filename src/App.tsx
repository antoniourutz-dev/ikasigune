import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, Calculator, ChevronRight, GraduationCap, Home, Music, Sparkles, Trophy } from 'lucide-react';

// Independent original applications; only load a subject when selected.
const AbacoApp = lazy(() => import('./modules/abaco/App'));
const MusikaApp = lazy(() => import('./modules/musika/App'));

type Route = 'inicio' | 'matematicas' | 'musica';
type Subject = Exclude<Route, 'inicio'>;
const subjects = [
  { id: 'matematicas' as const, label: 'Matemáticas', name: 'Ábaco Vivo', image: '/src/assets/images/hero_math_atelier_1796163091962.jpg', icon: Calculator, detail: 'Resuelve enigmas, explora números y vive aventuras matemáticas.', tags: ['Rutas por edades', 'Laboratorios', 'Aventuras'], color: 'bg-blue-700', soft: 'bg-blue-50 text-blue-800', link: 'text-blue-700' },
  { id: 'musica' as const, label: 'Música', name: 'MusikaLab', image: '/src/assets/images/hero_musikalab_studio_1796325790196.jpg', icon: Music, detail: 'Descubre las notas, toca instrumentos y entrena tu oído jugando.', tags: ['Instrumentos', 'Ritmo y oído', 'Videojuegos'], color: 'bg-violet-700', soft: 'bg-violet-50 text-violet-800', link: 'text-violet-700' },
];
function readRoute(): Route {
  const path = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  return path === 'matematicas' || path === 'musica' ? path : 'inicio';
}
function readStorage(key: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch { return {}; }
}
function numeric(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}
function getLastSubject(): Subject | null {
  try {
    const value = window.localStorage.getItem('ikasigune_last_subject_v1');
    return value === 'matematicas' || value === 'musica' ? value : null;
  } catch { return null; }
}
function href(route: Route): string { return route === 'inicio' ? '#/' : `#/${route}`; }

function CampusBar({ route }: { route: Route }) {
  const nav = [{id: 'inicio' as const, label: 'Inicio', icon: Home}, ...subjects];
  return <header className="no-print border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-7">
      <a href={href('inicio')} aria-label="IkasiGune, inicio" className="inline-flex shrink-0 items-center gap-2.5 rounded-lg">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-700 text-white"><GraduationCap className="h-6 w-6" aria-hidden="true"/></span>
        <span className="font-display text-xl font-bold tracking-tight text-slate-950 dark:text-white">IkasiGune</span>
      </a>
      <nav aria-label="Asignaturas de IkasiGune" className="flex flex-wrap items-center gap-1">
        {nav.map(({id, label, icon: Icon}) => <a key={id} href={href(id)} aria-current={route === id ? 'page' : undefined} className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold sm:px-3 sm:text-sm ${route === id ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}><Icon className="h-4 w-4" aria-hidden="true"/>{label}</a>)}
      </nav>
    </div>
  </header>;
}
function CampusHome() {
  const math = readStorage('abaco_vivo_progress_v1');
  const music = readStorage('musikalab_progress_v1');
  const recent = subjects.find(s => s.id === getLastSubject());
  return <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
    <main className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-7 sm:pt-9">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#192850] px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-14 lg:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl"/>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 right-20 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl"/>
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-indigo-100"><Sparkles className="h-4 w-4" aria-hidden="true"/> Tu campus de aprendizaje</span>
          <h1 className="mt-4 max-w-xl text-4xl font-bold leading-[1.07] tracking-tight sm:text-5xl lg:text-6xl">Cada día, algo nuevo que descubrir.</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-indigo-100 sm:text-lg">Elige una asignatura, explora a tu ritmo y convierte lo que aprendes en una aventura.</p>
          <div className="mt-6">
            {recent ? <a href={href(recent.id)} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 hover:bg-indigo-100">Volver a {recent.label}<ArrowRight className="h-4 w-4" aria-hidden="true"/></a> : <button type="button" onClick={() => document.getElementById('asignaturas')?.scrollIntoView({behavior: 'smooth'})} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 hover:bg-indigo-100">Explorar asignaturas <ArrowDownRight className="h-4 w-4" aria-hidden="true"/></button>}
          </div>
        </div>
        <div aria-hidden="true" className="absolute right-8 top-12 hidden items-center gap-5 lg:flex xl:right-20">
          <div className="mt-16 grid h-36 w-36 -rotate-12 place-items-center rounded-[2rem] border border-white/20 bg-white/10 text-sky-200 shadow-xl"><Calculator className="h-20 w-20" strokeWidth={1.5}/></div>
          <div className="grid h-36 w-36 rotate-12 place-items-center rounded-[2rem] border border-white/20 bg-white/10 text-violet-200 shadow-xl"><Music className="h-20 w-20" strokeWidth={1.5}/></div>
        </div>
      </section>
      <section id="asignaturas" className="mt-9 scroll-mt-5" aria-labelledby="subjects-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Tu biblioteca de mundos</p><h2 id="subjects-title" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">¿Qué quieres aprender hoy?</h2></div>
          <span className="text-sm font-semibold text-slate-500">2 asignaturas disponibles</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {subjects.map(({id, label, name, image, icon: Icon, detail, tags, color, soft, link}) => <article key={id} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
            <a href={href(id)} aria-label={`Entrar en ${name}`} className="block overflow-hidden">
              <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-56"><img src={image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/><span className={`absolute left-4 top-4 inline-flex items-center gap-2 rounded-xl ${color} px-3 py-2 text-sm font-bold text-white shadow-md`}><Icon className="h-4 w-4" aria-hidden="true"/>{label}</span></div>
            </a>
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              <div><h3 className="text-2xl font-bold tracking-tight">{name}</h3><p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">{detail}</p></div>
              <div className="flex flex-wrap gap-1.5">{tags.map(tag => <span key={tag} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${soft}`}>{tag}</span>)}</div>
              <a href={href(id)} className={`mt-2 inline-flex min-h-11 items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold ${link} hover:bg-slate-50`}>Entrar en {name}<ArrowRight className="h-4 w-4" aria-hidden="true"/></a>
            </div>
          </article>)}
        </div>
      </section>
      <section className="mt-10" aria-labelledby="progress-title">
        <div className="mb-4 flex items-center gap-2"><Trophy className="h-5 w-5 text-amber-600" aria-hidden="true"/><h2 id="progress-title" className="text-xl font-bold tracking-tight sm:text-2xl">Mi progreso</h2></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[{id:'matematicas' as const,label:'Matemáticas',icon:Calculator,xp:numeric(math.xp),detail:`${numeric(math.totalSolved)} respuestas correctas`,color:'bg-blue-50 text-blue-700'}, {id:'musica' as const,label:'Música',icon:Music,xp:numeric(music.xp),detail:`${Array.isArray(music.completedLessonIds) ? music.completedLessonIds.length : 0} lecciones completadas`,color:'bg-violet-50 text-violet-700'}].map(({id,label,icon:Icon,xp,detail,color}) => <a key={id} href={href(id)} className="flex min-h-24 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-300 sm:p-5"><span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${color}`}><Icon className="h-6 w-6" aria-hidden="true"/></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-600">{label}</p><p className="font-display text-xl font-bold tabular-nums">{xp} XP</p><p className="text-xs text-slate-500">{detail}</p></div><ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true"/></a>)}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">Tu progreso se guarda por asignatura en este navegador. Las puntuaciones y recompensas de cada mundo conservan sus propias reglas.</p>
      </section>
      <section className="mt-9 grid gap-3 rounded-2xl border border-dashed border-slate-300 bg-white/70 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-800"><BookOpen className="h-5 w-5" aria-hidden="true"/></div><div><p className="font-bold">Un campus que seguirá creciendo</p><p className="mt-1 text-sm text-slate-600">Próximo mundo previsto: Euskara. Todavía no disponible.</p></div>
      </section>
    </main>
    <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">IkasiGune · Aprender, experimentar y jugar.</footer>
  </div>;
}
function LoadingSubject() {
  return <div role="status" className="grid min-h-[65vh] place-items-center bg-slate-50 dark:bg-slate-950"><div className="text-center text-slate-600 dark:text-slate-300"><div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-700" aria-hidden="true"/>Cargando asignatura…</div></div>;
}
export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  useEffect(() => {
    const change = () => { setRoute(readRoute()); window.scrollTo({top: 0, behavior:'auto'}); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    if (route !== 'inicio') {
      try { window.localStorage.setItem('ikasigune_last_subject_v1', route); } catch { /* Storage unavailable */ }
    }
    document.title = route === 'matematicas' ? 'Ábaco Vivo | IkasiGune' : route === 'musica' ? 'MusikaLab | IkasiGune' : 'IkasiGune | Campus de aprendizaje';
  }, [route]);
  return <>
    <CampusBar route={route}/>
    {route === 'inicio' ? <CampusHome/> : <>
      <div className="no-print border-b border-slate-200 bg-indigo-50 px-4 py-2 dark:border-slate-800 dark:bg-slate-950 sm:px-7"><a href={href('inicio')} className="mx-auto flex max-w-7xl items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300"><ArrowLeft className="h-4 w-4" aria-hidden="true"/> Volver al campus</a></div>
      <Suspense fallback={<LoadingSubject/>}>{route === 'matematicas' ? <AbacoApp/> : <MusikaApp/>}</Suspense>
    </>}
  </>;
}
