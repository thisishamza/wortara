import { FSRS, Rating, State, createEmptyCard, type Card, type Grade, type ReviewLog } from "ts-fsrs";

/**
 * Wortara — FSRS service (scheduling behind a dedicated service interface).
 * Persists scheduling state separately from vocabulary content.
 *
 * Installed ts-fsrs version: 5.4.2.
 * API note: ts-fsrs 5.x exposes `fsrs.next(card, now, rating) -> { card, log }`
 * (there is no `handleManualRating` in this version). All scheduling state
 * required by the library (stability, difficulty, reps, lapses, state,
 * learning_steps, due, last_review) lives on the `Card` object and is
 * persisted as-is by the caller.
 */

export type FSRSRatingName = "Again" | "Hard" | "Good" | "Easy";

/** Maps Wortara rating names to the ts-fsrs Grade (1..4) values. */
export const FSRS_RATING: Record<FSRSRatingName, Grade> = {
  Again: Rating.Again,
  Hard: Rating.Hard,
  Good: Rating.Good,
  Easy: Rating.Easy,
};

export interface FSRSManualReviewInput {
  card: Card;
  /** Review timestamp (defaults to now when omitted). */
  reviewed?: Date;
  rating: FSRSRatingName;
}

export interface FSRSManualReviewResult {
  nextCard: Card;
  log: ReviewLog;
}

export interface FSRSScheduler {
  applyManualReview(input: FSRSManualReviewInput): FSRSManualReviewResult;
  /** Create a fresh card for a newly introduced vocabulary entry. */
  createCard(now?: Date): Card;
}

export class WortaraFSRSService implements FSRSScheduler {
  private readonly fsrs: FSRS;

  constructor(params: ConstructorParameters<typeof FSRS>[0] = {}) {
    this.fsrs = new FSRS(params);
  }

  applyManualReview(input: FSRSManualReviewInput): FSRSManualReviewResult {
    const { card, reviewed = new Date(), rating } = input;
    const result = this.fsrs.next(card, reviewed, FSRS_RATING[rating]);
    return { nextCard: result.card, log: result.log };
  }

  createCard(now: Date = new Date()): Card {
    return createEmptyCard(now);
  }
}

export const fsrsService: FSRSScheduler = new WortaraFSRSService();
