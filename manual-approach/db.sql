create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique not null,
  name text not null,
  surname text not null,
  role text not null default 'client' check (role in ('client', 'admin')),
  monthly_fee integer not null default 0 check (monthly_fee >= 0),
  personal_plan_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.personal_records (
  user_id uuid primary key references public.profiles on delete cascade,
  squat_kg numeric check (squat_kg >= 0),
  bench_kg numeric check (bench_kg >= 0),
  deadlift_kg numeric check (deadlift_kg >= 0),
  squat_rpe numeric check (squat_rpe between 1 and 10),
  bench_rpe numeric check (bench_rpe between 1 and 10),
  deadlift_rpe numeric check (deadlift_rpe between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  amount integer not null check (amount >= 0),
  period date not null check (extract(day from period) = 1),
  status text not null default 'pending' check (status in ('pending', 'paid')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, period)
);

create table public.competitions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date not null,
  location text,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.set_paid_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'paid' then
    new.paid_at = now();
  elsif new.status = 'pending' then
    new.paid_at = null;
  end if;
  return new;
end;
$$;

create trigger payments_set_paid_at
before update of status on public.payments
for each row execute function public.set_paid_at();

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger personal_records_updated_at
before update on public.personal_records
for each row execute function public.set_updated_at();

create trigger payments_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name, surname)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'surname', '')
  );
  insert into public.personal_records (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.personal_records enable row level security;
alter table public.payments enable row level security;
alter table public.competitions enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create policy "Users(or admin) can read their profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy "Admin can update profiles"
on public.profiles for update to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "Users can read competitions"
on public.competitions for select to authenticated
using (true);

create policy "Admin can insert competitions"
on public.competitions for insert to authenticated
with check (public.is_admin());

create policy "Admin can update competitions"
on public.competitions for update to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "Admin can delete competitions"
on public.competitions for delete to authenticated
using (public.is_admin());

create policy "Users(or admin) can read their payments"
on public.payments for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

create policy "Admin can insert payments"
on public.payments for insert to authenticated
with check (public.is_admin());

create policy "Admin can update payments"
on public.payments for update to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "Admin can delete payments"
on public.payments for delete to authenticated
using (public.is_admin());

create policy "Users can read their PRs"
on public.personal_records for select to authenticated
using (user_id = (select auth.uid()));

create policy "Users can update their PRs"
on public.personal_records for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid())); 