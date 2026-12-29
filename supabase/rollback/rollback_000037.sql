-- Undoes 20261208000037_user_looks.sql. Every account's saved look is lost; the app then shows the default.
drop table if exists public.user_looks;
