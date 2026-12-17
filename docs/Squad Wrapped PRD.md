# Squad Wrapped PRD

Dec 14, 2026 · @Satyam

## Overview

Squad Wrapped is a Spotify Wrapped for a whole dev friend group: type 2 to 8 GitHub usernames and get AI-written awards, an animated story and a shareable squad card for 2026.

It is the Merry Shipmas (NERDCONF) entry for Fetch.ai "Get your agent hired" as the Main challenge, with Nebius and Shelled AI as Power-Ups. The same backend serves two front doors: a website and an agent people hire in ASI:One.

Submission deadline: Sat 19 Dec 23:59 PT (Sun 20 Dec, 1:29 PM IST).

## Users and goals

Primary users are dev friend groups, hackathon teams and college coding gangs who want to relive and share their year together. Existing developer Wrapped tools are solo-only stats pages; Squad Wrapped compares a group and makes it social.

| Goal | Measure |
| --- | --- |
| Real users during the hackathon | Unique people who wrap a squad (tracked via Shipmas ingest key) |
| Spread through sharing | Squads created from a shared link's "make your own" button |
| Pass the Fetch.ai judge test | Direct ASI:One handle replies with a structured result in under 20 s |
| People's Choice votes | Votes inside ASI:One, Dec 20 to 23 UTC |

## Core user flow

A user goes from usernames to a shared squad card in under a minute, with no login.

1. Landing page: enter 2 to 8 GitHub usernames and a squad name, then tap Wrap it.
2. Loading screen (5 to 10 s) with playful progress lines while the backend fetches and scores.
3. Animated story: swipeable full-screen slides, one award per slide, each with avatar and AI line.
4. Final squad card: everyone's avatar and title, plus Share and Download image buttons.
5. Share link (site/s/\<squad-slug>) opens the same story for friends, with a "Make your own squad" button.

Edge cases: an unknown username shows an inline error before fetching; a user with no 2026 activity still gets an award (Ghost).

## GitHub data and privacy

The backend reads only public GitHub data through the official API, authenticated with one server-side token (`GITHUB_TOKEN`). The people being wrapped never log in.

| Data | Source | Used for |
| --- | --- | --- |
| Contribution calendar 2026 (commits, PRs, reviews, issues per day) | GraphQL `contributionsCollection` | Totals, streaks, busiest day and month, dead months |
| Commit timestamps and messages | REST commit search, capped at 1,000 per user | Night owl, weekend warrior, commit-message awards |
| Repos created in 2026, languages, stars, forks | GraphQL `repositories` | Polyglot, one-hit wonder, graveyard keeper |
| Profile: avatar, bio, account age, followers | GraphQL `user` | Slides and squad card |

Private repos show only as daily counts, and only when the user enabled "Include private contributions" on their profile. Their commit messages, repo names and languages are never visible. Heavy private-repo users will look quiet; the story treats this as part of the fun.

The token is a fine-grained token with public-repository, read-only access, so even the owner's private repos cannot leak.

## Awards and AI lines

Awards are computed in code from the stats, so they are deterministic and testable; the AI only writes the words around them. Each person gets one award, picked so no award repeats in a squad.

| Award | Rule |
| --- | --- |
| MVP | Most total contributions in 2026 |
| Night Owl | Highest share of commits between 00:00 and 05:00 local time |
| Weekend Warrior | Highest share of commits on Saturday and Sunday |
| Streak Lord | Longest daily contribution streak |
| Polyglot | Most languages across repos touched in 2026 |
| The Reviewer | Highest ratio of PR reviews to own commits |
| Graveyard Keeper | Most repos created in 2026 with no push after their first week |
| Final\_v2\_REAL | Most low-effort commit messages ("fix", "wip", "final", "pls work") |
| One-Hit Wonder | One repo holding most of their stars |
| Ghost | Fewest contributions in the squad |

AI lines: one model call per squad returns JSON with one short line per person (max 20 words) and a two-sentence squad summary, built only from the computed stats. Tone is playful and celebratory: roast the habits, never the person, matching Shipmas rule 05. Model: Qwen3-30B-A3B-Instruct-2507 on Nebius Token Factory, about $0.10 in and $0.30 out per million tokens, so roughly $0.0003 per 8-person squad (`NEBIUS_MODEL_ID` in env), 12 s timeout; on timeout or bad JSON, template lines are used instead.

## Story slides and share cards

The site plays the story as animation; anything shared off-site is a static PNG, because images preview instantly in WhatsApp, X and LinkedIn while video links do not autoplay.

