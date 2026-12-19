"use client";

import { useRouter } from "next/navigation";
import { jingleEnabled, jinglePaused, pauseJingle, playJingle, releaseJingle, setJingleEnabled } from "@/lib/jingle";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Gift, Zigzag, Burst } from "./Graphics";
import type { MemberResult, SquadPayload } from "@/lib/types";

function seeded(n: number): number {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

const PALETTE = ["#E2F21C", "#FF3B2F", "#23B25A", "#3A36F2", "#121212", "#FF9ED8"];
const papers = [
  ["#E2F21C", "#FF3B2F", "#FF9ED8"],
  ["#FF9ED8", "#3A36F2", "#E2F21C"],
  ["#6CE39B", "#FF9ED8", "#FFFFFF"],
  ["#BDBBFF", "#E2F21C", "#FF9ED8"],
];

/** Up to three secondary stats, skipping whatever the award itself already headlines. */
function extraStats(m: MemberResult): { value: number; label: string }[] {
  const x = m.extras;
  const all: { id: string; value: number; label: string }[] = [
    { id: "contributions", value: m.contributions, label: "contributions" },
    ...(x
      ? [
          { id: "commits", value: x.commits, label: "commits" },
          { id: "prs", value: x.prs, label: "PRs" },
          { id: "streak", value: x.streak, label: "day streak" },
          { id: "reviews", value: x.reviews, label: "reviews" },
        ]
      : []),
  ];
  const skip: Record<string, string> = {
    mvp: "contributions",
    ghost: "contributions",
    steady_shipper: "contributions",
    streak_lord: "streak",
    reviewer: "reviews",
  };
  // Squads wrapped before extras existed only get the contributions pill (when it isn't the headline).
  return all.filter((s) => s.id !== skip[m.awardId] && s.value > 0).slice(0, 3);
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
    // rAF is throttled in background/embedded tabs; never leave the stat stuck at 0.
    const settle = setTimeout(() => setShown(m.stat.value), 950 + 1100 + 250);
    return () => {
      if (timer) clearTimeout(timer);
      clearTimeout(settle);
      cancelAnimationFrame(raf);
    };
  }, [m.stat.value, idx]);

  const value = Number.isInteger(m.stat.value) ? Math.round(shown) : Math.round(shown * 10) / 10;
  const display = (Number.isInteger(m.stat.value) ? value.toLocaleString("en-US") : value.toFixed(1)) + m.stat.suffix;
  const [paper, accent, photo] = papers[(idx - 1) % papers.length];
  const levels = ["#0001", "#0002", "#fff4", "#fff", "#121212"];
  const cells = Array.from({ length: 150 }, (_, i) => {
    const h = seeded((i + idx * 211) * 12.9898 + 1.3);
    const d = 0.3 + (i % 15) * 0.02 + Math.floor(i / 15) * 0.035;
    const tw = i % 7 === 3;
    return {
      color: levels[Math.floor(h ** 2 * levels.length)],
      tw,
      delay: tw ? `${d.toFixed(2)}s, ${(1.6 + (i % 11) * 0.18).toFixed(2)}s` : `${d.toFixed(2)}s`,
    };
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
          <div className="award-paper" style={{ background: paper }}>
            <div className="award-cells">
              {cells.map((c, i) => (
                <span key={i} className={c.tw ? "sw-celltw" : "sw-cell"} style={{ background: c.color, animationDelay: c.delay }} />
              ))}
            </div>
            <div className="award-orb" style={{ background: accent }} />
            <Burst />
            <Zigzag />
          </div>
          <div className="snapshot">
            <span className="award-avatar" style={{ backgroundColor: photo }}>
              {m.username[0]?.toUpperCase()}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m.avatarUrl && (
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
              )}
            </span>
            <b>@{m.username}</b>
          </div>
        </div>

        <div className="award-body">
          <p className="award-handle rise" style={{ animationDelay: ".6s" }}>
            Award {String(idx).padStart(2, "0")} · @{m.username}
          </p>
          <h1 className={m.award.length > 10 ? "award-title pop long-award" : "award-title pop"} style={{ animationDelay: ".72s" }}>
            <span className="award-title-breath">{m.award}</span>
          </h1>
          <p className="award-stat rise" style={{ animationDelay: ".95s" }}>
            <b>
              <i aria-hidden="true" style={{ background: paper }} />
              <span>{display}</span>
            </b>
            <em>{m.stat.label}</em>
          </p>
          <p className="award-line rise" style={{ animationDelay: "1.15s" }}>
            &ldquo;{m.line}&rdquo;
          </p>
          {extraStats(m).length > 0 && (
            <ul className="award-extras rise" style={{ animationDelay: "1.3s" }} aria-label="More stats">
              {extraStats(m).map((x) => (
                <li key={x.label}>
                  <b>{x.value.toLocaleString("en-US")}</b> {x.label}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="confetti-wrap" aria-hidden="true">
        {confetti.map((p, i) => (
          <span key={i} className={p.cls} style={{ left: p.left, width: p.w, height: p.h, background: p.color, animationDelay: p.delay }} />
        ))}
      </div>
    </>
  );
}

function IntroSlide({ squad }: { squad: SquadPayload }) {
  const n = squad.members.length;
  return (
    <>
      <div className="story-intro-bg" aria-hidden="true">
        <Zigzag />
        <Burst />
        <div className="gift-orbit">
          <Gift />
        </div>
        <i />
      </div>
      <div className="story-intro-content">
        <div className="edition">Squad Wrapped {squad.year}</div>
        <p className="story-intro-kicker rise" style={{ animationDelay: ".1s" }}>
          {n} {n === 1 ? "friend" : "friends"}. One year of commits.
        </p>
        <h1 className="story-intro-name pop" style={{ animationDelay: ".3s" }}>
          {squad.squadName}
        </h1>
        <p className="story-intro-total rise" style={{ animationDelay: ".6s" }}>
          {squadTotal(squad)} contributions together.
        </p>
      </div>
    </>
  );
}

function squadTotal(squad: SquadPayload): string {
  return squad.totalContributions.toLocaleString("en-US");
}

function StoryArrow() {
  return (
    <svg
      className="story-arrow"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
}

export default function Story({
  squad,
  onFinish,
  onDone,
  startAt = 0,
}: {
  squad: SquadPayload;
  /** Demo story: finish into the landing's sample card. */
  onFinish?: () => void;
  /** Real story: finish into the squad card without leaving the page. */
  onDone?: () => void;
  startAt?: number;
}) {
  const router = useRouter();
  const total = 1 + squad.members.length; // intro + one slide per member
  const [idx, setIdx] = useState(() => Math.min(Math.max(0, startAt), total - 1));
  const [soundOn, setSoundOn] = useState(() => jingleEnabled());
  const touchX = useRef<number | null>(null);
  const cardUrl = `/s/${squad.slug}/card`;
  const editUrl = useMemo(() => {
    const qs = new URLSearchParams({ edit: "1", squad: squad.squadName });
    squad.members.forEach((m) => qs.append("u", m.username.toLowerCase()));
    return `/?${qs.toString()}`;
  }, [squad.squadName, squad.members]);

  // Story jingle (generated with Shelled Sheep Music): loops across every slide
  // and keeps going into the share card page.
  useEffect(() => {
    if (soundOn) playJingle();
    else pauseJingle();
  }, [soundOn]);

  useEffect(() => {
    return () => {
      releaseJingle();
    };
  }, []);

  function toggleSound() {
    setSoundOn((on) => {
      const next = !on;
      setJingleEnabled(next);
      return next;
    });
  }

  const next = useCallback(() => {
    if (idx < total - 1) setIdx(idx + 1);
    else if (onFinish) onFinish();
    else if (onDone) onDone();
    else router.push(cardUrl);
  }, [idx, total, router, cardUrl, onFinish, onDone]);

  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " && e.target instanceof HTMLButtonElement) return;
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
      className={`story${isIntro ? " intro" : ""}${onFinish ? "" : " has-close"}`}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
        if (soundOn && jinglePaused()) playJingle();
      }}
      onPointerDown={() => {
        if (soundOn && jinglePaused()) playJingle();
      }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
        touchX.current = null;
        if (dx < -40) next();
        else if (dx > 40) prev();
      }}
    >
      {/* Real stories get their own close (the demo's lives on the landing dialog).
          It cancels the story and reopens the builder with this squad filled in. */}
      {!onFinish && (
        <a
          href={editUrl}
          className="close story-close"
          aria-label="Close story and edit the squad"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(editUrl);
          }}
        >
          ×
        </a>
      )}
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
      <div
        className="story-segments"
        role="group"
        style={{ gridTemplateColumns: "repeat(" + total + ", 1fr)" }}
        aria-label="Story progress"
      >
        {Array.from({ length: total }, (_, i) => {
          const cls = i < idx ? "seg-done" : i === idx ? "seg-now" : "seg-todo";
          return (
            <span key={i} style={{ background: "rgba(18,18,18,.22)" }}>
              <i key={`${i}-${idx}`} className={cls} style={{ background: "#121212", animationDelay: i === idx ? "0s" : undefined }} />
            </span>
          );
        })}
      </div>

      {isIntro ? <IntroSlide key="intro" squad={squad} /> : member ? <AwardSlide key={idx} m={member} idx={idx} /> : null}

      <button type="button" className="story-nav-prev" aria-label="Previous slide" onClick={prev} disabled={isIntro}>
        <StoryArrow />
      </button>
      <button
        type="button"
        className="story-nav-next"
        aria-label={idx < total - 1 ? "Next slide" : onFinish ? "See sample card" : "See your squad card"}
        onClick={next}
      >
        <StoryArrow />
      </button>

      <span className="story-hint" aria-hidden="true">
        {idx < total - 1 ? "tap or swipe →" : onFinish ? "see sample card →" : "tap for your squad card →"}
      </span>
    </main>
  );
}
