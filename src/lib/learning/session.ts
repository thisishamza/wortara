// ============================================================================
// Wortara — M5 daily session planner (Phase 2)
// Pure functions: partition entries into forgotten / due-review / new,
// balance new words against review workload, apply filters and prioritise
// mixed-level learning, then assign exercise types.
// ============================================================================

import type { ExerciseType, ItemKind, PlannedSessionItem, SessionFilters, SessionPlan } from "./types.ts";
import { isNoun } from "./answer-check.ts";

/** Candidate entry as known by the planner (decoupled from DB rows). */
export interface SessionCandidate {
  vocabularyEntryId: string;
  level: string | null;
  bookId: string | null;
  chapterId: string | null;
  pos: string | null;
  exampleSentence: string | null;
  audioUrl: string | null;
  /** null when no progress row exists (never introduced). */
  progressStatus: "new" | "learning" | "review" | "relearning" | null;
  /** null when no FSRS row exists. */
  dueAt: string | null;
  lapses: number;
}

export interface PlanSessionInput {
  candidates: SessionCandidate[];
  newWordTarget: number;
  /** Learner's saved CEFR level: new words at this level come first. */
  currentLevel?: string | null;
  filters?: SessionFilters;
  now?: Date;
}

/**
 * Review-workload balancing rule (documented):
 *   due <= target              -> full new-word target
 *   target < due <= 3 * target -> half the target (floored)
 *   due > 3 * target           -> no new words (clear reviews first)
 */
export function effectiveNewTarget(dueCount: number, target: number): number {
  if (dueCount <= target) return target;
  if (dueCount <= target * 3) return Math.floor(target / 2);
  return 0;
}

function applyFilters(candidates: SessionCandidate[], filters?: SessionFilters): SessionCandidate[] {
  if (!filters) return candidates;
  return candidates.filter((c) => {
    if (filters.bookId && c.bookId !== filters.bookId) return false;
    if (filters.chapterId && c.chapterId !== filters.chapterId) return false;
    if (filters.level && c.level !== filters.level) return false;
    return true;
  });
}

/**
 * Mixed-level prioritisation: forgotten first (oldest due first), then due
 * reviews (oldest due first), then new entries at the learner's current
 * level first, then lower CEFR levels (recovering forgotten foundations),
 * then higher levels.
 */
const LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1"];

function levelRank(level: string | null, currentLevel?: string | null): number {
  const idx = level ? LEVEL_ORDER.indexOf(level) : -1;
  if (idx === -1) return LEVEL_ORDER.length * 10 + 1;
  const currentIdx = currentLevel ? LEVEL_ORDER.indexOf(currentLevel) : -1;
  if (currentIdx === -1) return idx;
  if (idx === currentIdx) return 0;
  // Lower levels (recovering foundations) before higher levels.
  if (idx < currentIdx) return idx + 1;
  return 100 + idx;
}

function byOldestDue(a: SessionCandidate, b: SessionCandidate): number {
  const da = a.dueAt ? Date.parse(a.dueAt) : 0;
  const db = b.dueAt ? Date.parse(b.dueAt) : 0;
  return da - db;
}

export function planSession(input: PlanSessionInput): SessionPlan {
  const now = input.now ?? new Date();
  const nowIso = now.toISOString();
  const filtered = applyFilters(input.candidates, input.filters);

  // Recovery work is prioritised, but only when it is actually due — same
  // gate as dueReviews below. Without it, a word rated "Again" (FSRS sets a
  // future due date) would be swept into every session until it sticks,
  // overriding the schedule.
  const forgotten = filtered
    .filter(
      (c) =>
        (c.progressStatus === "relearning" || (c.lapses > 0 && c.progressStatus === "learning")) &&
        c.dueAt !== null &&
        Date.parse(c.dueAt) <= now.getTime(),
    )
    .sort(byOldestDue);

  const forgottenIds = new Set(forgotten.map((c) => c.vocabularyEntryId));

  // Introduced words with no FSRS row yet (for example words introduced only
  // through a quiz) have no due date; they count as due now so they enter the
  // daily schedule instead of disappearing from it.
  const dueReviews = filtered
    .filter(
      (c) =>
        c.progressStatus !== null &&
        c.progressStatus !== "new" &&
        !forgottenIds.has(c.vocabularyEntryId) &&
        (c.dueAt === null || Date.parse(c.dueAt) <= now.getTime()),
    )
    .sort(byOldestDue);

  const fresh = filtered.filter(
    (c) => c.progressStatus === null || c.progressStatus === "new",
  );

  // Mixed-level ordering for new words: the learner's saved level first, then
  // lower levels (A1 recovery) and higher levels, keeping stable order within
  // a level. Without a saved level, sort by level rank ascending.
  const newWords = fresh
    .map((c, index) => ({ c, index }))
    .sort(
      (a, b) =>
        levelRank(a.c.level, input.currentLevel) -
          levelRank(b.c.level, input.currentLevel) || a.index - b.index,
    )
    .map((x) => x.c);

  const reviewsDue = dueReviews.length + forgotten.length;
  // Balancing applies against due reviews (forgotten items are recovery work
  // but still count as reviews of learned material for workload display).
  const balancedNew = effectiveNewTarget(dueReviews.length, input.newWordTarget);

  const planNew = newWords.slice(0, Math.min(balancedNew, newWords.length));
  const planReviews = dueReviews;
  const planForgotten = forgotten;

  return {
    newItems: toItems(planNew, "new"),
    reviewItems: toItems(planReviews, "review"),
    forgottenItems: toItems(planForgotten, "forgotten"),
    effectiveNewTarget: balancedNew,
    reviewsDue,
  };
}

function toItems(candidates: SessionCandidate[], kind: ItemKind): PlannedSessionItem[] {
  return candidates.map((c, index) => ({
    vocabularyEntryId: c.vocabularyEntryId,
    exerciseType: assignExerciseType(c, kind, index),
    itemKind: kind,
    position: index,
  }));
}

/**
 * Exercise assignment (documented, deterministic):
 *   new        -> flashcard (introduction) unless an example sentence exists,
 *                then flashcard still first; audio plays only in review kinds
 *   forgotten  -> active_recall (production practice) with article fallback
 *   review     -> rotation by index over eligible formats:
 *                recognition, active_recall, article (nouns only),
 *                sentence (when example exists), audio (when audio exists),
 *                flashcard (fallback / every 5th item)
 */
export function assignExerciseType(
  candidate: SessionCandidate,
  kind: ItemKind,
  index: number,
): ExerciseType {
  if (kind === "new") return "flashcard";
  if (kind === "forgotten") {
    return isNoun(candidate.pos) && index % 3 === 2 ? "article" : "active_recall";
  }

  const rotation: ExerciseType[] = ["recognition", "active_recall"];
  if (isNoun(candidate.pos)) rotation.push("article");
  if (candidate.exampleSentence) rotation.push("sentence");
  if (candidate.audioUrl) rotation.push("audio");
  rotation.push("flashcard");

  return rotation[index % rotation.length];
}
