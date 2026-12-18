// Logo option A "gift + commit grid" from the Logo board.
export function LogoMark({ size, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 120 130"
      style={size ? { display: "block", width: size, height: Math.round((size * 130) / 120) } : { display: "block" }}
    >
      <path d="M 60 23.0 C 41.3 23.0, 26 8.55, 38.92 6 C 49.8 4.3, 56.6 13.65, 60 23.0 Z" fill="#FF3B2F" />
      <path d="M 60 23.0 C 78.7 23.0, 94 8.55, 81.08 6 C 70.2 4.3, 63.4 13.65, 60 23.0 Z" fill="#FF3B2F" />
      <rect x="8" y="38" width="104" height="86" rx="8" fill="#121212" />
      <rect x="16" y="46" width="19" height="15" rx="3" fill="#E2F21C" />
      <rect x="39" y="46" width="19" height="15" rx="3" fill="#23B25A" />
      <rect x="62" y="46" width="19" height="15" rx="3" fill="#FF9ED8" />
      <rect x="85" y="46" width="19" height="15" rx="3" fill="#E2F21C" />
      <rect x="16" y="65" width="19" height="15" rx="3" fill="#FFFFFF" />
      <rect x="39" y="65" width="19" height="15" rx="3" fill="#23B25A" />
      <rect x="62" y="65" width="19" height="15" rx="3" fill="#E2F21C" />
      <rect x="85" y="65" width="19" height="15" rx="3" fill="#FF3B2F" />
      <rect x="16" y="84" width="19" height="15" rx="3" fill="#23B25A" />
      <rect x="39" y="84" width="19" height="15" rx="3" fill="#E2F21C" />
      <rect x="62" y="84" width="19" height="15" rx="3" fill="#FF9ED8" />
      <rect x="85" y="84" width="19" height="15" rx="3" fill="#FFFFFF" />
      <rect x="16" y="103" width="19" height="15" rx="3" fill="#E2F21C" />
      <rect x="39" y="103" width="19" height="15" rx="3" fill="#23B25A" />
      <rect x="62" y="103" width="19" height="15" rx="3" fill="#E2F21C" />
      <rect x="85" y="103" width="19" height="15" rx="3" fill="#FF9ED8" />
      <rect x="53" y="38" width="14" height="86" fill="#FF3B2F" />
      <circle cx="60" cy="37" r="6" fill="#FF3B2F" stroke="#121212" strokeWidth="3" />
    </svg>
  );
}

export function Gift() {
  return (
    <svg className="pop-gift" viewBox="0 0 120 130" aria-hidden="true">
      <g fill="currentColor">
        <circle cx="43" cy="19" r="17" />
        <circle cx="77" cy="19" r="17" />
      </g>
      <path fill="var(--gift-paper, #e2f21c)" d="M0 34h120v22H0zm6 24h108v70H6z" />
      <path fill="var(--gift-tape, #ff3b2f)" d="M51 34h18v22H51zm0 24h18v70H51zM6 81h108v17H6z" />
    </svg>
  );
}

export function Zigzag() {
  return (
    <svg className="zigzag" aria-hidden="true" viewBox="0 0 250 32">
      <rect width="250" height="32" fill="#121212" />
      <path
        d="M-2 24L12 9l14 15 14-15 14 15 14-15 14 15 14-15 14 15 14-15 14 15 14-15 14 15 14-15 14 15 14-15 14 15 14-15 14 15"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
}

export function Burst() {
  return (
    <svg className="burst" aria-hidden="true" viewBox="0 0 100 100" fill="currentColor">
      <path d="M50 0 56 26 75 7 68 32 93 25 74 44 100 50 74 56 93 75 68 68 75 93 56 74 50 100 44 74 25 93 32 68 7 75 26 56 0 50 26 44 7 25 32 32 25 7 44 26Z" />
    </svg>
  );
}

export function PrintBand() {
  return (
    <div className="print-band" aria-hidden="true">
      <Burst />
      <Zigzag />
      <Gift />
    </div>
  );
}
