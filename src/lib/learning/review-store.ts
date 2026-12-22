// ============================================================================
// Wortara — shared review persistence (FSRS schedule + history + mastery)
// ----------------------------------------------------------------------------
// Daily-session answers and self-paced study cards run the same write path:
// apply the FSRS grade, upsert fsrs_states, append review_history, then upsert
// progress counters and learning dimensions. Keeping it here means the two
// flows cannot drift on write order or column names.
// ============================================================================

import type { Card } from "ts-fsrs";
import { createClient } from "../supabase/server";
import { fsrsService } from "../srs/fsrs.service";
import {
  cardToRowValues,
  ratingToNumber,
  rowToCard,
  stateToText,
  type FSRSStateRow,
} from "./fsrs-store";
import { ZERO_DIMENSIONS, type DimensionScores } from "./mastery";
import type { FSRSRatingName } from "./types";

export type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export interface DimensionRow {
  recognition: number;
  active_recall: number;
  article_knowledge: number;
  contextual_usage: number;
}

export interface ProgressRow {
  status: string;
  introduced_at: string | null;
  consecutive_correct: number;
  sessions_successful: number;
  mastered?: boolean;
  weak?: boolean;
  last_success_date?: string | null;
}

/** Map a learning_dimensions row onto the in-code score shape. */
export function dimensionScoresFromRow(
  row: DimensionRow | null | undefined,
): DimensionScores {
  if (!row) return ZERO_DIMENSIONS;
  return {
    recognition: row.recognition,
    activeRecall: row.active_recall,
    articleKnowledge: row.article_knowledge,
    contextualUsage: row.contextual_usage,
  };
}

/** Load the per-entry FSRS, progress and dimension rows in one round-trip. */
export async function loadReviewState(
  supabase: SupabaseClient,
  userId: string,
  entryId: string,
): Promise<{
  fsrsRow: FSRSStateRow | null;
  progressRow: ProgressRow | null;
  dimsRow: DimensionRow | null;
}> {
  const [fsrsRes, progressRes, dimsRes] = await Promise.all([
    supabase
      .from("fsrs_states")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entryId)
      .maybeSingle(),
    supabase
      .from("user_vocabulary_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entryId)
      .maybeSingle(),
    supabase
      .from("learning_dimensions")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entryId)
      .maybeSingle(),
  ]);

  return {
    fsrsRow: (fsrsRes.data ?? null) as FSRSStateRow | null,
    progressRow: (progressRes.data ?? null) as ProgressRow | null,
    dimsRow: (dimsRes.data ?? null) as DimensionRow | null,
  };
}

export interface SaveReviewInput {
  supabase: SupabaseClient;
  userId: string;
  entryId: string;
  exerciseType: string;
  correct: boolean;
  rating: FSRSRatingName;
  fsrsRow: FSRSStateRow | null;
  progressRow: ProgressRow | null;
  nextScores: DimensionScores;
  counters: { consecutiveCorrect: number; sessionsSuccessful: number };
  mastered: boolean;
  weak: boolean;
  lastSuccessDate: string | null;
  now?: Date;
}

/**
 * Schedule the review, log it, and update mastery state for one entry.
 * Returns the new FSRS card, or the first error message that stopped a write.
 */
export async function saveReview(
  input: SaveReviewInput,
): Promise<{ nextCard?: Card; error?: string }> {
  const {
    supabase,
    userId,
    entryId,
    exerciseType,
    correct,
    rating,
    fsrsRow,
    progressRow,
    nextScores,
    counters,
    mastered,
    weak,
    lastSuccessDate,
  } = input;
  const now = input.now ?? new Date();
  const nowIso = now.toISOString();

  // ---- FSRS scheduling ----
  const card = rowToCard(fsrsRow);
  const { nextCard, log } = fsrsService.applyManualReview({ card, reviewed: now, rating });

  // The four rows live in separate tables with no ordering dependency, so
  // write them in parallel: one round-trip instead of four sequential waits.
  const [fsrsRes, historyRes, progressRes, dimsRes] = await Promise.all([
    // ---- FSRS scheduling ----
    supabase.from("fsrs_states").upsert({
      user_id: userId,
      vocabulary_entry_id: entryId,
      ...cardToRowValues(nextCard, rating),
      updated_at: nowIso,
    }),
    // ---- Append-only review history ----
    supabase.from("review_history").insert({
      user_id: userId,
      vocabulary_entry_id: entryId,
      exercise_type: exerciseType,
      correctness: correct,
      fsrs_rating: ratingToNumber(rating),
      fsrs_state: log.state,
      stability: log.stability,
      difficulty: log.difficulty,
      scheduled_days: log.scheduled_days,
      due_at: log.due.toISOString(),
      reviewed_at: nowIso,
    }),
    // ---- Progress counters + mastery ----
    supabase.from("user_vocabulary_progress").upsert({
      user_id: userId,
      vocabulary_entry_id: entryId,
      status: stateToText(nextCard.state),
      introduced_at: progressRow?.introduced_at ?? nowIso,
      consecutive_correct: counters.consecutiveCorrect,
      sessions_successful: counters.sessionsSuccessful,
      mastered,
      weak,
      last_success_date: lastSuccessDate,
      last_practiced_at: nowIso,
      updated_at: nowIso,
    }),
    // ---- Learning dimensions ----
    supabase.from("learning_dimensions").upsert({
      user_id: userId,
      vocabulary_entry_id: entryId,
      recognition: nextScores.recognition,
      active_recall: nextScores.activeRecall,
      article_knowledge: nextScores.articleKnowledge,
      contextual_usage: nextScores.contextualUsage,
      updated_at: nowIso,
    }),
  ]);

  if (fsrsRes.error) return { error: fsrsRes.error.message };
  if (historyRes.error) return { error: historyRes.error.message };
  if (progressRes.error) return { error: progressRes.error.message };
  if (dimsRes.error) return { error: dimsRes.error.message };

  return { nextCard };
}
