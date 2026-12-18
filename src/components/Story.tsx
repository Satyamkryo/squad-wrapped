"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MemberResult, SquadPayload } from "@/lib/types";

function seeded(n: number): number {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

const PALETTE = ["#FFD23F", "#FF4B2B", "#7FE3B8", "#2140F2", "#0B1B66", "#FFB3A3"];
const FLOAT_PALETTE = ["#4A63FF", "#FFD23F", "#7FE3B8", "#FF4B2B", "#FFFFFF", "#1A33D1"];

function paperLevels(paper: string): string[] {
  switch (paper) {
    case "#FFD23F":
      return ["#FFC400", "#FFC400", "#FFE38A", "#FFE38A", "#FFF3C4", "#2140F2"];
    case "#7FE3B8":
      return ["#5BD3A1", "#5BD3A1", "#B3F0D4", "#B3F0D4", "#0B1B66", "#FFFFFF"];
    case "#FF4B2B":
      return ["#FF6E52", "#FF6E52", "#FF9A85", "#FF9A85", "#FFD23F", "#FFFFFF"];
    case "#2140F2":
      return ["#1A33D1", "#1A33D1", "#3B57FF", "#3B57FF", "#FFD23F", "#FFFFFF"];
    case "#EEF1FF":
      return ["#E3E7FF", "#E3E7FF", "#E3E7FF", "#E3E7FF", "#E3E7FF", "#C9CFF2"];
    default:
      return ["#E3E7FF", "#E3E7FF", "#FFFFFF", "#FFFFFF", paper, "#C9CFF2"];
  }
}

function markerColor(paper: string): string {
  return paper === "#EEF1FF" ? "#C9CFF2" : paper;
}

function AwardSlide({ m, idx }: { m: MemberResult; idx: number }) {
  const [shown, setShown] = useState(0);
  const reduceRef = useRef(false);

  useEffect(() => {
    reduceRef.current = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceRef.current) {
      setShown(m.stat.value);
      return;
    }
    setShown(0);
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    timer = setTimeout(() => {
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / 1100);
        const e = 1 - Math.pow(1 - t, 3);
        setShown(m.stat.value * e);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, 950);
    return () => {
      if (timer) clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [m.stat.value, idx]);

  const value = Number.isInteger(m.stat.value) ? Math.round(shown) : Math.round(shown * 10) / 10;
  const display = (Number.isInteger(m.stat.value) ? value.toLocaleString("en-US") : value.toFixed(1)) + m.stat.suffix;
  const levels = paperLevels(m.colors.paper);
  const cells = Array.from({ length: 150 }, (_, i) => {
    const h = seeded((i + idx * 211) * 12.9898 + 1.3);
    const d = 0.3 + (i % 15) * 0.02 + Math.floor(i / 15) * 0.035;
    const tw = i % 7 === 3;
    return { color: levels[Math.floor(h * levels.length)], tw, delay: tw ? `${d.toFixed(2)}s, ${(1.6 + (i % 11) * 0.18).toFixed(2)}s` : `${d.toFixed(2)}s` };
  });
  const confetti = Array.from({ length: 26 }, (_, i) => {
    const r = seeded((i + idx * 31) * 91.17 + 0.7);
    return {
      left: `${Math.round(r * 96)}%`,
      w: 6 + (i % 3) * 2,
      h: 10 + (i % 4) * 3,
      color: PALETTE[i % PALETTE.length],
      delay: `${(0.75 + (i % 9) * 0.07 + r * 0.25).toFixed(2)}s`,
      cls: `confetti c${i % 3}`,
    };
  });

  return (
    <>
      <div className="award-slide">
        <div className="award-art" aria-hidden="true">
          <div className="award-paper" style={{ background: m.colors.paper }}>
            <div className="award-cells">
              {cells.map((c, i) => (
                <span
                  key={i}
                  className={c.tw ? "sw-celltw" : "sw-cell"}
                  style={{ background: c.color, animationDelay: c.delay }}
                />
              ))}
            </div>
            <div className="award-ribbon" style={{ background: m.colors.ribbon }} />
            <svg className="award-tear" viewBox="0 0 375 22" preserveAspectRatio="none">
              <polygon
                points="0,22 0,8 18,18 36,6 55,17 74,4 92,16 111,7 130,18 149,5 168,16 187,8 206,19 225,6 244,15 262,4 281,17 300,7 319,18 338,6 356,15 375,8 375,22"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <span className="award-avatar award-avatar" style={{ borderColor: m.colors.ribbon }}>
            {m.username[0]?.toUpperCase()}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.avatarUrl}
              alt=""
              loading="eager"
              referrerPolicy="no-referrer"
              style={{ position: "absolute", inset: 0 }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </span>
        </div>

        <div className="award-body">
          <p className="award-handle rise" style={{ animationDelay: ".6s" }}>
            {m.username} unwrapped
          </p>
          <h1 className="award-title pop" style={{ animationDelay: ".72s" }}>
            <span className="award-title-breath">{m.award}</span>
          </h1>
          <p className="award-stat rise" style={{ animationDelay: ".95s" }}>
            <b>
              <i aria-hidden="true" style={{ background: markerColor(m.colors.paper) }} />
              <span>{display}</span>
            </b>
            <em>{m.stat.label}</em>
          </p>
          <p className="award-line rise" style={{ animationDelay: "1.15s" }}>
            &ldquo;{m.line}&rdquo;
          </p>
        </div>
      </div>

      <div className="confetti-wrap" aria-hidden="true">
        {confetti.map((p, i) => (
          <span
            key={i}
            className={p.cls}
            style={{ left: p.left, width: p.w, height: p.h, background: p.color, animationDelay: p.delay }}
          />
        ))}
      </div>
    </>
  );
}

function IntroSlide({ squad }: { squad: SquadPayload }) {
  const n = squad.members.length;
  const floaters = Array.from({ length: 26 }, (_, i) => {
    const r = seeded(i * 45.31 + 2.2);
    return {
      left: `${Math.round(r * 92)}%`,
      size: 12 + (i % 4) * 6,
      color: FLOAT_PALETTE[i % FLOAT_PALETTE.length],
      dur: 9 + (i % 5) * 2.5,
      delay: -(i * 1.3),
    };
  });
  return (
    <>
      <div className="story-intro-bg" aria-hidden="true">
        {floaters.map((f, i) => (
          <span
            key={i}
            className="story-floater"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              background: f.color,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="story-intro-content">
        <p className="story-intro-kicker rise" style={{ animationDelay: ".1s" }}>
          {n} {n === 1 ? "friend" : "friends"}. One year of commits.
        </p>
        <h1 className="story-intro-name pop" style={{ animationDelay: ".3s" }}>
          {squad.squadName}
        </h1>
        <p className="story-intro-total rise" style={{ animationDelay: ".6s" }}>
          made {squadTotal(squad)} contributions in {squad.year}.
        </p>
      </div>
    </>
  );
}

function squadTotal(squad: SquadPayload): string {
  return squad.totalContributions.toLocaleString("en-US");
}

export default function Story({ squad }: { squad: SquadPayload }) {
  const router = useRouter();
  const total = 1 + squad.members.length; // intro + one slide per member
  const [idx, setIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const touchX = useRef<number | null>(null);
  const jingleRef = useRef<HTMLAudioElement | null>(null);
  const cardUrl = `/s/${squad.slug}/card`;

  // Story jingle (generated with Shelled Sheep Music): loops across every slide
  // of the story and stops when the story unmounts or the user mutes it.
  useEffect(() => {
    const el = jingleRef.current;
    if (!el) return;
    if (soundOn) {
      el.play().catch(() => {
        /* autoplay blocked until first tap — retried on the first gesture */
      });
    } else {
      el.pause();
    }
  }, [soundOn]);

  useEffect(() => {
    const el = jingleRef.current;
    return () => {
      el?.pause();
    };
  }, []);

  function toggleSound() {
    setSoundOn((on) => !on);
  }

  const next = useCallback(() => {
    setIdx((i) => {
      if (i >= total - 1) {
        router.push(cardUrl);
        return i;
      }
      return i + 1;
    });
  }, [total, router, cardUrl]);

  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const isIntro = idx === 0;
  const member = isIntro ? null : squad.members[idx - 1];

  return (
    <main
      className={`story${isIntro ? " intro" : ""}`}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
        const el = jingleRef.current;
        if (el && soundOn && el.paused) el.play().catch(() => {});
      }}
      onPointerDown={() => {
        const el = jingleRef.current;
        if (el && soundOn && el.paused) el.play().catch(() => {});
      }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
        touchX.current = null;
        if (dx < -40) next();
        else if (dx > 40) prev();
      }}
    >
      <audio ref={jingleRef} src="/audio/jingle.mp3" preload="auto" loop />
      <button
        type="button"
        className="story-sound"
        aria-label={soundOn ? "Mute story music" : "Play story music"}
        aria-pressed={soundOn}
        onClick={(e) => {
          e.stopPropagation();
          toggleSound();
        }}
      >
        {soundOn ? "♪" : "✕"}
      </button>
      <div className="story-segments" role="tablist" aria-label="Story progress">
        {Array.from({ length: total }, (_, i) => {
          const cls = i < idx ? "seg-done" : i === idx ? "seg-now" : "seg-todo";
          return (
            <span key={i} style={{ background: isIntro ? "rgba(255,255,255,0.3)" : "rgba(11,27,102,0.25)" }}>
              <i
                key={`${i}-${idx}`}
                className={cls}
                style={{ background: isIntro ? "#FFFFFF" : "#0B1B66", animationDelay: i === idx ? "0s" : undefined }}
              />
            </span>
          );
        })}
      </div>

      {isIntro ? <IntroSlide key="intro" squad={squad} /> : member ? <AwardSlide key={idx} m={member} idx={idx} /> : null}

      <button type="button" className="story-nav-prev" aria-label="Previous slide" onClick={prev} />
      {idx < total - 1 ? (
        <button type="button" className="story-nav-next" aria-label="Next slide" onClick={next} />
      ) : (
        <a href={cardUrl} className="story-nav-next" aria-label="See your squad card" />
      )}

      <span className="story-hint" aria-hidden="true">
        {idx < total - 1 ? "tap or swipe →" : "tap for your squad card →"}
      </span>
    </main>
  );
}
