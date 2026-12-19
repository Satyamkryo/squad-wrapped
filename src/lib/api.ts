import type { SquadPayload } from "./types";

// Publishable values — safe in the browser. All privileged work happens inside the
// `wrap` edge function, which holds the GitHub / Nebius secrets server-side.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://rtekuufpsgvkiumaxlrk.supabase.co";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_aFGEnYyzK4CFHrbKx8pypQ_I-OZGstL";

export const FN_URL = `${SUPABASE_URL}/functions/v1/wrap`;

export class ApiError extends Error {
  code: string;
  status: number;
  username?: string;
  constructor(code: string, status: number, username?: string) {
    super(code);
    this.code = code;
    this.status = status;
    this.username = username;
  }
}

const authHeaders: Record<string, string> = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
};

export async function wrapSquad(squadName: string, usernames: string[]): Promise<SquadPayload> {
  let res: Response;
  try {
    res = await fetch(FN_URL, {
      method: "POST",
      headers: { ...authHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ squadName, usernames }),
    });
  } catch {
    throw new ApiError("network", 0);
  }
  const body = (await res.json().catch(() => null)) as (SquadPayload & { error?: string; username?: string }) | null;
  if (!res.ok || !body || body.error) {
    throw new ApiError(body?.error || "server_error", res.status, body?.username);
  }
  return body;
}

const CHECK_TIMEOUT_MS = 6000;

export async function checkUsername(username: string): Promise<{ exists: boolean; username?: string; unverified?: boolean }> {
  try {
    // No custom headers on purpose: a plain GET skips the CORS preflight round trip
    // (the function runs with verify_jwt=false, so the apikey isn't needed).
    const res = await fetch(`${FN_URL}?check=${encodeURIComponent(username)}`, {
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    // If the checker itself is rate-limited or down, don't block the user —
    // the wrap endpoint validates every username again before fetching.
    if (!res.ok) return { exists: true, unverified: true };
    const body = (await res.json()) as { exists?: boolean; username?: string };
    return { exists: !!body.exists, username: body.username };
  } catch {
    // Timeout or network failure: let them continue, wrap re-validates.
    return { exists: true, unverified: true };
  }
}

export async function fetchSquad(slug: string): Promise<SquadPayload | null> {
  try {
    const res = await fetch(`${FN_URL}?slug=${encodeURIComponent(slug)}`, {
      headers: authHeaders,
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as SquadPayload & { error?: string };
    if (!body || body.error || !Array.isArray(body.members)) return null;
    return body;
  } catch {
    return null;
  }
}
