import { WRAP_YEAR, YEAR_END, YEAR_START, type UserStats } from "./types.ts";

const GH = "https://api.github.com";
const GH_TIMEOUT_MS = 6000;

export class GitHubError extends Error {
  code: string;
  status: number;
  constructor(code: string, status = 502, message = code) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function ghFetch(url: string, token: string, init: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "squad-wrapped",
        ...(init.headers ?? {}),
      },
      signal: AbortSignal.timeout(GH_TIMEOUT_MS),
    });
  } catch (_e) {
    throw new GitHubError("github_unreachable", 504);
  }
  return res;
}

const USER_QUERY = `
query SquadUser($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    name
    avatarUrl(size: 460)
    createdAt
    followers { totalCount }
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
    pushed: repositories(first: 100, orderBy: {field: PUSHED_AT, direction: DESC}, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
      nodes {
        name
        pushedAt
        stargazerCount
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) { nodes { name } }
      }
    }
    created: repositories(first: 100, orderBy: {field: CREATED_AT, direction: DESC}, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
      nodes { name createdAt pushedAt stargazerCount }
    }
  }
}`;

type GQLUser = {
  login: string;
  name: string | null;
  avatarUrl: string;
  createdAt: string;
  followers: { totalCount: number };
  contributionsCollection: {
    totalCommitContributions: number;
    totalPullRequestContributions: number;
    totalPullRequestReviewContributions: number;
    totalIssueContributions: number;
    restrictedContributionsCount: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
    };
  };
  pushed: { nodes: { name: string; pushedAt: string | null; stargazerCount: number; languages: { nodes: { name: string }[] } }[] };
  created: { nodes: { name: string; createdAt: string; pushedAt: string | null; stargazerCount: number }[] };
};

export type CalendarStats = {
  totalContributions: number;
  longestStreak: number;
  busiestDay: { date: string; count: number } | null;
  busiestMonth: string | null;
  deadMonths: number;
};

export function calendarStats(days: { date: string; contributionCount: number }[]): CalendarStats {
  let total = 0;
  let longest = 0;
  let cur = 0;
  let busiest: { date: string; count: number } | null = null;
  const months = new Map<string, number>();
  for (const d of days) {
    total += d.contributionCount;
    if (d.contributionCount > 0) {
      cur += 1;
      if (cur > longest) longest = cur;
    } else {
      cur = 0;
    }
    if (!busiest || d.contributionCount > busiest.count) busiest = { date: d.date, count: d.contributionCount };
    const ym = d.date.slice(0, 7);
    months.set(ym, (months.get(ym) ?? 0) + d.contributionCount);
  }
  let busiestMonth: string | null = null;
  let busiestMonthCount = -1;
  for (const [ym, c] of months) {
    if (c > busiestMonthCount) {
      busiestMonthCount = c;
      busiestMonth = ym;
    }
  }
  let deadMonths = 0;
  for (let m = 1; m <= 12; m++) {
    const ym = `${WRAP_YEAR}-${String(m).padStart(2, "0")}`;
    if ((months.get(ym) ?? 0) === 0) deadMonths += 1;
  }
  return { totalContributions: total, longestStreak: longest, busiestDay: busiest && busiest.count > 0 ? busiest : null, busiestMonth: busiestMonthCount > 0 ? busiestMonth : null, deadMonths };
}

const LOW_EFFORT_EXACT = new Set([
  "fix", "fixes", "fixed", "fixing", "fixup", "wip", "final", "finalv2", "finalv2real", "finalfinal", "final2",
  "plswork", "pleasework", "update", "updates", "updated", "test", "tests", "testing", "temp", "tmp", "asdf",
  "stuff", "changes", "change", "commit", "init", "initial", "initcommit", "initialcommit", "bugfix", "hotfix",
  "done", "ok", "okay", "idk", "minor", "misc", "debug", "hmm", "ugh", "oops", "save", "backup", "merge",
  "checkpoint", "checkpoint", "try", "trying", "again", "works", "working", "itworks", "nowork", "lol",
]);

/** True when a commit message is low-effort ("fix", "wip", "final", "pls work", …). */
export function isLowEffortMessage(message: string): boolean {
  const first = (message ?? "").split(/\r?\n/)[0].toLowerCase().trim();
  if (!first) return true;
  const norm = first.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const compact = norm.replace(/\s+/g, "");
  if (!compact) return true;
  if (compact.length > 28) return false;
  if (LOW_EFFORT_EXACT.has(compact)) return true;
  if (LOW_EFFORT_EXACT.has(norm)) return true;
  if (/^(fix|wip|final|temp|test|update)(\s|$)/.test(norm) && norm.split(" ").length <= 3) return true;
  if (/(pls|plz|please)\s*work/.test(norm)) return true;
  if (/^final[\s_]?v?\d*/.test(norm) && norm.split(" ").length <= 4) return true;
  return false;
}

export type CommitSample = { commitsSampled: number; nightCommits: number; weekendCommits: number; lowEffortCommits: number };

/** Parse commit timestamps in the author's own timezone offset (GitHub returns them with offset). */
export function commitTiming(dates: string[]): { night: number; weekend: number } {
  let night = 0;
  let weekend = 0;
  for (const iso of dates) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):/.exec(iso);
    if (!m) continue;
    const hour = Number(m[4]);
    if (hour >= 0 && hour < 5) night += 1;
    const dow = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
    if (dow === 0 || dow === 6) weekend += 1;
  }
  return { night, weekend };
}

type SearchCommitItem = { commit?: { author?: { date?: string }; message?: string } };

