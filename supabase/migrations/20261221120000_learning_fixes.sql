-- ============================================================================
-- Wortara — learning calculation fixes (2026-12-21)
-- ----------------------------------------------------------------------------
-- 1. user_vocabulary_progress.weak: stored weak flag (one rule everywhere:
--    dashboard weak count, progress breakdown, vocabulary badge and the study
--    "hard to recall" list).
-- 2. user_vocabulary_progress.last_success_date: the last calendar day with a
--    correct answer, so sessions_successful increments at most once per day
--    in every mode (daily session, study card, quiz).
-- ============================================================================

alter table public.user_vocabulary_progress
  add column if not exists weak boolean not null default false,
  add column if not exists last_success_date date;

-- Backfill the stored weak flag from the old derived rule (weak words that
-- are not mastered: relearning, any lapse, or last rated Again/Hard).
update public.user_vocabulary_progress p
set weak = true
from public.fsrs_states f
where f.user_id = p.user_id
  and f.vocabulary_entry_id = p.vocabulary_entry_id
  and p.mastered = false
  and (
    p.status = 'relearning'
    or f.lapses >= 1
    or f.last_rating <= 2
  );
