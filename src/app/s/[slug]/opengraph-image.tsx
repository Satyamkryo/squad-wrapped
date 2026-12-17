import { ImageResponse } from "next/og";
import { fetchSquad } from "@/lib/api";
import type { MemberResult } from "@/lib/types";

export const alt = "Squad Wrapped card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CELL_LEVELS = ["#1A33D1", "#1A33D1", "#3B57FF", "#3B57FF", "#6F84FF", "#FFD23F", "#FFFFFF"];

function seeded(n: number): number {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

// Module-level cache so fonts are fetched once per warm instance.
let fontCache: Promise<{ name: string; data: ArrayBuffer; weight: 600 | 800 }[]> | null = null;

async function loadFont(family: string, weight: 600 | 800) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`;
  // An old Safari User-Agent makes Google Fonts serve TrueType, which Satori can render.
  const css = await fetch(cssUrl, {
    headers: { "User-Agent": "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1" },
  }).then((r) => r.text());
  const m = /src:\s*url\(([^)]+)\)/.exec(css);
  if (!m) throw new Error("font url not found");
  const data = await fetch(m[1]).then((r) => r.arrayBuffer());
  return { name: "Bricolage", data, weight };
}

async function getFonts() {
  if (!fontCache) {
    fontCache = Promise.all([loadFont("Bricolage Grotesque", 800), loadFont("Bricolage Grotesque", 600)]).catch(() => []);
  }
  return fontCache;
}

function awardFontSize(award: string): number {
  const n = award.length;
  if (n > 16) return 20;
  if (n > 12) return 24;
  if (n > 9) return 30;
  if (n > 6) return 38;
  return 52;
}

function FallbackCard() {
  const cells = Array.from({ length: 360 }, (_, i) => CELL_LEVELS[Math.floor(seeded(i * 12.9898 + 9.1) * CELL_LEVELS.length)]);
  return (
    <div style={{ width: 1200, height: 630, display: "flex", background: "#2140F2", color: "#FFFFFF", alignItems: "center", justifyContent: "center", fontSize: 84, fontWeight: 800 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
          {cells.slice(0, 60).map((c, i) => (
            <div key={i} style={{ width: 16, height: 16, borderRadius: 4, background: c }} />
          ))}
        </div>
        <div>Squad Wrapped</div>
        <div style={{ fontSize: 28, fontWeight: 600, marginTop: 12, color: "#DDE2FF" }}>Unwrap your dev squad&apos;s 2026 on GitHub</div>
      </div>
    </div>
  );
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const squad = await fetchSquad(slug);
  if (!squad) {
    const fonts = await getFonts();
    return new ImageResponse(<FallbackCard />, { ...size, fonts });
  }

  const fonts = await getFonts();
  const cells = Array.from({ length: 360 }, (_, i) => CELL_LEVELS[Math.floor(seeded(i * 12.9898 + 9.1) * CELL_LEVELS.length)]);
  const members: (MemberResult & { rank?: number })[] = [...squad.members].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99) || b.contributions - a.contributions);
  const name = squad.squadName.toUpperCase();
  const words = name.split(/\s+/).filter(Boolean);
  const longestWord = Math.max(...words.map((w) => w.length), 1);
  const nameSize = Math.max(22, Math.min(46, Math.floor(250 / (longestWord * 0.64))));
  // Greedy word wrap sized to the 250px text column so nothing clips.
  const nameLines: string[] = [];
  for (const w of words) {
    const cur = nameLines[nameLines.length - 1];
    if (cur && (cur.length + 1 + w.length) * 0.64 * nameSize <= 250) nameLines[nameLines.length - 1] = `${cur} ${w}`;
    else nameLines.push(w);
  }
  const total = squad.totalContributions.toLocaleString("en-US");

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, background: "#FFFFFF", color: "#0B1B66", fontFamily: "Bricolage", display: "flex", overflow: "hidden" }}>
        {/* Left: blue contribution art */}
        <div style={{ position: "relative", width: 560, height: 630, background: "#2140F2", overflow: "hidden", display: "flex", flex: "none" }}>
          <div style={{ position: "absolute", left: 14, top: 14, right: 14, display: "flex", flexWrap: "wrap", gap: 6, width: 532 }}>
            {cells.map((c, i) => (
              <div key={i} style={{ width: 23, height: 23, borderRadius: 5, background: c }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: 400, top: 0, bottom: 0, width: 54, background: "#FF4B2B" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 54, background: "#FF4B2B" }} />
          <div
            style={{
              position: "absolute",
              left: 56,
              top: 150,
              width: 390,
              height: 220,
              transform: "rotate(-6deg)",
              display: "flex",
              alignItems: "center",
              paddingLeft: 92,
              paddingRight: 24,
            }}
          >
            <svg viewBox="0 0 390 220" width="390" height="220" style={{ position: "absolute", left: 0, top: 0 }}>
              <polygon points="55,0 390,0 390,220 55,220 0,110" fill="#FFD23F" />
              <circle cx="48" cy="110" r="12" fill="#2140F2" />
            </svg>
            <div style={{ position: "relative", display: "flex", flexDirection: "column", fontSize: nameSize, fontWeight: 800, lineHeight: 0.9, letterSpacing: -2, color: "#0B1B66" }}>
              {nameLines.slice(0, 3).map((l, i) => (
                <span key={i}>{l}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: stats + member tiles */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24, padding: "40px 56px", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
            <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 0.84, letterSpacing: -5, color: "#2140F2", display: "flex" }}>{total}</div>
            <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.05, letterSpacing: 1, display: "flex", flexDirection: "column", marginBottom: 4 }}>
              <span>CONTRIBUTIONS</span>
              <span>IN {squad.year}</span>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            {members.slice(0, 4).map((m, i) => (
              <div
                key={m.username}
                style={{
                  position: "relative",
                  width: 246,
                  height: 150,
                  padding: "16px 18px",
                  borderRadius: 18,
                  background: m.colors.paper,
                  color: m.colors.ink,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                  transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>@{m.username}</span>
                  <span style={{ width: 34, height: 34, borderRadius: 17, background: "#0B1B66", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 800 }}>
                    {m.rank ?? i + 1}
                  </span>
                </div>
                <span style={{ fontSize: awardFontSize(m.award), fontWeight: 800, lineHeight: 0.9, letterSpacing: -1.5, textTransform: "uppercase", whiteSpace: "nowrap" }}>{m.award}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
