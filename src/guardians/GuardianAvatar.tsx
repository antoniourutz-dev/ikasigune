import { useState } from 'react';
import { GUARDIANS, GUARDIAN_POSES, GUARDIAN_POSE_CELL, type GuardianId, type GuardianMood } from './guardianCatalog';

interface GuardianAvatarProps {
  guardian: GuardianId;
  size?: number;
  mood?: GuardianMood;
  className?: string;
  decorative?: boolean;
  eager?: boolean;
}

/** Isolate a complete pose; gestures play once and respect reduced motion. */
export function GuardianAvatar({
  guardian,
  size = 96,
  mood = 'idle',
  className = '',
  decorative = true,
  eager = false,
}: GuardianAvatarProps) {
  const character = GUARDIANS[guardian];
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const poseImage = mood === 'idle' ? character.image : GUARDIAN_POSES[guardian];
  const image = failedImage === poseImage ? character.image : poseImage;
  const isPose = image !== character.image;
  const poseCell = mood === 'idle' ? 0 : GUARDIAN_POSE_CELL[mood];

  return (
    <span
      className={`guardian-avatar inline-flex shrink-0 items-center justify-center align-middle ${className}`}
      style={{ width: size, aspectRatio: '1 / 1', maxWidth: '100%' }}
      data-guardian={guardian}
      data-mood={mood}
      aria-hidden={decorative || undefined}
    >
      {failedImage === character.image ? (
        <span className={`flex h-full w-full items-center justify-center rounded-full text-xs font-semibold ${character.surface} ${character.ink}`}>
          {character.name}
        </span>
      ) : (
        <span key={mood} className="guardian-gesture relative block h-full w-full" data-mood={mood}>
        <span className="relative block h-full w-full overflow-hidden">
        <img
          src={image}
          alt={decorative ? '' : character.name}
          width={size}
          height={size}
          loading={eager || isPose ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
          draggable={false}
          onError={() => setFailedImage(image)}
          className={isPose ? 'absolute top-0 h-full select-none' : 'h-full w-full select-none object-contain'}
          style={isPose ? { width: '300%', maxWidth: 'none', left: `${-100 * poseCell}%` } : undefined}
        />
        </span>
        </span>
      )}
    </span>
  );
}
