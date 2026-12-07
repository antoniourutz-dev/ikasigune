import { CAMPUS_UI_CLASSES } from '../../../campus/designTokens';
import React from 'react';
import { BookOpen, Compass, Home, Map as MapIcon, Sliders } from 'lucide-react';
import type { EuskaraViewId, SupportLanguage } from '../types';

interface EuskaraMobileNavProps {
  activeView: EuskaraViewId;
  onNavigate: (view: EuskaraViewId) => void;
  language?: SupportLanguage;
}

const MOBILE_ITEMS: {
  id: EuskaraViewId;
  labelEu: string;
  labelEs: string;
  labelEn: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'hasiera', labelEu: 'Hasiera', labelEs: 'Inicio', labelEn: 'Home', icon: Home },
  { id: 'munduak', labelEu: 'Munduak', labelEs: 'Mundos', labelEn: 'Worlds', icon: MapIcon },
  { id: 'ibilbidea', labelEu: 'Ibilbidea', labelEs: 'Ruta', labelEn: 'Path', icon: Compass },
  { id: 'gramatika', labelEu: 'Gramatika', labelEs: 'Gramática', labelEn: 'Grammar', icon: Sliders },
  { id: 'bira-liburutegia', labelEu: 'Liburutegia', labelEs: 'Biblioteca', labelEn: 'Library', icon: BookOpen },
];

export const EuskaraMobileNav: React.FC<EuskaraMobileNavProps> = ({
  activeView,
  onNavigate,
  language = 'es',
}) => {
  return (
    <nav
      aria-label={
        language === 'eu'
          ? 'Euskara Gunea mugikorra'
          : language === 'en'
            ? 'Euskara Gunea mobile navigation'
            : 'Navegación móvil de Euskara Gunea'
      }
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md pb-safe xl:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const label =
            language === 'eu' ? item.labelEu : language === 'en' ? item.labelEn : item.labelEs;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`${CAMPUS_UI_CLASSES.navigationControl} flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#0B636A]' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Icon aria-hidden="true" className={`h-4 w-4 ${isActive ? 'text-[#0F7E86]' : ''}`} />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
