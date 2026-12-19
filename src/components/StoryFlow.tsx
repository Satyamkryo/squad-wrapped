"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import Card from "./Card";
import Story from "./Story";
import type { SquadPayload } from "@/lib/types";

/**
 * Story and squad card as one client-side flow. /s/<slug>/story and /s/<slug>/card both
 * render this, and moving between them only swaps the URL (history.pushState, which the
 * Next.js router keeps in sync with usePathname). No server round trip, no reload, so the
 * jingle keeps looping and Back/Forward between story and card is instant.
 */
export default function StoryFlow({ squad }: { squad: SquadPayload }) {
  const pathname = usePathname();
  const storyUrl = `/s/${squad.slug}/story`;
  const cardUrl = `/s/${squad.slug}/card`;
  const lastSlide = squad.members.length; // intro is slide 0
  // Coming back from the card (browser Back) lands on the last slide, not the intro.
  const [startAt, setStartAt] = useState(0);

  if (pathname === cardUrl) {
    return (
      <Card
        squad={squad}
        onReplay={() => {
          setStartAt(0);
          window.history.pushState(null, "", storyUrl);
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
        setStartAt(lastSlide);
        window.history.pushState(null, "", cardUrl);
        window.scrollTo(0, 0);
      }}
    />
  );
}
