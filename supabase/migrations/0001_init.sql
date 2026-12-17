-- Squad Wrapped — initial schema
-- All tables are accessed ONLY by the `wrap` edge function using the service role.
-- RLS is enabled with no policies, and anon/authenticated privileges are revoked,
-- so the publishable (browser) key cannot read or write anything here.

create table if not exists public.user_stats (
  username text primary key,
  stats jsonb not null,
  fetched_at timestamptz not null default now()
);

create table if not exists public.squads (
  slug text primary key,
  cache_key text not null,
  squad_name text not null,
  usernames text[] not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists squads_cache_key_idx on public.squads (cache_key, created_at desc);

create table if not exists public.username_checks (
  username text primary key,
  exists boolean not null,
  avatar_url text,
  checked_at timestamptz not null default now()
);

create table if not exists public.rate_events (
  id bigserial primary key,
  bucket text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup_idx on public.rate_events (bucket, ip_hash, created_at desc);
create index if not exists rate_events_created_idx on public.rate_events (created_at);

alter table public.user_stats enable row level security;
alter table public.squads enable row level security;
alter table public.username_checks enable row level security;
alter table public.rate_events enable row level security;

revoke all on public.user_stats from anon, authenticated;
revoke all on public.squads from anon, authenticated;
revoke all on public.username_checks from anon, authenticated;
revoke all on public.rate_events from anon, authenticated;
revoke all on sequence public.rate_events_id_seq from anon, authenticated;
