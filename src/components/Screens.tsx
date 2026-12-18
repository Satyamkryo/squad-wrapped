import Link from "next/link";
import type { SquadPayload } from "@/lib/types";
import "./Screens.css";

const BURST_POINTS =
  "50.0,0.0 56.9,19.8 71.7,5.0 69.3,25.8 89.1,18.8 77.9,36.5 98.7,38.9 81.0,50.0 98.7,61.1 77.9,63.5 89.1,81.2 69.3,74.2 71.7,95.0 56.9,80.2 50.0,100.0 43.1,80.2 28.3,95.0 30.7,74.2 10.9,81.2 22.1,63.5 1.3,61.1 19.0,50.0 1.3,38.9 22.1,36.5 10.9,18.8 30.7,25.8 28.3,5.0 43.1,19.8";
const TWINKLE_PATH = "M20 0 C21 13 27 19 40 20 C27 21 21 27 20 40 C19 27 13 21 0 20 C13 19 19 13 20 0 Z";

export function SharedLink({ squad }: { squad: SquadPayload }) {
  return (
    <main className="shared-screen">
      <span className="shared-logo">Squad Wrapped</span>
      <span className="shared-deco shared-deco-pink" aria-hidden="true" />
      <span className="shared-deco shared-deco-lime" aria-hidden="true" />
      <div className="shared-deco shared-deco-zig" aria-hidden="true">
        <svg viewBox="0 0 240 34">
          <polyline
            points="8.0,24.5 25.2,9.5 42.5,24.5 59.7,9.5 76.9,24.5 94.2,9.5 111.4,24.5 128.6,9.5 145.8,24.5 163.1,9.5 180.3,24.5 197.5,9.5 214.8,24.5 232.0,9.5"
            fill="none"
            stroke="#E2F21C"
            strokeWidth="3"
            strokeLinejoin="miter"
          />
        </svg>
      </div>
      <svg className="shared-deco shared-deco-burst bh-spin" aria-hidden="true" viewBox="0 0 100 100">
        <polygon points={BURST_POINTS} fill="#FFFFFF" />
      </svg>
      <div className="shared-body">
        <div className="shared-art" aria-hidden="true">
          <span className="bh-grow shared-sq-pink" style={{ animationDelay: ".05s" }} />
          <span className="bh-grow shared-sq-lime" style={{ animationDelay: ".1s" }} />
          <svg className="bh-spin shared-burst" viewBox="0 0 100 100">
            <polygon points={BURST_POINTS} fill="#FFFFFF" />
          </svg>
          <span className="bh-grow shared-half" style={{ animationDelay: ".3s" }} />
          <span className="bh-grow shared-tilt" style={{ animationDelay: ".4s" }} />
          <div className="shared-zig">
            <svg viewBox="0 0 116 22">
              <polyline
                points="8.0,15.8 24.7,6.2 41.3,15.8 58.0,6.2 74.7,15.8 91.3,6.2 108.0,15.8"
                fill="none"
                stroke="#E2F21C"
                strokeWidth="3"
                strokeLinejoin="miter"
              />
            </svg>
          </div>
          <svg className="bh-tw shared-star" viewBox="0 0 40 40" style={{ animationDelay: ".2s" }}>
            <path d={TWINKLE_PATH} fill="#FFFFFF" />
          </svg>
          <div className="bh-bob shared-gift-wrap">
            <div className="bh-pop shared-gift" style={{ animationDelay: ".5s" }}>
              <div className="shared-gift-top">
                <span className="shared-ear shared-ear-l" />
                <span className="shared-ear shared-ear-r" />
                <span className="shared-lid">
                  <span className="shared-lid-rib" />
                </span>
              </div>
              <div className="shared-gift-box">
                <span className="shared-box-rib" />
                <span className="shared-box-band" />
              </div>
            </div>
          </div>
        </div>
        <h1 className="bh-up shared-title" style={{ animationDelay: ".7s" }}>
          {squad.squadName} got wrapped
        </h1>
        <div className="bh-up shared-actions" style={{ animationDelay: ".95s" }}>
          <Link href={`/s/${squad.slug}/story`} className="bh-press shared-btn shared-btn-lime">
            Unwrap the story
          </Link>
          <Link href="/" className="shared-btn shared-btn-white">
            Wrap your own squad
          </Link>
        </div>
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
