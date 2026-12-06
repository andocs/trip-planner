-- Rollback for 20261207000036_presence_channel.sql. The presence row stops working (nobody can join the channel).
do $$
begin
  if to_regclass('realtime.messages') is not null then
    drop policy if exists presence_members_read on realtime.messages;
    drop policy if exists presence_members_write on realtime.messages;
  end if;
end
$$;
drop function if exists public.can_use_presence(text);
