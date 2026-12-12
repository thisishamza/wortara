-- ============================================================================
-- Wortara — M6 fix: allow owners to update their own daily study activity.
--
-- Why: src/lib/learning/actions.ts marks the daily goal complete with
--   supabase.from("daily_study_activity").update({ goal_completed: true ... })
-- The table only had SELECT and INSERT policies, so RLS filtered the row out.
-- PostgREST reports that as a successful update of 0 rows — no error — which
-- is why the bug was silent: goal_completed could never become true, and the
-- dashboard/progress "Daily goal completed" state was unreachable for every
-- user.
--
-- Verified before the fix: an authenticated owner update returned no error and
-- left goal_completed = false.
-- ============================================================================

create policy "daily_study_activity_update_own" on public.daily_study_activity
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Keep updated_at honest on owner updates (matches other updated tables).
create or replace function public.set_updated_at() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists daily_study_activity_set_updated_at on public.daily_study_activity;
create trigger daily_study_activity_set_updated_at
  before update on public.daily_study_activity
  for each row execute procedure public.set_updated_at();
