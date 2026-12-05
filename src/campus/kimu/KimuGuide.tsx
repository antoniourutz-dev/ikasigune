import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen, FlaskConical, Music } from 'lucide-react';
import type { CampusLanguage } from '../i18n';
import {
  getKimuAssetPath,
  KIMU_MOOD_META,
  KIMU_MOODS,
  KIMU_MODULE_META,
  type KimuModuleId,
  type KimuMood,
} from './kimuConfig';

export interface KimuGuideProps {
  /** Short headline displayed beside Kimu */
  title: string;
  /** Brief supportive or contextual message */
  message: string;
  /** Emotional expression variant (defaults to 'neutral') */
  mood?: KimuMood;
  /** Optional subject module accent & badge (defaults to 'campus') */
  moduleId?: KimuModuleId;
  /** UI language for accessible alt text and labels (defaults to 'es') */
  language?: CampusLanguage;
  /** Compact density for nested headers or secondary placements */
  compact?: boolean;
  /** Optional action button or link rendered alongside the message */
  action?: ReactNode;
  /** Extra container classes */
  className?: string;
}

function ModuleCornerBadge({ moduleId }: { moduleId: KimuModuleId }) {
  if (moduleId === 'campus') return null;

  const meta = KIMU_MODULE_META[moduleId];

  return (
    <span
      aria-hidden="true"
      className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-lg border-2 border-white shadow-xs dark:border-slate-900 ${meta.badgeBgClass}`}
    >
      {moduleId === 'matematicas' && (
        <span className="font-mono text-[10px] font-extrabold leading-none tracking-tighter">
          +=
        </span>
      )}
      {moduleId === 'musica' && <Music className="h-3 w-3" strokeWidth={2.5} />}
      {moduleId === 'euskara' && <BookOpen className="h-3 w-3" strokeWidth={2.4} />}
      {moduleId === 'ciencias' && <FlaskConical className="h-3 w-3" strokeWidth={2.4} />}
    </span>
  );
}

/**
 * Resilient inline fallback rendered only if an asset file in `/public/mascot/`
 * fails to load (e.g., while swapping SVG placeholders for final PNG assets).
 */
function KimuFallbackArtwork({ mood }: { mood: KimuMood }) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-hidden="true"
      className="h-full w-full p-1"
    >
      <ellipse cx="60" cy="108" rx="34" ry="6" fill="#C7E8DE" />
      <path d="M58 34 L58 22 C58 19 62 19 62 22 L62 34 Z" fill="#2F9A7C" />
      <path d="M60 24 C50 10 38 14 40 23 C43 31 54 30 60 24 Z" fill="#45B897" />
      <path d="M60 23 C68 7 82 10 80 20 C77 28 66 29 60 23 Z" fill="#52C5A4" />
      <circle cx="60" cy="68" r="36" fill="#F5F3EE" stroke="#E4E0D8" strokeWidth="1.5" />
      <rect
        x="34"
        y="52"
        width="52"
        height="31"
        rx="15.5"
        fill="#253244"
        transform={mood === 'thinking' ? 'rotate(-7 60 67)' : undefined}
      />
      {mood === 'happy' ? (
        <>
          <path d="M44 70 C45 64 52 64 53 70" fill="none" stroke="#F8F7F4" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M67 70 C68 64 75 64 76 70" fill="none" stroke="#F8F7F4" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : mood === 'encourage' ? (
        <>
          <path d="M44 71 L49 64 L54 71" fill="none" stroke="#F8F7F4" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M66 71 L71 64 L76 71" fill="none" stroke="#F8F7F4" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <rect x="46" y="61" width="6" height="12" rx="3" fill="#F8F7F4" />
          <rect x="68" y="61" width="6" height="12" rx="3" fill="#F8F7F4" />
        </>
      )}
    </svg>
  );
}

export function KimuGuide({
  title,
  message,
  mood = 'neutral',
  moduleId = 'campus',
  language = 'es',
  compact = false,
  action,
  className = '',
}: KimuGuideProps) {
  const safeMood: KimuMood = KIMU_MOODS.includes(mood) ? mood : 'neutral';
  const moodMeta = KIMU_MOOD_META[safeMood];
  const moduleMeta = KIMU_MODULE_META[moduleId] ?? KIMU_MODULE_META.campus;
  const assetSrc = getKimuAssetPath(safeMood);

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [assetSrc]);

  const moduleLabel = moduleMeta.label[language] ?? moduleMeta.label.es;
  const moodLabel = moodMeta.label[language] ?? moodMeta.label.es;
  const altText = moodMeta.alt[language] ?? moodMeta.alt.es;

  return (
    <aside
      aria-label={`Kimu · ${moduleLabel}`}
      data-testid={`kimu-guide-${moduleId}`}
      data-kimu-mood={safeMood}
      className={`relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {/* Subtle chromatic module indicator along left edge */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1.5 ${moduleMeta.accentStripClass}`}
      />

      <div
        className={`flex flex-col gap-4 pl-5 pr-5 sm:flex-row sm:items-center sm:justify-between ${
          compact ? 'py-3.5 sm:pl-6 sm:pr-5' : 'py-4 sm:py-5 sm:pl-7 sm:pr-6'
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          {/* Kimu Portrait Medallion */}
          <div
            className={`relative shrink-0 rounded-2xl border ${moduleMeta.avatarRingClass} ${
              compact ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-16 w-16 sm:h-[74px] sm:w-[74px]'
            }`}
          >
            {!imgError ? (
              <img
                src={assetSrc}
                alt={altText}
                loading="lazy"
                decoding="async"
                onError={() => setImgError(true)}
                className="h-full w-full select-none object-contain p-1"
              />
            ) : (
              <KimuFallbackArtwork mood={safeMood} />
            )}
            <ModuleCornerBadge moduleId={moduleId} />
          </div>

          {/* Copy Block */}
          <div className="min-w-0 space-y-1">
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold leading-none">
              <span className={moduleMeta.accentTextClass}>Kimu</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-300">{moduleLabel}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="font-medium text-slate-500 dark:text-slate-400">{moodLabel}</span>
            </p>

            <h2
              className={`font-display font-bold tracking-tight text-slate-950 dark:text-white ${
                compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
              }`}
            >
              {title}
            </h2>

            <p
              className={`leading-relaxed text-slate-600 dark:text-slate-300 ${
                compact ? 'text-xs sm:text-sm' : 'text-sm'
              }`}
            >
              {message}
            </p>
          </div>
        </div>

        {action && <div className="shrink-0 sm:pl-2">{action}</div>}
      </div>
    </aside>
  );
}
