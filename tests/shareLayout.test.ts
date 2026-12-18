import { describe, expect, it } from "vitest";
import { palettes, posterHeight, ranked } from "../src/lib/shareLayout";
import { example } from "../src/components/example";

describe("share card layout", () => {
  it("keeps the whole squad in rank order without changing the story order", () => {
    const members = Array.from({ length: 8 }, (_, i) => ({ ...example.members[0], username: "user" + i, rank: 8 - i }));
    expect(ranked(members).map((m) => m.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(members[0].rank).toBe(8);
    expect(new Set(palettes.map(([paper]) => paper)).size).toBe(8);
  });
  it("sorts older squads without ranks by contribution count", () => {
    expect(ranked(example.members).map((m) => m.contributions)).toEqual([1656, 1500, 1130]);
  });
  it("reserves a full row for a final unpaired member", () => {
    expect([2, 3, 4, 5, 6, 7, 8].map(posterHeight)).toEqual([1284, 1909, 1909, 2534, 2534, 3159, 3159]);
  });
  it("matches the OG board height for 2 and 8 members", () => {
    expect(posterHeight(2)).toBe(1284);
    expect(posterHeight(8)).toBe(3159);
  });
});
