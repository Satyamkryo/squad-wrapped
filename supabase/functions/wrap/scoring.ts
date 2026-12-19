import type { AwardColors, AwardId, MemberResult, UserStats } from "./types.ts";

export const AWARDS: { id: AwardId; title: string; colors: AwardColors }[] = [
  { id: "mvp", title: "MVP", colors: { paper: "#FFD23F", ribbon: "#2140F2", ink: "#0B1B66" } },
  { id: "night_owl", title: "Night Owl", colors: { paper: "#7FE3B8", ribbon: "#FF4B2B", ink: "#0B1B66" } },
  { id: "weekend_warrior", title: "Weekend Warrior", colors: { paper: "#FFB3A3", ribbon: "#2140F2", ink: "#0B1B66" } },
  { id: "streak_lord", title: "Streak Lord", colors: { paper: "#2140F2", ribbon: "#FFD23F", ink: "#FFFFFF" } },
  { id: "final_v2_real", title: "Final_v2_REAL", colors: { paper: "#FF4B2B", ribbon: "#0B1B66", ink: "#FFFFFF" } },
  { id: "polyglot", title: "Polyglot", colors: { paper: "#B3F0D4", ribbon: "#2140F2", ink: "#0B1B66" } },
  { id: "reviewer", title: "The Reviewer", colors: { paper: "#DDE2FF", ribbon: "#FF4B2B", ink: "#0B1B66" } },
  { id: "graveyard_keeper", title: "Graveyard Keeper", colors: { paper: "#C9CFF2", ribbon: "#2140F2", ink: "#0B1B66" } },
  { id: "one_hit_wonder", title: "One-Hit Wonder", colors: { paper: "#FFE38A", ribbon: "#FF4B2B", ink: "#0B1B66" } },
  { id: "steady_shipper", title: "Steady Shipper", colors: { paper: "#BDBBFF", ribbon: "#FF4B2B", ink: "#0B1B66" } },
  { id: "ghost", title: "Ghost", colors: { paper: "#EEF1FF", ribbon: "#2140F2", ink: "#0B1B66" } },
];

const AWARD_BY_ID = Object.fromEntries(AWARDS.map((a) => [a.id, a])) as Record<AwardId, (typeof AWARDS)[number]>;

type Metric = { primary: number; secondary: number };

function share(part: number, whole: number): number {
  return whole > 0 ? part / whole : 0;
}

/** Score of a user for an award. Higher is better. */
export function metricFor(id: AwardId, s: UserStats): Metric {
  switch (id) {
    case "mvp":
      return { primary: s.totalContributions, secondary: s.totalCommits };
    case "night_owl":
      return { primary: share(s.nightCommits, s.commitsSampled), secondary: s.nightCommits };
    case "weekend_warrior":
      return { primary: share(s.weekendCommits, s.commitsSampled), secondary: s.weekendCommits };
    case "streak_lord":
      return { primary: s.longestStreak, secondary: s.totalContributions };
    case "polyglot":
      return { primary: s.languageCount, secondary: s.languages.length };
    case "reviewer":
      return { primary: share(s.totalReviews, s.totalCommits), secondary: s.totalReviews };
    case "graveyard_keeper":
      return { primary: s.graveyardRepos, secondary: s.reposCreated2026 };
    case "final_v2_real":
      return { primary: s.lowEffortCommits, secondary: share(s.lowEffortCommits, s.commitsSampled) };
    case "one_hit_wonder":
      return {
        primary: s.totalStars > 0 ? share(s.topRepoStars, s.totalStars) : 0,
        secondary: s.topRepoStars,
      };
    case "steady_shipper":
      return { primary: s.totalContributions, secondary: s.totalCommits };
    case "ghost":
      // Fewest contributions: negate so "higher is better" stays consistent.
      return { primary: -s.totalContributions, secondary: -s.totalCommits };
  }
}

function statFor(id: AwardId, s: UserStats): { value: number; suffix: string; label: string } {
  const pct = (x: number) => Math.round(x * 100);
  switch (id) {
    case "mvp":
      return { value: s.totalContributions, suffix: "", label: "contributions, most in the squad" };
    case "night_owl":
      return { value: pct(share(s.nightCommits, s.commitsSampled)), suffix: "%", label: "of commits between midnight and 5 AM" };
    case "weekend_warrior":
      return { value: pct(share(s.weekendCommits, s.commitsSampled)), suffix: "%", label: "of commits on Saturdays and Sundays" };
    case "streak_lord":
      return { value: s.longestStreak, suffix: "", label: "days in a row, longest streak in the squad" };
    case "polyglot":
      return { value: s.languageCount, suffix: "", label: "languages across repos touched in 2026" };
    case "reviewer": {
      const ratio = s.totalCommits > 0 ? s.totalReviews / s.totalCommits : s.totalReviews;
      return { value: Math.round(ratio * 10) / 10, suffix: "×", label: "PR reviews per commit" };
    }
    case "graveyard_keeper":
      return { value: s.graveyardRepos, suffix: "", label: "repos untouched after their first week" };
    case "final_v2_real":
      return { value: s.lowEffortCommits, suffix: "", label: 'commits that just said "fix" or "wip"' };
    case "one_hit_wonder":
      return { value: pct(share(s.topRepoStars, s.totalStars)), suffix: "%", label: "of their stars live in one repo" };
    case "steady_shipper":
      return { value: s.totalContributions, suffix: "", label: "contributions, shipped steadily all year" };
    case "ghost":
      return { value: s.totalContributions, suffix: "", label: "public contributions all year" };
  }
}

