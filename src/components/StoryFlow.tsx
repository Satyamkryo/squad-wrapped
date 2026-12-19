"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import Card from "./Card";
import Story from "./Story";
import type { SquadPayload } from "@/lib/types";

/** Key on history.state holding the slide a story entry should open at. */
const START_KEY = "swStart";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readStart(): number {
  const v = (window.history.state as Record<string, unknown> | null)?.[START_KEY];
  return typeof v === "number" ? v : 0;
}

/** Merge into the current history entry's state (keeps the Next.js router's own fields). */
function stateWith(start: number) {
  return { ...(window.history.state ?? {}), [START_KEY]: start };
}

/**
 * Story and squad card as one client-side flow. /s/<slug>/story and /s/<slug>/card both
 * render this, and moving between them only swaps the URL (history.pushState, which the
 * Next.js router keeps in sync with usePathname). No server round trip, no reload, so the
 * jingle keeps looping and Back/Forward between story and card is instant.
 *
 * Each story history entry remembers its own starting slide, so a finished story reopens
 * at its last slide on Back even after a replay was pushed on top of it.
 */
export default function StoryFlow({ squad }: { squad: SquadPayload }) {
  const pathname = usePathname();
  const storyUrl = `/s/${squad.slug}/story`;
  const cardUrl = `/s/${squad.slug}/card`;
  const lastSlide = squad.members.length; // intro is slide 0
  // Server render (and hydration) always starts at the intro; the client then reads the entry's slide.
  const startAt = useSyncExternalStore(subscribe, readStart, () => 0);

  if (pathname === cardUrl) {
    return (
      <Card
        squad={squad}
        onReplay={() => {
          // A fresh entry starting at the intro; earlier story entries keep their own slide.
          window.history.pushState({ [START_KEY]: 0 }, "", storyUrl);
        }}
      />
    );
  }

  return (
    <Story
      key={startAt}
      squad={squad}
      startAt={startAt}
      onDone={() => {
        // Coming Back to this story entry should land on its last slide, not the intro.
        window.history.replaceState(stateWith(lastSlide), "", window.location.href);
        window.history.pushState({ [START_KEY]: 0 }, "", cardUrl);
        window.scrollTo(0, 0);
      }}
    />
  );
}
