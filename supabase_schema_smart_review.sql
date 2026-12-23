-- ==============================================================================
-- ZENORA SMART REVIEW & SPACED REPETITION SYSTEM — RELATIONAL SCHEMA
-- Additive migration referencing source_type + source_id without duplicating content.
-- ==============================================================================

create table if not exists public.review_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_type text not null check (source_type in ('kanji', 'vocabulary', 'grammar')),
  source_id text not null,
  is_priority boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, source_type, source_id)
);

alter table public.review_items enable row level security;
drop policy if exists "Users manage own review items" on public.review_items;
create policy "Users manage own review items" on public.review_items
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create table if not exists public.review_schedules (
  id uuid primary key default gen_random_uuid(),
  review_item_id uuid not null unique references public.review_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  learning_status text not null default 'Learning' check (learning_status in ('New', 'Learning', 'Reviewing', 'Mastered')),
  difficulty_level numeric(4,2) not null default 2.50,
  current_interval_days integer not null default 1 check (current_interval_days >= 1 and current_interval_days <= 180),
  review_count integer not null default 0,
  correct_count integer not null default 0,
  incorrect_count integer not null default 0,
  last_reviewed_at timestamptz,
  next_review_at timestamptz not null default timezone('utc', now())
);

alter table public.review_schedules enable row level security;
drop policy if exists "Users manage own review schedules" on public.review_schedules;
create policy "Users manage own review schedules" on public.review_schedules
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create table if not exists public.review_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_filter text not null default 'all',
  total_items integer not null default 0,
  correct_items integer not null default 0,
  incorrect_items integer not null default 0,
  duration_seconds integer not null default 0,
  completed_at timestamptz not null default timezone('utc', now())
);

alter table public.review_sessions enable row level security;
drop policy if exists "Users manage own review sessions" on public.review_sessions;
create policy "Users manage own review sessions" on public.review_sessions
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create table if not exists public.review_session_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.review_sessions(id) on delete cascade,
  review_item_id uuid not null references public.review_items(id) on delete cascade,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.review_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  review_item_id uuid not null references public.review_items(id) on delete cascade,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  is_correct boolean not null,
  interval_before integer not null,
  interval_after integer not null,
  attempted_at timestamptz not null default timezone('utc', now())
);

alter table public.review_attempts enable row level security;
drop policy if exists "Users manage own review attempts" on public.review_attempts;
create policy "Users manage own review attempts" on public.review_attempts
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create table if not exists public.user_review_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_limit integer not null default 20 check (daily_limit >= 5 and daily_limit <= 100),
  initial_intervals jsonb not null default '[1, 3, 7, 14, 30]'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.user_review_settings enable row level security;
drop policy if exists "Users manage own review settings" on public.user_review_settings;
create policy "Users manage own review settings" on public.user_review_settings
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());