- Slide 1: squad name and the squad's 2026 total contributions.
- Slides 2 to N: one award per slide, with avatar, award title, the stat behind it and the AI line.
- Last slide: the squad card with every avatar and title, plus Share and Download.
- Controls: tap or swipe to advance, progress bar on top, mobile-first at 375 px wide.
- Open Graph image per squad (1200 x 630 PNG) generated on the server, so a shared link previews the squad card.
- Optional per-person card (1080 x 1350) for Instagram, if time allows.

Stretch goal: a downloadable video of the story, only if days 1 to 5 land on time.

## ASI:One agent

The agent is a thin Python wrapper built from the official `shipmas-starter/fetch-agent`: it parses usernames, calls the Squad Wrapped backend and replies with a structured awards card plus a link to the full story.

- Example prompt: `wrap my squad: rahul, priya, satyamkryo`
- Reply: squad name, one line per person (award + stat + AI line), and the story link. The agent's name appears in every reply.
- Agent mode caps the squad at 4 usernames to stay inside the time limit; the website allows 8.
- Sends ChatAcknowledgement immediately, then the result. A 15 s `asyncio.wait_for` guard returns a fallback message instead of hanging.
- Stable `AGENT_SEED` kept private and unchanged all week, so the `agent1q...` address never changes.
- Telemetry via the starter's `fetch_users_ping.py` (HMAC-SHA256 hashed user ids, channel `fetch`), with `MS_INGEST_KEY` in env.
- Runs 24/7 in mailbox mode; host still to be decided (see open questions).
- Direct handle URL `https://asi1.ai/ai/<handle>` is what gets submitted, never the generic asi1.ai link.

## Architecture

*Diagram: Website and ASI:One agent share one backend (architecture · 2 front doors, 1 backend)*

Both front doors call the same `/wrap` edge function, so scoring and AI lines are written once. No VM is needed except for the agent process, if the hosted option is not allowed.

## Speed, limits and secrets

The hard constraint is the Fetch.ai judge test: a structured agent reply in under 20 s, with no silent hang past 30 s.

| Area | Requirement |
| --- | --- |
| Agent latency | Acknowledge at once; result under 15 s for 4 users; fallback reply at 15 s |
| Web latency | Story ready in under 10 s for 8 users |
| GitHub fetch | Users fetched in parallel; commit search limited to 1,000 per user |
| GitHub rate limits | About 5,000 REST and GraphQL requests per hour; commit search about 30 per minute |
| Cache | Per-user stats cached 6 hours; a whole squad cached by its sorted usernames |
| AI call | One call per squad, 12 s timeout, template fallback |
| Secrets | `GITHUB_TOKEN`, `NEBIUS_API_KEY`, `MS_INGEST_KEY`, `AGENT_SEED` live only in server env or Supabase secrets; never in chat, code or git |
| Abuse | Max 8 usernames per request; simple per-IP rate limit on the wrap endpoint |

## Hackathon requirements

These come from the Merry Shipmas Fetch.ai playbook and the Power-Up rules; all must be done before Sat 19 Dec 23:59 PT.

- [ ] Agent stub registered with a stable `AGENT_SEED` (indexing takes 8 to 24 h)
- [ ] Valid `agent1q...` address verified from the Agentverse profile URL in app.merryshipmas.com
- [ ] Working direct link `https://asi1.ai/ai/<handle>` plus a one-line example prompt
- [ ] At least one real task (GitHub API call) finishing in under 20 s
- [ ] Telemetry wired via `fetch_users_ping.py`
- [ ] Live public website link added to My Project
- [ ] Nebius: AI lines run on Nebius Token Factory; public GitHub repo URL in the submission answers
- [ ] Shelled AI: one feature built with Shelled (planned: the share-card page)
- [ ] Feedback gate: give 2 reviews, receive 2, log 1 change
- [ ] Final submission sent

## 7-day build plan

*Diagram: Agent stub goes live on day 1, submission lands Saturday (build plan · 6 days, 1 gate)*

The agent stub comes first because ASI:One indexing takes up to a day; everything after it can slip by a few hours without risk.

## Scope and open questions

Out of scope for the hackathon: "Sign in with GitHub" for private data, GitLab or Bitbucket, accounts or saved history, payments.

Stretch goals, in order: downloadable story video, per-person Instagram card, squad leaderboard.

Open questions:

- Agent host: the starter's mailbox `agent.py` on an existing OCI VM, or an Agentverse Hosted Agent if the Shipmas help channel confirms it counts.
- Nebius credits: a Shipmas promo code for Token Factory is still to be requested in Alook.
- Backend: Lovable Cloud or a supabase.com free project for the edge functions.
- Shelled AI: exactly which feature to build with it, once its playbook is read.
