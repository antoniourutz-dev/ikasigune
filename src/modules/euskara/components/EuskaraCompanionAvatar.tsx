import React, { useState } from 'react';
import { getEuskaraCompanionById } from '../data/companions';
import type {
  EuskaraAccessoryId,
  EuskaraCompanionId,
  EuskaraCompanionMood,
} from '../types';

export interface EuskaraCompanionAvatarProps {
  companionId: EuskaraCompanionId;
  mood?: EuskaraCompanionMood;
  accessory?: EuskaraAccessoryId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<EuskaraCompanionAvatarProps['size']>, string> = {
  xs: 'h-9 w-9 rounded-xl',
  sm: 'h-12 w-12 rounded-2xl',
  md: 'h-16 w-16 rounded-2xl',
  lg: 'h-24 w-24 rounded-3xl',
  xl: 'h-32 w-32 sm:h-36 sm:w-36 rounded-3xl',
};

// Species-tuned anchor offsets (in 0..100 SVG viewBox coordinates) so accessories fit naturally
const ANCHORS: Record<
  EuskaraCompanionId,
  { hatY: number; hatScale: number; eyeY: number; eyeSpan: number }
> = {
  lur: { hatY: 0, hatScale: 1, eyeY: -3, eyeSpan: 1 },
  axeri: { hatY: 5, hatScale: 0.92, eyeY: 3.5, eyeSpan: 0.92 },
  mendi: { hatY: 2, hatScale: 0.98, eyeY: 1, eyeSpan: 0.95 },
};

export const EuskaraCompanionAvatar: React.FC<EuskaraCompanionAvatarProps> = ({
  companionId,
  mood = 'happy',
  accessory = 'ninguno',
  size = 'md',
  animated = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const companion = getEuskaraCompanionById(companionId);
  const imgSrc = mood === 'celebrate' ? companion.celebrateImg : companion.happyImg;
  const anchor = ANCHORS[companion.id];

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-emerald-200/80 bg-[#FAF8F5] shadow-xs select-none ${
        SIZE_CLASSES[size]
      } ${animated ? 'animate-bounce' : ''} ${className}`}
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt={companion.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-emerald-50 font-display text-lg font-extrabold text-emerald-800">
          {companion.name.slice(0, 2)}
        </div>
      )}

      {/* Custom SVG Basque Accessory Overlay */}
      {accessory !== 'ninguno' && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* 1. Classic Red Basque Beret (Txapela Gorria) */}
          {accessory === 'txapela-gorria' && (
            <g transform={`translate(50 ${19 + anchor.hatY}) scale(${anchor.hatScale}) translate(-50 -19)`}>
              {/* Soft shadow */}
              <ellipse cx="50" cy="24" rx="23" ry="5" fill="#1E293B" opacity="0.18" />
              {/* Main beret dome */}
              <path
                d="M23 21 C 21 10, 38 4, 54 6 C 70 8, 79 14, 75 22 C 67 25, 33 25, 23 21 Z"
                fill="#C81E1E"
                stroke="#450A0A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Subtle highlight */}
              <path
                d="M32 13 C 42 8, 56 8, 66 12"
                fill="none"
                stroke="#FCA5A5"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Classic top stem (txortena) */}
              <path
                d="M50 6 L 52 1.5"
                stroke="#450A0A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Ribbed inner band */}
              <path
                d="M27 21 C 41 24.5, 59 24.5, 73 21"
                fill="none"
                stroke="#7F1D1D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 2. Emerald Festive Crest Pin (Euskal Pin Berdea) */}
          {accessory === 'zapi-berdea' && (
            <g transform="translate(78 78)">
              <circle cx="0" cy="0" r="13" fill="#FFFFFF" opacity="0.92" />
              <circle
                cx="0"
                cy="0"
                r="10.5"
                fill="#059669"
                stroke="#064E3B"
                strokeWidth="1.8"
              />
              {/* Subtle oak leaf emblem */}
              <path
                d="M0 -6 C 4 -4, 5 1, 0 6 C -5 1, -4 -4, 0 -6 Z"
                fill="#D1FAE5"
              />
              <path
                d="M0 -4 L 0 5"
                stroke="#047857"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 3. Scholar Round Glasses (Irakurle Betaurrekoak) */}
          {accessory === 'betaurrekoak' && (
            <g transform={`translate(50 ${42 + anchor.eyeY}) scale(${anchor.eyeSpan}) translate(-50 -42)`}>
              <circle
                cx="38"
                cy="42"
                r="9.5"
                fill="#FEF3C7"
                fillOpacity="0.18"
                stroke="#292524"
                strokeWidth="2.2"
              />
              <circle
                cx="62"
                cy="42"
                r="9.5"
                fill="#FEF3C7"
                fillOpacity="0.18"
                stroke="#292524"
                strokeWidth="2.2"
              />
              <path
                d="M47.5 41.5 Q 50 39 52.5 41.5"
                fill="none"
                stroke="#292524"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M28.5 41 L 24 39.5 M 71.5 41 L 76 39.5"
                stroke="#292524"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Lens glints */}
              <path
                d="M34 38 L 36.5 36 M 58 38 L 60.5 36"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.85"
              />
            </g>
          )}

          {/* 4. Golden Basque Lauburu Medallion (Urrezko Lauburua) */}
          {accessory === 'lauburu-domina' && (
            <g transform="translate(22 79)">
              <circle cx="0" cy="0" r="13.5" fill="#FFFFFF" opacity="0.92" />
              <circle
                cx="0"
                cy="0"
                r="11"
                fill="#F59E0B"
                stroke="#78350F"
                strokeWidth="1.8"
              />
              <circle cx="0" cy="0" r="8.2" fill="#FEF3C7" opacity="0.4" />
              {/* Stylized 4-petal Basque Lauburu */}
              <g fill="#78350F">
                <path d="M0 0 C 0 -4, 4 -6.5, 5.5 -4 C 6.5 -2, 3.5 0, 0 0 Z" />
                <path d="M0 0 C 4 0, 6.5 4, 4 5.5 C 2 6.5, 0 3.5, 0 0 Z" />
                <path d="M0 0 C 0 4, -4 6.5, -5.5 4 C -6.5 2, -3.5 0, 0 0 Z" />
                <path d="M0 0 C -4 0, -6.5 -4, -4 -5.5 C -2 -6.5, 0 -3.5, 0 0 Z" />
              </g>
              <circle cx="0" cy="0" r="1.4" fill="#FDE68A" />
            </g>
          )}

          {/* 5. Golden C1 / EGA Laurel Crown (C1 Urrezko Koroa) */}
          {accessory === 'koroa-c1' && (
            <g transform={`translate(50 ${17 + anchor.hatY}) scale(${anchor.hatScale}) translate(-50 -17)`}>
              <path
                d="M31 22 L 35 10 L 44 16 L 50 7 L 56 16 L 65 10 L 69 22 Z"
                fill="#FBBF24"
                stroke="#78350F"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect
                x="31"
                y="20"
                width="38"
                height="4.5"
                rx="2"
                fill="#F59E0B"
                stroke="#78350F"
                strokeWidth="1.6"
              />
              <circle cx="50" cy="14" r="2.2" fill="#10B981" stroke="#064E3B" strokeWidth="1" />
              <circle cx="38.5" cy="17" r="1.6" fill="#EF4444" />
              <circle cx="61.5" cy="17" r="1.6" fill="#EF4444" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
};
