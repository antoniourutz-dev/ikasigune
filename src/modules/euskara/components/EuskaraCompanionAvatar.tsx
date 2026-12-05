import React from 'react';
import { Award, Circle, Crown, Glasses, Leaf, Sparkles } from 'lucide-react';
import { GuardianAvatar } from '../../../guardians/GuardianAvatar';
import { EUSKARA_ACCESSORIES } from '../data/companions';
import type { EuskaraAccessoryId, EuskaraCompanionId, EuskaraCompanionMood } from '../types';

export interface EuskaraCompanionAvatarProps {
  companionId: EuskaraCompanionId;
  mood?: EuskaraCompanionMood;
  accessory?: EuskaraAccessoryId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

const SIZES = { xs: 36, sm: 48, md: 64, lg: 96, xl: 128 } as const;
const ACCESSORY_ICONS = {
  'txapela-gorria': Sparkles,
  'zapi-berdea': Leaf,
  betaurrekoak: Glasses,
  'lauburu-domina': Award,
  'koroa-c1': Crown,
};

export function EuskaraAccessoryBadge({ accessory, className = '' }: { accessory: EuskaraAccessoryId; className?: string }) {
  const Icon = accessory === 'ninguno' ? Circle : ACCESSORY_ICONS[accessory];
  const name = EUSKARA_ACCESSORIES.find((item) => item.id === accessory)?.nameEu;
  return (
    <span title={name} className={`inline-flex items-center justify-center rounded-full bg-teal-100 text-teal-800 ${className}`}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{name}</span>
    </span>
  );
}

/** Historical companion IDs remain valid; Bira accompanies every learning style. */
export const EuskaraCompanionAvatar: React.FC<EuskaraCompanionAvatarProps> = ({
  mood = 'happy',
  accessory = 'ninguno',
  size = 'md',
  className = '',
}) => {
  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-teal-50/70 ${className}`}>
      <GuardianAvatar
        guardian="bira"
        mood={mood === 'celebrate' ? 'celebrate' : 'idle'}
        size={SIZES[size]}
        decorative
      />
      {accessory !== 'ninguno' && (
        <EuskaraAccessoryBadge accessory={accessory} className="absolute -bottom-1 -right-1 h-6 w-6 border-2 border-white shadow-xs" />
      )}
    </div>
  );
};
