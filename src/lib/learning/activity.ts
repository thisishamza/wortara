// ============================================================================
// Wortara — shared daily activity + goal bookkeeping
// ----------------------------------------------------------------------------
// Every answered word — daily session item, study card or quiz question —
// must count toward today's activity row and the daily goal. This module is
// the single write path so the three modes cannot drift.
// ============================================================================

import type { SupabaseClient } from "./review-store";
import { isDailyGoalCompleted, localDateInTimeZone } from "./streak";

export interface DailyActivityBump {
  /** New words introduced by this interaction (0 or more). */
  newWords: number;
  /** Reviews completed by this interaction. */
  reviews: number;
  correct: number;
  incorrect: number;
}

export interface DailyGoalTargets {
  /** New words the learner should introduce today to meet the goal. */
  plannedNew: number;
  /** Reviews planned today (0 when no daily session was started). */
  plannedReviews: number;
}

/**
 * Load today's session item kinds in one round-trip. Returns null when no
 * daily session exists for today.
 */
async function loadTodaySessionItemKinds(
  supabase: SupabaseClient,
  userId: string,
  today: string,
): Promise<Array<{ item_kind: string }> | null> {
  const { data: sessions } = await supabase
    .from("learning_sessions")
    .select("id, learning_session_items(item_kind)")
    .eq("user_id", userId)
    .eq("session_date", today)
    .order("created_at", { ascending: false })
    .limit(1);

  const session = sessions?.[0];
  if (!session) return null;
  return (session.learning_session_items ?? []) as Array<{ item_kind: string }>;
}

/**
 * Load today's goal targets.
 *
 * Rule (one rule for the dashboard, the goal check and the progress page):
 *   - If a daily session was started today, its planned new and review counts
 *     are the targets (balancing can plan fewer new words than the saved
 *     preference, and a review-only day can plan 0 new words).
 *   - With no daily session today (study-only day), the target is the saved
 *     daily new-word preference and 0 planned reviews.
 */
export async function loadDailyGoalTargets(
  supabase: SupabaseClient,
  userId: string,
  today: string,
  dailyNewTarget: number,
): Promise<DailyGoalTargets> {
  const items = await loadTodaySessionItemKinds(supabase, userId, today);
  if (!items) {
    return { plannedNew: dailyNewTarget, plannedReviews: 0 };
  }
  return {
    plannedNew: items.filter((i) => i.item_kind === "new").length,
    plannedReviews: items.filter((i) => i.item_kind !== "new").length,
  };
}

/**
 * Bump today's activity row and mark the daily goal complete when it is met.
 * Returns the first error message, or null on success.
 */
export async function recordDailyActivity(
  supabase: SupabaseClient,
  userId: string,
  timezone: string,
  bump: DailyActivityBump,
  now: Date = new Date(),
): Promise<string | null> {
  const today = localDateInTimeZone(now, timezone);

  const { error: bumpError } = await supabase.rpc("bump_daily_activity", {
    p_user_id: userId,
    p_activity_date: today,
    p_new_words: bump.newWords,
    p_reviews: bump.reviews,
    p_correct: bump.correct,
    p_incorrect: bump.incorrect,
    p_reviews_target: 0,
  });
  if (bumpError) return bumpError.message;

  return refreshDailyGoal(supabase, userId, today);
}

/** Re-evaluate `goal_completed` for one activity date from the current row. */
export async function refreshDailyGoal(
  supabase: SupabaseClient,
  userId: string,
  today: string,
): Promise<string | null> {
  // Read the activity row, the preference fallback and today's session plan
  // in one parallel round-trip.
  const [{ data: activity }, { data: prefs }, sessionItems] = await Promise.all([
    supabase
      .from("daily_study_activity")
      .select("*")
      .eq("user_id", userId)
      .eq("activity_date", today)
      .maybeSingle(),
    supabase
      .from("study_preferences")
      .select("daily_new_words_target")
      .eq("user_id", userId)
      .maybeSingle(),
    loadTodaySessionItemKinds(supabase, userId, today),
  ]);

  if (!activity || activity.goal_completed) return null;

  const targets: DailyGoalTargets = sessionItems
    ? {
        plannedNew: sessionItems.filter((i) => i.item_kind === "new").length,
        plannedReviews: sessionItems.filter((i) => i.item_kind !== "new").length,
      }
    : { plannedNew: prefs?.daily_new_words_target ?? 10, plannedReviews: 0 };

  const goalDone = isDailyGoalCompleted({
    correct: activity.correct_count,
    incorrect: activity.incorrect_count,
    newWordsIntroduced: activity.new_words_introduced,
    plannedNewTarget: targets.plannedNew,
    reviewsCompleted: activity.reviews_completed,
    plannedReviewTarget: targets.plannedReviews,
  });

  if (!goalDone) return null;

  const { error } = await supabase
    .from("daily_study_activity")
    .update({ goal_completed: true, completed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("activity_date", today);
  return error?.message ?? null;
}
