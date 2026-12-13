-- ============================================================================
-- Wortara — Quiz attempts (additive migration)
-- ----------------------------------------------------------------------------
-- Vocabulary quizzes are separate from study sessions: a quiz is a fixed
-- 10-question (configurable) assessment scoped to a level / book / chapter,
-- scored once and stored for history. Grammar quizzes will reuse the same
-- table later through quiz_type = 'grammar'.
--
-- The generated questions (including their ground-truth answers) are stored
-- on the attempt when it starts, so submission can be validated server-side
-- without trusting anything the browser sends back.
-- ============================================================================

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade not null,
  -- 'vocabulary' today; 'grammar' reserved for the future grammar quizzes.
  quiz_type text not null default 'vocabulary'
    check (quiz_type in ('vocabulary', 'grammar')),
  -- Scope the learner picked: CEFR level, book, chapter (any combination).
  scope_level text,
  book_id uuid references public.books (id) on delete set null,
  chapter_id uuid references public.chapters (id) on delete set null,
  status text not null default 'active'
    check (status in ('active', 'completed')),
  question_count integer not null check (question_count > 0),
  correct_count integer not null default 0
    check (correct_count >= 0 and correct_count <= question_count),
  -- Full question set with answers (server truth). Never sent to the client.
  questions jsonb not null default '[]'::jsonb,
  -- What the learner submitted, keyed by question id.
  answers jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_created_idx
  on public.quiz_attempts (user_id, created_at desc);

create index if not exists quiz_attempts_user_status_idx
  on public.quiz_attempts (user_id, status);

-- Only one quiz may be in flight at a time per learner (mirrors the single
-- active daily learning session) so "resume" is unambiguous.
create unique index if not exists quiz_attempts_user_active_idx
  on public.quiz_attempts (user_id)
  where status = 'active';

-- ----------------------------------------------------------------------------
-- RLS: per-user rows only
-- ----------------------------------------------------------------------------
alter table public.quiz_attempts enable row level security;

drop policy if exists "quiz_attempts_select_own" on public.quiz_attempts;
create policy "quiz_attempts_select_own" on public.quiz_attempts
  for select using (auth.uid() = user_id);

drop policy if exists "quiz_attempts_insert_own" on public.quiz_attempts;
create policy "quiz_attempts_insert_own" on public.quiz_attempts
  for insert with check (auth.uid() = user_id);

drop policy if exists "quiz_attempts_update_own" on public.quiz_attempts;
create policy "quiz_attempts_update_own" on public.quiz_attempts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Completed attempts are history and cannot be deleted. An attempt that was
-- started but never submitted carries no score, so starting a new quiz drops
-- the stale one instead of leaving the unique "one active quiz" index blocked.
drop policy if exists "quiz_attempts_delete_own_active" on public.quiz_attempts;
create policy "quiz_attempts_delete_own_active" on public.quiz_attempts
  for delete using (auth.uid() = user_id and status = 'active');
