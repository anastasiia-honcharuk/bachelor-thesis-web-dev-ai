-- Competitions: one shared list, visible to every logged-in user.
-- Past competitions stay in the table; the app only shows upcoming ones.
-- Run this in the Supabase SQL editor.

create table public.competitions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text, -- optional
  date date not null,
  created_at timestamptz not null default now()
);

alter table public.competitions enable row level security;

create policy "Admin can do everything with competitions"
  on public.competitions
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Logged-in users can read competitions"
  on public.competitions
  for select
  to authenticated
  using (true);
