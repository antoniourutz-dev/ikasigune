import { useState } from 'react';
import { GUARDIANS, type GuardianId, type GuardianMood } from './guardianCatalog';

interface GuardianAvatarProps {
  guardian: GuardianId;
  size?: number;
  mood?: GuardianMood;
  className?: string;
  decorative?: boolean;
  eager?: boolean;
}

/** Keep the artwork intact: no cropping, automatic speech or looping animation. */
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
        <img
          src={character.image}
          alt={decorative ? '' : character.name}
          width={size}
          height={size}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
          draggable={false}
          onError={() => setFailedImage(character.image)}
          className="h-full w-full select-none object-contain"
        />
      )}
    </span>
  );
}
