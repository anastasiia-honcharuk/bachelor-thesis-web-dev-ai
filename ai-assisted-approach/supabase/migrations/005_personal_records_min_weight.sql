-- Personal records: the weight must be at least 20 kg (the empty barbell).
-- Run this in the Supabase SQL editor.

-- Postgres named the check from 004 automatically as <table>_<column>_check
alter table public.personal_records
  drop constraint personal_records_weight_kg_check;

alter table public.personal_records
  add constraint personal_records_weight_kg_check check (weight_kg >= 20);
