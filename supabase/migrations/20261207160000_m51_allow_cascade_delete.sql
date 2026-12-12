-- ============================================================================
-- M5.1 fix: append-only trigger must not block legitimate cascading deletes.
--
-- Defect found during live integration testing (M5.1 Phase 7):
--   DELETE FROM vocabulary_entries ... for an entry WITH review history failed
--   with P0001 "review_history is append-only", because the FK
--   ON DELETE CASCADE on review_history.vocabulary_entry_id fires the
--   append-only BEFORE DELETE trigger. Consequences:
--     * users could never delete vocabulary they had studied,
--     * auth user deletion (profiles cascade) would also fail.
--
-- Semantics preserved:
--   * direct user UPDATE/DELETE on review_history stays blocked (RLS has no
--     UPDATE/DELETE policy for review_history, and this trigger raises for
--     any direct mutation),
--   * only cascades initiated by deleting a parent row are allowed, detected
--     via pg_trigger_depth() > 1 (the FK cascade runs inside the internal RI
--     trigger on the parent table, so the child trigger fires one level deeper
--     than a direct user DELETE).
-- ============================================================================

create or replace function public.prevent_review_history_mutation()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' and pg_trigger_depth() > 1 then
    -- Cascading delete from a parent row (vocabulary_entries / profiles):
    -- history follows the entity it belongs to.
    return old;
  end if;
  raise exception 'review_history is append-only';
end;
$$;

-- Trigger already exists with the correct name/definition; re-create it so the
-- function body change is guaranteed to be the one in effect.
drop trigger if exists review_history_append_only on public.review_history;
create trigger review_history_append_only
  before update or delete on public.review_history
  for each row execute procedure public.prevent_review_history_mutation();
