import { GuardianAvatar } from '../../../guardians/GuardianAvatar';

export type AppView = 'ruta' | 'mapa' | 'practica' | 'laboratorios' | 'desafio' | 'progreso';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickPractice: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'ruta', label: 'Ruta' },
  { id: 'mapa', label: 'Mapa' },
  { id: 'laboratorios', label: 'Laboratorios' },
  { id: 'desafio', label: 'Aventuras' },
  { id: 'progreso', label: 'Progreso' },
];

export function TopBar({ activeView, onNavigate, onQuickPractice }: TopBarProps) {
  const handleNav = (view: AppView) => {
    onNavigate(view);
  };

  return (
    <section aria-label="Ábaco Vivo" className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('ruta')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] rounded-sm min-h-[40px] flex items-center gap-2"
        >
          <GuardianAvatar guardian="ku" size={32} decorative eager />
          Ábaco Vivo
        </button>

        {/* Zone 2: 5 single-line text navigation links (desktop/tablet landscape) */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent =
              activeView === item.id || (item.id === 'ruta' && activeView === 'practica');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] rounded-xs ${
                  isCurrent
                    ? 'text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-[#2563EB]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickPractice}
            className="min-h-[40px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Practicar<span className="hidden sm:inline"> ahora</span>
          </button>
        </div>
      </div>
    </section>
  );
}
