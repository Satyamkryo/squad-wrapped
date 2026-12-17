"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, wrapSquad } from "@/lib/api";
import type { SquadPayload } from "@/lib/types";

const LINES = [
  "counting commits made after 2 AM",
  "reading commit messages so you don't have to",
  "checking who never sleeps",
  "hunting for repos abandoned in week one",
  "measuring streaks day by day",
  "asking the AI for nicer roasts",
  "putting the finishing tape on the card",
];

const PALETTE = ["#0B1B66", "#0B1B66", "#DDE2FF", "#FFFFFF", "#FFD23F", "#FF4B2B", "#7FE3B8"];

function makeLoadingCells(count: number) {
  const out: { color: string; delay: string }[] = [];
  for (let i = 0; i < count; i++) {
    const pick = (i * 7 + (i % 5) * 3) % PALETTE.length;
    out.push({ color: PALETTE[pick], delay: `${((i * 37) % 16) / 10}s` });
  }
  return out;
}
const CELLS_MOBILE = makeLoadingCells(77);
const CELLS_DESKTOP = makeLoadingCells(364);

type Status = "pending" | "reading" | "done";

function errorCopy(code: string, username?: string): { title: string; sub: string } {
  switch (code) {
    case "rate_limited":
    case "github_rate_limited":
      return { title: "GitHub needs a breather", sub: "Too many wraps at once. Try again in a minute." };
    case "unknown_user":
      return {
        title: "Couldn't find that user",
        sub: username ? `@${username} isn't on GitHub. Check the spelling and try again.` : "One of those usernames isn't on GitHub.",
      };
    case "invalid_username":
      return { title: "Couldn't find that user", sub: "One of those usernames isn't valid. Edit the list and try again." };
    case "github_not_configured":
      return { title: "Wrapping is taking a nap", sub: "The wrap service isn't configured yet. Try again later." };
    case "too_many_users":
      return { title: "Squad's too big", sub: "Up to 8 usernames fit in one wrap." };
    case "too_few_users":
      return { title: "Squad's too small", sub: "Add at least 2 GitHub usernames." };
    default:
      return { title: "GitHub needs a breather", sub: "Something went wrong while wrapping. Try again in a minute." };
  }
}

