import type { WorldId } from './worldThemes';

interface WorldBackdropProps {
  world: Exclude<WorldId, 'ciencias'>;
  className?: string;
}

/**
 * Minimalist, nature-inspired geometric environmental backdrop for each world.
 * Strictly decorative (`aria-hidden`, `pointer-events-none`) with subtle opacity
 * so foreground typography and guardian art stay crisp and readable.
 */
export function WorldBackdrop({ world, className = '' }: WorldBackdropProps) {
  if (world === 'campus') {
    return (
      <svg
        viewBox="0 0 800 220"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        <path
          d="M0 190 Q140 120 290 165 T600 150 T800 175 L800 220 L0 220 Z"
          fill="currentColor"
          opacity="0.065"
        />
        <path
          d="M0 205 Q190 155 370 182 T720 168 L800 185 L800 220 L0 220 Z"
          fill="currentColor"
          opacity="0.09"
        />
        {/* Subtle stylized canopy rings */}
        <circle cx="670" cy="78" r="54" fill="currentColor" opacity="0.055" />
        <circle cx="722" cy="108" r="38" fill="currentColor" opacity="0.045" />
        <path
          d="M670 120 C670 90 688 74 708 66 M670 112 C666 90 652 78 638 72"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.14"
        />
      </svg>
    );
  }

  if (world === 'matematicas') {
    return (
      <svg
        viewBox="0 0 800 220"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        {/* Faceted mineral mountain ridges */}
        <polygon points="0,220 120,122 250,220" fill="currentColor" opacity="0.06" />
        <polygon points="150,220 330,84 505,220" fill="currentColor" opacity="0.075" />
        <polygon points="330,84 410,220 505,220" fill="currentColor" opacity="0.045" />
        <polygon points="440,220 625,68 800,204 800,220" fill="currentColor" opacity="0.08" />
        <polygon points="625,68 708,220 800,220" fill="currentColor" opacity="0.045" />
        {/* Delicate crystal lines */}
        <path
          d="M540 135 L625 68 L675 152 M330 84 L365 156"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          opacity="0.15"
        />
      </svg>
    );
  }

  if (world === 'musica') {
    return (
      <svg
        viewBox="0 0 800 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        {/* Resonant harmonic sound waves */}
        <path
          d="M0 135 C120 75 220 195 360 130 C490 70 610 185 800 112"
          stroke="currentColor"
          strokeWidth="2.2"
          fill="none"
          opacity="0.14"
        />
        <path
          d="M0 158 C140 104 240 205 390 148 C530 96 635 190 800 138"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
          opacity="0.11"
        />
        <path
          d="M0 180 C165 135 280 212 430 172 C570 132 670 198 800 162"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="none"
          opacity="0.08"
        />
        {/* Soft valley resonance arcs */}
        <circle cx="695" cy="96" r="42" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.11" />
        <circle cx="695" cy="96" r="68" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.07" />
      </svg>
    );
  }

  // euskara — El río de las palabras
  return (
    <svg
      viewBox="0 0 800 220"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Flowing river ribbons */}
      <path
        d="M0 164 C160 112 260 204 440 152 C590 108 690 176 800 134 L800 220 L0 220 Z"
        fill="currentColor"
        opacity="0.075"
      />
      <path
        d="M0 186 C185 152 315 212 510 174 C645 148 730 188 800 168 L800 220 L0 220 Z"
        fill="currentColor"
        opacity="0.09"
      />
      <path
        d="M520 96 C590 78 655 112 735 88"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.15"
      />
      <path
        d="M555 116 C618 104 676 128 748 110"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.11"
      />
    </svg>
  );
}
