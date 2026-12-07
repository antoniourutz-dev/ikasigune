import { BarChart3, Compass, FlaskConical, Gamepad2, Map as MapIcon } from 'lucide-react';
import { GuardianAvatar } from '../../../guardians/GuardianAvatar';
import { SubjectBar, subjectPrimaryButton, type SubjectNavItem } from '../../../campus/ui/SubjectChrome';

export type AppView = 'ruta' | 'mapa' | 'tutor' | 'practica' | 'laboratorios' | 'desafio' | 'progreso';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickPractice: () => void;
}

export const ABACO_NAV_ITEMS: SubjectNavItem<AppView>[] = [
  { id: 'ruta', label: 'Ruta', icon: Compass },
  { id: 'mapa', label: 'Mapa', icon: MapIcon },
  { id: 'laboratorios', label: 'Laboratorios', shortLabel: 'Labs', icon: FlaskConical },
  { id: 'desafio', label: 'Aventuras', shortLabel: 'Juegos', icon: Gamepad2 },
  { id: 'progreso', label: 'Progreso', icon: BarChart3 },
];

/** "Practicar" and Ku's tutor live inside the route, so the route tab stays lit there. */
export function abacoActiveTab(view: AppView): AppView {
  return view === 'practica' || view === 'tutor' ? 'ruta' : view;
}

export function TopBar({ activeView, onNavigate, onQuickPractice }: TopBarProps) {
  return (
    <SubjectBar
      themeKey="matematicas"
      label="Ábaco Vivo"
      tabsFrom="lg"
      onBrandClick={() => onNavigate('ruta')}
      brand={
        <>
          <GuardianAvatar guardian="ku" size={32} decorative eager />
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">Ábaco Vivo</span>
          <span className="hidden text-xs font-medium whitespace-nowrap text-[#4B456B] xl:inline">· Las montañas de Ku</span>
        </>
      }
      items={ABACO_NAV_ITEMS}
      activeId={abacoActiveTab(activeView)}
      onNavigate={onNavigate}
      actions={
        <button type="button" onClick={onQuickPractice} className={subjectPrimaryButton('matematicas')}>
          Practicar<span className="hidden sm:inline"> ahora</span>
        </button>
      }
    />
  );
}
