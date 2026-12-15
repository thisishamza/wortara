"use server";

// ============================================================================
// Wortara — Quiz server actions
// ----------------------------------------------------------------------------
// A quiz is a one-shot assessment: the learner picks a scope (level / book /
// chapter), a length and the formats they want, and gets a fixed set of
// questions. Generated questions — including their answers — are persisted on
// the attempt row when it starts, so submission is validated against data the
// server wrote, never against anything the browser claims.
//
// Quizzes do not touch FSRS: they measure, they do not schedule. Study
// sessions own the spaced-repetition side. A completed quiz does feed the
// mastery record, though: correct answers raise the tested learning dimension
// and can move a word to "mastered" like any other session.
// ============================================================================

import { createClient } from "../supabase/server";
import {
  ZERO_DIMENSIONS,
  isMastered,
  updateDimensionsForExercise,
  updateProgressCounters,
  type DimensionScores,
} from "../learning/mastery";
import {
  QUIZ_COUNT_DEFAULT,
  QUIZ_MAX_QUESTIONS,
  QUIZ_TYPES,
  buildQuiz,
  isQuizAnswerCorrect,
  quizAnswerDisplay,
  type QuizQuestion,
  type QuizQuestionType,
} from "./generator";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface QuizConfig {
  level?: string;
  bookId?: string;
  chapterId?: string;
  count?: number;
  types?: QuizQuestionType[];
}

/** What the browser is allowed to see while the quiz is running. */
export interface PublicQuizQuestion {
  id: string;
  type: QuizQuestionType;
  prompt: string;
  options: string[] | null;
  context: string | null;
}

export interface QuizReviewItem extends PublicQuizQuestion {
  given: string;
  correct: boolean;
  /** The right answer, shown once the quiz is submitted. */
  answerDisplay: string;
}

export interface QuizResult {
  attemptId: string;
  correct: number;
  total: number;
  level: string | null;
  bookTitle: string | null;
  chapterTitle: string | null;
  review: QuizReviewItem[];
}

export interface QuizAttemptSummary {
  id: string;
  createdAt: string;
  correct: number;
  total: number;
  level: string | null;
  bookTitle: string | null;
  chapterTitle: string | null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ROW_PAGE_SIZE = 1000;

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

async function requireUserId(): Promise<{ userId: string; error?: undefined } | { userId?: undefined; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };
  return { userId: user.id };
}

function sanitize(question: QuizQuestion): PublicQuizQuestion {
  return {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    options: question.options,
    context: question.context,
  };
}

function normalizeCount(count: number | undefined): number {
  const value = Math.round(count ?? QUIZ_COUNT_DEFAULT);
  if (!Number.isFinite(value)) return QUIZ_COUNT_DEFAULT;
  return Math.max(1, Math.min(QUIZ_MAX_QUESTIONS, value));
}

function normalizeTypes(types: QuizQuestionType[] | undefined): QuizQuestionType[] {
  const valid = (types ?? []).filter((type) => QUIZ_TYPES.includes(type));
  return valid.length > 0 ? valid : [...QUIZ_TYPES];
}

interface QuizEntryRow {
  id: string;
  lemma: string;
  article: string | null;
  plural: string | null;
  meaning: string;
  translation: string | null;
  pos: string | null;
  example_sentence: string | null;
}

type DbClient = Awaited<ReturnType<typeof createClient>>;

/** Which learning dimension a quiz format provides evidence for. */
function quizMasteryExerciseType(type: QuizQuestionType): string {
  switch (type) {
    case "de_en":
      return "recognition";
    case "en_de":
      return "active_recall";
    case "article":
      return "article";
  }
}

/**
 * Fold a completed quiz into each word's mastery record. Quizzes do not
 * schedule reviews (that stays with FSRS/daily sessions), but a correct answer
 * is still evidence of learning: it raises the tested dimension, updates the
 * success counters, makes the word "introduced", and re-evaluates the mastery
 * gate so dashboard/progress counts move without waiting for the next session.
 */
