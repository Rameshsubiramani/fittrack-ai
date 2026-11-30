-- FitTrack AI – Supabase schema
-- Run in Supabase Dashboard → SQL Editor → New query → paste → Run.
-- Every table is protected by Row Level Security so users can only read/write their own rows.

create table if not exists public.app_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text, age int, gender text, height_cm numeric, weight_kg numeric, target_weight_kg numeric,
  activity text, experience text, diet text, allergies text[], equipment text[], workout_minutes int, injuries text,
  goal text, timeline_weeks int,
  updated_at timestamptz not null default now()
);

create table if not exists public.bmi_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  height_cm numeric not null, weight_kg numeric not null, bmi numeric not null,
  primary key (user_id, entry_date)
);

create table if not exists public.daily_logs (
  user_id uuid not null references auth.users(id) on delete cascade,
  day int not null check (day between 1 and 30),
  log_date date,
  weight_kg numeric, calories int, protein_g int, water_l numeric, workout_min int, steps int, sleep_h numeric,
  checks jsonb not null default '{}'::jsonb,
  primary key (user_id, day)
);

create table if not exists public.measurements (
  user_id uuid not null references auth.users(id) on delete cascade,
  day int not null check (day in (1, 7, 14, 21, 30)),
  chest numeric, waist numeric, hips numeric, shoulders numeric, biceps numeric, thighs numeric, calves numeric,
  primary key (user_id, day)
);

do $$
declare t text;
begin
  foreach t in array array['app_state','profiles','bmi_history','daily_logs','measurements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;
