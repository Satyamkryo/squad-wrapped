# Canvas → app UI sync

Date: 2026-12-18 · Status: approved

## Intent
The "Squad Wrapped design" canvas is the approved look. The app is half there: Landing, Story, Card, Loading
(and the poster renderer) already carry Astra's new Bauhaus-playful style, but the shared-link, broken-link and
"couldn't wrap" screens, fonts, logo and OG image are still old or missing. Goal: every screen in the app looks
and behaves like its canvas board, with the existing data wiring untouched. Deadline: Merry Shipmas ends Dec 19.

## Goals
- All 7 screens match the canvas at 390px (mobile) and 1440px (desktop), one responsive component each
  (existing 900px breakpoint).
- Fonts match: Outfit (headings/body), Rammetto One (story and award titles), Shrikhand ("wrapped.").
- New logo (gift + commit grid) as wordmark mark and favicon; squad/member share PNGs (`renderPrint.ts`) match the OG and Share boards;
  the 1200×630 link-preview image (no board) only gets the new fonts/palette.
- Page-edits made on the canvas after the Astra port are carried over (landing characters placement, spread-out
  Lost illustration, zigzag strips removed on desktop Shared/Lost/Oops).

## Non-goals
- No backend, scoring, API, Supabase or route changes. No new features.
- Award names stay as the backend produces them (Streak Lord, The Reviewer); demo data in `example.ts` keeps its samples.
- Shelled features (jingle, narrator, QR, poster art) and PrintPicker keep working as they do now.

## Anti-goals (would make this a failure even if it looks right)
- Any regression in: username check, `/wrap` → story redirect, error-code copy, story autoplay/swipe/arrows/sound,
  share link, PNG download/share.
- Losing Astra's uncommitted work, or committing `.env*` files.

## Constraints
- Installed `node_modules` are Windows-only: verify on a clean copy (typecheck, `next build`, screenshots at
  390/1440 next to the canvas boards). Final `npm run dev` look is on the user's PC.
- Edit only what differs from the canvas; leave already-identical files alone (Story, Loading, Graphics are
  byte-identical to the files the canvas was ported from).
- No AI attribution in commits, PRs or files.

## Approaches
- **A. Edit existing components (chosen).** Port canvas markup/CSS into current components; logic and data wiring
  stay. Least risk to working flows.
- B. Replace with canvas-derived components. Closest on day one, but discards Astra's responsive CSS and needs
  logic re-attached everywhere. Rejected.

## Mapping
| Canvas board | App |
| --- | --- |
| Main / MainDesktop | `Landing.tsx` |
| Loading / LoadingDesktop | `Loading.tsx` (running state) |
| Oops / OopsDesktop | `Loading.tsx` (failed state: "couldn't wrap") |
| Story / StoryDesktop | `Story.tsx` |
| Card / CardDesktop | `Card.tsx`, `PrintPicker`, `renderPrint.ts` |
| Shared / SharedDesktop | `Screens.tsx` → `SharedLink` |
| Lost / LostDesktop | `Screens.tsx` → `BrokenLink` |
| OG (the tall 1080px squad share image) | `renderPrint.ts` squad poster |
| ShareRahul/Luna/Pixel/Meera (1080×1350 member cards) | `renderPrint.ts` member PNG |
| (no board) | `s/[slug]/opengraph-image.tsx` 1200×630 link preview: fonts/palette only |
| Logo | wordmark in `Landing`/screens, `src/app/icon.svg` |

## Process
1. Branch `ui/canvas-sync`; commit the current uncommitted tree as-is (own commit, user's git identity).
2. Add Rammetto One via `next/font` in `layout.tsx`.
3. Per screen: diff canvas board vs component, change only real differences, screenshot both, fix gaps.
4. Typecheck + build + existing vitest suite on a clean copy; screenshot all screens at 390 and 1440.
5. Separate commits per area (fonts/logo, shared+lost, oops, landing, card/share/OG).

## Left to the builder
Exact per-screen CSS/markup differences (found by diffing), selector cleanup of the now-dead old-style rules in
`globals.css`, and any small spacing calls — each reported in the final summary.
