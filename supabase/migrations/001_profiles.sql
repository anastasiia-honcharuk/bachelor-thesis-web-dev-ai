-- Profiles: one row per login (auth.users), holds the role and client details.
-- Run this in the Supabase SQL editor.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('admin', 'client')),
  full_name text not null default '',
  email text not null,
  monthly_fee integer not null default 0 check (monthly_fee >= 0),
  is_active boolean not null default true,
  plan_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- True when the logged-in user is the coach.
-- "security definer" lets it read profiles without being blocked by the policies below.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create policy "Admin can do everything with profiles"
  on public.profiles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Clients can only read their own profile (no update, so they cannot change their role).
create policy "Client can read own profile"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid());
