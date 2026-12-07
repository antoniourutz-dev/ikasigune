import { CAMPUS_UI_CLASSES } from '../../../campus/designTokens';
import { BarChart3, Compass, FlaskConical, Gamepad2, Map as MapIcon } from 'lucide-react';
import { AppView } from './TopBar';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const MOBILE_TABS: { id: AppView; label: string; icon: typeof Compass }[] = [
  { id: 'ruta', label: 'Ruta', icon: Compass },
  { id: 'mapa', label: 'Mapa', icon: MapIcon },
  { id: 'laboratorios', label: 'Labs', icon: FlaskConical },
  { id: 'desafio', label: 'Juegos', icon: Gamepad2 },
  { id: 'progreso', label: 'Progreso', icon: BarChart3 },
];

export function MobileBottomNav({ activeView, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación móvil inferior"
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9]/95 dark:bg-[#141B15]/95 backdrop-blur-md border-t border-[#DCD9EA] dark:border-[#29362B] pb-safe"
    >
      <div className="grid grid-cols-5 h-[58px]">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isCurrent =
            activeView === tab.id || (tab.id === 'ruta' && (activeView === 'practica' || activeView === 'tutor'));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`${CAMPUS_UI_CLASSES.navigationControl} relative flex min-w-0 flex-col items-center justify-center gap-0.5 transition-colors ${
                isCurrent
                  ? 'text-[#524E72] dark:text-[#C4B5FD] font-bold'
                  : 'text-[#6A6587] dark:text-slate-400 hover:text-[#232037] dark:hover:text-slate-100 font-medium'
              }`}
            >
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-0.5 rounded-full bg-[#524E72] dark:bg-[#C4B5FD]"
                />
              )}
              <Icon
                className={`w-5 h-5 ${isCurrent ? 'stroke-[2.4]' : 'stroke-[1.8]'}`}
                aria-hidden="true"
              />
              <span className="text-[10px] leading-none tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
