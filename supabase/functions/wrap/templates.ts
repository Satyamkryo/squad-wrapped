import type { AwardId, MemberResult } from "./types.ts";

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const LINES: Record<AwardId, string[]> = {
  mvp: [
    "Carried the squad so hard GitHub owes them a chiropractor.",
    "The commit graph is basically a shrine to their keyboard.",
    "Shipped more this year than the rest of the squad combined.",
  ],
  night_owl: [
    "Best code ships while the rest of the city sleeps.",
    "Midnight is their standup time. Coffee is a food group.",
    "The moon has reviewed more of their PRs than any human.",
  ],
  weekend_warrior: [
    "While the squad touched grass, they touched production.",
    "Saturday mornings were for deploys, not brunch.",
    "Weekends are just weekdays with fewer meetings.",
  ],
  streak_lord: [
    "Showed up every single day. Even on the sick ones.",
    "A green wall of squares that would make a cactus jealous.",
    "Consistency is a superpower, and they have it on tap.",
  ],
  final_v2_real: [
    "Fix. Fix again. Fix pls. A poet of the commit log.",
    "Their git history reads like a scream for help, beautifully.",
    "Final_v2_REAL_ACTUAL_FINAL is their magnum opus.",
  ],
  polyglot: [
    "Speaks more languages than the average translator.",
    "Fluent in everything from Python to one mysterious YAML file.",
    "Collects languages like Pokémon, catches them all.",
  ],
  reviewer: [
    "The squad's PRs were only merged thanks to their red pen.",
    "Leaves comments so thorough they should be peer reviewed.",
    "Every 'LGTM' was earned with blood, sweat and nitpicks.",
  ],
  graveyard_keeper: [
    "Started ten side projects. Finished one. A legend of ambition.",
    "Their repos are a museum of first-week enthusiasm.",
    "Every graveyard needs a keeper, and they wear the crown.",
  ],
  one_hit_wonder: [
    "One repo carrying the whole star collection on its back.",
    "A one-repo superstar, and honestly? Iconic.",
    "All the fame, none of the pressure of a second hit.",
  ],
  steady_shipper: [
    "No drama, no all-nighters, just a steady stream of green squares.",
    "The quiet backbone of the squad. Ships, repeats, never complains.",
    "Didn't chase a title. Just kept the commits coming all year.",
  ],
  ghost: [
    "Either cooking in private repos or touching grass. Respect.",
    "Lurking in the shadows, dropping a commit like a ghost.",
    "Quiet in public, mysterious in private. A true enigma.",
  ],
};

export function templateLine(m: MemberResult): string {
  const pool = LINES[m.awardId] ?? LINES.ghost;
  return pool[hash(m.username + m.awardId) % pool.length];
}

export function templateSummary(squadName: string, members: MemberResult[]): string {
  if (members.length === 0) return `${squadName} kept the commit log warm in 2026. Same chaos next year?`;
  const byId = Object.fromEntries(members.map((m) => [m.awardId, m.username])) as Partial<Record<AwardId, string>>;
  const lead = byId.mvp ?? members[0].username;
  const bits: string[] = [`${lead} carried`];
  if (byId.night_owl) bits.push(`${byId.night_owl} never slept`);
  else if (byId.final_v2_real) bits.push(`${byId.final_v2_real} hit "fix" one more time`);
  else bits.push(`${members[members.length - 1].username} kept everyone humble`);
  return `${squadName}: ${bits.join(", ")}, and the commit log needs a hug. Same chaos next year?`;
}
