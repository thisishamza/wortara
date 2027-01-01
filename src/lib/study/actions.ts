"use server";

// ============================================================================
// Wortara — Study session server actions
// ----------------------------------------------------------------------------
// A study session is a self-paced vocabulary-card run the learner scopes
// themselves (level → book → chapter, N words, or only the words they keep
// forgetting). Unlike the daily session there is no exercise mix and no
// server-planned queue: every card shows the full word detail and the
// learner assigns one of the four study ratings, which map onto FSRS so the
// same spaced-repetition schedule keeps running.
// ============================================================================

import { createClient } from "../supabase/server";
import { requireUserId } from "../auth/server";
import { fetchAllRows } from "../supabase/paging";
import { shuffle } from "../shuffle";
import {
  dimensionScoresFromRow,
  loadReviewState,
  saveReview,
  type SupabaseClient,
} from "../learning/review-store";
import {
  evaluateMastered,
  nextWeakFlag,
  updateDimension,
  updateProgressCounters,
  type DimensionScores,
} from "../learning/mastery";
import { isNoun } from "../learning/answer-check";
import { localDateInTimeZone } from "../learning/streak";
import { recordDailyActivity } from "../learning/activity";
import { isStudyRating, studyRatingOption, type StudyRating } from "./ratings";
import { loadPublishedDetails } from "../vocabulary/details-query";
import type { VocabularyDetailContent } from "../vocabulary/details-schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface StudyScope {
  level?: string;
  bookId?: string;
  chapterId?: string;
}

export type StudyMode = "all" | "hard";

export interface GetStudyWordsInput extends StudyScope {
  /** Restrict the run to one specific vocabulary entry ("Study this word"). */
  entryId?: string;
  /** How many cards the learner wants to study (5–100). */
  limit: number;
  /** "hard" restricts the run to words flagged as hard to recall. */
  mode: StudyMode;
}

export interface StudyWord {
  id: string;
  lemma: string;
  article: string | null;
  plural: string | null;
  meaning: string;
  translation: string | null;
  exampleSentence: string | null;
  exampleTranslation: string | null;
  pos: string | null;
  level: string | null;
  audioUrl: string | null;
  imageUrl: string | null;
  bookTitle: string | null;
  chapterTitle: string | null;
  /** Never shown to this learner before. */
  isNew: boolean;
  /** FSRS says it is due for review right now. */
  isDue: boolean;
  /** Flagged weak (stored weak flag: answered wrong or rated "Hard to recall"). */
  isHard: boolean;
  /** Introduced and the FSRS due date is still in the future. */
  notDueYet: boolean;
  /** Optional published enrichment; null when the entry has none. */
  detail: VocabularyDetailContent | null;
}

export interface StudyWordsResult {
  words: StudyWord[];
  /** Words in scope, before the limit and mode filter. */
  matched: number;
  /** How many of those are currently flagged hard — powers the "hard only" chip. */
  hardCount: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Attach published detail rows for the final selected words in one query. */
async function attachStudyDetails(
  supabase: SupabaseClient,
  words: StudyWord[],
): Promise<StudyWord[]> {
  const { details } = await loadPublishedDetails(
    supabase,
    words.map((word) => word.id),
  );
  return words.map((word) => ({ ...word, detail: details[word.id] ?? null }));
}

interface DbEntryRow {
  id: string;
  lemma: string;
  article: string | null;
  plural: string | null;
  meaning: string;
  translation: string | null;
  example_sentence: string | null;
  example_translation: string | null;
  pos: string | null;
  level: string | null;
  audio_url: string | null;
  image_url: string | null;
  books: { title: string } | null;
  chapters: { title: string } | null;
}

// ---------------------------------------------------------------------------
// Word selection
// ---------------------------------------------------------------------------

export async function getStudyWords(
  input: GetStudyWordsInput,
): Promise<{ ok: boolean; error?: string; result?: StudyWordsResult }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const limit = Math.max(1, Math.min(100, Math.round(input.limit || 10)));

  const [entriesRes, progressRes, fsrsRes] = await Promise.all([
    fetchAllRows<DbEntryRow>((from, to) => {
      let query = supabase
        .from("vocabulary_entries")
        .select("*, books(title), chapters(title)")
        .order("id", { ascending: true })
        .range(from, to);
      if (input.entryId) query = query.eq("id", input.entryId);
      if (input.level) query = query.eq("level", input.level);
      if (input.bookId) query = query.eq("book_id", input.bookId);
      if (input.chapterId) query = query.eq("chapter_id", input.chapterId);
      return query;
    }),
    fetchAllRows<{ vocabulary_entry_id: string; status: string; weak: boolean }>((from, to) =>
      supabase
        .from("user_vocabulary_progress")
        .select("vocabulary_entry_id, status, weak")
        .eq("user_id", userId)
        .order("vocabulary_entry_id", { ascending: true })
        .range(from, to),
    ),
    fetchAllRows<{
      vocabulary_entry_id: string;
      due_at: string | null;
    }>((from, to) =>
      supabase
        .from("fsrs_states")
        .select("vocabulary_entry_id, due_at")
        .eq("user_id", userId)
        .order("vocabulary_entry_id", { ascending: true })
        .range(from, to),
    ),
  ]);

