import Link from "next/link";
import type { SquadPayload } from "@/lib/types";

const GIFT_LEVELS = ["#FFC400", "#FFC400", "#FFE38A", "#FFE38A", "#2140F2", "#FFFFFF"];

function seeded(n: number): number {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

function GiftArt() {
  const cells = Array.from({ length: 72 }, (_, i) => {
    const h = seeded(i * 78.233 + 5.1);
    const tw = i % 5 === 1;
    return {
      color: GIFT_LEVELS[Math.floor(h * GIFT_LEVELS.length)],
      tw,
      delay: tw ? `${(1 + (i % 9) * 0.25).toFixed(2)}s` : "0s",
    };
  });
  const sparks = [
    { left: 44, top: 20, size: 22, color: "#FFD23F", delay: "0s" },
    { left: 300, top: 40, size: 18, color: "#FFFFFF", delay: ".5s" },
    { left: 28, top: 170, size: 16, color: "#7FE3B8", delay: "1s" },
    { left: 316, top: 190, size: 24, color: "#FFD23F", delay: "1.4s" },
    { left: 96, top: 250, size: 14, color: "#FFFFFF", delay: ".8s" },
    { left: 262, top: 0, size: 14, color: "#FFB3A3", delay: "1.7s" },
  ];
  return (
    <div className="gift-stage" aria-hidden="true">
      {sparks.map((k, i) => (
        <svg key={i} className="spark" viewBox="0 0 20 20" style={{ left: k.left, top: k.top, width: k.size, height: k.size, animationDelay: k.delay }}>
          <path d="M10 0 L12.5 7.5 L20 10 L12.5 12.5 L10 20 L7.5 12.5 L0 10 L7.5 7.5 Z" fill={k.color} />
        </svg>
      ))}
      <div className="gift-art">
        <svg className="gift-bow" viewBox="0 0 120 60">
          <path d="M60 56 C 30 56, 6 40, 14 18 C 22 0, 48 20, 60 56 Z" fill="#FF4B2B" />
          <path d="M60 56 C 90 56, 114 40, 106 18 C 98 0, 72 20, 60 56 Z" fill="#FF4B2B" />
        </svg>
        <div className="gift-body">
          {cells.map((c, i) => (
            <span key={i} className={c.tw ? "sw-celltw" : ""} style={{ background: c.color, animationDelay: c.delay }} />
          ))}
        </div>
        <div className="gift-ribv" />
        <div className="gift-ribh" />
      </div>
    </div>
  );
}

export function SharedLink({ squad }: { squad: SquadPayload }) {
  return (
    <main className="screen">
      <div className="screen-head">
        <Link href="/" className="logo">
          Squad Wrapped
        </Link>
      </div>
      <div className="screen-center">
        <GiftArt />
        <div className="sw-up" style={{ animationDelay: ".7s" }}>
          <h1 className="screen-title display">{squad.squadName} got wrapped</h1>
        </div>
      </div>
      <div className="screen-actions sw-up" style={{ animationDelay: ".95s" }}>
        <Link href={`/s/${squad.slug}/story`} className="btn-yellow sw-press">
          <span className="sw-shine" aria-hidden="true" />
          <span>Unwrap the story</span>
        </Link>
        <Link href="/" className="btn-outline">
          Wrap your own squad
        </Link>
      </div>
    </main>
  );
}

const BROKEN_BITS = [
  { left: 10, top: 232, color: "#FFFFFF", rot: "-18deg", delay: ".5s" },
  { left: 34, top: 240, color: "#6F84FF", rot: "24deg", delay: ".65s" },
  { left: 214, top: 236, color: "#FFD23F", rot: "12deg", delay: ".6s" },
  { left: 236, top: 226, color: "#7FE3B8", rot: "-30deg", delay: ".75s" },
  { left: 200, top: 244, color: "#6F84FF", rot: "40deg", delay: ".85s" },
];

export function BrokenLink() {
  return (
    <main className="screen">
      <div className="screen-head">
        <Link href="/" className="logo">
          Squad Wrapped
        </Link>
      </div>
      <div className="screen-center with-art">
        <div className="art-col">
          <div className="broken-art" aria-hidden="true">
            <div className="broken-lid">
              <svg viewBox="0 0 120 60">
                <path d="M60 56 C 30 56, 6 40, 14 18 C 22 0, 48 20, 60 56 Z" fill="#FF4B2B" />
                <path d="M60 56 C 90 56, 114 40, 106 18 C 98 0, 72 20, 60 56 Z" fill="#FF4B2B" />
              </svg>
              <div className="broken-lid-bar">
                <i />
              </div>
            </div>
            <div className="broken-box">
              <div className="hole" />
              <svg className="eyes" viewBox="0 0 60 14">
                <circle cx="12" cy="7" r="5" fill="#FFFFFF" />
                <circle cx="48" cy="7" r="5" fill="#FFFFFF" />
              </svg>
              <div className="ribv" />
              <div className="ribh" />
            </div>
            {BROKEN_BITS.map((b, i) => (
              <span
                key={i}
                className="broken-bit"
                style={{ left: b.left, top: b.top, background: b.color, animationDelay: b.delay, ["--r" as string]: b.rot }}
              />
            ))}
          </div>
        </div>
        <div className="text-col">
          <div className="sw-up" style={{ animationDelay: ".6s" }}>
            <h1 className="screen-title display">Nothing to unwrap here</h1>
            <p className="screen-sub" style={{ marginTop: 10 }}>
              Check the link, or wrap a new squad.
            </p>
          </div>
        </div>
      </div>
      <div className="screen-actions sw-up" style={{ animationDelay: ".85s" }}>
        <Link href="/" className="btn-yellow sw-press">
          <span className="sw-shine" aria-hidden="true" />
          <span>Wrap your own squad</span>
        </Link>
      </div>
    </main>
  );
}
