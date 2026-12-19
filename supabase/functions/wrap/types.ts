export const WRAP_YEAR = 2026;
export const YEAR_START = "2026-01-01T00:00:00Z";
export const YEAR_END = "2026-12-31T23:59:59Z";

export type UserStats = {
  username: string;
  avatarUrl: string;
  name: string | null;
  createdAt: string;
  followers: number;

  totalContributions: number;
  totalCommits: number;
  totalPRs: number;
  totalReviews: number;
  totalIssues: number;
  restrictedContributions: number;

  longestStreak: number;
  busiestDay: { date: string; count: number } | null;
  busiestMonth: string | null;
  deadMonths: number;

  // Derived from commit search (public commits, capped sample)
  commitsSampled: number;
  nightCommits: number; // 00:00–04:59 author local time
  weekendCommits: number;
  lowEffortCommits: number;

  // Derived from public repos
  languages: string[];
  languageCount: number;
  reposCreated2026: number;
  graveyardRepos: number;
  totalStars: number;
  topRepoStars: number;
  topRepoName: string | null;
};

export type AwardId =
  | "mvp"
  | "night_owl"
  | "weekend_warrior"
  | "streak_lord"
  | "polyglot"
  | "reviewer"
  | "graveyard_keeper"
  | "final_v2_real"
  | "one_hit_wonder"
  | "steady_shipper"
  | "ghost";

export type AwardColors = {
  paper: string;
  ribbon: string;
  ink: string;
};

export type MemberResult = {
  username: string;
  avatarUrl: string;
  awardId: AwardId;
  award: string;
  stat: { value: number; suffix: string; display: string; label: string };
  line: string;
  colors: AwardColors;
  contributions: number;
  /** Secondary stats shown under the award on the story slide. */
  extras?: MemberExtras;
};

export type MemberExtras = { commits: number; prs: number; reviews: number; streak: number; languages: number };

export type SquadPayload = {
  slug: string;
  squadName: string;
  year: number;
  createdAt: string;
  totalContributions: number;
  totals: {
    contributions: number;
    pullRequests: number;
    reviews: number;
    lateNights: number;
    longestStreak: number;
    languages: number;
  };
  summary: string;
  members: MemberResult[];
  ai: boolean;
};
