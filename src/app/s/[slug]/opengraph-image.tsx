import { ImageResponse } from "next/og";
import { fetchSquad } from "@/lib/api";
import { palettes, ranked } from "@/lib/shareLayout";

export const alt = "Squad Wrapped card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Module-level cache so fonts are fetched once per warm instance.
let fontCache: Promise<{ name: string; data: ArrayBuffer; weight: 600 | 800 }[]> | null = null;

async function loadFont(family: string, weight: 600 | 800) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`;
  // An old Safari User-Agent makes Google Fonts serve TrueType, which Satori can render.
  const css = await fetch(cssUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
    },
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
  const fonts = await fontCache;
  return fonts.length ? fonts : undefined;
}

function FallbackCard() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://squad-wrapped.vercel.app").replace(/\/+$/, "");
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        background: "#2140F2",
        color: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        gap: 56,
        fontSize: 84,
        fontWeight: 800,
      }}
    >
      {/* Poster illustration generated with Shelled Eye.Art */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${site}/img/shelled-hero.png`} width={420} height={420} alt="" style={{ borderRadius: 28, objectFit: "cover" }} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div>Squad Wrapped</div>
        <div style={{ fontSize: 28, fontWeight: 600, marginTop: 12, color: "#DDE2FF" }}>
          Unwrap your dev squad&apos;s 2026 on GitHub
        </div>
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
  // Social networks crop portrait images. Use a separate wide composition with all members.
  const members = ranked(squad.members);
  const cols = members.length <= 4 ? 2 : members.length <= 6 ? 3 : 4;
  const rows = Math.ceil(members.length / cols);
  const width = Math.floor((1116 - 22 * (cols - 1)) / cols);
  const height = rows === 1 ? 300 : 174;
  const title = squad.squadName.toUpperCase();
  const total = squad.totalContributions.toLocaleString("en-US");
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: 1200,
        height: 630,
        flexDirection: "column",
        background: "#FF9ED8",
        color: "#121212",
        fontFamily: "Bricolage",
        fontWeight: 800,
      }}
    >
      <div
        style={{
          display: "flex",
          height: 200,
          background: "#3A36F2",
          color: "white",
          borderBottom: "5px solid #121212",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 42px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ alignSelf: "flex-start", background: "#121212", color: "#E2F21C", fontSize: 21, padding: "6px 15px" }}>
            Squad Wrapped · {squad.year}
          </span>
          <span
            style={{
              fontSize: Math.min(66, Math.floor(775 / (title.length * 0.86))),
              letterSpacing: -0.5,
              whiteSpace: "nowrap",
              textShadow: "3px 3px #121212",
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 270,
            padding: "10px 18px",
            background: "#E2F21C",
            color: "#121212",
            border: "4px solid #121212",
            boxShadow: "7px 7px #121212",
            transform: "rotate(3deg)",
          }}
        >
          <span style={{ fontSize: Math.min(58, Math.floor(302 / total.length)) }}>{total}</span>
          <span style={{ fontSize: 19 }}>contributions in {squad.year}</span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignContent: "center",
          justifyContent: "center",
          height: 430,
          gap: 22,
          padding: "0 40px",
        }}
      >
        {members.map((m, i) => {
          const [paper, accent, mat] = palettes[i % palettes.length];
          return (
            <div
              key={m.username}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width,
                height,
                background: paper,
                border: "4px solid #121212",
                boxShadow: "6px 6px #121212",
                padding: 14,
                overflow: "hidden",
                transform: "rotate(" + (i % 2 ? 1 : -1) + "deg)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: height,
                  height,
                  borderRadius: "50%",
                  right: -height * 0.42,
                  bottom: -height * 0.48,
                  background: accent,
                }}
              />
              <span style={{ fontSize: Math.min(21, Math.floor((width - 36) / ((m.username.length + 1) * 0.78))) }}>
                @{m.username}
              </span>
              <span
                style={{
                  fontSize: Math.min(43, Math.floor((width - 36) / (m.award.length * 0.76))),
                  whiteSpace: "nowrap",
                  letterSpacing: -0.5,
                }}
              >
                {m.award.toUpperCase()}
              </span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: Math.min(48, Math.floor((width - 106) / ((m.stat.display.length || 1) * 0.7))) }}>
                  {m.stat.display}
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    width: 55,
                    height: 61,
                    background: mat,
                    border: "6px solid white",
                    boxShadow: "3px 3px #121212",
                    transform: "rotate(6deg)",
                  }}
                >
                  {m.username[0].toUpperCase()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>,
    { ...size, fonts },
  );
}
