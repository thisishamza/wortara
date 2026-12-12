-- ============================================================================
-- Wortara — M3 Initial Database Schema
-- Milestone M3 (Authorization): Authentication + Database Architecture
-- ============================================================================
-- Covers: profiles, study_preferences, books, chapters, vocabulary_entries,
--         user_vocabulary_progress, review_history, fsrs_states,
--         learning_dimensions, daily_study_plans, daily_study_activity,
--         vocabulary_import_batches, vocabulary_import_errors
-- ============================================================================

-- UUID generation (PostgreSQL 13+ built-in)
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- User profile & study preferences
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade not null,
  display_name text,
  native_language text not null default 'de',
  target_language text not null default 'de',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_preferences (
  user_id uuid primary key references public.profiles (user_id) on delete cascade not null,
  current_cefr_level text not null default 'A2',
  preferred_study_language text not null default 'de',
  daily_new_words_target integer not null default 10 check (daily_new_words_target in (5, 10, 15, 20)),
  timezone text not null default 'UTC',
  examination_goal text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile on auth sign-up (Supabase pattern)
create or replace function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, display_name, native_language, target_language)
  values (new.id, split_part(new.email, '@', 1), 'de', 'de');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Books (private per importing user) and chapters
-- ----------------------------------------------------------------------------
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  title text not null,
  edition text,
  volume text,
  level text,
  source text,
  license_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_user_id_idx on public.books (user_id);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade not null,
  level text not null,
  number text,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists chapters_book_id_idx on public.chapters (book_id);

