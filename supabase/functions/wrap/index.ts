import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { generateLines } from "./ai.ts";
import { checkUserExists, fetchUserStats, GitHubError } from "./github.ts";
import { buildMembers, rankMembers } from "./scoring.ts";
import { templateLine, templateSummary } from "./templates.ts";
import { WRAP_YEAR, type MemberResult, type SquadPayload, type UserStats } from "./types.ts";
import { isValidSlug, normalizeSquadName, normalizeUsername, normalizeUsernames } from "./validation.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const USER_CACHE_MS = 6 * 3600 * 1000;
const SQUAD_CACHE_MS = 6 * 3600 * 1000;
const CHECK_CACHE_MS = 24 * 3600 * 1000;

const DEFAULT_ORIGINS = "http://localhost:3000,https://squad-wrapped.vercel.app";

function allowedOrigins(): string[] {
  return (Deno.env.get("ALLOWED_ORIGINS") || DEFAULT_ORIGINS)
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function corsHeaders(req: Request): Record<string, string> {
  const origin = (req.headers.get("origin") || "").replace(/\/+$/, "");
  const h: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (origin && allowedOrigins().includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function json(req: Request, body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(req),
      ...extra,
    },
  });
}

function err(req: Request, status: number, code: string, extra: Record<string, unknown> = {}): Response {
  return json(req, { error: code, ...extra }, status);
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "unknown";
}

async function ipHash(req: Request): Promise<string> {
  const salt = Deno.env.get("RATE_LIMIT_SALT") || "squad-wrapped-salt";
  return (await sha256Hex(`${salt}|${clientIp(req)}`)).slice(0, 32);
}

/** Sliding-window per-IP rate limit backed by Postgres. Returns false when limited. */
async function allow(bucket: string, hash: string, limit: number, windowMinutes: number): Promise<boolean> {
  const since = new Date(Date.now() - windowMinutes * 60000).toISOString();
  const { count, error } = await supabase
    .from("rate_events")
    .select("id", { count: "exact", head: true })
    .eq("bucket", bucket)
    .eq("ip_hash", hash)
    .gte("created_at", since);
  if (error) return true; // fail-open on limiter outage; GitHub caps still apply
  if ((count ?? 0) >= limit) return false;
  await supabase.from("rate_events").insert({ bucket, ip_hash: hash });
  // opportunistic cleanup of old rows (cheap, ~1% of requests)
  if (Math.random() < 0.01) {
    const cutoff = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    await supabase.from("rate_events").delete().lt("created_at", cutoff);
  }
  return true;
}

const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
function newSlug(len = 10): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => SLUG_ALPHABET[b % SLUG_ALPHABET.length]).join("");
}

async function handleCheck(req: Request, rawUsername: string | null): Promise<Response> {
  const username = normalizeUsername(rawUsername);
  if (!username) return json(req, { exists: false, invalid: true });

  // Rate limit and cache lookup are independent: run them together.
  const [allowed, { data: cached }] = await Promise.all([
    ipHash(req).then((hash) => allow("check", hash, 60, 10)),
    supabase
      .from("username_checks")
      .select("exists, avatar_url, checked_at")
      .eq("username", username)
      .maybeSingle(),
  ]);
  if (!allowed) return err(req, 429, "rate_limited");
  if (cached && Date.now() - Date.parse(cached.checked_at) < CHECK_CACHE_MS) {
    return json(req, { exists: cached.exists, username, avatarUrl: cached.avatar_url ?? undefined }, 200, { "Cache-Control": "public, max-age=300" });
  }

  const token = Deno.env.get("GITHUB_TOKEN");
  if (!token) return err(req, 503, "github_not_configured");
  try {
    const r = await checkUserExists(username, token);
    // Write the cache after responding; the user shouldn't wait on it.
    const write = supabase
      .from("username_checks")
      .upsert({
        username,
        exists: r.exists,
        avatar_url: r.avatarUrl ?? null,
        checked_at: new Date().toISOString(),
      })
      .then(() => undefined);
    // deno-lint-ignore no-explicit-any
    const rt = (globalThis as any).EdgeRuntime;
    if (rt?.waitUntil) rt.waitUntil(write);
    else await write;
    return json(req, { exists: r.exists, username: r.login ?? username, avatarUrl: r.avatarUrl }, 200, { "Cache-Control": "public, max-age=300" });
  } catch (e) {
    if (e instanceof GitHubError) return err(req, e.status, e.code);
    return err(req, 502, "github_error");
  }
}