  if (entriesRes.error) return { ok: false, error: entriesRes.error };
  if (progressRes.error) return { ok: false, error: progressRes.error };
  if (fsrsRes.error) return { ok: false, error: fsrsRes.error };

  const progressByEntry = new Map(progressRes.rows.map((p) => [p.vocabulary_entry_id, p]));
  const fsrsByEntry = new Map(fsrsRes.rows.map((r) => [r.vocabulary_entry_id, r]));
  const now = Date.now();

  const words: StudyWord[] = entriesRes.rows.map((e) => {
    const progress = progressByEntry.get(e.id);
    const fsrs = fsrsByEntry.get(e.id);
    const introduced = progress !== undefined && progress.status !== "new";
    const dueAt = fsrs?.due_at ?? null;
    const due = !dueAt || Date.parse(dueAt) <= now;
    return {
      id: e.id,
      lemma: e.lemma,
      article: e.article,
      plural: e.plural,
      meaning: e.meaning,
      translation: e.translation,
      exampleSentence: e.example_sentence,
      exampleTranslation: e.example_translation,
      pos: e.pos,
      level: e.level,
      audioUrl: e.audio_url,
      imageUrl: e.image_url,
      bookTitle: e.books?.title ?? null,
      chapterTitle: e.chapters?.title ?? null,
      isNew: !introduced,
      isDue: Boolean(introduced && due),
      isHard: Boolean(introduced && progress?.weak),
      notDueYet: Boolean(introduced && !due),
      detail: null,
    };
  });

  const hardCount = words.filter((w) => w.isHard).length;

  if (input.entryId) {
    const word = words[0];
    if (!word) return { ok: false, error: "Vocabulary entry not found." };
    return {
      ok: true,
      result: {
        words: await attachStudyDetails(supabase, [word]),
        matched: 1,
        hardCount,
      },
    };
  }

  if (input.mode === "hard") {
    const hard = shuffle(words.filter((w) => w.isHard)).slice(0, limit);
    if (hard.length === 0) {
      return {
        ok: false,
        error:
          "No words are flagged as hard to recall in this scope yet — study a few cards first and mark the tricky ones “Needs review” or “Hard to recall”.",
      };
    }
    return {
      ok: true,
      result: {
        words: await attachStudyDetails(supabase, hard),
        matched: words.length,
        hardCount,
      },
    };
  }

  // Fresh words first (they are the introduction), then what is due now, then
  // words whose FSRS due date is still in the future (shown with a "not due
  // yet" label so a manual study run can still reach them). Shuffled within
  // each bucket so two runs over the same scope do not repeat the same order.
  const fresh = shuffle(words.filter((w) => w.isNew));
  const due = shuffle(words.filter((w) => w.isDue && !w.isNew));
  const notDue = shuffle(words.filter((w) => w.notDueYet));
  const ordered = [...fresh, ...due, ...notDue].slice(0, limit);

  if (ordered.length === 0) {
    return { ok: false, error: "No vocabulary matches this scope." };
  }

  return {
    ok: true,
    result: {
      words: await attachStudyDetails(supabase, ordered),
      matched: words.length,
      hardCount,
    },
  };
}

// ---------------------------------------------------------------------------
// Scope stats (hard-to-recall count for the setup screen)
// ---------------------------------------------------------------------------

export async function getStudyHardCount(
  input: StudyScope,
): Promise<{ ok: boolean; error?: string; hardCount?: number }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  // Only the learner's flagged weak rows are needed; count how many of those
  // entries fall inside the requested scope with head-only count queries.
  const progressRes = await fetchAllRows<{ vocabulary_entry_id: string }>((from, to) =>
    supabase
      .from("user_vocabulary_progress")
      .select("vocabulary_entry_id")
      .eq("user_id", userId)
      .neq("status", "new")
      .eq("weak", true)
      .order("vocabulary_entry_id", { ascending: true })
      .range(from, to),
  );
  if (progressRes.error) return { ok: false, error: progressRes.error };

  const ids = progressRes.rows.map((p) => p.vocabulary_entry_id);
  if (ids.length === 0) return { ok: true, hardCount: 0 };

  // Chunk the id list so a large weak set never produces an oversized URL.
  const chunkSize = 100;
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += chunkSize) {
    chunks.push(ids.slice(i, i + chunkSize));
  }

  const countResults = await Promise.all(
    chunks.map((chunk) => {
      let query = supabase
        .from("vocabulary_entries")
        .select("id", { count: "exact", head: true })
        .in("id", chunk);
      if (input.level) query = query.eq("level", input.level);
      if (input.bookId) query = query.eq("book_id", input.bookId);
      if (input.chapterId) query = query.eq("chapter_id", input.chapterId);
      return query;
    }),
  );

  let hardCount = 0;
  for (const res of countResults) {
    if (res.error) return { ok: false, error: res.error.message };
    hardCount += res.count ?? 0;
  }

  return { ok: true, hardCount };
}

