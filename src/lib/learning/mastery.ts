// ============================================================================
// Wortara — M5 learning dimensions & mastery (Phase 5)
// ----------------------------------------------------------------------------
// SCORING IMPLEMENTATION (documented):
//
// Four dimensions per vocabulary entry (0–100 each), seeded at 0:
//   nouns:        recognition 15%, active recall 35%, article 20%, context 30%
//   non-nouns:    recognition 20%, active recall 45%, article n/a, context 35%
//
// Each answer updates ONLY the dimension(s) it exercises, using an
// exponential moving average toward the outcome:
//   score = score + ALPHA * (target - score),  target = 100 (correct) or 0
//   ALPHA = 0.30
// This means one correct answer can never master a word: scores converge
// gradually and require repeated success across sessions.
//
// Mastery gate (all required):
//   - weighted overall score >= 80, renormalised over the dimensions the word
//     can actually exercise (a noun without a stored article cannot earn
//     article knowledge; a word without an example sentence cannot earn
//     contextual usage, so those slots are excluded rather than left at 0)
//   - sessions_successful >= 3 (distinct days with a correct answer)
//   - every applicable dimension >= 70
//   - consecutive correct answers >= 2
//
// Hysteresis for an already-mastered word: one miss does not remove the
// badge. It is removed only when the weighted overall score drops below 80
// (see evaluateMastered).
//
// Mastery is INDEPENDENT of FSRS scheduling (which lives in fsrs_states).
// The overall score is supplementary; the UI shows dimensions separately.
// ============================================================================

import { isNoun } from "./answer-check.ts";

export const MASTERY_ALPHA = 0.3;
export const MASTERY_OVERALL_THRESHOLD = 80;
export const MASTERY_MIN_SESSIONS = 3;
export const MASTERY_MIN_DIMENSION = 70;
export const MASTERY_MIN_CONSECUTIVE = 2;

export interface DimensionScores {
  recognition: number;
  activeRecall: number;
  articleKnowledge: number;
  contextualUsage: number;
}

export const ZERO_DIMENSIONS: DimensionScores = {
  recognition: 0,
  activeRecall: 0,
  articleKnowledge: 0,
  contextualUsage: 0,
};

/** Which dimension(s) an exercise type updates. */
export function dimensionsForExercise(
  exerciseType: string,
): (keyof DimensionScores)[] {
  switch (exerciseType) {
    case "recognition":
    case "audio":
      return ["recognition"];
    case "active_recall":
      return ["activeRecall"];
    case "article":
      return ["articleKnowledge"];
    case "sentence":
      return ["contextualUsage"];
    case "flashcard":
      // A flashcard asks the learner to recall the meaning from the word
      // (recognition) and produce it from memory (active recall). Raising
      // both keeps new daily words progressing toward mastery.
      return ["recognition", "activeRecall"];
    default:
      return [];
  }
}

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/** Apply one answer outcome to the given dimension scores. */
export function updateDimension(
  scores: DimensionScores,
  dimension: keyof DimensionScores,
  correct: boolean,
): DimensionScores {
  const target = correct ? 100 : 0;
  const next = clamp(scores[dimension] + MASTERY_ALPHA * (target - scores[dimension]));
  return { ...scores, [dimension]: next };
}

/** Apply an answer to all dimensions the exercise touches. */
export function updateDimensionsForExercise(
  scores: DimensionScores,
  exerciseType: string,
  correct: boolean,
): DimensionScores {
  let next = scores;
  for (const dimension of dimensionsForExercise(exerciseType)) {
    next = updateDimension(next, dimension, correct);
  }
  return next;
}

/** Weighted overall score (supplementary). Noun weights sum to 100. */
export function overallScore(scores: DimensionScores, noun: boolean): number {
  if (noun) {
    return (
      scores.recognition * 0.15 +
      scores.activeRecall * 0.35 +
      scores.articleKnowledge * 0.2 +
      scores.contextualUsage * 0.3
    );
  }
  // Non-nouns: article dimension excluded; weights sum to 100.
  const active =
    scores.recognition * 0.2 +
    scores.activeRecall * 0.45 +
    scores.contextualUsage * 0.35;
  const totalWeight = 0.2 + 0.45 + 0.35; // 1.0 — article excluded by design
  return active / totalWeight;
}

export interface MasteryInput {
  scores: DimensionScores;
  pos: string | null | undefined;
  sessionsSuccessful: number;
  consecutiveCorrect: number;
  /**
   * Whether article knowledge can actually be exercised for this word (a noun
   * with a stored article). Defaults to true for callers that only know the
   * word class.
   */
  hasArticle?: boolean;
  /**
   * Whether contextual usage can actually be exercised (the word has an
   * example sentence). Defaults to true.
   */
  hasExample?: boolean;
}

