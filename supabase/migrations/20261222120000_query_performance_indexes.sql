-- ============================================================================
-- Wortara — query performance indexes (2026-12-22)
-- ----------------------------------------------------------------------------
-- Additive only: supports the filters/orders used by the app and drops a few
-- indexes that duplicate a primary key prefix. No table or policy changes.
-- ============================================================================

-- Vocabulary scope filters (level) and stable paged list order.
create index if not exists vocabulary_entries_level_idx
  on public.vocabulary_entries (level);

create index if not exists vocabulary_entries_created_at_id_idx
  on public.vocabulary_entries (created_at desc, id desc);

-- Per-entry history count / lookup.
create index if not exists review_history_user_entry_idx
  on public.review_history (user_id, vocabulary_entry_id);

-- Fast "unanswered items left in session" checks.
create index if not exists learning_session_items_unanswered_idx
  on public.learning_session_items (session_id)
  where answered = false;

-- Redundant with the composite primary keys (user_id, ...).
drop index if exists public.user_vocabulary_progress_user_idx;
drop index if exists public.learning_dimensions_user_idx;
drop index if exists public.daily_study_activity_user_date_idx;
drop index if exists public.daily_study_plans_user_date_idx;
