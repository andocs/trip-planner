-- Rollback for 20261206000035_expense_status.sql. Planned expenses become ordinary (paid) expenses and so count in Spent.
-- To keep them out of Spent first, delete them or change their amount to 0 before running this.
alter table public.expenses drop constraint if exists expenses_status_ok;
alter table public.expenses drop column if exists status;
