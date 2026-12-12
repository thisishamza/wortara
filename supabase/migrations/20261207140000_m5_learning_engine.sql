-- ============================================================================
-- Wortara — M5 Learning Engine (additive migration)
-- Milestone M5 (Authorization): vocabulary learning engine
-- ============================================================================
-- 1. fsrs_states: persist full ts-fsrs 5.x Card state
--    (stability, difficulty, learning_steps, elapsed_days, scheduled_days)
-- 2. review_history: persist full FSRS ReviewLog (append-only enforced)
-- 3. daily_study_activity: incorrect count + goal completion + review target
-- 4. user_vocabulary_progress: mastery gating counters (multi-session)
-- 5. study_preferences: daily review target (0 = all due reviews)
-- 6. learning_sessions / learning_session_items: daily session + resumption
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. FSRS state: full Card fields required by ts-fsrs 5.4.2
-- ----------------------------------------------------------------------------
alter table public.fsrs_states
  add column if not exists stability double precision not null default 0,
  add column if not exists difficulty double precision not null default 0,
  add column if not exists learning_steps integer not null default 0,
  add column if not exists elapsed_days double precision not null default 0,
  add column if not exists scheduled_days double precision not null default 0;

-- ----------------------------------------------------------------------------
-- 2. Review history: full ReviewLog columns (append-only)
-- ----------------------------------------------------------------------------
alter table public.review_history
  add column if not exists fsrs_state integer,
  add column if not exists stability double precision,
  add column if not exists difficulty double precision,
  add column if not exists scheduled_days double precision,
  add column if not exists due_at timestamptz;

-- Append-only enforcement: no updates or deletes on review history.
create or replace function public.prevent_review_history_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'review_history is append-only';
end;
$$;

drop trigger if exists review_history_append_only on public.review_history;
create trigger review_history_append_only
  before update or delete on public.review_history
  for each row execute procedure public.prevent_review_history_mutation();

-- ----------------------------------------------------------------------------
-- 3. Daily study activity: correctness + goal tracking
-- ----------------------------------------------------------------------------
alter table public.daily_study_activity
  add column if not exists incorrect_count integer not null default 0,
  add column if not exists goal_completed boolean not null default false,
  add column if not exists reviews_target integer not null default 0;

-- Prevent duplicate rows per (user, activity_date) beyond the PK:
-- PK already enforces one row per user per day; upserts are used by the app.

-- ----------------------------------------------------------------------------
-- 4. Progress: mastery gating (repeated success across sessions)
-- ----------------------------------------------------------------------------
alter table public.user_vocabulary_progress
  add column if not exists consecutive_correct integer not null default 0,
  add column if not exists sessions_successful integer not null default 0,
  add column if not exists mastered boolean not null default false,
  add column if not exists last_practiced_at timestamptz;

-- ----------------------------------------------------------------------------
-- 5. Study preferences: review goal (0 = clear all due reviews)
-- ----------------------------------------------------------------------------
alter table public.study_preferences
  add column if not exists daily_review_target integer not null default 0;

-- ----------------------------------------------------------------------------
-- 6. Learning sessions (daily session + interruption/resumption)
-- ----------------------------------------------------------------------------

create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  session_date date not null,
  status text not null default 'active'
    check (status in ('active', 'completed')),
  -- filters used to build the session (book/chapter/level prioritisation)
  filters jsonb not null default '{}'::jsonb,
  new_word_target integer not null default 10,
  reviews_target integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists learning_sessions_user_date_active_idx
  on public.learning_sessions (user_id, session_date)
  where status = 'active';

create index if not exists learning_sessions_user_date_idx
  on public.learning_sessions (user_id, session_date);

create table if not exists public.learning_session_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.learning_sessions (id) on delete cascade not null,
  vocabulary_entry_id uuid not null references public.vocabulary_entries (id) on delete cascade not null,
  exercise_type text not null
    check (exercise_type in ('flashcard', 'recognition', 'active_recall', 'article', 'sentence', 'audio')),
  item_kind text not null default 'new'
    check (item_kind in ('new', 'review', 'forgotten')),
  position integer not null,
  answered boolean not null default false,
  correct boolean,
  fsrs_rating integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, position)
);

create index if not exists learning_session_items_session_idx
  on public.learning_session_items (session_id, position);

-- ----------------------------------------------------------------------------
-- RLS for new tables
-- ----------------------------------------------------------------------------
alter table public.learning_sessions enable row level security;
alter table public.learning_session_items enable row level security;

create policy "learning_sessions_select_own" on public.learning_sessions
  for select using (auth.uid() = user_id);
create policy "learning_sessions_insert_own" on public.learning_sessions
  for insert with check (auth.uid() = user_id);
create policy "learning_sessions_update_own" on public.learning_sessions
  for update using (auth.uid() = user_id);

create policy "session_items_select_own" on public.learning_session_items
  for select using (
    exists (
      select 1 from public.learning_sessions s
      where s.id = learning_session_items.session_id and s.user_id = auth.uid()
    )
  );
create policy "session_items_insert_own" on public.learning_session_items
  for insert with check (
    -- Uncorrelated form (see chapters_insert_own): the new row is referenced
    -- only at the top level of the with-check expression.
    session_id in (select s.id from public.learning_sessions s where s.user_id = auth.uid())
  );
create policy "session_items_update_own" on public.learning_session_items
  for update using (
    exists (
      select 1 from public.learning_sessions s
      where s.id = learning_session_items.session_id and s.user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 7. Atomic daily activity bump (prevents duplicate rows / lost increments)
--    One row per (user, activity_date) via PK; increments are applied in a
--    single upsert so concurrent answers cannot double-insert rows.
-- ----------------------------------------------------------------------------
create or replace function public.bump_daily_activity(
  p_user_id uuid,
  p_activity_date date,
  p_new_words integer,
  p_reviews integer,
  p_correct integer,
  p_incorrect integer,
  p_reviews_target integer
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Guard: security definer must never let a caller touch another user's row.
  if p_user_id is distinct from auth.uid() then
    raise exception 'not authorized';
  end if;

  insert into public.daily_study_activity (
    user_id, activity_date, new_words_introduced, reviews_completed,
    correct_count, incorrect_count, reviews_target, started_at
  ) values (
    p_user_id, p_activity_date, p_new_words, p_reviews,
    p_correct, p_incorrect, p_reviews_target, now()
  )
  on conflict (user_id, activity_date) do update set
    new_words_introduced = daily_study_activity.new_words_introduced + excluded.new_words_introduced,
    reviews_completed = daily_study_activity.reviews_completed + excluded.reviews_completed,
    correct_count = daily_study_activity.correct_count + excluded.correct_count,
    incorrect_count = daily_study_activity.incorrect_count + excluded.incorrect_count,
    reviews_target = greatest(daily_study_activity.reviews_target, excluded.reviews_target),
    updated_at = now();
end;
$$;
