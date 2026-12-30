-- Admin switches for the Google features (Settings > App > "Google features"). Additive. Rollback: rollback_000038.sql
--
-- One row for the whole app, every trip. Any signed-in account may read it (the app hides what is switched off); only the
-- admin may change it. The switches are enforced here, in reserve_api_call(): no call is reserved, so none reaches Google.

create table if not exists public.app_settings (
  singleton boolean primary key default true check (singleton),          -- there can only ever be one row
  discover_enabled boolean not null default true,          -- the Discover tab: Google search and opening hours
  google_photos_enabled boolean not null default true,     -- a Google photo when a place has no free one
  updated_at timestamptz not null default now()
);
insert into public.app_settings (singleton) values (true) on conflict (singleton) do nothing;

alter table public.app_settings enable row level security;

revoke all on public.app_settings from public, anon, authenticated;
grant select on public.app_settings to authenticated;
grant update (discover_enabled, google_photos_enabled, updated_at) on public.app_settings to authenticated;

drop policy if exists app_settings_read on public.app_settings;
create policy app_settings_read on public.app_settings for select to authenticated using (true);
drop policy if exists app_settings_admin_update on public.app_settings;
create policy app_settings_admin_update on public.app_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Same function as migration 10, plus the 'off' answer. 'details_pro' (where a saved place is, for the itinerary map) has
-- no switch. Fails closed: without the settings row the switched features are off.
create or replace function public.reserve_api_call(p_sku text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  v_period date := date_trunc('month', now() at time zone 'utc')::date;
  v_calls integer;
begin
  if uid is null or not public.is_admin() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  -- Switched off by the admin. Photos are only ever shown in Discover, so they need both switches.
  if p_sku in ('text_search_enterprise', 'text_search_atmosphere', 'details_enterprise', 'photos')
     and not coalesce((select s.discover_enabled and (p_sku <> 'photos' or s.google_photos_enabled) from public.app_settings s), false) then
    return 'off';
  end if;

  -- Per-user rate limit: at most 30 reserved calls in any rolling minute.
  if (select count(*) from public.place_fetch_log where user_id = uid and created_at > now() - interval '1 minute') >= 30 then
    return 'rate';
  end if;

  insert into public.api_usage as u (period, sku, calls)
  select v_period, c.sku, 1 from public.api_caps c where c.sku = p_sku and c.monthly_cap >= 1
  on conflict (period, sku) do update set calls = u.calls + 1
    where u.calls < (select monthly_cap from public.api_caps where sku = u.sku)
  returning u.calls into v_calls;

  if not found then
    return 'cap';
  end if;

  insert into public.place_fetch_log (user_id, sku) values (uid, p_sku);
  delete from public.place_fetch_log where created_at < now() - interval '2 days';
  return 'ok';
end $$;

revoke all on function public.reserve_api_call(text) from public, anon;
grant execute on function public.reserve_api_call(text) to authenticated;
