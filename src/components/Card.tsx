"use client";

import { LogoMark, PrintBand } from "./Graphics";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import PrintPicker from "./PrintPicker";
import { ranked } from "@/lib/shareLayout";
import { jingleEnabled, jinglePaused, playJingle, releaseJingle, setJingleEnabled } from "@/lib/jingle";
import { AGENT_URL, NEBIUS_URL, SHELLED_URL } from "@/lib/links";
import type { SquadPayload } from "@/lib/types";

const STICKERS = ["#E2F21C", "#60DF96", "#FF9ED8", "#FF685E"];
const CONFETTI_PALETTE = ["#E2F21C", "#FF3B2F", "#60DF96", "#FFFFFF", "#FF9ED8"];

function seeded(n: number): number {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

function splitTitle(name: string): [string, string | null] {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return [name.trim(), null];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

export default function Card({
  squad,
  onCreate,
  onReplay,
}: {
  squad: SquadPayload;
  onCreate?: () => void;
  /** Replay the story in place (same page, music keeps going). */
  onReplay?: () => void;
}) {
  const [toast, setToast] = useState<string | null>(null);
  const [narrating, setNarrating] = useState(false);
  const [soundOn, setSoundOn] = useState(() => jingleEnabled());
  const narratorRef = useRef<HTMLAudioElement | null>(null);
  const members = useMemo(() => ranked(squad.members), [squad.members]);
  const [line1, line2] = splitTitle(squad.squadName);

  // Keep the story jingle playing on the share card page; stop it when leaving the page.
  useEffect(() => {
    if (onCreate) return;
    if (jingleEnabled()) playJingle();
    const retry = () => {
      if (jingleEnabled() && jinglePaused()) playJingle();
    };
    window.addEventListener("pointerdown", retry);
    window.addEventListener("touchstart", retry);
    return () => {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("touchstart", retry);
      releaseJingle();
    };
  }, [onCreate]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const r = seeded(i * 63.7 + 1.9);
        return {
          left: `${Math.round(r * 96)}%`,
          w: 6 + (i % 3) * 2,
          h: 10 + (i % 4) * 3,
          color: CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
          delay: `${(0.9 + (i % 10) * 0.08 + r * 0.3).toFixed(2)}s`,
          cls: `confetti c${i % 3}`,
        };
      }),
    [],
  );

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  async function share() {
    const url = `${window.location.origin}/s/${squad.slug}`;
    const data = { title: `${squad.squadName} — Squad Wrapped ${squad.year}`, text: squad.summary, url };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash("Link copied!");
    } catch {
      flash(url);
    }
  }

  function toggleSound() {
    setSoundOn((on) => {
      const next = !on;
      setJingleEnabled(next);
      return next;
    });
  }

  function toggleNarrator() {
    const el = narratorRef.current;
    if (!el) return;
    if (narrating) {
      el.pause();
      el.currentTime = 0;
      setNarrating(false);
    } else {
      el.currentTime = 0;
      el.play()
        .then(() => setNarrating(true))
        .catch(() => setNarrating(false));
    }
  }

  return (
    <main className="card-page">
      <div className="confetti-wrap" aria-hidden="true">
        {confetti.map((p, i) => (
          <span
            key={i}
            className={p.cls}
            style={{ left: p.left, width: p.w, height: p.h, background: p.color, animationDelay: p.delay }}
          />
        ))}
      </div>

      {!onCreate && (
        <button
          type="button"
          className="story-sound card-sound"
          aria-label={soundOn ? "Mute story music" : "Play story music"}
          aria-pressed={soundOn}
          onClick={toggleSound}
        >
          <svg
            aria-hidden="true"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
            {soundOn ? <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /> : <path d="m16 10 5 5m0-5-5 5" />}
          </svg>
        </button>
      )}

      {!onCreate && (
        <div className="card-topbar only-desktop-flex">
          <Link href="/" className="logo">
            <LogoMark className="logo-mark" />
            <span className="logo-text">Squad Wrapped</span>
          </Link>
        </div>
      )}

      <div className="card-layout">
        <div style={{ position: "relative" }}>
          <div className="card-tag">
            <PrintBand />
            <div>
              <h1 className="card-title">
                <span>{line1}</span>
                {line2 && <span className="outline">{line2}</span>}
              </h1>
              <p className="card-total" style={{ marginTop: 6 }}>
                {squad.totalContributions.toLocaleString("en-US")} contributions in {squad.year}
              </p>
            </div>

            <div className="card-members">
              {members.map((m, i) => (
                <div key={m.username} className="card-row" style={{ animationDelay: `${0.7 + i * 0.12}s` }}>
                  <span
                    className="card-avatar sw-chip"
                    style={{ background: STICKERS[i % STICKERS.length], animationDelay: `${0.85 + i * 0.12}s` }}
                  >
                    {m.username[0]?.toUpperCase()}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.avatarUrl && (
                      <img
                        src={m.avatarUrl}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        style={{ position: "absolute", inset: 0, borderRadius: "50%" }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </span>
                  <span className="card-handle">{m.username}</span>
                  <span
                    className="card-sticker"
                    style={{
                      background: STICKERS[i % STICKERS.length],
                      color: "#121212",
                      transform: `rotate(${i % 2 ? 2 : -3}deg)`,
                    }}
                  >
                    {m.award}
                  </span>
                </div>
              ))}
            </div>

            <p className="card-summary">{squad.summary}</p>
          </div>
        </div>

        <div className="card-actions">
          {onCreate ? (
            <>
              <button className="btn-yellow" onClick={onCreate}>
                Wrap my own squad →
              </button>
              <PrintPicker squad={squad} members={members} />
            </>
          ) : (
            <>
              <button type="button" className="btn-yellow sw-press" onClick={() => void share()}>
                <span className="sw-shine" aria-hidden="true" />
                <span>Share squad link</span>
              </button>
              <PrintPicker squad={squad} members={members} />
              <button
                type="button"
                className="btn-outline sw-up"
                style={{ animationDelay: "1.7s" }}
                onClick={toggleNarrator}
                aria-pressed={narrating}
              >
                {narrating ? "❚❚ Pause narrator" : "▶ Play narrator"}
              </button>
              <audio ref={narratorRef} src="/audio/narrator.mp3" preload="none" onEnded={() => setNarrating(false)} />
              <Link
                href={`/s/${squad.slug}/story`}
                className="btn-ghost sw-up"
                style={{ animationDelay: "1.75s" }}
                onClick={(e) => {
                  // Only a plain left click replays in place; modified clicks keep opening a new tab/window.
                  if (!onReplay || e.defaultPrevented || e.button !== 0) return;
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onReplay();
                }}
              >
                Watch the story again
              </Link>
              <div className="card-qr only-desktop-flex" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/qr?slug=${squad.slug}`} alt="" width={84} height={84} loading="lazy" />
                <span>Scan to open on your phone</span>
              </div>
              <p className="card-credit sw-up" style={{ animationDelay: "1.85s" }}>
                AI lines by{" "}
                <a href={NEBIUS_URL} target="_blank" rel="noopener noreferrer">
                  Nebius Token Factory
                </a>
                <br />
                Narrator voice, story jingle, link-preview art &amp; QR by{" "}
                <a href={SHELLED_URL} target="_blank" rel="noopener noreferrer">
                  Shelled AI
                </a>
              </p>
              <p className="card-make sw-up" style={{ animationDelay: "1.95s" }}>
                Make your own: <Link href="/">on the site</Link> or with{" "}
                <a href={AGENT_URL} target="_blank" rel="noopener noreferrer">
                  our ASI:One agent
                </a>
              </p>
            </>
          )}
        </div>
      </div>

      {toast && (
        <div className="card-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </main>
  );
}
