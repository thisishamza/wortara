// ============================================================================
// Wortara — Study session rating vocabulary
// ----------------------------------------------------------------------------
// A study session is a self-paced run through vocabulary cards: the learner
// sees every detail of a word and marks how well they recalled it. Those four
// labels are the study-mode equivalent of the FSRS grades, so a study run
// feeds the same spaced-repetition schedule as the daily session.
//
// Kept in its own module (not in actions.ts) because "use server" files may
// only export async functions, and both the client player and the server
// action need these constants.
// ============================================================================

import type { FSRSRatingName } from "../learning/types";

export type StudyRating = "easy" | "known" | "hard" | "review";

export interface StudyRatingOption {
  value: StudyRating;
  label: string;
  /** Short descriptor shown under the label. */
  hint: string;
  /** FSRS grade this label maps onto. */
  fsrs: FSRSRatingName;
  /** Whether the label counts as a successful recall for mastery counters. */
  correct: boolean;
}

/**
 * Order matches the difficulty ramp left → right.
 *   Easy        → Easy        (instant, effortless recall)
 *   Know it     → Good       (recalled correctly)
 *   Hard recall → Hard       (recalled, but only with effort)
 *   Needs review→ Again      (did not recall — schedules a near-term repeat)
 */
export const STUDY_RATINGS: StudyRatingOption[] = [
  { value: "easy", label: "Easy", hint: "Instant recall", fsrs: "Easy", correct: true },
  { value: "known", label: "Know it", hint: "Recalled it", fsrs: "Good", correct: true },
  { value: "hard", label: "Hard to recall", hint: "Took effort", fsrs: "Hard", correct: true },
  { value: "review", label: "Needs review", hint: "Did not recall", fsrs: "Again", correct: false },
];

const STUDY_RATING_VALUES = new Set<string>(STUDY_RATINGS.map((r) => r.value));

export function isStudyRating(value: string): value is StudyRating {
  return STUDY_RATING_VALUES.has(value);
}

export function studyRatingOption(rating: StudyRating): StudyRatingOption {
  return STUDY_RATINGS.find((r) => r.value === rating) ?? STUDY_RATINGS[3];
}
