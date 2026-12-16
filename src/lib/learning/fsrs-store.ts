// ============================================================================
// Wortara — M5 FSRS persistence (Phase 4)
// Maps the full ts-fsrs 5.x Card object onto fsrs_states columns and back.
// Requires migration 20261207140000_m5_learning_engine.sql (stability,
// difficulty, learning_steps, elapsed_days, scheduled_days).
// ============================================================================

import { State, type Card } from "ts-fsrs";
import type { FSRSRatingName } from "./types.ts";

/** DB row shape for public.fsrs_states (M5 columns included). */
export interface FSRSStateRow {
  status: string;
  stability: number;
  difficulty: number;
  learning_steps: number;
  elapsed_days: number;
  scheduled_days: number;
  repetitions: number;
  lapses: number;
  due_at: string | null;
  last_rating: number | null;
  last_reviewed_at: string | null;
}

export function stateToText(state: State): string {
  switch (state) {
    case State.New:
      return "new";
    case State.Learning:
      return "learning";
    case State.Review:
      return "review";
    case State.Relearning:
      return "relearning";
    default:
      return "new";
  }
}

export function textToState(status: string): State {
  switch (status) {
    case "learning":
      return State.Learning;
    case "review":
      return State.Review;
    case "relearning":
      return State.Relearning;
    default:
      return State.New;
  }
}

/**
 * Rebuild a ts-fsrs Card from a persisted row.
 * A missing row (or all-zero state) yields a fresh New card.
 */
export function rowToCard(row: FSRSStateRow | null): Card {
  if (!row) {
    return {
      due: new Date(),
      stability: 0,
      difficulty: 0,
      elapsed_days: 0,
      scheduled_days: 0,
      reps: 0,
      lapses: 0,
      learning_steps: 0,
      state: State.New,
      last_review: undefined,
    };
  }
  return {
    due: row.due_at ? new Date(row.due_at) : new Date(),
    stability: row.stability,
    difficulty: row.difficulty,
    elapsed_days: row.elapsed_days,
    scheduled_days: row.scheduled_days,
    reps: row.repetitions,
    lapses: row.lapses,
    learning_steps: row.learning_steps,
    state: textToState(row.status),
    last_review: row.last_reviewed_at ? new Date(row.last_reviewed_at) : undefined,
  };
}

/** Numeric FSRS grade (1..4) used by the persisted columns. */
export const RATING_NUMBER: Record<FSRSRatingName, number> = {
  Again: 1,
  Hard: 2,
  Good: 3,
  Easy: 4,
};

export function ratingToNumber(rating: FSRSRatingName): number {
  return RATING_NUMBER[rating];
}

/** Persist a Card + rating into upsert values for fsrs_states. */
export function cardToRowValues(
  card: Card,
  rating: FSRSRatingName,
): Partial<FSRSStateRow> {
  const ratingValue = ratingToNumber(rating);
  return {
    status: stateToText(card.state),
    stability: card.stability,
    difficulty: card.difficulty,
    learning_steps: card.learning_steps,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    repetitions: card.reps,
    lapses: card.lapses,
    due_at: card.due.toISOString(),
    last_rating: ratingValue,
    last_reviewed_at: card.last_review ? card.last_review.toISOString() : new Date().toISOString(),
  };
}

/**
 * Derive the FSRS rating from an answered exercise.
 * - incorrect answer -> Again (appropriate review treatment for failures)
 * - correct answer   -> Good; Easy when the learner has already answered
 *                       this word correctly 2+ times consecutively and the
 *                       card is in Review state (stable memory)
 * - flashcards use the learner's explicit self-rating (passed through)
 */
export function deriveRating(input: {
  exerciseType: string;
  correct: boolean;
  selfRating?: FSRSRatingName;
  cardState: State;
  consecutiveCorrect: number;
}): FSRSRatingName {
  if (input.exerciseType === "flashcard" && input.selfRating) {
    return input.selfRating;
  }
  if (!input.correct) return "Again";
  if (input.cardState === State.Review && input.consecutiveCorrect >= 2) {
    return "Easy";
  }
  return "Good";
}
