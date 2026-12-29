-- UI overhaul: each account's own look (lib/looks.ts). Additive. Rollback: supabase/rollback/rollback_000037.sql
--
-- One row per account, guests included (anonymous accounts are `authenticated`). Only the parts that differ from the
-- default are stored. A look is private to its account: nobody else, the trip owner included, can read or change it.

create table if not exists public.user_looks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  look jsonb not null default '{}'::jsonb
    check (jsonb_typeof(look) = 'object' and octet_length(look::text) <= 8000),
  updated_at timestamptz not null default now()
);

-- "Arrange cards" (lib/arrange.ts): the order this account gave each page's cards, per phone and desktop.
alter table public.user_looks add column if not exists arrange jsonb not null default '{}'::jsonb
  check (jsonb_typeof(arrange) = 'object' and octet_length(arrange::text) <= 8000);

alter table public.user_looks enable row level security;

revoke all on public.user_looks from public, anon, authenticated;
grant select, insert, update, delete on public.user_looks to authenticated;

drop policy if exists user_looks_own on public.user_looks;
create policy user_looks_own on public.user_looks
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
