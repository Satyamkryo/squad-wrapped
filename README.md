# Squad Wrapped

Spotify Wrapped for a whole dev friend group: type 2–8 GitHub usernames and get AI-written awards, an animated story and a shareable squad card for 2026.

Two front doors, one backend:

- **Website** — Next.js 15 (App Router) on Vercel
- **ASI:One agent** — thin Python wrapper that calls the same `POST /wrap` endpoint (separate repo/process)

## Architecture

```
Browser ──► Next.js on Vercel
              │  POST/GET  (apikey = publishable key)
              ▼
        Supabase Edge Function  `wrap`   (Deno)
              │  service-role key (server only)
              ▼
        Postgres: squads · user_stats · username_checks · rate_events   (RLS, no anon access)
              │
              ├──► GitHub GraphQL + REST search API   (GITHUB_TOKEN, server-side only)
              └──► Nebius Token Factory chat completions (NEBIUS_API_KEY, 12 s timeout, template fallback)
```

### Routes

| Route | What it is |
| --- | --- |
| `/` | Landing — squad name + 2–8 usernames, inline "does this GitHub user exist?" check |
| `/wrap?squad=…&u=…` | Loading screen — calls `POST /wrap`, shows live progress, then redirects to the story |
| `/s/<slug>` | Shared-link entry ("… got wrapped") or "Nothing to unwrap here" for bad links |
| `/s/<slug>/story` | Animated story: intro slide + one award slide per person (tap / swipe / arrow keys) |
| `/s/<slug>/card` | Squad card — share a link, export the full squad poster or a 1080×1350 member PNG, replay the story |
| `/s/<slug>/opengraph-image` | 1200×630 PNG generated on the server (`next/og`), used for OG/Twitter previews. The browser renders the downloadable cards. |

### Backend endpoints (`wrap` edge function)

| Call | Purpose |
| --- | --- |
| `GET /wrap` | Health check |
| `GET /wrap?check=<username>` | Does this GitHub user exist? (cached 24 h, rate-limited) |
| `GET /wrap?slug=<slug>` | Fetch a stored squad payload |
| `POST /wrap` `{ squadName, usernames[] }` | Validate → rate limit → cache → fetch GitHub → score awards → AI lines → store squad → return payload |

## Awards (deterministic, computed in code)

| Award | Rule |
| --- | --- |
| MVP | Most total contributions in 2026 |
| Night Owl | Highest share of commits 00:00–05:00 author-local time |
| Weekend Warrior | Highest share of commits on Sat/Sun |
| Streak Lord | Longest daily contribution streak |
| Final_v2_REAL | Most low-effort commit messages ("fix", "wip", "final", "pls work"…) |
| Polyglot | Most languages across repos pushed to in 2026 |
| The Reviewer | Highest PR-reviews-to-own-commits ratio |
| Graveyard Keeper | Most 2026 repos with no push after their first week |
| One-Hit Wonder | Largest share of stars in a single repo |
| Ghost | Fewest contributions in the squad (always the last person left) |

One award per person, never repeated. Awards without a positive signal are skipped; ties break by secondary metric, then alphabetically. See `supabase/functions/wrap/scoring.ts` and `tests/`.

## Security

- `GITHUB_TOKEN`, `NEBIUS_API_KEY` live only as Supabase Edge Function secrets. The browser only ever sees the publishable Supabase key.
- All four tables have RLS enabled with **no policies** and `anon`/`authenticated` privileges revoked — only the service role (inside the edge function) can read/write.
- Input validation on every field (username regex per GitHub rules, squad name length/charset, slug regex, body size cap).
- Per-IP sliding-window rate limits stored as salted SHA-256 hashes: 12 wraps / 10 min, 60 username checks / 10 min.
- CORS restricted to `ALLOWED_ORIGINS`; security headers + CSP on the Next.js app.
- AI: only computed stats are sent (no bios/commit text), output is validated (JSON, ≤ 20 words, length caps) with deterministic template fallback; React escapes all rendered text.
- Slugs are random 10-char base32 (non-enumerable).

## Shelled AI power-up

Four features are built with Shelled's no-key MCP servers (no account credits needed):

| Feature | Shelled server | Where |
| --- | --- | --- |
| Story jingle (`public/audio/jingle.mp3`, 84 s) | Sheep Music MCP (`sheep.music/mcp`) | plays on the story intro slide, mute button top-right |
| Narrator voiceover (`public/audio/narrator.mp3`, 15 s) | Voice Studio MCP (`app.shelled.ai/api/voice-studio/mcp`) | "▶ Play narrator" button on the squad card |
| "Squad Wrapped" poster illustration (`public/img/shelled-hero.png` / `.webp`) | Eye.Art MCP (`eye.art/api/eye-mcp`) | landing-page credit, fallback OG image |
| Per-squad QR code (`/api/qr?slug=…`) | QR MCP (`qrmcp.tools/mcp`) | "Scan to open on your phone" on the squad card |

`/api/qr` calls the QR MCP at request time (8 s timeout) and caches the SVG at the edge for a week.

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest: scoring, validation, GitHub helpers
npm run build
```

`.env.local` (already created, gitignored) holds the public Supabase URL + publishable key.

## Deploying

- **Frontend**: Vercel project connected to this repo. Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`.
- **Backend**: `supabase/functions/wrap/*` deployed with `verify_jwt: false` (the function does its own auth/rate-limiting). Secrets to set in Supabase → Edge Functions → Secrets:

| Secret | Notes |
| --- | --- |
| `GITHUB_TOKEN` | Fine-grained PAT, public repositories read-only |
| `NEBIUS_API_KEY` | Nebius Token Factory key |
| `NEBIUS_MODEL_ID` | default `Qwen/Qwen3-30B-A3B-Instruct-2507` |
| `NEBIUS_BASE_URL` | default `https://api.tokenfactory.nebius.com/v1` |
| `ALLOWED_ORIGINS` | comma-separated, e.g. `https://<domain>,http://localhost:3000` |
| `RATE_LIMIT_SALT` | random string |

## Repo layout

```
src/                         Next.js app (landing, loading, story, card, OG image)
supabase/functions/wrap/     Edge function: index, github, scoring, ai, templates, validation, types
supabase/migrations/         SQL schema
tests/                       Vitest unit tests
docs/                        PRD
design system/               Source design screens
```
