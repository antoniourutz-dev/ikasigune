import { useState } from 'react';
import {
  CompanionId,
  KIBO_ACCESSORIES,
  KiboAccessoryId,
  MascotMood,
  getCompanionById,
} from '../math/stageTheme';

interface KiboAvatarProps {
  companionId: CompanionId;
  mood: MascotMood;
  accessoryId?: KiboAccessoryId;
  size?: 'sm' | 'md' | 'lg';
  surfaceBgClass?: string;
  celebrateRing?: boolean;
  interactive?: boolean;
  title?: string;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-14 h-14 rounded-2xl',
  md: 'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl',
  lg: 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl',
};

/**
 * Custom crisp SVG accessories layered directly ON Kibo's illustrated avatar
 * so unlockable rewards are visually worn across Home, Adventures, and Celebrations.
 */
function AccessoryOverlay({ accessoryId }: { accessoryId: KiboAccessoryId }) {
  if (accessoryId === 'ninguno') return null;

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    >
      {accessoryId === 'corona-estelar' && (
        <g>
          <path
            d="M27 20 L34 6 L44 15 L50 3 L56 15 L66 6 L73 20 Z"
            fill="#FBBF24"
            stroke="#92400E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect
            x="27"
            y="18"
            width="46"
            height="6"
            rx="2.5"
            fill="#F59E0B"
            stroke="#92400E"
            strokeWidth="2"
          />
          <circle cx="50" cy="11" r="2.2" fill="#FFFBEB" />
          <circle cx="35" cy="14" r="1.7" fill="#38BDF8" />
          <circle cx="65" cy="14" r="1.7" fill="#34D399" />
          <path d="M18 12 L20 7 L22 12 L27 14 L22 16 L20 21 L18 16 L13 14 Z" fill="#FDE047" />
        </g>
      )}

      {accessoryId === 'gafas-taller' && (
        <g>
          <path
            d="M17 28 Q50 22 83 28"
            fill="none"
            stroke="#334155"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="36" cy="27" r="10.5" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.8" />
          <circle cx="36" cy="27" r="7.2" fill="#38BDF8" fillOpacity="0.88" />
          <path d="M32 23 L35 23 L33 27" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" fill="none" />

          <circle cx="64" cy="27" r="10.5" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.8" />
          <circle cx="64" cy="27" r="7.2" fill="#38BDF8" fillOpacity="0.88" />
          <path d="M60 23 L63 23 L61 27" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" fill="none" />

          <rect x="46.5" y="25" width="7" height="4" rx="1.5" fill="#D97706" />
        </g>
      )}

      {accessoryId === 'banda-ninja' && (
        <g>
          <path
            d="M15 24 Q50 17 85 24 L84 33 Q50 26 16 33 Z"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="2"
          />
          <path
            d="M82 27 L96 22 L92 31 L97 37 L81 32 Z"
            fill="#2563EB"
            stroke="#1E3A8A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect
            x="40"
            y="20.5"
            width="20"
            height="9.5"
            rx="2.5"
            fill="#E2E8F0"
            stroke="#475569"
            strokeWidth="1.6"
          />
          <path
            d="M46 25.2 L50 22.5 L54 25.2 L50 28 Z"
            fill="#2563EB"
          />
        </g>
      )}

      {accessoryId === 'panuelo-explorador' && (
        <g>
          <path
            d="M16 78 Q50 88 84 78 L78 92 Q50 100 22 92 Z"
            fill="#EA580C"
            stroke="#9A3412"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M36 84 L50 98 L64 84 Z"
            fill="#F97316"
            stroke="#9A3412"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="87" r="4.2" fill="#FDE047" stroke="#9A3412" strokeWidth="1.6" />
        </g>
      )}

      {accessoryId === 'capa-polimata' && (
        <g>
          <path
            d="M4 72 Q22 86 35 84 L28 100 L0 100 Z"
            fill="#059669"
            stroke="#065F46"
            strokeWidth="2"
          />
          <path
            d="M96 72 Q78 86 65 84 L72 100 L100 100 Z"
            fill="#059669"
            stroke="#065F46"
            strokeWidth="2"
          />
          <path
            d="M25 81 Q50 92 75 81"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="50" cy="87" r="5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
          <path d="M50 84 L51.4 86.4 L54 87 L51.4 87.8 L50 90.2 L48.6 87.8 L46 87 L48.6 86.4 Z" fill="#FFFBEB" />
        </g>
      )}
    </svg>
  );
}

export function KiboAvatar({
  companionId,
  mood,
  accessoryId = 'ninguno',
  size = 'lg',
  surfaceBgClass = 'bg-[#FFFBF2]',
  celebrateRing = false,
  interactive = false,
  title,
  onClick,
}: KiboAvatarProps) {
  const [failedKeys, setFailedKeys] = useState<Record<string, boolean>>({});
  const companion = getCompanionById(companionId);
  const imgKey = `${companion.id}-${mood}`;
  const imgFailed = Boolean(failedKeys[imgKey]);
  const equippedAccessory = KIBO_ACCESSORIES.find((a) => a.id === accessoryId);

  const sharedClasses = `relative shrink-0 overflow-hidden border transition-transform duration-200 text-left ${SIZE_CLASSES[size]} ${surfaceBgClass} ${
    celebrateRing || mood === 'celebrate'
      ? 'border-emerald-300 ring-2 ring-emerald-200/80 bibi-celebrate-pop'
      : 'border-black/10'
  } ${mood === 'thinking' ? '-rotate-2' : ''}`;

  const innerContent = (
    <>
      {!imgFailed ? (
        <img
          src={companion.images[mood]}
          alt={
            equippedAccessory && equippedAccessory.id !== 'ninguno'
              ? `${companion.altText[mood]} con ${equippedAccessory.name}`
              : companion.altText[mood]
          }
          referrerPolicy="no-referrer"
          onError={() => setFailedKeys((prev) => ({ ...prev, [imgKey]: true }))}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-1">
          <span
            className="font-display text-base font-bold"
            style={{ color: companion.accentHex }}
          >
            {companion.name}
          </span>
          <span className="text-[10px] text-slate-500">{companion.shortLabel}</span>
        </div>
      )}

      <AccessoryOverlay accessoryId={accessoryId} />
    </>
  );

  if (interactive && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        className={`${sharedClasses} cursor-pointer hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]`}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <div title={title} className={sharedClasses}>
      {innerContent}
    </div>
  );
}
