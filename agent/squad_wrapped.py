"""
Squad Wrapped tool for the ASI:One agent.

Parses "wrap my squad: rahul, priya, satyamkryo" and calls the same public
POST /wrap edge function the website uses, then formats a compact awards card
with a link to the full animated story.
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
from typing import Any

DEFAULT_API = "https://rtekuufpsgvkiumaxlrk.supabase.co/functions/v1/wrap"
DEFAULT_KEY = "sb_publishable_aFGEnYyzK4CFHrbKx8pypQ_I-OZGstL"
DEFAULT_SITE = "https://squad-wrapped.vercel.app"

MAX_USERS = 4  # agent mode stays under the 15 s SLA; the website allows 8

_USERNAME_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$")
_NAME_RE = re.compile(r"(?:called|named)\s+([^:,\n]{1,40})", re.IGNORECASE)
_STOPWORDS = {
    "a", "an", "and", "the", "my", "our", "squad", "wrap", "wrapped", "wrapped:", "please", "pls",
    "for", "us", "me", "github", "gh", "year", "2026", "of", "on", "in", "with", "this", "group",
    "friends", "team", "can", "you", "could", "hey", "hi", "hello", "agent", "squadwrapped",
    "squad-wrapped", "story", "card", "awards", "make", "create", "generate", "give", "get",
}

HELP_TEXT = (
    "I wrap a dev squad's 2026 on GitHub: one award per person, an AI one-liner, "
    "and a shareable story link.\n\n"
    "Try:\n"
    "`wrap my squad: rahul, priya, satyamkryo`\n\n"
    "Send 2 to 4 GitHub usernames (the website allows up to 8). "
    "Optionally name the squad: `wrap my squad called The Merge Conflicts: rahul, priya`."
)


def parse_request(text: str) -> dict[str, Any] | None:
    """Extract usernames (and an optional squad name) from a chat message.

    Returns None when fewer than 2 usernames are found.
    """
    raw = (text or "").strip()
    if not raw:
        return None

    squad_name = None
    name_match = _NAME_RE.search(raw)
    if name_match:
        squad_name = name_match.group(1).strip().strip("\"'").strip()
        if squad_name:
            squad_name = squad_name[:40]

    # Usernames usually follow the last colon ("wrap my squad: a, b, c"); otherwise scan the whole text.
    segment = raw.rsplit(":", 1)[1] if ":" in raw else raw
    if name_match and ":" not in raw:
        segment = raw.replace(name_match.group(0), " ")

    tokens = re.split(r"[,\s;]+", segment)
    usernames: list[str] = []
    for tok in tokens:
        cleaned = tok.strip().strip("\"'`()[]{}").lstrip("@").rstrip(".,!?")
        if not cleaned or cleaned.lower() in _STOPWORDS:
            continue
        if not _USERNAME_RE.match(cleaned):
            continue
        low = cleaned.lower()
        if low in _STOPWORDS:
            continue
        if low not in usernames:
            usernames.append(low)

    if len(usernames) < 2:
        return None

    # Chat stays inside ASI:One's reply window, so extra names are left out (and the reply says so).
    usernames, left_out = usernames[:MAX_USERS], usernames[MAX_USERS:]
    if not squad_name:
        squad_name = f"{usernames[0]}'s Squad"
    return {"squad_name": squad_name, "usernames": usernames, "left_out": left_out}


def _config() -> tuple[str, str, str]:
    api = (os.getenv("SQUAD_WRAPPED_API") or DEFAULT_API).strip()
    key = (os.getenv("SQUAD_WRAPPED_KEY") or DEFAULT_KEY).strip()
    site = (os.getenv("SQUAD_WRAPPED_SITE") or DEFAULT_SITE).strip().rstrip("/")
    return api, key, site


def _error_text(code: str, username: str | None = None) -> str:
    if code == "unknown_user" and username:
        return (
            f"I couldn't find **@{username}** on GitHub. Check the spelling and send the list again.\n\n"
            "Example: `wrap my squad: rahul, priya, satyamkryo`"
        )
    if code in ("rate_limited", "github_rate_limited"):
        return "GitHub needs a breather — too many wraps at once. Try again in a minute."
    if code == "too_many_users":
        return "Agent mode wraps up to 4 usernames at a time. The website allows up to 8: " + _config()[2]
    if code == "too_few_users":
        return "Add at least 2 GitHub usernames, e.g. `wrap my squad: rahul, priya`."
    if code == "invalid_username":
        return "That doesn't look like a GitHub username. Use letters, numbers and single hyphens."
    if code == "invalid_squad_name":
        return "That squad name didn't look right — try `wrap my squad: rahul, priya`."
    if code == "github_not_configured":
        return "The wrap service is still warming up. Try again shortly."
    return "Something went wrong while wrapping that squad. Try again in a minute."


def _format_reply(payload: dict[str, Any], site: str, left_out: list[str] | None = None) -> str:
    name = payload.get("squadName") or "Your squad"
    total = int(payload.get("totalContributions") or 0)
    year = payload.get("year") or 2026
    lines = [f"**{name}** · {total:,} contributions in {year}", ""]
    for m in payload.get("members") or []:
        stat = m.get("stat") or {}
        stat_text = f"{stat.get('display', '')} {stat.get('label', '')}".strip()
        lines.append(f"• **@{m.get('username', '?')}** — {m.get('award', 'Award')} · {stat_text}")
        if m.get("line"):
            lines.append(f"  “{m['line']}”")
    summary = (payload.get("summary") or "").strip()
    if summary:
        lines += ["", summary]
    slug = payload.get("slug", "")
    lines += ["", f"Full animated story & squad card: {site}/s/{slug}"]
    if left_out:
        names = ", ".join(f"@{u}" for u in left_out)
        lines += [
            "",
            f"_Chat wraps take up to {MAX_USERS} people, so I left out {names}. "
            f"Wrap up to 8 on the website: {site}_",
        ]
    return "\n".join(lines)


def wrap_squad_sync(text: str, timeout: float | None = None) -> dict[str, Any]:
    """Call POST /wrap and return {text, model, latency_ms} for the starter's formatter."""
    started = time.perf_counter()
    parsed = parse_request(text)
    if parsed is None:
        return {
            "kind": "help",
            "text": HELP_TEXT,
            "model": "squad-wrapped",
            "latency_ms": max(1, int((time.perf_counter() - started) * 1000)),
        }

    api, key, site = _config()
    if timeout is None:
        try:
            timeout = float(os.getenv("SQUAD_WRAPPED_TIMEOUT", "12"))
        except ValueError:
            timeout = 12.0

    body = json.dumps({"squadName": parsed["squad_name"], "usernames": parsed["usernames"]}).encode("utf-8")
    req = urllib.request.Request(
        api,
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "User-Agent": "squad-wrapped-agent",
        },
    )

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        code, username = "server_error", None
        try:
            err = json.loads(exc.read().decode("utf-8", errors="replace"))
            code = err.get("error") or code
            username = err.get("username")
        except Exception:
            pass
        return {
            "kind": "error",
            "text": _error_text(code, username),
            "model": "squad-wrapped",
            "latency_ms": max(1, int((time.perf_counter() - started) * 1000)),
        }
    except Exception as exc:  # timeout, DNS, connection reset
        if isinstance(exc, TimeoutError) or isinstance(getattr(exc, "reason", None), TimeoutError):
            # The backend keeps working after we stop waiting, so a retry is usually instant.
            return {
                "kind": "slow",
                "text": (
                    "Still fetching this squad from GitHub. New faces take a few seconds the first time. "
                    "Send the same message again and it should be ready."
                ),
                "model": "squad-wrapped",
                "latency_ms": max(1, int((time.perf_counter() - started) * 1000)),
            }
        return {
            "kind": "error",
            "text": f"Squad Wrapped couldn't be reached ({type(exc).__name__}). Try again in a moment.",
            "model": "squad-wrapped",
            "latency_ms": max(1, int((time.perf_counter() - started) * 1000)),
        }

    latency_ms = max(1, int((time.perf_counter() - started) * 1000))
    return {
        "kind": "wrap",
        "text": _format_reply(payload, site, parsed["left_out"]),
        "model": "squad-wrapped",
        "latency_ms": latency_ms,
    }
