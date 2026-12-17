import { describe, expect, it } from "vitest";
import { calendarStats, commitTiming, isLowEffortMessage } from "../supabase/functions/wrap/github";

describe("calendarStats", () => {
  it("computes longest streak, busiest day and dead months", () => {
    const days = [
      { date: "2026-01-01", contributionCount: 1 },
      { date: "2026-01-02", contributionCount: 3 },
      { date: "2026-01-03", contributionCount: 2 },
      { date: "2026-01-04", contributionCount: 0 },
      { date: "2026-01-05", contributionCount: 5 },
      { date: "2026-02-01", contributionCount: 9 },
      { date: "2026-02-02", contributionCount: 9 },
    ];
    const s = calendarStats(days);
    expect(s.totalContributions).toBe(29);
    expect(s.longestStreak).toBe(3);
    expect(s.busiestDay).toEqual({ date: "2026-02-01", count: 9 });
    expect(s.busiestMonth).toBe("2026-02");
    expect(s.deadMonths).toBe(10);
  });

  it("handles an empty year", () => {
    const s = calendarStats([]);
    expect(s.totalContributions).toBe(0);
    expect(s.longestStreak).toBe(0);
    expect(s.busiestDay).toBeNull();
    expect(s.busiestMonth).toBeNull();
  });
});

describe("isLowEffortMessage", () => {
  it.each(["fix", "Fix", "fixes", "wip", "WIP", "final", "final v2", "Final_v2_REAL", "pls work", "plz work pls", "update", "test", "asdf", "fix typo", "fix bug pls", ""])(
    "treats %j as low effort",
    (m) => expect(isLowEffortMessage(m)).toBe(true),
  );
  it.each(["Add OAuth login flow for GitHub app", "Refactor scoring pipeline to be deterministic", "Implement caching layer for user stats", "fix race condition in worker pool when queue drains"])(
    "treats %j as real work",
    (m) => expect(isLowEffortMessage(m)).toBe(false),
  );
  it("only looks at the first line", () => {
    expect(isLowEffortMessage("Implement rate limiting\n\nfix")).toBe(false);
  });
});

describe("commitTiming", () => {
  it("uses the author's local offset for night and weekday", () => {
    // 02:30 local Saturday 2026-03-07 → night + weekend
    const t = commitTiming(["2026-03-07T02:30:00+05:30"]);
    expect(t).toEqual({ night: 1, weekend: 1 });
  });
  it("counts daytime weekday commits in neither bucket", () => {
    // 14:00 local Monday 2026-03-09
    const t = commitTiming(["2026-03-09T14:00:00+05:30"]);
    expect(t).toEqual({ night: 0, weekend: 0 });
  });
  it("treats 05:00 as daytime and 04:59 as night", () => {
    expect(commitTiming(["2026-03-09T04:59:00Z"]).night).toBe(1);
    expect(commitTiming(["2026-03-09T05:00:00Z"]).night).toBe(0);
  });
  it("ignores malformed dates", () => {
    expect(commitTiming(["not-a-date"])).toEqual({ night: 0, weekend: 0 });
  });
});
