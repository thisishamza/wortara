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
} from "../learning/review-store";
import {
  isMastered,
  updateDimension,
  updateProgressCounters,
  type DimensionScores,
} from "../learning/mastery";
import { isNoun } from "../learning/answer-check";
import { localDateInTimeZone } from "../learning/streak";
import { isStudyRating, studyRatingOption, type StudyRating } from "./ratings";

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
  /** Flagged as hard to recall (lapsed, relearning, or last rated Again). */
  isHard: boolean;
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
        .range(from, to);
      if (input.level) query = query.eq("level", input.level);
      if (input.bookId) query = query.eq("book_id", input.bookId);
      if (input.chapterId) query = query.eq("chapter_id", input.chapterId);
      return query;
    }),
    fetchAllRows<{ vocabulary_entry_id: string; status: string }>((from, to) =>
      supabase
        .from("user_vocabulary_progress")
        .select("vocabulary_entry_id, status")
        .eq("user_id", userId)
        .range(from, to),
    ),
    fetchAllRows<{
      vocabulary_entry_id: string;
      due_at: string | null;
      lapses: number;
      last_rating: number | null;
    }>((from, to) =>
      supabase
        .from("fsrs_states")
        .select("vocabulary_entry_id, due_at, lapses, last_rating")
        .eq("user_id", userId)
        .range(from, to),
    ),
  ]);

  if (entriesRes.error) return { ok: false, error: entriesRes.error };
  if (progressRes.error) return { ok: false, error: progressRes.error };
  if (fsrsRes.error) return { ok: false, error: fsrsRes.error };

  const progressByEntry = new Map(progressRes.rows.map((p) => [p.vocabulary_entry_id, p.status]));
  const fsrsByEntry = new Map(fsrsRes.rows.map((r) => [r.vocabulary_entry_id, r]));
  const now = Date.now();

  const words: StudyWord[] = entriesRes.rows.map((e) => {
    const progressStatus = progressByEntry.get(e.id);
    const fsrs = fsrsByEntry.get(e.id);
    const introduced = progressStatus !== undefined && progressStatus !== "new";
    const lapses = fsrs?.lapses ?? 0;
    const lastRating = fsrs?.last_rating ?? null;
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
      isDue: Boolean(introduced && fsrs?.due_at && Date.parse(fsrs.due_at) <= now),
      isHard:
        introduced &&
        (progressStatus === "relearning" || lapses > 0 || lastRating === 1),
    };
  });

  const hardCount = words.filter((w) => w.isHard).length;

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
      result: { words: hard, matched: words.length, hardCount },
    };
  }

  // Fresh words first (they are the introduction), then what is due now, then
  // everything already learned — shuffled within each bucket so two runs over
  // the same scope do not repeat the same order.
  const fresh = shuffle(words.filter((w) => w.isNew));
  const due = shuffle(words.filter((w) => !w.isNew && w.isDue));
  const learned = shuffle(words.filter((w) => !w.isNew && !w.isDue));
  const ordered = [...fresh, ...due, ...learned].slice(0, limit);

  if (ordered.length === 0) {
    return { ok: false, error: "No vocabulary matches this scope." };
  }

  return { ok: true, result: { words: ordered, matched: words.length, hardCount } };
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

  const [entriesRes, progressRes, fsrsRes] = await Promise.all([
    fetchAllRows<{ id: string }>((from, to) => {
      let query = supabase.from("vocabulary_entries").select("id").range(from, to);
      if (input.level) query = query.eq("level", input.level);
      if (input.bookId) query = query.eq("book_id", input.bookId);
      if (input.chapterId) query = query.eq("chapter_id", input.chapterId);
      return query;
    }),
    fetchAllRows<{ vocabulary_entry_id: string; status: string }>((from, to) =>
      supabase
        .from("user_vocabulary_progress")
        .select("vocabulary_entry_id, status")
        .eq("user_id", userId)
        .range(from, to),
    ),
    fetchAllRows<{
      vocabulary_entry_id: string;
      lapses: number;
      last_rating: number | null;
    }>((from, to) =>
      supabase
        .from("fsrs_states")
        .select("vocabulary_entry_id, lapses, last_rating")
        .eq("user_id", userId)
        .range(from, to),
    ),
  ]);

  if (entriesRes.error) return { ok: false, error: entriesRes.error };
  if (progressRes.error) return { ok: false, error: progressRes.error };
  if (fsrsRes.error) return { ok: false, error: fsrsRes.error };

  const progressByEntry = new Map(progressRes.rows.map((p) => [p.vocabulary_entry_id, p.status]));
  const fsrsByEntry = new Map(fsrsRes.rows.map((r) => [r.vocabulary_entry_id, r]));

  let hardCount = 0;
  for (const entry of entriesRes.rows) {
    const progressStatus = progressByEntry.get(entry.id);
    const introduced = progressStatus !== undefined && progressStatus !== "new";
    if (!introduced) continue;
    const fsrs = fsrsByEntry.get(entry.id);
    const lapses = fsrs?.lapses ?? 0;
    const lastRating = fsrs?.last_rating ?? null;
    if (progressStatus === "relearning" || lapses > 0 || lastRating === 1) {
      hardCount += 1;
    }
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

  const { data: entry, error: entryError } = await supabase
    .from("vocabulary_entries")
    .select("id, lemma, pos, article, example_sentence")
    .eq("id", input.entryId)
    .maybeSingle();
  if (entryError) return { ok: false, error: entryError.message };
  if (!entry) return { ok: false, error: "Vocabulary entry not found." };

  // ---- 1. Scheduling + mastery state ----
  const { fsrsRow, progressRow, dimsRow } = await loadReviewState(supabase, userId, entry.id);
  // Same rule as the daily session: an entry with no progress row, or still
  // marked "new", counts as a new word; everything else counts as a review.
  const isNewWord = !progressRow || progressRow.status === "new";

  // ---- 2. "Already correct today" must be measured before this rating is
  // written to review_history, otherwise the current row always matches. ----
  const { data: prefs } = await supabase
    .from("study_preferences")
    .select("timezone")
    .eq("user_id", userId)
    .maybeSingle();
  const timezone = prefs?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);

  const { data: lastCorrect } = await supabase
    .from("review_history")
    .select("reviewed_at")
    .eq("user_id", userId)
    .eq("vocabulary_entry_id", entry.id)
    .eq("correctness", true)
    .order("reviewed_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const correctEarlierToday =
    lastCorrect !== null &&
    localDateInTimeZone(new Date(lastCorrect.reviewed_at), timezone) === today;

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

  const counters = updateProgressCounters(
    {
      consecutiveCorrect: progressRow?.consecutive_correct ?? 0,
      sessionsSuccessful: progressRow?.sessions_successful ?? 0,
    },
    correct,
    !correctEarlierToday,
  );

  const mastered = isMastered({
    scores: nextScores,
    pos: entry.pos,
    sessionsSuccessful: counters.sessionsSuccessful,
    consecutiveCorrect: counters.consecutiveCorrect,
    hasArticle: Boolean(entry.article),
    hasExample: Boolean(entry.example_sentence),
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
  });
  if (saveError || !nextCard) {
    return { ok: false, error: saveError ?? "Could not save the review." };
  }

  // ---- 5. Daily activity: new cards count toward the new-word goal, the
  // rest count as reviews ----
  const { error: bumpError } = await supabase.rpc("bump_daily_activity", {
    p_user_id: userId,
    p_activity_date: today,
    p_new_words: isNewWord ? 1 : 0,
    p_reviews: isNewWord ? 0 : 1,
    p_correct: correct ? 1 : 0,
    p_incorrect: correct ? 0 : 1,
    p_reviews_target: 0,
  });
  if (bumpError) return { ok: false, error: bumpError.message };

  return {
    ok: true,
    correct,
    fsrsRating: option.fsrs,
    nextDue: nextCard.due.toISOString(),
  };
}
