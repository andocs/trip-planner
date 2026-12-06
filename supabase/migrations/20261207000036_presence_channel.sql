-- Rev 4: "who is here now" runs on a PRIVATE realtime channel, and only people in the trip may join it.
-- Additive. Rollback: supabase/rollback/rollback_000036.sql
--
-- Realtime Presence is channel-level: without a rule, anyone holding the public key could join a channel by name and
-- see who is online. A private channel ("presence:<trip id>") is authorised by Row Level Security on
-- realtime.messages, so these policies say who may read (see others) and write (announce themselves).
-- The decision is one small function so it can be tested in plain SQL; the policies are only created where the
-- realtime schema exists (not in the SQL test database).

create or replace function public.can_use_presence(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_topic ~ '^presence:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then public.can_view(substring(p_topic from 10)::uuid)
    else false
  end;
$$;

revoke all on function public.can_use_presence(text) from public, anon;
grant execute on function public.can_use_presence(text) to authenticated;

do $$
begin
  if to_regclass('realtime.messages') is not null then
    drop policy if exists presence_members_read on realtime.messages;
    create policy presence_members_read on realtime.messages
      for select to authenticated
      using (extension = 'presence' and public.can_use_presence(realtime.topic()));

    drop policy if exists presence_members_write on realtime.messages;
    create policy presence_members_write on realtime.messages
      for insert to authenticated
      with check (extension = 'presence' and public.can_use_presence(realtime.topic()));
  end if;
end
$$;
