import { useId } from "react";

/**
 * Wynnsea camera logo: an outline camera whose base line sweeps out to the
 * right and underlines the "Wynnsea" wordmark. Uses `currentColor`, so tint it with a text colour.
 */
export function WynnseaLogo({
  className,
  showWordmark = true,
  title = "Wynnsea",
}: {
  className?: string;
  showWordmark?: boolean;
  title?: string;
}) {
  const fadeId = useId();
  const width = showWordmark ? 432 : 170;

  return (
    <svg
      viewBox={`0 0 ${width} 150`}
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={fadeId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="1" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Camera body: top edge with the viewfinder hump, open on the right */}
      <path
        d="M152 46 H130 L118 24 H62 L50 46 H30 Q14 46 14 62 V116 Q14 134 34 134"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M66 33 H114" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      {/* Flash / viewfinder window */}
      <rect x="26" y="58" width="18" height="10" rx="4" fill="none" stroke="currentColor" strokeWidth="3.5" />

      {/* Lens */}
      <circle cx="90" cy="92" r="38" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="90" cy="92" r="30" fill="currentColor" />
      <circle cx="94" cy="88" r="21" fill="#ffffff" />
      <circle cx="94" cy="88" r="11" fill="currentColor" />
      <circle cx="90" cy="84" r="3.5" fill="#ffffff" />
      <path d="M64 100 A30 30 0 0 0 98 121" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />

      {/* Base line sweeping to the right, fading out */}
      <path d={`M30 129 L${width - 6} 133 L${width - 6} 134 L30 140 Z`} fill={`url(#${fadeId})`} />

      {showWordmark && (
        <text
          x="166"
          y="116"
          fill="currentColor"
          fontSize="60"
          textLength="252"
          lengthAdjust="spacingAndGlyphs"
          style={{ fontFamily: "var(--font-young-serif), Georgia, serif" }}
        >
          Wynnsea
        </text>
      )}
    </svg>
  );
}
