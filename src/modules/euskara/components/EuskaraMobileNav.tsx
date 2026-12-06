import React from 'react';
import { BookOpen, Compass, Home, Map as MapIcon, Sliders } from 'lucide-react';
import type { EuskaraViewId } from '../types';

interface EuskaraMobileNavProps {
  activeView: EuskaraViewId;
  onNavigate: (view: EuskaraViewId) => void;
}

const MOBILE_ITEMS: {
  id: EuskaraViewId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'hasiera', label: 'Hasiera', icon: Home },
  { id: 'munduak', label: 'Munduak', icon: MapIcon },
  { id: 'ibilbidea', label: 'Ibilbidea', icon: Compass },
  { id: 'gramatika', label: 'Gramatika', icon: Sliders },
  { id: 'bira-liburutegia', label: 'Liburutegia', icon: BookOpen },
];

export const EuskaraMobileNav: React.FC<EuskaraMobileNavProps> = ({
  activeView,
  onNavigate,
}) => {
  return (
    <nav
      aria-label="Euskara Gunea mugikorra"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#0B636A]' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-[#0F7E86]' : ''}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