async function handleGetSquad(req: Request, slug: string | null): Promise<Response> {
  if (!isValidSlug(slug)) return err(req, 404, "not_found");
  const { data, error } = await supabase.from("squads").select("payload").eq("slug", slug).maybeSingle();
  if (error) return err(req, 500, "server_error");
  if (!data) return err(req, 404, "not_found");
  return json(req, data.payload, 200, { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" });
}

async function loadUserStats(usernames: string[], token: string): Promise<UserStats[]> {
  const cutoff = new Date(Date.now() - USER_CACHE_MS).toISOString();
  const { data: cached } = await supabase
    .from("user_stats")
    .select("username, stats, fetched_at")
    .in("username", usernames)
    .gte("fetched_at", cutoff);
  const byName = new Map<string, UserStats>();
  for (const row of cached ?? []) byName.set(row.username, row.stats as UserStats);

  const missing = usernames.filter((u) => !byName.has(u));
  if (missing.length > 0) {
    const pagesPerUser = Math.max(1, Math.min(10, Math.floor(24 / missing.length)));
    const budget = { left: 24 };
    const results = await Promise.allSettled(
      missing.map(async (u) => ({ username: u, stats: await fetchUserStats(u, token, pagesPerUser, budget) })),
    );
    const fresh: { username: string; stats: UserStats }[] = [];
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (r.status === "fulfilled") {
        fresh.push(r.value);
        byName.set(r.value.username, r.value.stats);
      } else {
        const e = r.reason;
        if (e instanceof GitHubError) throw Object.assign(new GitHubError(e.code, e.status, e.message), { username: missing[i] });
        throw new GitHubError("github_error", 502);
      }
    }
    if (fresh.length > 0) {
      await supabase.from("user_stats").upsert(
        fresh.map((f) => ({ username: f.username, stats: f.stats, fetched_at: new Date().toISOString() })),
      );
    }
  }
  // Preserve the caller's username order (deduped, normalized).
  return usernames.map((u) => byName.get(u)).filter((s): s is UserStats => !!s);
}

async function handleWrap(req: Request): Promise<Response> {
  const len = Number(req.headers.get("content-length") || "0");
  if (len > 8192) return err(req, 413, "payload_too_large");

  let body: { squadName?: unknown; usernames?: unknown };
  try {
    body = await req.json();
  } catch {
    return err(req, 400, "invalid_json");
  }
  if (!body || typeof body !== "object") return err(req, 400, "invalid_body");

  const squadName = normalizeSquadName(body.squadName);
  if (!squadName) return err(req, 400, "invalid_squad_name");
  const { usernames, error: uErr, bad } = normalizeUsernames(body.usernames);
  if (uErr) return err(req, 400, uErr, bad ? { username: bad } : {});

  const hash = await ipHash(req);
  if (!(await allow("wrap", hash, 12, 10))) return err(req, 429, "rate_limited");

  const token = Deno.env.get("GITHUB_TOKEN");
  if (!token) return err(req, 503, "github_not_configured");

  // Whole-squad cache keyed by squad name + sorted usernames.
  const cacheKey = await sha256Hex(`${squadName.toLowerCase()}|${[...usernames].sort().join(",")}`);
  const cacheCutoff = new Date(Date.now() - SQUAD_CACHE_MS).toISOString();
  const { data: hit } = await supabase
    .from("squads")
    .select("payload")
    .eq("cache_key", cacheKey)
    .gte("created_at", cacheCutoff)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (hit?.payload) return json(req, hit.payload);

  let stats: UserStats[];
  try {
    stats = await loadUserStats(usernames, token);
  } catch (e) {
    if (e instanceof GitHubError) {
      const username = (e as GitHubError & { username?: string }).username;
      return err(req, e.status, e.code, username ? { username } : {});
    }
    return err(req, 502, "github_error");
  }
  if (stats.length !== usernames.length) return err(req, 404, "unknown_user");

  const members = buildMembers(stats);

  // One AI call per squad; templates fill any gap.
  const ai = await generateLines(squadName, members, {
    apiKey: Deno.env.get("NEBIUS_API_KEY"),
    modelId: Deno.env.get("NEBIUS_MODEL_ID"),
    baseUrl: Deno.env.get("NEBIUS_BASE_URL"),
  });
  for (const m of members) {
    m.line = ai.lines[m.username] || templateLine(m);
  }
  const summary = ai.ok && ai.summary ? ai.summary : templateSummary(squadName, members);

  const ranked = rankMembers(members).map((m, i) => ({ m, rank: i + 1 }));

  const totals = {
    contributions: stats.reduce((a, s) => a + s.totalContributions, 0),
    pullRequests: stats.reduce((a, s) => a + s.totalPRs, 0),
    reviews: stats.reduce((a, s) => a + s.totalReviews, 0),
    lateNights: stats.reduce((a, s) => a + s.nightCommits, 0),
    longestStreak: stats.reduce((a, s) => Math.max(a, s.longestStreak), 0),
    languages: stats.reduce((a, s) => Math.max(a, s.languageCount), 0),
  };

  // Insert with a fresh random slug (retry on the astronomically unlikely collision).
  let payload: SquadPayload | null = null;
  for (let attempt = 0; attempt < 3 && !payload; attempt++) {
    const slug = newSlug(10);
    const candidate: SquadPayload = {
      slug,
      squadName,
      year: WRAP_YEAR,
      createdAt: new Date().toISOString(),
      totalContributions: totals.contributions,
      totals,
      summary,
      members: members.map((m) => ({ ...m, rank: ranked.find((r) => r.m.username === m.username)!.rank })) as (MemberResult & { rank: number })[],
      ai: ai.ok,
    };
    const { error } = await supabase.from("squads").insert({
      slug,
      cache_key: cacheKey,
      squad_name: squadName,
      usernames,
      payload: candidate,
    });
    if (!error) payload = candidate;
    else if (!String(error.code || "").includes("23505")) break;
  }
  if (!payload) return err(req, 500, "server_error");
  return json(req, payload);
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
    const url = new URL(req.url);

    if (req.method === "GET") {
      if (url.searchParams.has("check")) return await handleCheck(req, url.searchParams.get("check"));
      if (url.searchParams.has("slug")) return await handleGetSquad(req, url.searchParams.get("slug"));
      return json(req, { ok: true, service: "squad-wrapped-wrap" });
    }
    if (req.method === "POST") return await handleWrap(req);
    return err(req, 405, "method_not_allowed");
  } catch (_e) {
    return err(req, 500, "server_error");
  }
});
