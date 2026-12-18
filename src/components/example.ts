import type { SquadPayload } from "@/lib/types";

export const example: SquadPayload = {
  slug: "sample",
  squadName: "The Merge Conflicts",
  year: 2026,
  createdAt: "2026-12-18",
  totalContributions: 4286,
  ai: false,
  totals: { contributions: 4286, pullRequests: 329, reviews: 215, lateNights: 93, longestStreak: 67, languages: 8 },
  summary: "Three friends, one very busy repo.",
  members: [
    {
      username: "luna",
      avatarUrl: "",
      awardId: "owl",
      award: "Night Owl",
      contributions: 1500,
      stat: { value: 86, suffix: "", display: "86", label: "nights coding past midnight" },
      line: "You and the moon were the only ones still reviewing that pull request.",
      colors: { paper: "#FFD23F", ribbon: "#FF4B2B", ink: "#15151b" },
    },
    {
      username: "devon",
      avatarUrl: "",
      awardId: "reviews",
      award: "Review Royalty",
      contributions: 1130,
      stat: { value: 192, suffix: "", display: "192", label: "pull requests reviewed" },
      line: "You spotted the typo in a file nobody else even opened.",
      colors: { paper: "#7FE3B8", ribbon: "#2140F2", ink: "#15151b" },
    },
    {
      username: "pixel",
      avatarUrl: "",
      awardId: "streak",
      award: "Streak Keeper",
      contributions: 1656,
      stat: { value: 67, suffix: "", display: "67", label: "days in a row" },
      line: "You kept the green squares going through two vacations and a power cut.",
      colors: { paper: "#FFB3A3", ribbon: "#FFD23F", ink: "#15151b" },
    },
  ],
};
