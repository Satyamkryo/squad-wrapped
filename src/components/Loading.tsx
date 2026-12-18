"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, wrapSquad } from "@/lib/api";
import type { SquadPayload } from "@/lib/types";
import { errorCopy } from "@/lib/errorCopy";
import { CouldntWrap } from "./Screens";
import { LogoMark } from "./Graphics";

const LINES = [
  "counting commits made after 2 AM",
  "reading commit messages so you don't have to",
  "checking who never sleeps",
  "hunting for repos abandoned in week one",
  "measuring streaks day by day",
  "asking the AI for nicer roasts",
  "putting the finishing tape on the card",
];

const PALETTE = ["#121212", "#3A36F2", "#FF9ED8", "#23B25A", "#FF3B2F", "#E2F21C"];

function makeLoadingCells(count: number) {
  const out: { color: string; delay: string }[] = [];
  for (let i = 0; i < count; i++) {
    const pick = (i * 7 + (i % 5) * 3) % PALETTE.length;
    out.push({ color: PALETTE[pick], delay: `${((i * 37) % 16) / 10}s` });
  }
  return out;
}
const CELLS = makeLoadingCells(24);

type Status = "pending" | "reading" | "done";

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
    return <CouldntWrap squadName={squadName} usernames={usernames} title={copy.title} sub={copy.sub} stuckIdx={stuckIdx} onRetry={run} />;
  }

  return (
    <main className="screen wrapping">
      <div className="screen-head sw-down">
        <Link href="/" className="logo">
          <LogoMark className="logo-mark" />
          <span className="logo-text">Squad Wrapped</span>
        </Link>
        <span className="screen-squad">{squadName}</span>
      </div>

      <div className="screen-center" style={{ gap: 28 }}>
        <div className="loading-cells" aria-hidden="true">
          {CELLS.map((c, i) => (
            <span key={i} style={{ background: c.color, animationDelay: c.delay }} />
          ))}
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
          <div className="progress-fill" style={{ width: "100%" }}>
            <span className="sw-glint" aria-hidden="true" />
          </div>
        </div>
      </div>
    </main>
  );
}
