// Strict input validation shared by the edge function and tests.

// GitHub usernames: 1–39 chars, alphanumeric or single hyphens, cannot start/end with hyphen.
const USERNAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/;
const SLUG_RE = /^[a-z0-9]{8,16}$/;

export const MAX_USERS = 8;
export const MIN_USERS = 2;
export const MAX_SQUAD_NAME = 40;

export function normalizeUsername(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let s = raw.trim().toLowerCase();
  if (s.startsWith("@")) s = s.slice(1);
  // strip zero-width / control characters
  s = s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\ufeff]/g, "");
  if (!s || s.length > 39) return null;
  if (!USERNAME_RE.test(s)) return null;
  if (s.includes("--")) return null; // GitHub reserves double hyphens
  return s;
}

export function normalizeSquadName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // collapse whitespace, strip control chars
  let s = raw.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\ufeff]/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return null;
  if (s.length > MAX_SQUAD_NAME) s = s.slice(0, MAX_SQUAD_NAME).trim();
  // allow letters (any script), digits, spaces and a small set of punctuation
  if (!/^[\p{L}\p{M}\p{N} .,'&!?+\-_()#@:]+$/u.test(s)) return null;
  return s;
}

export function normalizeUsernames(raw: unknown): { usernames: string[]; error?: string; bad?: string } {
  if (!Array.isArray(raw)) return { usernames: [], error: "invalid_usernames" };
  const out: string[] = [];
  for (const item of raw.slice(0, 50)) {
    const u = normalizeUsername(item);
    if (!u) return { usernames: [], error: "invalid_username", bad: String(item).slice(0, 60) };
    if (!out.includes(u)) out.push(u);
  }
  if (out.length < MIN_USERS) return { usernames: out, error: "too_few_users" };
  if (out.length > MAX_USERS) return { usernames: out, error: "too_many_users" };
  return { usernames: out };
}

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && SLUG_RE.test(slug);
}
