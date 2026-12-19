import { describe, expect, it } from "vitest";
import { assignAwards, buildMembers, metricFor, rankMembers } from "../supabase/functions/wrap/scoring";
import type { UserStats } from "../supabase/functions/wrap/types";

function user(username: string, over: Partial<UserStats> = {}): UserStats {
  return {
    username,
    avatarUrl: `https://avatars.githubusercontent.com/${username}`,
    name: null,
    createdAt: "2020-01-01T00:00:00Z",
    followers: 0,
    totalContributions: 0,
    totalCommits: 0,
    totalPRs: 0,
    totalReviews: 0,
    totalIssues: 0,
    restrictedContributions: 0,
    longestStreak: 0,
    busiestDay: null,
    busiestMonth: null,
    deadMonths: 12,
    commitsSampled: 0,
    nightCommits: 0,
    weekendCommits: 0,
    lowEffortCommits: 0,
    languages: [],
    languageCount: 0,
    reposCreated2026: 0,
    graveyardRepos: 0,
    totalStars: 0,
    topRepoStars: 0,
    topRepoName: null,
    ...over,
  };
}

describe("assignAwards", () => {
  it("gives every person exactly one unique award", () => {
    const users = [
      user("rahul", { totalContributions: 1964, totalCommits: 900, commitsSampled: 300, nightCommits: 20 }),
      user("priya", { totalContributions: 900, totalCommits: 400, commitsSampled: 300, nightCommits: 140 }),
      user("satyam", { totalContributions: 700, totalCommits: 500, commitsSampled: 300, lowEffortCommits: 120 }),
      user("meera", { totalContributions: 3 }),
    ];
    const assigned = assignAwards(users);
    expect(assigned).toHaveLength(4);
    const ids = assigned.map((a) => a.awardId);
    expect(new Set(ids).size).toBe(4);
    expect(assigned.find((a) => a.stats.username === "rahul")?.awardId).toBe("mvp");
    expect(assigned.find((a) => a.stats.username === "priya")?.awardId).toBe("night_owl");
    expect(assigned.find((a) => a.stats.username === "satyam")?.awardId).toBe("final_v2_real");
    expect(assigned.find((a) => a.stats.username === "meera")?.awardId).toBe("ghost");
  });

  it("is deterministic for ties (alphabetical fallback)", () => {
    const a = user("alice", { totalContributions: 10 });
    const b = user("bob", { totalContributions: 10 });
    const first = assignAwards([b, a]);
    const second = assignAwards([a, b]);
    expect(first.map((x) => [x.stats.username, x.awardId])).toEqual(second.map((x) => [x.stats.username, x.awardId]));
  });

  it("gives a zero-activity user Ghost", () => {
    const users = [user("active", { totalContributions: 50, longestStreak: 5 }), user("quiet", { totalContributions: 0 })];
    const assigned = assignAwards(users);
    expect(assigned.find((a) => a.stats.username === "quiet")?.awardId).toBe("ghost");
  });

  it("always gives Ghost to the fewest contributor, even when awards are sparse", () => {
    const users = [
      user("big", { totalContributions: 6740 }),
      user("mid", { totalContributions: 3836 }),
      user("low", { totalContributions: 935, totalCommits: 100, commitsSampled: 100, nightCommits: 32 }),
    ];
    const assigned = assignAwards(users);
    expect(assigned).toHaveLength(3);
    expect(assigned.find((a) => a.stats.username === "low")?.awardId).toBe("ghost");
    expect(assigned.find((a) => a.stats.username === "big")?.awardId).toBe("mvp");
    expect(assigned.find((a) => a.stats.username === "mid")?.awardId).not.toBe("ghost");
    expect(new Set(assigned.map((a) => a.awardId)).size).toBe(3);
  });

  it("never repeats an award for 8 users", () => {
    const users = Array.from({ length: 8 }, (_, i) =>
      user(`u${i}`, {
        totalContributions: (i + 1) * 10,
        totalCommits: 50,
        commitsSampled: 50,
        nightCommits: i,
        weekendCommits: i,
        longestStreak: i * 2,
        languages: Array.from({ length: i }, (_, k) => `L${k}`),
        languageCount: i,
        totalReviews: i * 3,
        graveyardRepos: i % 4,
        lowEffortCommits: 20 - i,
      }),
    );
    const ids = assignAwards(users).map((a) => a.awardId);
    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(8);
  });

  it("never hands out a signal award with a zero stat", () => {
    // Only contributions differ: nobody has night, weekend, streak, review... signals.
    const users = ["a", "b", "c", "d"].map((u, i) => user(u, { totalContributions: (i + 1) * 100, totalCommits: 50 }));
    const assigned = assignAwards(users);
    for (const { stats, awardId } of assigned) {
      if (awardId === "ghost" || awardId === "steady_shipper") continue;
      expect(metricFor(awardId, stats).primary).toBeGreaterThan(0);
    }
    expect(assigned.find((a) => a.stats.username === "d")?.awardId).toBe("mvp");
    expect(assigned.find((a) => a.stats.username === "a")?.awardId).toBe("ghost");
    expect(assigned.filter((a) => a.awardId === "steady_shipper")).toHaveLength(2);
  });

  it("gives The Reviewer only to someone who actually reviewed", () => {
    const users = [
      user("top", { totalContributions: 900, totalCommits: 500 }),
      user("rev", { totalContributions: 400, totalCommits: 100, totalReviews: 60 }),
      user("idle", { totalContributions: 300, totalCommits: 200 }),
      user("low", { totalContributions: 10 }),
    ];
    const assigned = assignAwards(users);
    expect(assigned.find((a) => a.stats.username === "rev")?.awardId).toBe("reviewer");
    expect(assigned.find((a) => a.stats.username === "idle")?.awardId).toBe("steady_shipper");
  });

  it("never shows a signal award whose displayed stat rounds to zero", () => {
    const users = [
      user("top", { totalContributions: 900, totalCommits: 500 }),
      // 1 review per 100 commits: positive metric, but displays as "0.0×".
      user("tiny", { totalContributions: 400, totalCommits: 100, totalReviews: 1 }),
      // 1 night commit of 300 sampled: positive metric, but displays as "0%".
      user("dim", { totalContributions: 300, totalCommits: 300, commitsSampled: 300, nightCommits: 1 }),
      user("low", { totalContributions: 10 }),
    ];
    const members = buildMembers(users);
    for (const m of members) {
      if (m.awardId === "ghost") continue;
      expect(m.stat.value, `${m.username} got ${m.award} with ${m.stat.display}`).toBeGreaterThan(0);
    }
    expect(members.find((m) => m.username === "tiny")?.awardId).toBe("steady_shipper");
    expect(members.find((m) => m.username === "dim")?.awardId).toBe("steady_shipper");
  });
});