async function applyQuizMastery(
  supabase: DbClient,
  userId: string,
  questions: QuizQuestion[],
  correctById: Map<string, boolean>,
): Promise<string | null> {
  const entryIds = Array.from(new Set(questions.map((question) => question.entryId)));
  if (entryIds.length === 0) return null;

  const [entriesRes, progressRes, dimsRes] = await Promise.all([
    supabase
      .from("vocabulary_entries")
      .select("id, pos, article, example_sentence")
      .in("id", entryIds),
    supabase
      .from("user_vocabulary_progress")
      .select("*")
      .eq("user_id", userId)
      .in("vocabulary_entry_id", entryIds),
    supabase
      .from("learning_dimensions")
      .select("*")
      .eq("user_id", userId)
      .in("vocabulary_entry_id", entryIds),
  ]);

  if (entriesRes.error) return entriesRes.error.message;
  if (progressRes.error) return progressRes.error.message;
  if (dimsRes.error) return dimsRes.error.message;

  type EntryRow = {
    id: string;
    pos: string | null;
    article: string | null;
    example_sentence: string | null;
  };
  type ProgressRow = {
    vocabulary_entry_id: string;
    status: string;
    introduced_at: string | null;
    consecutive_correct: number;
    sessions_successful: number;
  };
  type DimsRow = {
    vocabulary_entry_id: string;
    recognition: number;
    active_recall: number;
    article_knowledge: number;
    contextual_usage: number;
  };

  const progressByEntry = new Map(
    ((progressRes.data ?? []) as ProgressRow[]).map((row) => [row.vocabulary_entry_id, row]),
  );
  const dimsByEntry = new Map(
    ((dimsRes.data ?? []) as DimsRow[]).map((row) => [row.vocabulary_entry_id, row]),
  );

  const questionsByEntry = new Map<string, QuizQuestion[]>();
  for (const question of questions) {
    const bucket = questionsByEntry.get(question.entryId);
    if (bucket) bucket.push(question);
    else questionsByEntry.set(question.entryId, [question]);
  }

  const progressRows: Array<Record<string, unknown>> = [];
  const dimsRows: Array<Record<string, unknown>> = [];
  const now = new Date().toISOString();

  for (const entry of (entriesRes.data ?? []) as EntryRow[]) {
    const entryQuestions = questionsByEntry.get(entry.id) ?? [];
    if (entryQuestions.length === 0) continue;

    const previous = progressByEntry.get(entry.id);
    const existingDims = dimsByEntry.get(entry.id);
    let scores: DimensionScores = existingDims
      ? {
          recognition: existingDims.recognition,
          activeRecall: existingDims.active_recall,
          articleKnowledge: existingDims.article_knowledge,
          contextualUsage: existingDims.contextual_usage,
        }
      : ZERO_DIMENSIONS;
    let counters = {
      consecutiveCorrect: previous?.consecutive_correct ?? 0,
      sessionsSuccessful: previous?.sessions_successful ?? 0,
    };
    let countedThisAttempt = false;

    for (const question of entryQuestions) {
      const isCorrect = correctById.get(question.id) ?? false;
      scores = updateDimensionsForExercise(
        scores,
        quizMasteryExerciseType(question.type),
        isCorrect,
      );
      // One successful session per quiz attempt, but every answer moves the
      // current streak.
      counters = updateProgressCounters(
        counters,
        isCorrect,
        isCorrect && !countedThisAttempt,
      );
      if (isCorrect) countedThisAttempt = true;
    }

    const mastered = isMastered({
      scores,
      pos: entry.pos,
      sessionsSuccessful: counters.sessionsSuccessful,
      consecutiveCorrect: counters.consecutiveCorrect,
      hasArticle: Boolean(entry.article),
      hasExample: Boolean(entry.example_sentence),
    });

    progressRows.push({
      user_id: userId,
      vocabulary_entry_id: entry.id,
      status:
        previous && previous.status !== "new" ? previous.status : "learning",
      introduced_at: previous?.introduced_at ?? now,
      consecutive_correct: counters.consecutiveCorrect,
      sessions_successful: counters.sessionsSuccessful,
      mastered,
      last_practiced_at: now,
      updated_at: now,
    });

    dimsRows.push({
      user_id: userId,
      vocabulary_entry_id: entry.id,
      recognition: scores.recognition,
      active_recall: scores.activeRecall,
      article_knowledge: scores.articleKnowledge,
      contextual_usage: scores.contextualUsage,
      updated_at: now,
    });
  }

  // Dimensions first: if the progress write fails the next answer recomputes
  // the flag from the stored scores instead of leaving stale counters.
  if (dimsRows.length > 0) {
    const { error } = await supabase.from("learning_dimensions").upsert(dimsRows);
    if (error) return error.message;
  }
  if (progressRows.length > 0) {
    const { error } = await supabase.from("user_vocabulary_progress").upsert(progressRows);
    if (error) return error.message;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Start a quiz
// ---------------------------------------------------------------------------

export async function startQuiz(config: QuizConfig): Promise<{
  ok: boolean;
  error?: string;
  attemptId?: string;
  questions?: PublicQuizQuestion[];
  skipped?: number;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const count = normalizeCount(config.count);
  const types = normalizeTypes(config.types);

  const entriesRes = await fetchAllRows<QuizEntryRow>((from, to) => {
    let query = supabase
      .from("vocabulary_entries")
      .select("id, lemma, article, plural, meaning, translation, pos, example_sentence")
      .range(from, to);
    if (config.level) query = query.eq("level", config.level);
    if (config.bookId) query = query.eq("book_id", config.bookId);
    if (config.chapterId) query = query.eq("chapter_id", config.chapterId);
    return query;
  });
  if (entriesRes.error) return { ok: false, error: entriesRes.error };

  const built = buildQuiz({
    entries: entriesRes.rows.map((row) => ({
      id: row.id,
      lemma: row.lemma,
      article: row.article,
      plural: row.plural,
      meaning: row.meaning,
      translation: row.translation,
      pos: row.pos,
      exampleSentence: row.example_sentence,
    })),
    count,
    types,
  });

  if (built.questions.length === 0) {
    return {
      ok: false,
      error:
        entriesRes.rows.length === 0
          ? "No vocabulary matches this scope — try a wider level, book or chapter."
          : "This scope has no words that can be turned into quiz questions.",
    };
  }

  // One active quiz at a time (enforced by a partial unique index): drop the
  // stale one — an abandoned attempt never produced a score.
  const { error: cleanupError } = await supabase
    .from("quiz_attempts")
    .delete()
    .eq("user_id", userId)
    .eq("status", "active");
  if (cleanupError) return { ok: false, error: cleanupError.message };

  const { data: attempt, error: insertError } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: userId,
      quiz_type: "vocabulary",
      scope_level: config.level ?? null,
      book_id: config.bookId ?? null,
      chapter_id: config.chapterId ?? null,
      status: "active",
      question_count: built.questions.length,
      correct_count: 0,
      questions: built.questions,
      answers: {},
    })
    .select("id")
    .single();

  if (insertError || !attempt) {
    return { ok: false, error: insertError?.message ?? "Could not start the quiz." };
  }

  return {
    ok: true,
    attemptId: attempt.id,
    questions: built.questions.map(sanitize),
    skipped: built.skipped,
  };
}