// ---------------------------------------------------------------------------
// Rating a card
// ---------------------------------------------------------------------------

export async function rateStudyWord(input: {
  entryId: string;
  rating: StudyRating;
}): Promise<{
  ok: boolean;
  error?: string;
  correct?: boolean;
  fsrsRating?: string;
  nextDue?: string | null;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  if (!isStudyRating(input.rating)) {
    return { ok: false, error: "Unknown study rating." };
  }
  const option = studyRatingOption(input.rating);
  const correct = option.correct;

  const [{ data: entry, error: entryError }, { data: prefs }] = await Promise.all([
    supabase
      .from("vocabulary_entries")
      .select("id, lemma, pos, article, example_sentence")
      .eq("id", input.entryId)
      .maybeSingle(),
    supabase
      .from("study_preferences")
      .select("timezone")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  if (entryError) return { ok: false, error: entryError.message };
  if (!entry) return { ok: false, error: "Vocabulary entry not found." };

  // ---- 1. Scheduling + mastery state ----
  const { fsrsRow, progressRow, dimsRow } = await loadReviewState(supabase, userId, entry.id);
  // Same rule as the daily session: an entry with no progress row, or still
  // marked "new", counts as a new word; everything else counts as a review.
  const isNewWord = !progressRow || progressRow.status === "new";

  // ---- 2. Today in the learner's timezone (for counters + activity) ----
  const timezone = prefs?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);

  // ---- 3. Mastery dimensions + progress counters ----
  const prevScores = dimensionScoresFromRow(dimsRow);

  // A study card is a holistic recall check, so a successful rating is
  // evidence for every dimension the word can exercise. Previously only
  // active recall moved, which made it mathematically impossible to reach
  // the mastery gate from study sessions alone. A miss only resets active
  // recall so it never erases article/context work built elsewhere.
  const dimensions: (keyof DimensionScores)[] = ["recognition", "activeRecall"];
  if (isNoun(entry.pos) && entry.article) dimensions.push("articleKnowledge");
  if (entry.example_sentence) dimensions.push("contextualUsage");

  let nextScores = prevScores;
  for (const dimension of correct ? dimensions : (["activeRecall"] as (keyof DimensionScores)[])) {
    nextScores = updateDimension(nextScores, dimension, correct);
  }

  // One definition for every mode: a successful session is a calendar day
  // with at least one correct answer for the word.
  const counters = updateProgressCounters(
    {
      consecutiveCorrect: progressRow?.consecutive_correct ?? 0,
      sessionsSuccessful: progressRow?.sessions_successful ?? 0,
      lastSuccessDate: progressRow?.last_success_date ?? null,
    },
    correct,
    today,
  );

  const mastered = evaluateMastered({
    scores: nextScores,
    pos: entry.pos,
    sessionsSuccessful: counters.sessionsSuccessful,
    consecutiveCorrect: counters.consecutiveCorrect,
    hasArticle: Boolean(entry.article),
    hasExample: Boolean(entry.example_sentence),
    wasMastered: progressRow?.mastered ?? false,
  });

  const weak = nextWeakFlag({
    previousWeak: progressRow?.weak ?? false,
    correct,
    hard: option.fsrs === "Hard",
    consecutiveCorrect: counters.consecutiveCorrect,
    mastered,
  });

  // ---- 4. Persist schedule, history, progress and dimensions ----
  const { nextCard, error: saveError } = await saveReview({
    supabase,
    userId,
    entryId: entry.id,
    exerciseType: "study_card",
    correct,
    rating: option.fsrs,
    fsrsRow,
    progressRow,
    nextScores,
    counters,
    mastered,
    weak,
    lastSuccessDate: counters.lastSuccessDate,
  });
  if (saveError || !nextCard) {
    return { ok: false, error: saveError ?? "Could not save the review." };
  }

  // ---- 5. Daily activity + goal (shared write path): new cards count toward
  // the new-word goal, the rest count as reviews ----
  const activityError = await recordDailyActivity(supabase, userId, timezone, {
    newWords: isNewWord ? 1 : 0,
    reviews: isNewWord ? 0 : 1,
    correct: correct ? 1 : 0,
    incorrect: correct ? 0 : 1,
  });
  if (activityError) return { ok: false, error: activityError };

  return {
    ok: true,
    correct,
    fsrsRating: option.fsrs,
    nextDue: nextCard.due.toISOString(),
  };
}