describe("metrics", () => {
  it("reviewer ratio uses reviews per commit", () => {
    expect(metricFor("reviewer", user("x", { totalReviews: 30, totalCommits: 10 })).primary).toBe(3);
  });
  it("one-hit wonder is 0 without stars", () => {
    expect(metricFor("one_hit_wonder", user("x")).primary).toBe(0);
  });
  it("one-hit wonder ratio with stars", () => {
    expect(metricFor("one_hit_wonder", user("x", { totalStars: 100, topRepoStars: 80 })).primary).toBeCloseTo(0.8);
  });
  it("night owl share is 0 when no commits were sampled", () => {
    expect(metricFor("night_owl", user("x", { commitsSampled: 0, nightCommits: 0 })).primary).toBe(0);
  });
});

describe("buildMembers + rankMembers", () => {
  it("formats display stats and ranks by contributions", () => {
    const users = [
      user("rahul", { totalContributions: 1964 }),
      user("priya", { totalContributions: 900, totalCommits: 100, commitsSampled: 100, nightCommits: 41 }),
      user("meera", { totalContributions: 3 }),
    ];
    const members = buildMembers(users);
    const mvp = members.find((m) => m.username === "rahul")!;
    expect(mvp.award).toBe("MVP");
    expect(mvp.stat.display).toBe("1,964");
    expect(mvp.stat.label).toContain("contributions");
    const owl = members.find((m) => m.username === "priya")!;
    expect(owl.award).toBe("Night Owl");
    expect(owl.stat.display).toBe("41%");
    expect(members.find((m) => m.username === "meera")!.award).toBe("Ghost");
    const ranked = rankMembers(members);
    expect(ranked[0].username).toBe("rahul");
  });

  it("formats reviewer ratio with one decimal and ×", () => {
    const users = [
      user("a", { totalContributions: 100, totalReviews: 30, totalCommits: 10 }),
      user("b", { totalContributions: 500, totalCommits: 100, commitsSampled: 100, nightCommits: 50 }),
      user("c", { totalContributions: 400, totalCommits: 100, commitsSampled: 100, weekendCommits: 50 }),
      user("d", { totalContributions: 300, longestStreak: 12 }),
      user("e", { totalContributions: 200, lowEffortCommits: 40 }),
      user("f", { totalContributions: 50 }),
    ];
    const reviewer = buildMembers(users).find((m) => m.username === "a")!;
    expect(reviewer.award).toBe("The Reviewer");
    expect(reviewer.stat.display).toBe("3.0×");
  });
});
