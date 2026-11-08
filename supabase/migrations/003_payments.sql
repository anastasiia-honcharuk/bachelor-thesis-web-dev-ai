-- Payments: one monthly payment per client per month.
-- Run this in the Supabase SQL editor.

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  -- The month the payment is for, stored as its first day (e.g. 2026-11-01)
  period date not null check (extract(day from period) = 1),
  amount integer not null check (amount >= 0), -- in CZK
  status text not null default 'unpaid' check (status in ('unpaid', 'paid')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  -- Generating the same month twice cannot create a duplicate payment
  unique (client_id, period)
);

alter table public.payments enable row level security;

create policy "Admin can do everything with payments"
  on public.payments
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Client can read own payments"
  on public.payments
  for select
  to authenticated
  using (client_id = auth.uid());
