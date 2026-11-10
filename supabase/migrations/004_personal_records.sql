-- Personal records: one current value per client per competition lift.
-- Run this in the Supabase SQL editor.

create table public.personal_records (
  client_id uuid not null references public.profiles (id) on delete cascade,
  lift text not null check (lift in ('squat', 'bench', 'deadlift')),
  weight_kg numeric(5, 1) not null check (weight_kg > 0),
  rpe numeric(3, 1) not null check (rpe between 6 and 10),
  updated_at timestamptz not null default now(),
  -- Saving a lift again replaces the old value instead of adding a new row
  primary key (client_id, lift)
);

alter table public.personal_records enable row level security;

-- Saving uses "insert ... on conflict do update", which needs all three policies below.

create policy "Client can read own personal records"
  on public.personal_records
  for select
  to authenticated
  using (client_id = auth.uid());

create policy "Client can add own personal records"
  on public.personal_records
  for insert
  to authenticated
  with check (client_id = auth.uid());

create policy "Client can update own personal records"
  on public.personal_records
  for update
  to authenticated
  using (client_id = auth.uid())
  with check (client_id = auth.uid());
