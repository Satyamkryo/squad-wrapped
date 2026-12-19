"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { checkUsername } from "@/lib/api";
import { AGENT_URL, NEBIUS_URL, SHELLED_URL } from "@/lib/links";
import { LogoMark, Burst, Zigzag } from "./Graphics";
import Parade from "./Parade";
import Card from "./Card";
import Story from "./Story";
import { example } from "./example";

const CHIP_COLORS = ["#E2F21C", "#66DA8C", "#FF9ED8", "#BDBBFF", "#FFE38A", "#FF947E"];
const MAX_USERS = 8;
const USERNAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/;

function cleanUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@/, "");
}

export default function Landing() {
  const help = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const [demo, setDemo] = useState<"story" | "card" | null>(null);
  const router = useRouter();
  const [squadName, setSquadName] = useState("");
  const [usernames, setUsernames] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Closing a story (×) lands here with ?edit=1&squad=…&u=… so the squad can be tweaked.
  // These names came from an already-wrapped squad, so they skip the GitHub check.
  // Read once, then drop the query so a reload or the logo gives a fresh, empty builder.
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get("edit") !== "1") return;
    const names: string[] = [];
    for (const raw of qs.getAll("u")) {
      const u = cleanUsername(raw);
      if (USERNAME_RE.test(u) && !u.includes("--") && !names.includes(u)) names.push(u);
    }
    setUsernames(names.slice(0, MAX_USERS));
    setSquadName((qs.get("squad") || "").trim().slice(0, 40));
    window.history.replaceState(null, "", "/");
  }, []);

  // Usernames shown as chips but still being verified against GitHub in the background.
  const [pending, setPending] = useState<string[]>([]);
  const checking = pending.length > 0;
  const inputRef = useRef<HTMLInputElement>(null);
  // Each check gets its own id; a reply only counts if its id is still the live one
  // for that username (the chip wasn't removed, or removed and re-added, meanwhile).
  const liveCheck = useRef(new Map<string, number>());
  const checkSeq = useRef(0);

  function endCheck(u: string) {
    liveCheck.current.delete(u);
    setPending((prev) => prev.filter((x) => x !== u));
  }

  async function addUser() {
    const u = cleanUsername(input);
    if (!u) return;
    if (!USERNAME_RE.test(u) || u.includes("--")) {
      setError(`"${input.trim().slice(0, 40)}" isn't a valid GitHub username. Use letters, numbers and single hyphens.`);
      return;
    }
    if (usernames.includes(u)) {
      setError(`${u} is already in the squad.`);
      return;
    }
    if (usernames.length >= MAX_USERS) {
      setError("Squad's full — 8 usernames is the max.");
      return;
    }
    // Optimistic: show the chip right away and keep the input free for the next name.
    setError(null);
    setUsernames((prev) => [...prev, u]);
    setPending((prev) => [...prev, u]);
    const id = ++checkSeq.current;
    liveCheck.current.set(u, id);
    setInput("");
    inputRef.current?.focus();

    const res = await checkUsername(u);
    if (liveCheck.current.get(u) !== id) return; // chip removed or re-added; stale reply
    endCheck(u);
    if (!res.exists) {
      setUsernames((prev) => prev.filter((x) => x !== u));
      setError(`No GitHub account called ${u}. Check the spelling.`);
      return;
    }
    if (res.unverified) {
      setError(`Couldn't verify ${u} in time, so we kept it. We'll double-check when you wrap.`);
    }
  }

  function removeUser(u: string) {
    endCheck(u);
    setUsernames((prev) => prev.filter((x) => x !== u));
    setError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (checking) return;
    if (input.trim()) return void addUser();
    if (usernames.length < 2) return;
    const name = squadName.trim() || "Our Squad";
    const qs = new URLSearchParams({ squad: name });
    usernames.forEach((u) => qs.append("u", u));
    router.push(`/wrap?${qs.toString()}`);
  }

  return (
    <div className="landing">
      <header className="mast">
        <div className="wordmark">
          <LogoMark className="logo-mark" />
          <span className="wordmark-text">Squad Wrapped</span>
        </div>
        <nav>
          <button className="help" onClick={() => help.current?.showModal()}>
            <span>How it works</span>
            <b aria-hidden="true">?</b>
          </button>
          <button
            className="demo"
            onClick={() => {
              setDemo("story");
              preview.current?.showModal();
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 2Q3 0 5 1L14 7Q15 8 14 9L5 15Q3 16 3 14Z" fill="currentColor" />
            </svg>
            <span>See a demo</span>
          </button>
        </nav>
      </header>
      <main className="stage">
        <section className="pitch">
          <div className="poster-art" aria-hidden="true">
            <Burst />
            <Zigzag />
            <svg className="zigzag-m" viewBox="0 0 120 22">
              <rect width="120" height="22" fill="#121212" />
              <polyline
                points="8.0,15.8 22.9,6.2 37.7,15.8 52.6,6.2 67.4,15.8 82.3,6.2 97.1,15.8 112.0,6.2"
                fill="none"
                stroke="#E2F21C"
                strokeWidth="2"
                strokeLinejoin="miter"
              />
            </svg>
            <svg className="zigzag-d" viewBox="0 0 290 30">
              <rect width="290" height="30" fill="#121212" />
              <polyline
                points="8.0,21.6 25.1,8.4 42.2,21.6 59.4,8.4 76.5,21.6 93.6,8.4 110.8,21.6 127.9,8.4 145.0,21.6 162.1,8.4 179.2,21.6 196.4,8.4 213.5,21.6 230.6,8.4 247.8,21.6 264.9,8.4 282.0,21.6"
                fill="none"
                stroke="#E2F21C"
                strokeWidth="3"
                strokeLinejoin="miter"
              />
            </svg>
            <i />
          </div>
          <div className="pitch-copy sw-up">
            <h1>
              Your squad,
              <br />
              <em>wrapped.</em>
            </h1>
            <p>
              Unwrap your squad’s <strong>2026 on GitHub</strong> with personal awards and a shareable story.
            </p>
            <Parade />
          </div>
        </section>
        <form className="builder sw-up" onSubmit={submit} noValidate>
          <h2>Build your squad</h2>
          <div className="prizes" aria-label="Example awards">
            <span>Night Owl</span>
            <span>The Reviewer</span>
            <span>Streak Lord</span>
          </div>
          <div className="field">
            <div className="field-row">
              <label className="field-label" htmlFor="squad">
                Squad name
              </label>
              <small>Optional</small>
            </div>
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

          <div className="field">
            <div className="field-row">
              <label className="field-label" htmlFor="user">
                GitHub username
              </label>
            </div>

            {usernames.length > 0 && (
              <div className="chips">
                {usernames.map((u, i) => (
                  <span
                    key={u}
                    className={`user-chip sw-chip${pending.includes(u) ? " is-checking" : ""}`}
                    style={{ background: CHIP_COLORS[i % CHIP_COLORS.length], animationDelay: `${0.05 + i * 0.04}s` }}
                    aria-busy={pending.includes(u) || undefined}
                  >
                    <span>@{u}</span>
                    {pending.includes(u) && <span className="chip-spin" aria-label="checking" />}
                    <button type="button" aria-label={`Remove ${u}`} onClick={() => removeUser(u)}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="user-input-row">
              <span className="at" aria-hidden="true">
                @
              </span>
              <input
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
                placeholder="username"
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
                disabled={!input.trim() || usernames.length >= MAX_USERS}
              >
                + Add
              </button>
            </div>
            <span className="field-count" aria-live="polite">
              {usernames.length} of {MAX_USERS} added
            </span>
            {error && (
              <p id="user-err" className="err-text" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="ticket">
            <button type="submit" className="wrap-button" disabled={usernames.length < 2 || checking || !!input.trim()}>
              Wrap my squad
              <svg
                width="25"
                height="24"
                viewBox="0 0 25 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12H22M14 4L22 12L14 20" />
              </svg>
            </button>
            <div className="privacy" aria-live="polite">
              {usernames.length < 2 ? (
                "Add at least 2 GitHub usernames to get started."
              ) : input.trim() ? (
                "Press Enter or + Add to include this username."
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="5" y="10" width="14" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
                  </svg>
                  No sign-in required
                </>
              )}
            </div>
          </div>
          <a className="agent-link" href={AGENT_URL} target="_blank" rel="noopener noreferrer">
            <span className="agent-link-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
                <path d="M4 5h16v11H9l-5 4z" />
                <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeLinecap="round" strokeWidth="3" />
              </svg>
            </span>
            <span className="agent-link-text">
              <b>Prefer chat?</b>{" "}
              <span className="agent-link-long">Wrap a squad of 2–4 with our agent on</span>
              <span className="agent-link-short">Try our agent on</span> <b>ASI:One</b>
            </span>
            <span className="agent-link-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        </form>
      </main>
      <footer>
        <span>
          AI lines by{" "}
          <a href={NEBIUS_URL} target="_blank" rel="noopener noreferrer">
            Nebius Token Factory
          </a>
        </span>
        <span className="foot-sep" aria-hidden="true">
          ·
        </span>
        <span>
          Voice, music, preview art &amp; QR by{" "}
          <a href={SHELLED_URL} target="_blank" rel="noopener noreferrer">
            Shelled AI
          </a>
        </span>
      </footer>
      <dialog ref={help} className="guide" aria-labelledby="guide-title">
        <button aria-label="Close" className="close" onClick={() => help.current?.close()}>
          ×
        </button>
        <h2 id="guide-title">How it works</h2>
        <ol>
          <li>
            <strong>Pick your people.</strong> Add 2–8 GitHub usernames, one at a time. Give your squad a name if you like.
          </li>
          <li>
            <strong>Unwrap 2026.</strong> We use GitHub activity to give each person an award, and an open model on{" "}
            <a href={NEBIUS_URL} target="_blank" rel="noopener noreferrer">
              Nebius Token Factory
            </a> writes their line. Swipe or use the arrows to move through the story.
          </li>
          <li>
            <strong>Keep the card.</strong> Download the image or share the link. Anyone with the link can see your squad’s wrap. The
            narrator voice, story jingle, link-preview art and QR codes are made with <a href={SHELLED_URL} target="_blank" rel="noopener noreferrer">
              Shelled AI
            </a>.
          </li>
        </ol>
        <p className="guide-note">
          Prefer chat? Ask{" "}
          <a href={AGENT_URL} target="_blank" rel="noopener noreferrer">
            our agent on ASI:One
          </a>
          . In chat it wraps squads of 2–4 to keep replies fast; the site takes up to 8.
        </p>
        <button
          className="wrap-button"
          onClick={() => {
            help.current?.close();
            inputRef.current?.focus();
          }}
        >
          Build my squad →
        </button>
      </dialog>
      <dialog ref={preview} className="preview" aria-label="Sample squad story" onClose={() => setDemo(null)}>
        <button aria-label="Close demo" className="close" onClick={() => preview.current?.close()}>
          ×
        </button>
        {demo === "story" && <Story squad={example} onFinish={() => setDemo("card")} />}
        {demo === "card" && (
          <Card
            squad={example}
            onCreate={() => {
              preview.current?.close();
              inputRef.current?.focus();
            }}
          />
        )}
      </dialog>
    </div>
  );
}
