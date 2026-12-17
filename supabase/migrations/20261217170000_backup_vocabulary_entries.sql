-- ============================================================================
-- Wortara — backup of the shared vocabulary table before content corrections
-- ----------------------------------------------------------------------------
-- Part B of IMPROVEMENTS.md corrects corrupted lemmas, plurals, verb forms,
-- examples and part-of-speech values in public.vocabulary_entries.
--
-- This migration saves a full copy of the table first, so every row changed by
-- 20261217180000_fix_vocabulary_content.sql can be compared or restored.
-- RLS is enabled with no policies: only the service role can read the backup.
-- The migration is idempotent (create table if not exists).
-- ============================================================================

create table if not exists public.vocabulary_entries_backup_20261217 as
select *
from public.vocabulary_entries;

alter table public.vocabulary_entries_backup_20261217 enable row level security;

comment on table public.vocabulary_entries_backup_20261217 is
  'Pre-correction copy of public.vocabulary_entries (Part B, 2026-12-17).';
