import { Compass, Crown, Glasses, ShieldCheck, Sparkles } from 'lucide-react';
import { GuardianAvatar } from '../../../guardians/GuardianAvatar';
import { CompanionId, KIBO_ACCESSORIES, KiboAccessoryId, MascotMood } from '../math/stageTheme';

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

const SIZES = { sm: 48, md: 72, lg: 96 } as const;
const ACCESSORY_ICONS = {
  'panuelo-explorador': Compass,
  'gafas-taller': Glasses,
  'banda-ninja': ShieldCheck,
  'corona-estelar': Crown,
  'capa-polimata': Sparkles,
};

/** Compatibility adapter: saved age-stage IDs now share Ku's guardian identity. */
export function KiboAvatar({
  mood,
  accessoryId = 'ninguno',
  size = 'lg',
  surfaceBgClass = 'bg-violet-50/60',
  celebrateRing = false,
  interactive = false,
  title,
  onClick,
}: KiboAvatarProps) {
  const accessory = KIBO_ACCESSORIES.find((item) => item.id === accessoryId);
  const AccessoryIcon = accessoryId === 'ninguno' ? null : ACCESSORY_ICONS[accessoryId];
  const classes = `relative inline-flex shrink-0 items-center justify-center rounded-2xl ${surfaceBgClass} ${
    celebrateRing || mood === 'celebrate' ? 'ring-2 ring-violet-200 ring-offset-2' : ''
  }`;
  const content = (
    <>
      <GuardianAvatar
        guardian="ku"
        mood={mood === 'happy' ? (interactive ? 'wave' : 'idle') : mood}
        size={SIZES[size]}
        decorative
      />
      {AccessoryIcon && accessory && (
        <span
          title={`Distintivo: ${accessory.name}`}
          className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-xs ${accessory.badgeBgClass} ${accessory.badgeTextClass}`}
        >
          <AccessoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">Distintivo: {accessory.name}</span>
        </span>
      )}
    </>
  );

  if (interactive && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={title ?? 'Chocar los cinco con Ku'}
        className={`${classes} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-700`}
      >
        {content}
      </button>
    );
  }

  return <div title={title} className={classes}>{content}</div>;
}
