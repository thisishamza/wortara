// ============================================================================
// Wortara — M5 Learning Engine shared types
// ============================================================================

export type ExerciseType =
  | "flashcard"
  | "recognition"
  | "active_recall"
  | "article"
  | "sentence"
  | "audio";

export type ItemKind = "new" | "review" | "forgotten";

export type FSRSRatingName = "Again" | "Hard" | "Good" | "Easy";

export interface SessionFilters {
  bookId?: string;
  chapterId?: string;
  level?: string;
}

/** A planned session item (before exercises are rendered). */
export interface PlannedSessionItem {
  vocabularyEntryId: string;
  exerciseType: ExerciseType;
  itemKind: ItemKind;
  position: number;
}

/** Result of planning a daily session. */
export interface SessionPlan {
  newItems: PlannedSessionItem[];
  reviewItems: PlannedSessionItem[];
  forgottenItems: PlannedSessionItem[];
  /** Effective new-word allowance after review-workload balancing. */
  effectiveNewTarget: number;
  reviewsDue: number;
}
