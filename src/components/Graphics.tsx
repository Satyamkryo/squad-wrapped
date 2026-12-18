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