function displayStat(value: number, suffix: string): string {
  const formatted = suffix === "×" || !Number.isInteger(value) ? value.toFixed(1) : value.toLocaleString("en-US");
  return formatted + suffix;
}

/**
 * A person has earned an award only if they have the signal AND the number shown on
 * the slide isn't zero after rounding (1 review per 100 commits would read "0.0×").
 */
function earned(id: AwardId, s: UserStats): boolean {
  return metricFor(id, s).primary > 0 && statFor(id, s).value > 0;
}

/**
 * Pick the `count` best users for `id` from `pool`.
 * Deterministic: ties broken by secondary metric, then alphabetically by username.
 */
export function pickBest(id: AwardId, pool: UserStats[], count = 1): UserStats[] {
  const scored = pool.map((s) => ({ s, m: metricFor(id, s) }));
  scored.sort((a, b) => {
    if (b.m.primary !== a.m.primary) return b.m.primary - a.m.primary;
    if (b.m.secondary !== a.m.secondary) return b.m.secondary - a.m.secondary;
    return a.s.username.localeCompare(b.s.username);
  });
  return scored.slice(0, count).map((x) => x.s);
}

/**
 * Assign exactly one award per person. Signal-based awards are never repeated and
 * never handed to someone with no signal for them; people left without an earned
 * award get Steady Shipper (the only award that can repeat). Ghost goes to the
 * fewest contributor.
 */
export function assignAwards(users: UserStats[]): { stats: UserStats; awardId: AwardId }[] {
  if (users.length === 0) return [];
  if (users.length === 1) return [{ stats: users[0], awardId: "ghost" }];
  const pool = [...users];
  const assigned: { stats: UserStats; awardId: AwardId }[] = [];
  const order: AwardId[] = [
    "mvp",
    "night_owl",
    "weekend_warrior",
    "streak_lord",
    "final_v2_real",
    "polyglot",
    "reviewer",
    "graveyard_keeper",
    "one_hit_wonder",
  ];
  const take = (id: AwardId) => {
    const [best] = pickBest(id, pool, 1);
    pool.splice(pool.indexOf(best), 1);
    assigned.push({ stats: best, awardId: id });
  };
  // Ghost always goes to the fewest-contributor in the squad, reserved up front.
  const ghost = pickBest("ghost", users, 1)[0];
  pool.splice(pool.indexOf(ghost), 1);
  // First pass: only hand out awards somebody actually has a signal for.
  for (const id of order) {
    if (pool.length === 0) break;
    const [best] = pickBest(id, pool, 1);
    if (earned(id, best)) take(id);
  }
  // Second pass: people still waiting get a remaining award only if they genuinely
  // have that signal (no "0% night commits" Night Owls). Biggest contributors pick first.
  const waiting = pickBest("mvp", pool, pool.length);
  for (const person of waiting) {
    const id = order.find((a) => !assigned.some((x) => x.awardId === a) && earned(a, person));
    pool.splice(pool.indexOf(person), 1);
    // Nothing they actually earned is left: a neutral award built on their contributions.
    assigned.push({ stats: person, awardId: id ?? "steady_shipper" });
  }
  assigned.push({ stats: ghost, awardId: "ghost" });
  return assigned;
}

export function buildMembers(users: UserStats[]): MemberResult[] {
  const assigned = assignAwards(users);
  return assigned.map(({ stats, awardId }) => {
    const def = AWARD_BY_ID[awardId];
    const stat = statFor(awardId, stats);
    return {
      username: stats.username,
      avatarUrl: stats.avatarUrl,
      awardId,
      award: def.title,
      stat: { ...stat, display: displayStat(stat.value, stat.suffix) },
      line: "",
      colors: def.colors,
      contributions: stats.totalContributions,
      extras: {
        commits: stats.totalCommits,
        prs: stats.totalPRs,
        reviews: stats.totalReviews,
        streak: stats.longestStreak,
        languages: stats.languageCount,
      },
    };
  });
}

/** Order for the squad card: rank 1 = most contributions. */
export function rankMembers(members: MemberResult[]): MemberResult[] {
  return [...members].sort((a, b) => {
    if (b.contributions !== a.contributions) return b.contributions - a.contributions;
    return a.username.localeCompare(b.username);
  });
}
