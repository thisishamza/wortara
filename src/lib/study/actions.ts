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
import { fsrsService } from "../srs/fsrs.service";
import { cardToRowValues, rowToCard, stateToText } from "../learning/fsrs-store";
import {
  ZERO_DIMENSIONS,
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

const ROW_PAGE_SIZE = 1000;

/** PostgREST silently caps responses at 1000 rows — page through explicitly. */
async function fetchAllRows<T>(
  makeQuery: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<{ rows: T[]; error?: string }> {
  const rows: T[] = [];
  for (let from = 0; ; from += ROW_PAGE_SIZE) {
    const { data, error } = await makeQuery(from, from + ROW_PAGE_SIZE - 1);
    if (error) return { rows, error: error.message };
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < ROW_PAGE_SIZE) break;
  }
  return { rows };
}

/** Fisher–Yates, so card order varies between runs of the same scope. */
function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function requireUserId(): Promise<{ userId: string; error?: undefined } | { userId?: undefined; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };
  return { userId: user.id };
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
  const [fsrsRes, progressRes, dimsRes] = await Promise.all([
    supabase
      .from("fsrs_states")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entry.id)
      .maybeSingle(),
    supabase
      .from("user_vocabulary_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entry.id)
      .maybeSingle(),
    supabase
      .from("learning_dimensions")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entry.id)
      .maybeSingle(),
  ]);

  const fsrsRow = fsrsRes.data;
  const progressRow = progressRes.data;
  const dimsRow = dimsRes.data;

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

  // ---- 3. FSRS: the label IS the grade (see ratings.ts) ----
  const card = rowToCard(fsrsRow as never);
  const { nextCard, log } = fsrsService.applyManualReview({
    card,
    reviewed: new Date(),
    rating: option.fsrs,
  });

  const { error: fsrsUpsertError } = await supabase.from("fsrs_states").upsert({
    user_id: userId,
    vocabulary_entry_id: entry.id,
    ...cardToRowValues(nextCard, option.fsrs),
    updated_at: new Date().toISOString(),
  });
  if (fsrsUpsertError) return { ok: false, error: fsrsUpsertError.message };

  // ---- 4. Append-only history (exercise_type distinguishes study cards) ----
  const { error: historyError } = await supabase.from("review_history").insert({
    user_id: userId,
    vocabulary_entry_id: entry.id,
    exercise_type: "study_card",
    correctness: correct,
    fsrs_rating: { Again: 1, Hard: 2, Good: 3, Easy: 4 }[option.fsrs],
    fsrs_state: log.state,
    stability: log.stability,
    difficulty: log.difficulty,
    scheduled_days: log.scheduled_days,
    due_at: log.due.toISOString(),
    reviewed_at: new Date().toISOString(),
  });
  if (historyError) return { ok: false, error: historyError.message };

  // ---- 5. Mastery dimensions + progress counters ----
  const prevScores: DimensionScores = dimsRow
    ? {
        recognition: dimsRow.recognition,
        activeRecall: dimsRow.active_recall,
        articleKnowledge: dimsRow.article_knowledge,
        contextualUsage: dimsRow.contextual_usage,
      }
    : ZERO_DIMENSIONS;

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

  const { error: progressError } = await supabase.from("user_vocabulary_progress").upsert({
    user_id: userId,
    vocabulary_entry_id: entry.id,
    status: stateToText(nextCard.state),
    introduced_at: progressRow?.introduced_at ?? new Date().toISOString(),
    consecutive_correct: counters.consecutiveCorrect,
    sessions_successful: counters.sessionsSuccessful,
    mastered,
    last_practiced_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  if (progressError) return { ok: false, error: progressError.message };

  const { error: dimsError } = await supabase.from("learning_dimensions").upsert({
    user_id: userId,
    vocabulary_entry_id: entry.id,
    recognition: nextScores.recognition,
    active_recall: nextScores.activeRecall,
    article_knowledge: nextScores.articleKnowledge,
    contextual_usage: nextScores.contextualUsage,
    updated_at: new Date().toISOString(),
  });
  if (dimsError) return { ok: false, error: dimsError.message };

  // ---- 6. Daily activity: a study card counts as one reviewed word ----
  const { error: bumpError } = await supabase.rpc("bump_daily_activity", {
    p_user_id: userId,
    p_activity_date: today,
    p_new_words: 0,
    p_reviews: 1,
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
