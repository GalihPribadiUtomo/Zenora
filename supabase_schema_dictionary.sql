-- ==============================================================================
-- ZENORA JAPANESE DICTIONARY CENTER — RELATIONAL SCHEMA MIGRATION
-- Safe, additive migration (does not drop or reset existing tables).
-- ==============================================================================

create table if not exists public.dictionary_sources (
  id uuid primary key default gen_random_uuid(),
  source_name text not null unique,
  source_url text not null,
  license text not null,
  version text,
  retrieval_date date default current_date,
  attribution text not null
);

create table if not exists public.dictionary_entries (
  id text primary key,
  japanese_word text not null,
  normalized_word text not null,
  kana text not null,
  romaji text not null,
  part_of_speech text not null default 'Umum',
  jlpt_level_estimate text not null default 'General',
  frequency_rank integer,
  primary_meaning_id text not null,
  source_reference text not null default 'JMdict / KANJIDIC2',
  verification_status text not null default 'VERIFIED' check (verification_status in ('VERIFIED', 'PARTIAL', 'NEEDS REVIEW', 'UNAVAILABLE')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_dictionary_entries_norm on public.dictionary_entries (normalized_word);
create index if not exists idx_dictionary_entries_kana on public.dictionary_entries (kana);
create index if not exists idx_dictionary_entries_romaji on public.dictionary_entries (romaji);
create index if not exists idx_dictionary_entries_jlpt on public.dictionary_entries (jlpt_level_estimate);

create table if not exists public.dictionary_meanings (
  id uuid primary key default gen_random_uuid(),
  entry_id text not null references public.dictionary_entries(id) on delete cascade,
  language text not null check (language in ('id', 'en')),
  meaning text not null,
  context text,
  definition_order integer not null default 1
);

create index if not exists idx_dictionary_meanings_entry on public.dictionary_meanings (entry_id);

create table if not exists public.dictionary_readings (
  id uuid primary key default gen_random_uuid(),
  entry_id text not null references public.dictionary_entries(id) on delete cascade,
  reading text not null,
  reading_type text not null check (reading_type in ('onyomi', 'kunyomi', 'word', 'special')),
  romaji text not null,
  is_common boolean not null default true
);

create index if not exists idx_dictionary_readings_entry on public.dictionary_readings (entry_id);

create table if not exists public.dictionary_examples (
  id uuid primary key default gen_random_uuid(),
  entry_id text not null references public.dictionary_entries(id) on delete cascade,
  japanese_sentence text not null,
  furigana_data text not null,
  romaji text not null,
  english_translation text not null,
  indonesian_translation text not null,
  audio_reference text
);

create index if not exists idx_dictionary_examples_entry on public.dictionary_examples (entry_id);

create table if not exists public.dictionary_kanji_relations (
  id uuid primary key default gen_random_uuid(),
  entry_id text not null references public.dictionary_entries(id) on delete cascade,
  kanji_char text not null,
  character_position integer not null,
  unique (entry_id, kanji_char, character_position)
);

create table if not exists public.dictionary_related_words (
  id uuid primary key default gen_random_uuid(),
  source_entry_id text not null references public.dictionary_entries(id) on delete cascade,
  target_entry_id text not null references public.dictionary_entries(id) on delete cascade,
  relationship_type text not null check (relationship_type in ('synonym', 'antonym', 'derivative', 'same_kanji', 'jukugo')),
  unique (source_entry_id, target_entry_id, relationship_type)
);

create table if not exists public.user_dictionary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_id text not null,
  learning_status text not null default 'New' check (learning_status in ('New', 'Learning', 'Reviewing', 'Mastered')),
  is_favorite boolean not null default false,
  personal_note text not null default '',
  collection_name text not null default 'Umum',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, entry_id)
);

alter table public.user_dictionary_entries enable row level security;

drop policy if exists "Users manage own dictionary entries" on public.user_dictionary_entries;
create policy "Users manage own dictionary entries" on public.user_dictionary_entries
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create table if not exists public.dictionary_search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  search_query text not null,
  searched_at timestamptz not null default timezone('utc', now())
);

alter table public.dictionary_search_history enable row level security;

drop policy if exists "Users manage own dictionary history" on public.dictionary_search_history;
create policy "Users manage own dictionary history" on public.dictionary_search_history
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());