-- ----------------------------------------------------------------------------
-- Vocabulary entries (private per importing user)
-- ----------------------------------------------------------------------------
create table if not exists public.vocabulary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  book_id uuid references public.books (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  lemma text not null,
  article text check (article in ('der', 'die', 'das') or article is null),
  plural text,
  verb_forms jsonb,
  meaning text not null,
  translation text,
  example_sentence text,
  example_translation text,
  pos text,
  level text,
  audio_url text,
  image_url text,
  source text,
  enrichment_status text not null default 'draft'
    check (enrichment_status in ('draft', 'reviewed', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vocabulary_entries_user_id_idx on public.vocabulary_entries (user_id);
create index if not exists vocabulary_entries_chapter_id_idx on public.vocabulary_entries (chapter_id);
-- Avoid duplicate vocabulary records where practical (PG15+ supports NULLS NOT DISTINCT)
create unique index if not exists vocabulary_entries_user_chapter_lemma_idx
  on public.vocabulary_entries (user_id, book_id, chapter_id, lemma) nulls not distinct;

-- ----------------------------------------------------------------------------
-- User vocabulary progress (learning progress — separate from content)
-- ----------------------------------------------------------------------------
create table if not exists public.user_vocabulary_progress (
  -- surrogate id (composite PK below is the table's only primary key)
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  vocabulary_entry_id uuid not null references public.vocabulary_entries (id) on delete cascade not null,
  status text not null default 'new'
    check (status in ('new', 'learning', 'review', 'relearning')),
  introduced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, vocabulary_entry_id)
);

create index if not exists user_vocabulary_progress_user_idx
  on public.user_vocabulary_progress (user_id);

-- ----------------------------------------------------------------------------
-- Review history (append-only)
-- ----------------------------------------------------------------------------
create table if not exists public.review_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  vocabulary_entry_id uuid not null references public.vocabulary_entries (id) on delete cascade not null,
  exercise_type text not null,
  correctness boolean not null,
  fsrs_rating integer not null,
  reviewed_at timestamptz not null default now()
);

create index if not exists review_history_user_reviewed_idx
  on public.review_history (user_id, reviewed_at);

-- ----------------------------------------------------------------------------
-- FSRS scheduling state (per user + vocabulary entry)
-- ----------------------------------------------------------------------------
create table if not exists public.fsrs_states (
  -- surrogate id (composite PK below is the table's only primary key)
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  vocabulary_entry_id uuid not null references public.vocabulary_entries (id) on delete cascade not null,
  status text not null default 'new',
  ease float not null default 2.5,
  interval_days float not null default 0,
  repetitions int not null default 0,
  lapses int not null default 0,
  due_at timestamptz,
  last_rating integer,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, vocabulary_entry_id)
);

create index if not exists fsrs_states_user_due_idx
  on public.fsrs_states (user_id, due_at);

-- ----------------------------------------------------------------------------
-- Learning dimensions (mastery sub-scores — separate from FSRS scheduling)
-- ----------------------------------------------------------------------------
create table if not exists public.learning_dimensions (
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  vocabulary_entry_id uuid not null references public.vocabulary_entries (id) on delete cascade not null,
  recognition float not null default 0,
  active_recall float not null default 0,
  article_knowledge float not null default 0,
  contextual_usage float not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, vocabulary_entry_id)
);

create index if not exists learning_dimensions_user_idx
  on public.learning_dimensions (user_id);

-- ----------------------------------------------------------------------------
-- Daily study plans & activity
-- ----------------------------------------------------------------------------
create table if not exists public.daily_study_plans (
  -- surrogate id (composite PK below is the table's only primary key)
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  plan_date date not null,
  new_word_target integer not null default 10,
  reviews_due integer not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, plan_date)
);

create index if not exists daily_study_plans_user_date_idx
  on public.daily_study_plans (user_id, plan_date);

create table if not exists public.daily_study_activity (
  -- surrogate id (composite PK below is the table's only primary key)
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  activity_date date not null,
  reviews_completed integer not null default 0,
  new_words_introduced integer not null default 0,
  correct_count integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, activity_date)
);

create index if not exists daily_study_activity_user_date_idx
  on public.daily_study_activity (user_id, activity_date);

-- ----------------------------------------------------------------------------
-- Vocabulary import batches & errors
-- ----------------------------------------------------------------------------
create table if not exists public.vocabulary_import_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  file_name text not null,
  status text not null default 'pending',
  total_rows integer not null default 0,
  successful integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vocabulary_import_batches_user_idx
  on public.vocabulary_import_batches (user_id);

create table if not exists public.vocabulary_import_errors (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.vocabulary_import_batches (id) on delete cascade not null,
  row_number integer,
  entry_ref text,
  error_message text not null,
  created_at timestamptz not null default now()
);

create index if not exists vocabulary_import_errors_batch_idx
  on public.vocabulary_import_errors (batch_id);

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.study_preferences enable row level security;
alter table public.books enable row level security;
alter table public.chapters enable row level security;
alter table public.vocabulary_entries enable row level security;
alter table public.user_vocabulary_progress enable row level security;
alter table public.review_history enable row level security;
alter table public.fsrs_states enable row level security;
alter table public.learning_dimensions enable row level security;
alter table public.daily_study_plans enable row level security;
alter table public.daily_study_activity enable row level security;
alter table public.vocabulary_import_batches enable row level security;
alter table public.vocabulary_import_errors enable row level security;

-- Profiles: users manage their own
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = user_id);

-- Study preferences: users manage their own
create policy "study_preferences_select_own" on public.study_preferences for select using (auth.uid() = user_id);
create policy "study_preferences_insert_own" on public.study_preferences for insert with check (auth.uid() = user_id);
create policy "study_preferences_update_own" on public.study_preferences for update using (auth.uid() = user_id);

-- Books: users manage their own
create policy "books_select_own" on public.books for select using (auth.uid() = user_id);
create policy "books_insert_own" on public.books for insert with check (auth.uid() = user_id);
create policy "books_update_own" on public.books for update using (auth.uid() = user_id);
create policy "books_delete_own" on public.books for delete using (auth.uid() = user_id);

-- Chapters: via owning book
create policy "chapters_select_own" on public.chapters
  for select using (
    exists (
      select 1 from public.books b
      where b.id = chapters.book_id and b.user_id = auth.uid()
    )
  );
