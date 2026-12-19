import { ImageResponse } from "next/og";
import { getFonts } from "@/lib/ogFonts";

const homeOgSize = { width: 1200, height: 630 };

const LIME = "#E2F21C";
const COBALT = "#3A36F2";
const CANDY = "#FF9ED8";
const TOMATO = "#FF3B2F";
const GRASS = "#23B25A";
const BLACK = "#121212";

function Pill({ label, bg, fg, dot }: { label: string; bg: string; fg: string; dot: "circle" | "square" | "triangle" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: 48,
        padding: "0 20px",
        border: `3px solid ${BLACK}`,
        borderRadius: 24,
        background: bg,
        color: fg,
        fontFamily: "Outfit",
        fontWeight: 900,
        fontSize: 22,
      }}
    >
      {dot === "triangle" ? (
        <svg width="16" height="14" viewBox="0 0 16 14">
          <polygon points="8,0 16,14 0,14" fill={fg} />
        </svg>
      ) : (
        <div style={{ width: 14, height: 14, background: fg, borderRadius: dot === "circle" ? 7 : 0 }} />
      )}
      {label}
    </div>
  );
}

/** Link preview for the home page, in the landing poster style (lime, cobalt, candy, Rammetto + Shrikhand). */
export async function homeOgImage() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://squad-wrapped.vercel.app").replace(/\/+$/, "");
  const fonts = await getFonts([
    ["Rammetto One", 400],
    ["Shrikhand", 400],
    ["Outfit", 900],
    ["Outfit", 600],
  ]);
  // Fall back to Satori's default font (bold) if Google Fonts is unreachable.
  const display = fonts ? { fontFamily: "Rammetto One", fontWeight: 400 } : { fontWeight: 900 };
  const script = fonts ? { fontFamily: "Shrikhand", fontWeight: 400 } : { fontWeight: 900 };

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: 1200,
        height: 630,
        background: LIME,
        color: BLACK,
        fontFamily: "Outfit",
        overflow: "hidden",
      }}
    >
      {/* Poster shapes, as on the landing page */}
      <div style={{ position: "absolute", right: -120, top: -170, width: 520, height: 520, borderRadius: 260, background: COBALT }} />
      <div style={{ position: "absolute", right: -90, bottom: -210, width: 470, height: 470, borderRadius: 235, background: CANDY }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 170, height: 64, background: TOMATO }} />
      <svg style={{ position: "absolute", left: 70, bottom: 84 }} width="290" height="30" viewBox="0 0 290 30">
        <rect width="290" height="30" fill={BLACK} />
        <polyline
          points="8,21.6 25.1,8.4 42.2,21.6 59.4,8.4 76.5,21.6 93.6,8.4 110.8,21.6 127.9,8.4 145,21.6 162.1,8.4 179.2,21.6 196.4,8.4 213.5,21.6 230.6,8.4 247.8,21.6 264.9,8.4 282,21.6"
          fill="none"
          stroke={LIME}
          strokeWidth="3"
        />
      </svg>

      {/* Copy */}
      <div style={{ display: "flex", flexDirection: "column", padding: "50px 0 0 70px", width: 740 }}>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            background: BLACK,
            color: LIME,
            fontWeight: 900,
            fontSize: 22,
            padding: "7px 16px",
            letterSpacing: 1,
          }}
        >
          SQUAD WRAPPED · 2026
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 22, lineHeight: 1.02 }}>
          <span style={{ ...display, fontSize: 80, letterSpacing: -2, whiteSpace: "nowrap" }}>Your squad,</span>
          <span style={{ ...script, fontSize: 96, color: COBALT, marginTop: 2 }}>
            wrapped.
          </span>
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 28, fontWeight: 600, lineHeight: 1.3, maxWidth: 580 }}>
          Unwrap your squad’s 2026 on GitHub with personal awards and a shareable story.
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
          <Pill label="Night Owl" bg={BLACK} fg={LIME} dot="circle" />
          <Pill label="The Reviewer" bg={TOMATO} fg={BLACK} dot="square" />
          <Pill label="Streak Lord" bg={GRASS} fg={BLACK} dot="triangle" />
        </div>
      </div>

      {/* Poster illustration generated with Shelled Eye.Art */}
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 140,
          display: "flex",
          border: `6px solid ${BLACK}`,
          borderRadius: 30,
          boxShadow: `12px 12px 0 ${BLACK}`,
          transform: "rotate(3deg)",
          overflow: "hidden",
          background: "#fff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${site}/img/shelled-hero.png`} width={320} height={320} alt="" style={{ objectFit: "cover" }} />
      </div>
    </div>,
    { ...homeOgSize, fonts },
  );
}
