import type { MemberResult } from "./types";

// Paper, large circle, photo, and photo corner from the eight share artboards.
export const palettes = [
  ["#E2F21C", "#FF3B2F", "#FF9ED8", "#FF3B2F"],
  ["#23B25A", "#FF9ED8", "#E2F21C", "#3A36F2"],
  ["#FF3B2F", "#E2F21C", "#FF9ED8", "#E2F21C"],
  ["#FFFFFF", "#A98BFF", "#EDEDED", "#FF9ED8"],
  ["#FF8A00", "#23B25A", "#FFFFFF", "#FF3B2F"],
  ["#3FD0E6", "#FFE01A", "#FF9ED8", "#3A36F2"],
  ["#A98BFF", "#FF8A00", "#FFFFFF", "#23B25A"],
  ["#FFE01A", "#3FD0E6", "#3FD0E6", "#3A36F2"],
] as const;

export function ranked(members: MemberResult[]) {
  return [...members].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99) || b.contributions - a.contributions);
}

export const posterHeight = (count: number) => 659 + Math.ceil(count / 2) * 625;