create policy "chapters_insert_own" on public.chapters
  for insert with check (
    -- Uncorrelated form: the new row is referenced only at the top level of
    -- the with-check expression (subquery correlation to the target row is
    -- not resolvable for INSERT policies).
    book_id in (select b.id from public.books b where b.user_id = auth.uid())
  );
create policy "chapters_update_own" on public.chapters
  for update using (
    exists (
      select 1 from public.books b
      where b.id = chapters.book_id and b.user_id = auth.uid()
    )
  );
create policy "chapters_delete_own" on public.chapters
  for delete using (
    exists (
      select 1 from public.books b
      where b.id = chapters.book_id and b.user_id = auth.uid()
    )
  );

-- Vocabulary entries: own + via own book chapters
create policy "vocabulary_entries_select_own" on public.vocabulary_entries
  for select using (auth.uid() = user_id);
create policy "vocabulary_entries_insert_own" on public.vocabulary_entries
  for insert with check (auth.uid() = user_id);
create policy "vocabulary_entries_update_own" on public.vocabulary_entries
  for update using (auth.uid() = user_id);
create policy "vocabulary_entries_delete_own" on public.vocabulary_entries
  for delete using (auth.uid() = user_id);

-- User vocabulary progress: own
create policy "progress_select_own" on public.user_vocabulary_progress
  for select using (auth.uid() = user_id);
create policy "progress_insert_own" on public.user_vocabulary_progress
  for insert with check (auth.uid() = user_id);
create policy "progress_update_own" on public.user_vocabulary_progress
  for update using (auth.uid() = user_id);

-- Review history: own
create policy "review_history_select_own" on public.review_history
  for select using (auth.uid() = user_id);
create policy "review_history_insert_own" on public.review_history
  for insert with check (auth.uid() = user_id);

-- FSRS states: own
create policy "fsrs_states_select_own" on public.fsrs_states
  for select using (auth.uid() = user_id);
create policy "fsrs_states_insert_own" on public.fsrs_states
  for insert with check (auth.uid() = user_id);
create policy "fsrs_states_update_own" on public.fsrs_states
  for update using (auth.uid() = user_id);

-- Learning dimensions: own
create policy "learning_dimensions_select_own" on public.learning_dimensions
  for select using (auth.uid() = user_id);
create policy "learning_dimensions_insert_own" on public.learning_dimensions
  for insert with check (auth.uid() = user_id);
create policy "learning_dimensions_update_own" on public.learning_dimensions
  for update using (auth.uid() = user_id);

-- Daily study plans: own
create policy "daily_study_plans_select_own" on public.daily_study_plans
  for select using (auth.uid() = user_id);
create policy "daily_study_plans_insert_own" on public.daily_study_plans
  for insert with check (auth.uid() = user_id);
create policy "daily_study_plans_update_own" on public.daily_study_plans
  for update using (auth.uid() = user_id);

-- Daily study activity: own
create policy "daily_study_activity_select_own" on public.daily_study_activity
  for select using (auth.uid() = user_id);
create policy "daily_study_activity_insert_own" on public.daily_study_activity
  for insert with check (auth.uid() = user_id);

-- Import batches: own
create policy "import_batches_select_own" on public.vocabulary_import_batches
  for select using (auth.uid() = user_id);
create policy "import_batches_insert_own" on public.vocabulary_import_batches
  for insert with check (auth.uid() = user_id);
create policy "import_batches_update_own" on public.vocabulary_import_batches
  for update using (auth.uid() = user_id);

-- Import errors: via own batch
create policy "import_errors_select_own" on public.vocabulary_import_errors
  for select using (
    exists (
      select 1 from public.vocabulary_import_batches b
      where b.id = vocabulary_import_errors.batch_id
        and b.user_id = auth.uid()
    )
  );
-- Insert path used by the CSV import service (row-level validation errors).
-- Uncorrelated form: new row referenced only at the top level (see
-- chapters_insert_own note).
create policy "import_errors_insert_own" on public.vocabulary_import_errors
  for insert with check (
    batch_id in (
      select b.id from public.vocabulary_import_batches b where b.user_id = auth.uid()
    )
  );
