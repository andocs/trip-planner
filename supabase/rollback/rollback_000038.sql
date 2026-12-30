-- Undoes 20261209000038_app_settings.sql: the Google features are always on again (still within their monthly caps).
-- reserve_api_call() goes back to its migration 10 body first, then the table is dropped.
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

drop table if exists public.app_settings;
