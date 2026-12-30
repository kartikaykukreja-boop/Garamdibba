-- Garam Dibba: indexes for the paged lists in Kitchen admin and the user search.
-- Run once in Supabase → SQL Editor after 004. Safe to re-run. The site works without it, only slower.

create index if not exists orders_created_idx on public.orders (created_at desc, id);
create index if not exists delivery_reports_created_idx on public.delivery_reports (created_at desc, id);
create index if not exists waitlist_created_idx on public.waitlist (created_at desc, id);
create index if not exists orders_same_day_idx on public.orders (start_date, meal) where status in ('confirmed', 'completed');

-- "Contains" searches on name, email and phone can't use an ordinary index.
create extension if not exists pg_trgm with schema extensions;
create index if not exists profiles_email_search_idx on public.profiles using gin (email extensions.gin_trgm_ops);
create index if not exists profiles_name_search_idx on public.profiles using gin (full_name extensions.gin_trgm_ops);
create index if not exists profiles_phone_search_idx on public.profiles using gin (phone extensions.gin_trgm_ops);