// ---------------------------------------------------------------------------
// Load a running quiz (sanitized)
// ---------------------------------------------------------------------------

export async function getQuizAttempt(attemptId: string): Promise<{
  ok: boolean;
  error?: string;
  attempt?: {
    id: string;
    status: "active" | "completed";
    questionCount: number;
    questions: PublicQuizQuestion[];
  };
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("id, status, question_count, questions")
    .eq("id", attemptId)
    .eq("user_id", auth.userId!)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "Quiz not found." };

  const questions = (data.questions as QuizQuestion[] | null) ?? [];
  return {
    ok: true,
    attempt: {
      id: data.id,
      status: data.status as "active" | "completed",
      questionCount: data.question_count,
      // Only completed quizzes are ever re-read with their answers, and only
      // through submitQuiz's review payload.
      questions: questions.map(sanitize),
    },
  };
}

// ---------------------------------------------------------------------------
// Submit + score
// ---------------------------------------------------------------------------

export async function submitQuiz(input: {
  attemptId: string;
  answers: Record<string, string>;
}): Promise<{ ok: boolean; error?: string; result?: QuizResult }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const { data: attempt, error } = await supabase
    .from("quiz_attempts")
    .select(
      "id, status, questions, scope_level, book_id, chapter_id, books(title), chapters(title)",
    )
    .eq("id", input.attemptId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!attempt) return { ok: false, error: "Quiz not found." };
  if (attempt.status !== "active") {
    return { ok: false, error: "This quiz has already been submitted." };
  }

  const questions = (attempt.questions as QuizQuestion[] | null) ?? [];
  if (questions.length === 0) return { ok: false, error: "This quiz has no questions." };

  const answers = input.answers ?? {};
  let correct = 0;
  const review: QuizReviewItem[] = questions.map((question) => {
    const given = typeof answers[question.id] === "string" ? answers[question.id]! : "";
    const isCorrect = isQuizAnswerCorrect(question, given);
    if (isCorrect) correct += 1;
    return {
      ...sanitize(question),
      given,
      correct: isCorrect,
      answerDisplay: quizAnswerDisplay(question),
    };
  });

  const { data: completedAttempt, error: updateError } = await supabase
    .from("quiz_attempts")
    .update({
      status: "completed",
      correct_count: correct,
      answers,
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", attempt.id)
    .eq("user_id", userId)
    .eq("status", "active")
    .select("id")
    .maybeSingle();

  if (updateError) return { ok: false, error: updateError.message };
  // A concurrent submit won the active → completed transition. Do not fold
  // its answers into mastery a second time.
  if (!completedAttempt) {
    return { ok: false, error: "This quiz has already been submitted." };
  }

  // Fold the answers into mastery after the attempt is safely completed. A
  // failure here is reported but never discards the scored result: the attempt
  // is already closed and the next answer self-heals the stored scores.
  const correctById = new Map(review.map((item) => [item.id, item.correct]));
  const masteryError = await applyQuizMastery(supabase, userId, questions, correctById);
  if (masteryError) console.error("quiz mastery update failed:", masteryError);

  type Ref = { title: string } | { title: string }[] | null;
  const bookRef = attempt.books as Ref;
  const chapterRef = attempt.chapters as Ref;
  const pick = (ref: Ref) => (Array.isArray(ref) ? ref[0]?.title ?? null : ref?.title ?? null);

  return {
    ok: true,
    result: {
      attemptId: attempt.id,
      correct,
      total: questions.length,
      level: attempt.scope_level,
      bookTitle: pick(bookRef),
      chapterTitle: pick(chapterRef),
      review,
    },
  };
}

// ---------------------------------------------------------------------------
// History
// ---------------------------------------------------------------------------

export async function listQuizAttempts(limit = 10): Promise<{
  ok: boolean;
  error?: string;
  attempts?: QuizAttemptSummary[];
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("id, created_at, correct_count, question_count, scope_level, books(title), chapters(title)")
    .eq("user_id", auth.userId!)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(Math.max(1, Math.min(50, limit)));

  if (error) return { ok: false, error: error.message };

  type Row = {
    id: string;
    created_at: string;
    correct_count: number;
    question_count: number;
    scope_level: string | null;
    books: { title: string } | { title: string }[] | null;
    chapters: { title: string } | { title: string }[] | null;
  };

  const rows = (data ?? []) as unknown as Row[];

  return {
    ok: true,
    attempts: rows.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      correct: row.correct_count,
      total: row.question_count,
      level: row.scope_level,
      bookTitle: Array.isArray(row.books) ? row.books[0]?.title ?? null : row.books?.title ?? null,
      chapterTitle: Array.isArray(row.chapters)
        ? row.chapters[0]?.title ?? null
        : row.chapters?.title ?? null,
    })),
  };
}