function applicableDimensions(
  noun: boolean,
  hasArticle: boolean,
  hasExample: boolean,
): (keyof DimensionScores)[] {
  const dimensions: (keyof DimensionScores)[] = ["recognition", "activeRecall"];
  if (noun && hasArticle) dimensions.push("articleKnowledge");
  if (hasExample) dimensions.push("contextualUsage");
  return dimensions;
}

/**
 * Overall score restricted to the dimensions that can be exercised for this
 * word, renormalised to 0–100. A noun without an article or example can never
 * fill every weighted slot, so the raw `overallScore` would cap below the
 * mastery threshold and make mastery impossible.
 */
export function applicableOverallScore(
  scores: DimensionScores,
  noun: boolean,
  hasArticle: boolean,
  hasExample: boolean,
): number {
  const weights: Record<keyof DimensionScores, number> = {
    recognition: noun ? 0.15 : 0.2,
    activeRecall: noun ? 0.35 : 0.45,
    articleKnowledge: noun && hasArticle ? 0.2 : 0,
    contextualUsage: hasExample ? (noun ? 0.3 : 0.35) : 0,
  };
  const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
  if (totalWeight <= 0) return 0;
  const weighted = (
    Object.keys(weights) as (keyof DimensionScores)[]
  ).reduce((sum, dimension) => sum + scores[dimension] * weights[dimension], 0);
  return weighted / totalWeight;
}

/** Whether the mastery gate passes (see header docs). */
export function isMastered(input: MasteryInput): boolean {
  const noun = isNoun(input.pos);
  const hasArticle = noun && (input.hasArticle ?? true);
  const hasExample = input.hasExample ?? true;
  const overall = applicableOverallScore(input.scores, noun, hasArticle, hasExample);
  if (overall < MASTERY_OVERALL_THRESHOLD) return false;
  if (input.sessionsSuccessful < MASTERY_MIN_SESSIONS) return false;
  if (input.consecutiveCorrect < MASTERY_MIN_CONSECUTIVE) return false;

  return applicableDimensions(noun, hasArticle, hasExample).every(
    (d) => input.scores[d] >= MASTERY_MIN_DIMENSION,
  );
}

/**
 * Mastery gate with hysteresis for words that are already mastered.
 *
 * - Not mastered yet: must pass the full gate (`isMastered`).
 * - Already mastered: the badge survives a single miss. The consecutive and
 *   per-dimension checks are paused; the badge is lost only when the weighted
 *   overall score falls below the threshold.
 */
export function evaluateMastered(
  input: MasteryInput & { wasMastered?: boolean },
): boolean {
  if (isMastered(input)) return true;
  if (!input.wasMastered) return false;

  const noun = isNoun(input.pos);
  const hasArticle = noun && (input.hasArticle ?? true);
  const hasExample = input.hasExample ?? true;
  const overall = applicableOverallScore(input.scores, noun, hasArticle, hasExample);
  if (overall < MASTERY_OVERALL_THRESHOLD) return false;
  return input.sessionsSuccessful >= MASTERY_MIN_SESSIONS;
}

/**
 * Update progress counters after an answered item.
 *
 * `sessionsSuccessful` increments at most once per local calendar day (the
 * same rule for daily sessions, study cards and quizzes), tracked by
 * `lastSuccessDate`. A correct answer on a new day adds one session; a
 * second correct answer on the same day does not.
 */
export function updateProgressCounters(
  previous: {
    consecutiveCorrect: number;
    sessionsSuccessful: number;
    lastSuccessDate?: string | null;
  },
  correct: boolean,
  today: string,
): {
  consecutiveCorrect: number;
  sessionsSuccessful: number;
  lastSuccessDate: string | null;
} {
  const previousSuccessDate = previous.lastSuccessDate ?? null;
  const consecutiveCorrect = correct ? previous.consecutiveCorrect + 1 : 0;
  const sessionsSuccessful =
    correct && previousSuccessDate !== today
      ? previous.sessionsSuccessful + 1
      : previous.sessionsSuccessful;
  return {
    consecutiveCorrect,
    sessionsSuccessful,
    lastSuccessDate: correct ? today : previousSuccessDate,
  };
}

/**
 * Next value of the stored weak flag (one rule for every surface).
 *
 * - A wrong answer, or a "Hard to recall" rating, flags the word weak.
 * - A normal correct answer clears the flag only after two correct answers in
 *   a row, so one lucky recall does not hide a weak word.
 * - A mastered word is never weak.
 */
export function nextWeakFlag(input: {
  previousWeak: boolean;
  correct: boolean;
  /** True when the rating was "Hard" / "Hard to recall". */
  hard?: boolean;
  /** Consecutive correct answers after this answer. */
  consecutiveCorrect: number;
  mastered: boolean;
}): boolean {
  if (input.mastered) return false;
  if (!input.correct) return true;
  if (input.hard) return true;
  if (input.consecutiveCorrect >= 2) return false;
  return input.previousWeak;
}
