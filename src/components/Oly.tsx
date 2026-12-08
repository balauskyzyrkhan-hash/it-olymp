import clsx from 'clsx';
import type { ReactNode } from 'react';

/** OLY — the IT OLYMP owl mascot (original artwork, pure SVG). */
export function Oly({ size = 120, mood = 'happy', className, animate = true }:
  { size?: number; mood?: 'happy' | 'thinking' | 'celebrate'; className?: string; animate?: boolean }) {
  const up = mood === 'celebrate';
  return (
    <svg viewBox="0 0 200 210" width={size} height={size * 1.05} className={clsx(animate && 'oly-bob', className)} role="img" aria-label="OLY">
      {up && (
        <g className="oly-confetti">
          <rect x="18" y="40" width="10" height="5" rx="2" fill="#FFB84D" transform="rotate(-20 23 42)" />
          <rect x="170" y="30" width="10" height="5" rx="2" fill="#48C9B0" transform="rotate(25 175 32)" />
          <circle cx="30" cy="80" r="4" fill="#FF8295" />
          <circle cx="172" cy="78" r="4" fill="#62B9F4" />
          <rect x="155" y="8" width="8" height="4" rx="2" fill="#FF8295" />
        </g>
      )}
      {/* wings */}
      <g fill="#5B3FC4">
        {up ? (
          <>
            <path d="M48 120 C20 100 18 70 30 58 C40 80 52 92 62 100 Z" />
            <path d="M152 120 C180 100 182 70 170 58 C160 80 148 92 138 100 Z" />
          </>
        ) : (
          <>
            <path d="M46 105 C28 125 30 160 52 175 C56 150 58 128 62 112 Z" />
            <path d="M154 105 C172 125 170 160 148 175 C144 150 142 128 138 112 Z" />
          </>
        )}
      </g>
      {/* body */}
      <ellipse cx="100" cy="130" rx="58" ry="66" fill="#7558DB" />
      <ellipse cx="100" cy="148" rx="38" ry="44" fill="#F3EFFF" />
      <path d="M84 140 q8 6 16 0 q8 6 16 0 M84 156 q8 6 16 0 q8 6 16 0" stroke="#C9BDF5" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* ear tufts */}
      <path d="M52 82 L60 52 L78 74 Z" fill="#7558DB" />
      <path d="M148 82 L140 52 L122 74 Z" fill="#7558DB" />
      {/* eyes */}
      <circle cx="76" cy="104" r="22" fill="#fff" />
      <circle cx="124" cy="104" r="22" fill="#fff" />
      <g className="oly-eyes">
        <circle cx={mood === 'thinking' ? 80 : 78} cy={mood === 'thinking' ? 97 : 106} r="9" fill="#292640" />
        <circle cx={mood === 'thinking' ? 128 : 122} cy={mood === 'thinking' ? 97 : 106} r="9" fill="#292640" />
        <circle cx={mood === 'thinking' ? 83 : 81} cy={mood === 'thinking' ? 94 : 103} r="3" fill="#fff" />
        <circle cx={mood === 'thinking' ? 131 : 125} cy={mood === 'thinking' ? 94 : 103} r="3" fill="#fff" />
      </g>
      {/* graduation glasses */}
      <g fill="none" stroke="#292640" strokeWidth="5">
        <circle cx="76" cy="104" r="24" />
        <circle cx="124" cy="104" r="24" />
        <path d="M100 102 q0 -6 0 0" />
        <path d="M98 104 h4" strokeLinecap="round" />
      </g>
      {/* beak */}
      <path d="M92 124 L108 124 L100 138 Z" fill="#FFB84D" />
      {mood !== 'thinking' && <path d="M88 142 q12 10 24 0" stroke="#5B3FC4" strokeWidth="0" fill="none" />}
      {/* feet */}
      <g fill="#FFB84D">
        <ellipse cx="82" cy="195" rx="12" ry="6" />
        <ellipse cx="118" cy="195" rx="12" ry="6" />
      </g>
      {/* graduation cap */}
      <path d="M58 62 L100 44 L142 62 L100 80 Z" fill="#292640" />
      <path d="M74 68 v14 q26 12 52 0 v-14 L100 80 Z" fill="#3A3558" />
      <path d="M100 62 L140 66 v22" stroke="#FFB84D" strokeWidth="3" fill="none" />
      <circle cx="140" cy="92" r="5" fill="#FFB84D" />
    </svg>
  );
}

/** OLY with a speech bubble */
export function OlySays({ children, mood = 'happy', size = 88, className }: { children: ReactNode; mood?: 'happy' | 'thinking' | 'celebrate'; size?: number; className?: string }) {
  return (
    <div className={clsx('flex items-end gap-3', className)}>
      <Oly size={size} mood={mood} className="shrink-0" />
      <div className="relative mb-6 rounded-3xl rounded-bl-md bg-white px-5 py-4 text-ink shadow-soft">
        {children}
      </div>
    </div>
  );
}
