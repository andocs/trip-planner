-- Rev 3a: an expense can be Planned (not paid yet) or Paid. Additive. Rollback: supabase/rollback/rollback_000035.sql
--
-- A planned expense counts in the Planned total and not in Spent or in settle-up; marking it Paid moves it across.
-- Every existing expense is Paid, so nothing changes until someone marks one as planned. Expenses logged from a flight
-- or a stay (source_table is set) stay Paid: their amount is already in the plan through the flight or stay itself.
-- expenses has column-limited grants, so the new column is granted explicitly.

alter table public.expenses add column if not exists status text not null default 'paid';
alter table public.expenses drop constraint if exists expenses_status_ok;
alter table public.expenses add constraint expenses_status_ok check (status in ('planned', 'paid'));

grant insert (status), update (status) on public.expenses to authenticated;
