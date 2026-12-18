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

const LOST_BURST_POINTS =
  "50.0,0.0 57.8,21.0 75.0,6.7 71.2,28.8 93.3,25.0 79.0,42.2 100.0,50.0 79.0,57.8 93.3,75.0 71.2,71.2 75.0,93.3 57.8,79.0 50.0,100.0 42.2,79.0 25.0,93.3 28.8,71.2 6.7,75.0 21.0,57.8 0.0,50.0 21.0,42.2 6.7,25.0 28.8,28.8 25.0,6.7 42.2,21.0";
const LOST_ZIG_MOBILE = "8.0,14.4 23.7,5.6 39.3,14.4 55.0,5.6 70.7,14.4 86.3,5.6 102.0,14.4";
const LOST_ZIG_DESKTOP =
  "8.0,24.5 25.4,9.5 42.9,24.5 60.3,9.5 77.7,24.5 95.1,9.5 112.6,24.5 130.0,9.5 147.4,24.5 164.9,9.5 182.3,24.5 199.7,9.5 217.1,24.5 234.6,9.5 252.0,24.5";

export function BrokenLink() {
  return (
    <main className="lost-screen">
      <span className="lost-logo">Squad Wrapped</span>
      <span className="lost-deco lost-deco-pink" aria-hidden="true" />
      <span className="lost-deco lost-deco-red" aria-hidden="true" />
      <svg className="lost-deco lost-deco-burst bh-spin" aria-hidden="true" viewBox="0 0 100 100">
        <polygon points={LOST_BURST_POINTS} fill="#E2F21C" />
      </svg>
      <svg className="lost-deco lost-deco-star bh-tw" aria-hidden="true" viewBox="0 0 40 40">
        <path d={TWINKLE_PATH} fill="#E2F21C" />
      </svg>
      <div className="lost-deco lost-deco-zig" aria-hidden="true">
        <svg viewBox="0 0 260 34">
          <polyline points={LOST_ZIG_DESKTOP} fill="none" stroke="#121212" strokeWidth="3" strokeLinejoin="miter" />
        </svg>
      </div>
      <div className="lost-body">
        <div className="lost-art" aria-hidden="true">
          <span className="lost-sq-pink" />
          <span className="lost-sq-blue" />
          <svg className="bh-spin lost-burst" viewBox="0 0 100 100">
            <polygon points={LOST_BURST_POINTS} fill="#E2F21C" />
          </svg>
          <span className="bh-grow lost-corner" style={{ animationDelay: ".2s" }} />
          <div className="lost-zig">
            <svg viewBox="0 0 110 20">
              <polyline points={LOST_ZIG_MOBILE} fill="none" stroke="#121212" strokeWidth="2" strokeLinejoin="miter" />
            </svg>
          </div>
          <div className="bh-pop lost-gift" style={{ animationDelay: ".2s" }}>
            <div className="lost-gift-top">
              <span className="lost-ear lost-ear-l" />
              <span className="lost-ear lost-ear-r" />
              <span className="lost-lid">
                <span className="lost-lid-rib" />
              </span>
              <svg className="bh-spin lost-burst-in" viewBox="0 0 100 100">
                <polygon points={LOST_BURST_POINTS} fill="#E2F21C" />
              </svg>
            </div>
            <div className="lost-gift-box">
              <span className="lost-band" />
              <svg className="bh-eye lost-eyes" viewBox="0 0 60 14">
                <circle cx="12" cy="7" r="6" fill="#FFFFFF" />
                <circle cx="48" cy="7" r="6" fill="#FFFFFF" />
              </svg>
              <span className="lost-box-rib" />
            </div>
          </div>
          <span className="bh-bit lost-bit lost-bit-1" />
          <span className="bh-bit lost-bit lost-bit-2" />
          <span className="bh-bit lost-bit lost-bit-3" />
          <span className="bh-bit lost-bit lost-bit-4" />
          <span className="bh-bit lost-bit lost-bit-5" />
        </div>
        <div className="bh-up lost-copy" style={{ animationDelay: ".6s" }}>
          <h1 className="lost-title">Nothing to unwrap here</h1>
          <p className="lost-sub">Check the link, or wrap a new squad.</p>
          <Link href="/" className="bh-press lost-btn">
            Wrap your own squad
          </Link>
        </div>
      </div>
    </main>
  );
}
