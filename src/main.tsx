import { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { loadCampusTheme } from './campus/i18n';
// Fonts are bundled and served from our own domain (no Google Fonts requests).
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/plus-jakarta-sans/index.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './index.css';
import { installErrorReporting, reportError } from './campus/metrics';

installErrorReporting();

if (loadCampusTheme() === 'dark') {
  document.documentElement.classList.add('dark');
}

// Recover automatically once if a browser tab holds a stale chunk URL after a rebuild.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const reloadKey = 'ikasigune_preload_retry';
  if (!window.sessionStorage.getItem(reloadKey)) {
    window.sessionStorage.setItem(reloadKey, '1');
    window.location.reload();
  }
});

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Error en IkasiGune:', error, info);
    reportError(error, (info.componentStack ?? '').trim().split('\n')[0] ?? '');
    const msg = error?.message ?? '';
    const isDynamicImportError =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('ChunkLoadError');
    if (isDynamicImportError) {
      const reloadKey = 'ikasigune_preload_retry';
      try {
        if (!window.sessionStorage.getItem(reloadKey)) {
          window.sessionStorage.setItem(reloadKey, '1');
          window.location.reload();
        }
      } catch {
        // Fallback to manual reload button in boundary UI
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Algo se ha desajustado al cargar
            </h1>
            <p className="text-sm text-slate-600">
              Recarga la página para restaurar la versión más reciente de IkasiGune.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
