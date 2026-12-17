export type AwardColors = {
  paper: string;
  ribbon: string;
  ink: string;
};

export type MemberResult = {
  username: string;
  avatarUrl: string;
  awardId: string;
  award: string;
  stat: { value: number; suffix: string; display: string; label: string };
  line: string;
  colors: AwardColors;
  contributions: number;
  rank?: number;
};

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