export default function Loading({ squadName, usernames }: { squadName: string; usernames: string[] }) {
  const router = useRouter();
  const [statuses, setStatuses] = useState<Status[]>(() => usernames.map(() => "pending"));
  const [writer, setWriter] = useState<"waiting" | "writing" | "done">("waiting");
  const [lineIdx, setLineIdx] = useState(0);
  const [progress, setProgress] = useState(6);
  const [phase, setPhase] = useState<"running" | "failed">("running");
  const [err, setErr] = useState<{ code: string; username?: string } | null>(null);
  const [totals, setTotals] = useState<SquadPayload["totals"] | null>(null);
  const runIdRef = useRef(0);

  const run = useCallback(() => {
    const runId = ++runIdRef.current;
    setPhase("running");
    setErr(null);
    setTotals(null);
    setStatuses(usernames.map(() => "pending"));
    setWriter("waiting");
    setProgress(6);
    setLineIdx(0);

    const started = Date.now();
    const lineTimer = setInterval(() => {
      if (runIdRef.current === runId) setLineIdx((i) => (i + 1) % LINES.length);
    }, 1300);
    const tickTimer = setInterval(() => {
      if (runIdRef.current !== runId) return;
      const elapsed = Date.now() - started;
      // ease toward 90% — never completes until the backend answers
      setProgress(Math.min(90, 6 + 84 * (1 - Math.exp(-elapsed / 2600))));
    }, 180);
    // walk through users: pending → reading
    let cursor = 0;
    const userTimer = setInterval(() => {
      if (runIdRef.current !== runId) return;
      setStatuses((prev) => {
        const next = [...prev];
        if (cursor < next.length && next[cursor] === "pending") {
          next[cursor] = "reading";
          cursor += 1;
          if (cursor >= next.length) setWriter("writing");
        }
        return next;
      });
    }, 700);

    wrapSquad(squadName, usernames)
      .then((payload) => {
        if (runIdRef.current !== runId) return;
        clearInterval(lineTimer);
        clearInterval(tickTimer);
        clearInterval(userTimer);
        setStatuses(usernames.map(() => "done"));
        setWriter("done");
        setProgress(100);
        setTotals(payload.totals);
        setTimeout(() => {
          if (runIdRef.current === runId) router.replace(`/s/${payload.slug}/story`);
        }, 550);
      })
      .catch((e) => {
        if (runIdRef.current !== runId) return;
        clearInterval(lineTimer);
        clearInterval(tickTimer);
        clearInterval(userTimer);
        const code = e instanceof ApiError ? e.code : "server_error";
        const username = e instanceof ApiError ? e.username : undefined;
        setErr({ code, username });
        setPhase("failed");
      });
  }, [router, squadName, usernames]);

  useEffect(() => {
    run();
    return () => {
      runIdRef.current += 1;
    };
  }, [run]);

  const fmt = (n: number) => n.toLocaleString("en-US");

  if (phase === "failed") {
    const copy = errorCopy(err?.code || "server_error", err?.username);
    const stuckIdx = err?.username ? usernames.findIndex((u) => u.toLowerCase() === err.username?.toLowerCase()) : -1;
    return (
      <main className="screen">
        <div className="screen-head">
          <Link href="/" className="logo">
            Squad Wrapped
          </Link>
          <span className="screen-squad">{squadName}</span>
        </div>

        <div className="screen-center with-art">
          <div className="art-col">
            <div className="sleep-art" aria-hidden="true">
              <span className="sleep-z" style={{ left: 196, top: 40, fontSize: 26, color: "#FFD23F" }}>
                z
              </span>
              <span className="sleep-z" style={{ left: 214, top: 20, fontSize: 18, color: "#fff", animationDelay: "1.2s" }}>
                z
              </span>
              <div className="sleep-box">
                <div className="sleep-cells">
                  {Array.from({ length: 42 }, (_, i) => {
                    const levels = ["#FFC400", "#FFC400", "#FFE38A", "#FFE38A", "#E0B000", "#FFFFFF"];
                    const h = Math.abs(Math.sin(i * 41.17 + 2.3) * 43758.5453) % 1;
                    return <span key={i} style={{ background: levels[Math.floor(h * levels.length)] }} />;
                  })}
                </div>
                <div className="sleep-ribv" />
                <div className="sleep-ribh-l" />
                <div className="sleep-ribh-r" />
                <svg className="sleep-end l" viewBox="0 0 40 60" aria-hidden="true">
                  <path d="M30 0 L40 0 C 40 24, 22 30, 18 56 L4 52 C 10 30, 28 22, 30 0 Z" fill="#FF4B2B" />
                  <path d="M18 56 L4 52 L8 60 Z" fill="#0B1B66" />
                </svg>
                <svg className="sleep-end r" viewBox="0 0 40 60" aria-hidden="true">
                  <path d="M0 0 L10 0 C 12 22, 30 30, 36 52 L22 56 C 18 30, 0 24, 0 0 Z" fill="#FF4B2B" />
                  <path d="M22 56 L36 52 L32 60 Z" fill="#0B1B66" />
                </svg>
              </div>
            </div>
          </div>

          <div className="text-col">
            <div className="sw-up" style={{ animationDelay: ".5s" }}>
              <h1 className="screen-title">{copy.title}</h1>
              <p className="screen-sub" style={{ marginTop: 10 }}>
                {copy.sub}
              </p>
            </div>

            <div className="failed-list sw-up" style={{ animationDelay: ".7s" }}>
              {usernames.map((u, i) => {
                const isStuck = i === stuckIdx || (stuckIdx < 0 && i === usernames.length - 1);
                return (
                  <div key={u} className={`failed-row ${isStuck ? "stuck" : "waiting"}`}>
                    <span className="av">{u[0]?.toUpperCase()}</span>
                    <span className="name">@{u}</span>
                    <span className="pill">{isStuck ? "Stuck here" : "Waiting"}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="screen-actions sw-up" style={{ animationDelay: ".9s" }}>
          <button type="button" className="btn-yellow sw-press" onClick={run}>
            <span className="sw-shine" aria-hidden="true" />
            <span>Try again</span>
          </button>
          <Link href="/" className="btn-outline">
            Edit usernames
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <div className="screen-head sw-down">
        <Link href="/" className="logo">
          Squad Wrapped
        </Link>
        <span className="screen-squad">{squadName}</span>
      </div>

      <div className="screen-center" style={{ gap: 28 }}>
        <div className="only-mobile-flex">
          <div className="loading-cells" aria-hidden="true">
            {CELLS_MOBILE.map((c, i) => (
              <span key={i} style={{ background: c.color, animationDelay: c.delay }} />
            ))}
          </div>
        </div>
        <div className="only-desktop">
          <div className="loading-cells" aria-hidden="true">
            {CELLS_DESKTOP.map((c, i) => (
              <span key={i} style={{ background: c.color, animationDelay: c.delay }} />
            ))}
          </div>
        </div>

        <div className="loading-title-wrap sw-up" style={{ animationDelay: ".3s" }}>
          <h1 className="screen-title">Wrapping your squad</h1>
          <p className="loading-line" aria-live="polite">
            {LINES[lineIdx]}
            <span className="sw-caret">_</span>
          </p>
        </div>

        <div className="loading-chips" style={{ animationDelay: ".9s" }}>
          <div className="stat-chip stat-chip-a sw-up" style={{ animationDelay: ".9s" }}>
            <b>{totals ? fmt(totals.contributions) : "…"}</b>
            <span>contributions</span>
          </div>
          <div className="stat-chip stat-chip-b sw-up" style={{ animationDelay: "1.05s" }}>
            <b>{totals ? fmt(totals.pullRequests) : "…"}</b>
            <span>pull requests</span>
          </div>
          <div className="stat-chip stat-chip-c sw-up" style={{ animationDelay: "1.2s" }}>
            <b>{totals ? fmt(totals.lateNights) : "…"}</b>
            <span>late nights</span>
          </div>
        </div>
      </div>

      <div className="loading-foot">
        <div className="loading-list">
          {usernames.map((u, i) => (
            <div key={u} className="loading-row sw-up" style={{ animationDelay: `${0.5 + i * 0.06}s` }}>
              <b>{u}</b>
              {statuses[i] === "done" ? (
                <span className="done">Done</span>
              ) : statuses[i] === "reading" ? (
                <span className="pending">
                  Reading repos
                  <span aria-hidden="true">
                    <span className="sw-dot">.</span>
                    <span className="sw-dot" style={{ animationDelay: ".15s" }}>
                      .
                    </span>
                    <span className="sw-dot" style={{ animationDelay: ".3s" }}>
                      .
                    </span>
                  </span>
                </span>
              ) : (
                <span className="pending">Waiting</span>
              )}
            </div>
          ))}
          <div className="loading-row sw-up" style={{ animationDelay: "0.9s" }}>
            <b>Award writer</b>
            {writer === "done" ? (
              <span className="done">Done</span>
            ) : writer === "writing" ? (
              <span className="pending">
                Writing
                <span aria-hidden="true">
                  <span className="sw-dot">.</span>
                  <span className="sw-dot" style={{ animationDelay: ".15s" }}>
                    .
                  </span>
                  <span className="sw-dot" style={{ animationDelay: ".3s" }}>
                    .
                  </span>
                </span>
              </span>
            ) : (
              <span className="pending">Waiting</span>
            )}
          </div>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label="Wrapping progress"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div style={{ width: `${progress}%` }}>
            <span className="sw-glint" aria-hidden="true" />
          </div>
        </div>
      </div>
    </main>
  );
}
