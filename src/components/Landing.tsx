"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { checkUsername } from "@/lib/api";
import { Cells, makeCells } from "./Cells";

const CHIP_COLORS = ["#FFD23F", "#7FE3B8", "#FFB3A3", "#B3F0D4", "#FFE38A", "#DDE2FF", "#FF9A85", "#C9CFF2"];
const MAX_USERS = 8;
const USERNAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/;

const LEVELS = ["#1A33D1", "#1A33D1", "#3B57FF", "#3B57FF", "#6F84FF", "#FFD23F", "#FFFFFF"];
const MOBILE_CELLS = makeCells(135, LEVELS, { seed: 3.7, cols: 15, twEvery: 6, twStart: 0.05, baseDelay: 0.022 });
const DESKTOP_CELLS = makeCells(396, LEVELS, { seed: 3.7, cols: 18, twEvery: 6, twStart: 0.05, baseDelay: 0.02 });

function cleanUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@/, "");
}

export default function Landing() {
  const router = useRouter();
  const [squadName, setSquadName] = useState("");
  const [usernames, setUsernames] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function addUser() {
    if (checking) return;
    const u = cleanUsername(input);
    if (!u) return;
    if (!USERNAME_RE.test(u) || u.includes("--")) {
      setError(`"${input.trim().slice(0, 40)}" isn't a valid GitHub username. Use letters, numbers and single hyphens.`);
      setShakeKey((k) => k + 1);
      return;
    }
    if (usernames.includes(u)) {
      setError(`${u} is already in the squad.`);
      setShakeKey((k) => k + 1);
      return;
    }
    if (usernames.length >= MAX_USERS) {
      setError("Squad's full — 8 usernames is the max.");
      setShakeKey((k) => k + 1);
      return;
    }
    setChecking(true);
    setError(null);
    const res = await checkUsername(u);
    setChecking(false);
    if (!res.exists) {
      setError(`No GitHub account called ${u}. Check the spelling.`);
      setShakeKey((k) => k + 1);
      inputRef.current?.focus();
      return;
    }
    setUsernames((prev) => [...prev, res.username?.toLowerCase() || u]);
    setInput("");
    setError(null);
  }

  function removeUser(u: string) {
    setUsernames((prev) => prev.filter((x) => x !== u));
    setError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (usernames.length < 2) return;
    const name = squadName.trim() || "Our Squad";
    const qs = new URLSearchParams({ squad: name });
    usernames.forEach((u) => qs.append("u", u));
    router.push(`/wrap?${qs.toString()}`);
  }

  return (
    <main className="landing">
      <div className="landing-art" aria-hidden="true">
        <div className="only-mobile-flex">
          <Cells cells={MOBILE_CELLS} className="landing-cells" />
        </div>
        <div className="only-desktop">
          <Cells cells={DESKTOP_CELLS} className="landing-cells" />
        </div>
        <div className="landing-ribv" />
        <div className="landing-ribh" />
        <div className="landing-tag">
          <span className="landing-tag-hole" />
          <span className="landing-tag-text">
            Squad
            <br />
            Wrapped
          </span>
        </div>
      </div>

      <div className="landing-body">
        <div className="landing-inner">
          <div className="landing-head sw-up" style={{ animationDelay: ".3s" }}>
            <h1 className="landing-title">Unwrap your dev squad&apos;s 2026 on GitHub.</h1>
            <div className="landing-badges" aria-hidden="true">
              <span className="badge badge-a sw-chip" style={{ animationDelay: ".9s" }}>
                <i />
                Night Owl
              </span>
              <span className="badge badge-b sw-chip" style={{ animationDelay: "1s" }}>
                <i />
                Bug Slayer
              </span>
              <span className="badge badge-c sw-chip" style={{ animationDelay: "1.1s" }}>
                <i />
                Commit Machine
              </span>
            </div>
          </div>

          <form className="landing-form" onSubmit={submit} noValidate>
            <div className="field sw-up" style={{ animationDelay: ".5s" }}>
              <label className="field-label" htmlFor="squad">
                Squad name
              </label>
              <input
                id="squad"
                className="text-input"
                value={squadName}
                onChange={(e) => setSquadName(e.target.value)}
                placeholder="The Merge Conflicts"
                maxLength={40}
                autoComplete="off"
                spellCheck={false}
              />
            </div>

            <div className="field sw-up" style={{ animationDelay: ".65s" }}>
              <div className="field-row">
                <label className="field-label" htmlFor="user">
                  GitHub usernames
                </label>
                <span className="field-count" aria-live="polite">
                  {usernames.length} of {MAX_USERS} added
                </span>
              </div>

              {usernames.length > 0 && (
                <div className="chips">
                  {usernames.map((u, i) => (
                    <span
                      key={u}
                      className="user-chip sw-chip"
                      style={{ background: CHIP_COLORS[i % CHIP_COLORS.length], animationDelay: `${0.05 + i * 0.04}s` }}
                    >
                      {u}
                      <button type="button" aria-label={`Remove ${u}`} onClick={() => removeUser(u)}>
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="user-input-row">
                <input
                  key={shakeKey}
                  ref={inputRef}
                  id="user"
                  className={`text-input${error ? " sw-shake" : ""}`}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (error) setError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void addUser();
                    }
                  }}
                  placeholder="torvalds"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "user-err" : undefined}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={usernames.length >= MAX_USERS}
                />
                <button
                  type="button"
                  className="btn-add"
                  onClick={() => void addUser()}
                  disabled={checking || !input.trim() || usernames.length >= MAX_USERS}
                >
                  {checking ? "…" : "Add"}
                </button>
              </div>
              {error && (
                <p id="user-err" className="err-text" role="alert">
                  {error}
                </p>
              )}
            </div>
          </form>

          <div className="landing-cta sw-up" style={{ animationDelay: ".85s" }}>
            <button type="submit" className="btn-primary sw-press" onClick={submit} disabled={usernames.length < 2}>
              <span className="sw-shine" aria-hidden="true" />
              <span>Wrap my squad</span>
            </button>
            {usernames.length < 2 && (
              <p className="landing-hint">
                {usernames.length === 0 ? "Add at least 2 GitHub usernames to get started." : "Add 1 more username to wrap your squad."}
              </p>
            )}
            <p className="landing-credit">
              <img src="/img/shelled-hero.webp" alt="" width={28} height={28} />
              Narrator voice, story jingle, poster art &amp; QR by{" "}
              <a href="https://shelled.ai" target="_blank" rel="noopener noreferrer">
                Shelled AI
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
