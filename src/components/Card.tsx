"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { MemberResult, SquadPayload } from "@/lib/types";

const CONFETTI_PALETTE = ["#FFD23F", "#FF4B2B", "#7FE3B8", "#FFFFFF", "#FFB3A3"];

function seeded(n: number): number {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

function splitTitle(name: string): [string, string | null] {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return [name.trim(), null];
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

function sortByRank(members: MemberResult[]): MemberResult[] {
  return [...members].sort((a, b) => {
    const ra = a.rank ?? 99;
    const rb = b.rank ?? 99;
    if (ra !== rb) return ra - rb;
    return b.contributions - a.contributions;
  });
}

export default function Card({ squad }: { squad: SquadPayload }) {
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [narrating, setNarrating] = useState(false);
  const narratorRef = useRef<HTMLAudioElement | null>(null);
  const members = useMemo(() => sortByRank(squad.members), [squad.members]);
  const [line1, line2] = splitTitle(squad.squadName);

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

  async function download() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/s/${squad.slug}/opengraph-image`);
      if (!res.ok) throw new Error("failed");
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = `squad-wrapped-${squad.slug}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
      flash("Card image saved!");
    } catch {
      window.open(`/s/${squad.slug}/opengraph-image`, "_blank", "noopener,noreferrer");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="card-page">
      <div className="confetti-wrap" aria-hidden="true">
        {confetti.map((p, i) => (
          <span key={i} className={p.cls} style={{ left: p.left, width: p.w, height: p.h, background: p.color, animationDelay: p.delay }} />
        ))}
      </div>

      <div className="card-topbar only-desktop-flex">
        <Link href="/" className="logo">
          Squad Wrapped
        </Link>
      </div>

      <div className="card-layout">
        <div style={{ position: "relative" }}>
          <svg className="card-string" viewBox="0 0 120 70" aria-hidden="true">
            <path className="sw-string" d="M60 70 C 60 40, 20 30, 40 0" fill="none" stroke="#FF4B2B" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <div className="card-tag">
            <span className="card-tag-hole" aria-hidden="true" />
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
                  <span className="card-avatar sw-chip" style={{ background: m.colors.paper, animationDelay: `${0.85 + i * 0.12}s` }}>
                    {m.username[0]?.toUpperCase()}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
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
                  </span>
                  <span className="card-handle">{m.username}</span>
                  <span className="card-sticker" style={{ background: m.colors.paper, color: m.colors.ink, transform: `rotate(${i % 2 ? 2 : -3}deg)` }}>
                    {m.award}
                  </span>
                </div>
              ))}
            </div>

            <p className="card-summary">{squad.summary}</p>
          </div>
        </div>

        <div className="card-actions">
          <button type="button" className="btn-yellow sw-press" onClick={() => void share()}>
            <span className="sw-shine" aria-hidden="true" />
            <span>Share squad link</span>
          </button>
          <button type="button" className="btn-outline sw-up" style={{ animationDelay: "1.65s" }} onClick={() => void download()} disabled={busy}>
            {busy ? "Preparing image…" : "Download card image"}
          </button>
          <button type="button" className="btn-outline sw-up" style={{ animationDelay: "1.7s" }} onClick={toggleNarrator} aria-pressed={narrating}>
            {narrating ? "❚❚ Pause narrator" : "▶ Play narrator"}
          </button>
          <audio ref={narratorRef} src="/audio/narrator.mp3" preload="none" onEnded={() => setNarrating(false)} />
          <Link href={`/s/${squad.slug}/story`} className="btn-ghost sw-up" style={{ animationDelay: "1.75s" }}>
            Watch the story again
          </Link>
          <div className="card-qr only-desktop-flex" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/qr?slug=${squad.slug}`} alt="" width={84} height={84} loading="lazy" />
            <span>Scan to open on your phone</span>
          </div>
          <p className="card-credit sw-up" style={{ animationDelay: "1.85s" }}>
            Narrator voice, story jingle, poster art &amp; QR by <a href="https://shelled.ai" target="_blank" rel="noopener noreferrer">Shelled AI</a>
          </p>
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
