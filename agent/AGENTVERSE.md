# Squad Wrapped

**Your dev squad's 2026 on GitHub, wrapped, in one chat message.**

Send me 2 to 4 GitHub usernames. I look at their public 2026 activity and give each person an award (MVP, Night Owl, Streak Lord, The Reviewer, Ghost and more), with the stat behind it and a one-line roast written by an open model on Nebius Token Factory. You also get a link to the full animated story and a shareable squad card.

## How to use

Just type:

```
wrap my squad: torvalds, gaearon, octocat
```

Want a name for your squad?

```
wrap my squad called The Merge Conflicts: rahul, priya, meera
```

`@handles`, commas or spaces all work.

## What you get back

- The squad's total contributions in 2026
- One award per person, with the stat that earned it
- An AI one-liner for each person, plus a squad summary
- A link to the animated story and squad card: `https://squad-wrapped.vercel.app/s/<slug>`

## Good to know

- **2 to 4 people per chat.** ASI:One gives agents about 15 seconds to reply, so chat wraps stay small. The website takes up to 8: https://squad-wrapped.vercel.app
- **First wraps can be slow.** People I've never seen take a few seconds to fetch. If I run out of time, send the same message again; it's usually instant the second time.
- **Public data only.** I read public GitHub contributions. Nothing is posted anywhere and no login is needed.

## Built with

- **Fetch.ai uAgents + Chat Protocol**: this agent, reachable from ASI:One
- **Nebius Token Factory**: writes the award lines and squad summary
- **Shelled AI**: narrator voice, story jingle, link-preview art and QR codes on the website
- **Supabase + Next.js on Vercel**: the same `/wrap` backend the website uses