/** Fetch a capped sample of the user's 2026 commits via the search API. */
export async function fetchCommitSample(login: string, token: string, maxPages: number, budget: { left: number }): Promise<CommitSample> {
  const out: CommitSample = { commitsSampled: 0, nightCommits: 0, weekendCommits: 0, lowEffortCommits: 0 };
  const dates: string[] = [];
  for (let page = 1; page <= maxPages; page++) {
    if (budget.left <= 0) break;
    budget.left -= 1;
    const q = encodeURIComponent(`author:${login} author-date:${WRAP_YEAR}-01-01..${WRAP_YEAR}-12-31`);
    let res: Response;
    try {
      res = await ghFetch(`${GH}/search/commits?q=${q}&per_page=100&page=${page}&sort=author-date&order=desc`, token);
    } catch {
      break; // timeouts degrade gracefully — other signals still work
    }
    if (res.status === 403 || res.status === 429) break; // search rate limit — use what we have
    if (!res.ok) break;
    const body = (await res.json().catch(() => null)) as { total_count?: number; items?: SearchCommitItem[] } | null;
    const items = body?.items ?? [];
    for (const it of items) {
      const c = it.commit;
      if (!c) continue;
      out.commitsSampled += 1;
      if (c.author?.date) dates.push(c.author.date);
      if (isLowEffortMessage(c.message ?? "")) out.lowEffortCommits += 1;
    }
    if (items.length < 100) break;
    if (typeof body?.total_count === "number" && page * 100 >= body.total_count) break;
    if (body?.total_count && body.total_count > 1000 && page >= 10) break;
  }
  const timing = commitTiming(dates);
  out.nightCommits = timing.night;
  out.weekendCommits = timing.weekend;
  return out;
}

export type GithubUserResult = { stats: UserStats };

export async function fetchUserStats(login: string, token: string, searchPages: number, searchBudget: { left: number }): Promise<UserStats> {
  const res = await ghFetch(`${GH}/graphql`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: USER_QUERY, variables: { login, from: YEAR_START, to: YEAR_END } }),
  });
  if (res.status === 401 || res.status === 403) throw new GitHubError("github_auth", 502);
  if (res.status === 429) throw new GitHubError("github_rate_limited", 503);
  if (!res.ok) throw new GitHubError("github_error", 502);
  const body = (await res.json().catch(() => null)) as { data?: { user?: GQLUser | null }; errors?: { type?: string }[] } | null;
  const user = body?.data?.user;
  if (!user) {
    if (body?.errors?.some((e) => e.type === "NOT_FOUND")) throw new GitHubError("unknown_user", 404, login);
    throw new GitHubError("github_error", 502);
  }

  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const cs = calendarStats(days);

  // Repos touched in 2026 → languages
  const langs = new Set<string>();
  for (const r of user.pushed.nodes) {
    if (!r.pushedAt || r.pushedAt < YEAR_START) continue;
    for (const l of r.languages.nodes) if (l.name) langs.add(l.name);
  }

  // Repos created in 2026 → graveyard (no push after the first week)
  let reposCreated = 0;
  let graveyard = 0;
  for (const r of user.created.nodes) {
    if (!r.createdAt || r.createdAt < YEAR_START) continue;
    reposCreated += 1;
    const created = Date.parse(r.createdAt);
    const pushed = r.pushedAt ? Date.parse(r.pushedAt) : created;
    if (pushed - created <= 7 * 24 * 3600 * 1000) graveyard += 1;
  }

  // Stars
  let totalStars = 0;
  let topStars = 0;
  let topRepo: string | null = null;
  for (const r of user.pushed.nodes) {
    totalStars += r.stargazerCount;
    if (r.stargazerCount > topStars) {
      topStars = r.stargazerCount;
      topRepo = r.name;
    }
  }
  for (const r of user.created.nodes) {
    if (user.pushed.nodes.some((p) => p.name === r.name)) continue;
    totalStars += r.stargazerCount;
    if (r.stargazerCount > topStars) {
      topStars = r.stargazerCount;
      topRepo = r.name;
    }
  }

  const sample = await fetchCommitSample(login, token, searchPages, searchBudget);

  return {
    username: user.login,
    avatarUrl: user.avatarUrl,
    name: user.name,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    totalContributions: cal.totalContributions,
    totalCommits: user.contributionsCollection.totalCommitContributions,
    totalPRs: user.contributionsCollection.totalPullRequestContributions,
    totalReviews: user.contributionsCollection.totalPullRequestReviewContributions,
    totalIssues: user.contributionsCollection.totalIssueContributions,
    restrictedContributions: user.contributionsCollection.restrictedContributionsCount,
    longestStreak: cs.longestStreak,
    busiestDay: cs.busiestDay,
    busiestMonth: cs.busiestMonth,
    deadMonths: cs.deadMonths,
    commitsSampled: sample.commitsSampled,
    nightCommits: sample.nightCommits,
    weekendCommits: sample.weekendCommits,
    lowEffortCommits: sample.lowEffortCommits,
    languages: [...langs].sort(),
    languageCount: langs.size,
    reposCreated2026: reposCreated,
    graveyardRepos: graveyard,
    totalStars,
    topRepoStars: topStars,
    topRepoName: topRepo,
  };
}

export async function checkUserExists(login: string, token: string): Promise<{ exists: boolean; login?: string; avatarUrl?: string }> {
  const res = await ghFetch(`${GH}/users/${encodeURIComponent(login)}`, token);
  if (res.status === 404) return { exists: false };
  if (res.status === 403 || res.status === 429) throw new GitHubError("github_rate_limited", 503);
  if (!res.ok) throw new GitHubError("github_error", 502);
  const body = (await res.json().catch(() => null)) as { login?: string; avatar_url?: string } | null;
  return { exists: true, login: body?.login, avatarUrl: body?.avatar_url };
}
