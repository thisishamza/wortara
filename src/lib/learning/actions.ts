"use server";

// ============================================================================
// Wortara — M5 Learning Engine server actions (Phases 2, 4, 5, 6)
// Session start/resume, exercise payloads, answer submission with FSRS
// scheduling, learning-dimension updates, review history and daily activity.
// ============================================================================

import { createClient } from "../supabase/server";
import { fsrsService } from "../srs/fsrs.service";
import {
  cardToRowValues,
  deriveRating,
  rowToCard,
  stateToText,
} from "./fsrs-store";
import {
  checkArticle,
  checkChoice,
  checkSpelling,
  isNoun,
  maskWordInSentence,
  sentenceAnswerForms,
} from "./answer-check";
import {
  ZERO_DIMENSIONS,
  applicableOverallScore,
  isMastered,
  updateDimensionsForExercise,
  updateProgressCounters,
  type DimensionScores,
} from "./mastery";
import { planSession, type SessionCandidate } from "./session";
import { computeStreaks, isDailyGoalCompleted, localDateInTimeZone } from "./streak";
import type { ExerciseType, FSRSRatingName, ItemKind, SessionFilters } from "./types";

// ---------------------------------------------------------------------------
// Payload types
// ---------------------------------------------------------------------------

export interface ExercisePayload {
  itemId: string;
  exerciseType: ExerciseType;
  itemKind: ItemKind;
  entry: {
    id: string;
    lemma: string;
    article: string | null;
    plural: string | null;
    meaning: string;
    translation: string | null;
    exampleSentence: string | null;
    exampleTranslation: string | null;
    pos: string | null;
    audioUrl: string | null;
    imageUrl: string | null;
  };
  /** Question shown to the learner (never contains the answer). */
  prompt: string;
  /** For fill-in sentence exercises. */
  maskedSentence?: string;
  /** Multiple-choice options (shuffled; correct answer not marked). */
  options?: string[];
  /** For flashcards: front/back split. */
  front?: { lemma: string; article: string | null; plural: string | null };
  back?: {
    meaning: string;
    translation: string | null;
    exampleSentence: string | null;
    exampleTranslation: string | null;
    audioUrl: string | null;
    imageUrl: string | null;
  };
}

export interface SubmitResult {
  ok: boolean;
  error?: string;
  correct?: boolean;
  correctAnswer?: string | null;
  explanation?: string;
  nextDue?: string | null;
  sessionComplete?: boolean;
  alreadyAnswered?: boolean;
}

export interface DailySessionSummary {
  sessionId: string;
  status: "active" | "completed";
  totalItems: number;
  answeredItems: number;
  newPlanned: number;
  reviewsPlanned: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface DbEntry {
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
  book_id: string | null;
  chapter_id: string | null;
  audio_url: string | null;
  image_url: string | null;
}

// PostgREST caps every response at 1000 rows (db-max-rows) and does so
// silently. The shared vocabulary library (2,800+ rows) and a heavy learner's
// progress both exceed that, so any query that must see *every* row pages
// through explicitly — otherwise due-review, weak-word and "new available"
// counts are computed from an arbitrary 1000-row slice of the table.
const ROW_PAGE_SIZE = 1000;

interface PagedRows<T> {
  rows: T[];
  error?: string;
}

async function fetchAllRows<T>(
  makeQuery: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<PagedRows<T>> {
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
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication required" };
  return { userId: user.id };
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------------------------------------------------------------------------
// Phase 2 — daily session start / resume
// ---------------------------------------------------------------------------

export async function startDailySession(
  filters: SessionFilters = {},
): Promise<{ ok: boolean; error?: string; sessionId?: string; resumed?: boolean }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  // Preferences (defaults mirror the approved spec: 10 new words, UTC).
  const { data: prefs } = await supabase
    .from("study_preferences")
    .select("daily_new_words_target, timezone, current_cefr_level")
    .eq("user_id", userId)
    .maybeSingle();

  const newTarget = prefs?.daily_new_words_target ?? 10;
  const timezone = prefs?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);

  // Resume an existing active session for today (interruption support).
  const { data: existing } = await supabase
    .from("learning_sessions")
    .select("id, status")
    .eq("user_id", userId)
    .eq("session_date", today)
    .eq("status", "active")
    .maybeSingle();

  if (existing) {
    // A session whose items are all answered is finished even if a failed
    // write left its status as "active". Close it and start today's run
    // instead of resuming straight into a completion screen.
    const { count: openItems } = await supabase
      .from("learning_session_items")
      .select("id", { count: "exact", head: true })
      .eq("session_id", existing.id)
      .eq("answered", false);

    if ((openItems ?? 0) > 0) {
      return { ok: true, sessionId: existing.id, resumed: true };
    }

    await supabase
      .from("learning_sessions")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", existing.id)
      .eq("user_id", userId);
  }

  // Load candidates: entries + progress + FSRS state.
  // Every row: the shared library is far larger than one PostgREST page, and a
  // due review sitting on page 2 would otherwise never be planned.
  const [entriesRes, progressRes, fsrsRes] = await Promise.all([
    fetchAllRows<{
      id: string;
      level: string | null;
      book_id: string | null;
      chapter_id: string | null;
      pos: string | null;
      example_sentence: string | null;
      audio_url: string | null;
    }>((from, to) =>
      supabase
        .from("vocabulary_entries")
        .select("id, level, book_id, chapter_id, pos, example_sentence, audio_url")
        .range(from, to),
    ),
    fetchAllRows<{ vocabulary_entry_id: string; status: string }>((from, to) =>
      supabase
        .from("user_vocabulary_progress")
        .select("vocabulary_entry_id, status")
        .eq("user_id", userId)
        .range(from, to),
    ),
    fetchAllRows<{ vocabulary_entry_id: string; due_at: string | null; lapses: number }>(
      (from, to) =>
        supabase
          .from("fsrs_states")
          .select("vocabulary_entry_id, due_at, lapses")
          .eq("user_id", userId)
          .range(from, to),
    ),
  ]);

  if (entriesRes.error) return { ok: false, error: entriesRes.error };
  if (progressRes.error) return { ok: false, error: progressRes.error };
  if (fsrsRes.error) return { ok: false, error: fsrsRes.error };

  const progressByEntry = new Map(
    progressRes.rows.map((p) => [p.vocabulary_entry_id, p.status]),
  );
  const fsrsByEntry = new Map(
    fsrsRes.rows.map((r) => [r.vocabulary_entry_id, r]),
  );

  const candidates: SessionCandidate[] = entriesRes.rows.map((e) => {
    const fsrs = fsrsByEntry.get(e.id);
    return {
      vocabularyEntryId: e.id,
      level: e.level,
      bookId: e.book_id,
      chapterId: e.chapter_id,
      pos: e.pos,
      exampleSentence: e.example_sentence,
      audioUrl: e.audio_url,
      progressStatus: (progressByEntry.get(e.id) as SessionCandidate["progressStatus"]) ?? null,
      dueAt: fsrs?.due_at ?? null,
      lapses: fsrs?.lapses ?? 0,
    };
  });

  const plan = planSession({
    candidates,
    newWordTarget: newTarget,
    filters,
  });

  // Order: forgotten (recovery) → due reviews → new introductions.
  const ordered = [
    ...plan.forgottenItems,
    ...plan.reviewItems,
    ...plan.newItems,
  ].map((item, index) => ({ ...item, position: index }));

  if (ordered.length === 0) {
    return { ok: false, error: "Nothing to study right now — no vocabulary matches your filters." };
  }

  const reviewsPlanned = plan.reviewItems.length + plan.forgottenItems.length;

  const { data: session, error: sessionError } = await supabase
    .from("learning_sessions")
    .insert({
      user_id: userId,
      session_date: today,
      status: "active",
      filters,
      new_word_target: newTarget,
      reviews_target: reviewsPlanned,
    })
    .select("id")
    .single();

  if (sessionError || !session) {
    return { ok: false, error: sessionError?.message ?? "Could not create session." };
  }

  const { error: itemsError } = await supabase.from("learning_session_items").insert(
    ordered.map((item) => ({
      session_id: session.id,
      vocabulary_entry_id: item.vocabularyEntryId,
      exercise_type: item.exerciseType,
      item_kind: item.itemKind,
      position: item.position,
    })),
  );

  if (itemsError) {
    return { ok: false, error: itemsError.message };
  }

  return { ok: true, sessionId: session.id };
}

// ---------------------------------------------------------------------------
// Phase 2/7 — load session (overview + items)
// ---------------------------------------------------------------------------

export async function getSession(
  sessionId: string,
): Promise<{
  ok: boolean;
  error?: string;
  session?: {
    id: string;
    status: "active" | "completed";
    sessionDate: string;
    filters: SessionFilters;
    totalItems: number;
    answeredItems: number;
    newPlanned: number;
    reviewsPlanned: number;
    items: Array<{
      id: string;
      exerciseType: ExerciseType;
      itemKind: ItemKind;
      position: number;
      answered: boolean;
      correct: boolean | null;
      lemma: string;
      article: string | null;
      meaning: string;
    }>;
  };
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const { data: session, error } = await supabase
    .from("learning_sessions")
    .select("id, status, session_date, filters, new_word_target, reviews_target")
    .eq("id", sessionId)
    .eq("user_id", auth.userId!)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!session) return { ok: false, error: "Session not found." };

  const { data: items, error: itemsError } = await supabase
    .from("learning_session_items")
    .select(
      "id, exercise_type, item_kind, position, answered, correct, vocabulary_entries ( lemma, article, meaning )",
    )
    .eq("session_id", sessionId)
    .order("position", { ascending: true });

  if (itemsError) return { ok: false, error: itemsError.message };

  const mapped = (items ?? []).map((raw) => {
    const entry = Array.isArray(raw.vocabulary_entries)
      ? raw.vocabulary_entries[0]
      : raw.vocabulary_entries;
    return {
      id: raw.id,
      exerciseType: raw.exercise_type as ExerciseType,
      itemKind: raw.item_kind as ItemKind,
      position: raw.position,
      answered: raw.answered,
      correct: raw.correct,
      lemma: entry?.lemma ?? "",
      article: entry?.article ?? null,
      meaning: entry?.meaning ?? "",
    };
  });

  const answeredItems = mapped.filter((i) => i.answered).length;
  let status = session.status as "active" | "completed";

  // Self-heal an active session whose items are all answered (an earlier
  // submission may have failed after the item was marked): resuming it must
  // not drop the learner on a completion screen with a still-"active" row.
  if (status === "active" && mapped.length > 0 && answeredItems === mapped.length) {
    const { error: completeError } = await supabase
      .from("learning_sessions")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", session.id)
      .eq("user_id", auth.userId!);
    if (!completeError) status = "completed";
  }

  return {
    ok: true,
    session: {
      id: session.id,
      status,
      sessionDate: session.session_date,
      filters: (session.filters ?? {}) as SessionFilters,
      totalItems: mapped.length,
      answeredItems,
      newPlanned: mapped.filter((i) => i.itemKind === "new").length,
      reviewsPlanned: mapped.filter((i) => i.itemKind !== "new").length,
      items: mapped,
    },
  };
}

// ---------------------------------------------------------------------------
// Phase 3 — build an exercise payload server-side (answer never sent)
// ---------------------------------------------------------------------------

export async function loadExercise(itemId: string): Promise<{
  ok: boolean;
  error?: string;
  exercise?: ExercisePayload;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const { data: item, error } = await supabase
    .from("learning_session_items")
    .select(
      "id, exercise_type, item_kind, session_id, answered, vocabulary_entry_id, learning_sessions ( user_id, status )",
    )
    .eq("id", itemId)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!item) return { ok: false, error: "Session item not found." };

  const sessionRef = Array.isArray(item.learning_sessions)
    ? item.learning_sessions[0]
    : item.learning_sessions;
  if (!sessionRef || sessionRef.user_id !== auth.userId) {
    return { ok: false, error: "Not authorised." };
  }

  const { data: entry, error: entryError } = await supabase
    .from("vocabulary_entries")
    .select(
      "id, lemma, article, plural, meaning, translation, example_sentence, example_translation, pos, audio_url, image_url",
    )
    .eq("id", item.vocabulary_entry_id)
    .single();

  if (entryError || !entry) return { ok: false, error: entryError?.message ?? "Entry not found." };

  const e = entry as DbEntry;
  const exerciseType = item.exercise_type as ExerciseType;
  const base = {
    itemId: item.id,
    exerciseType,
    itemKind: item.item_kind as ItemKind,
    entry: {
      id: e.id,
      lemma: e.lemma,
      article: e.article,
      plural: e.plural,
      meaning: e.meaning,
      translation: e.translation,
      exampleSentence: e.example_sentence,
      exampleTranslation: e.example_translation,
      pos: e.pos,
      audioUrl: e.audio_url,
      imageUrl: e.image_url,
    },
  };

  // Distractor meanings from the learner's other entries.
  const loadDistractors = async (excludeMeaning: string): Promise<string[]> => {
    const { data } = await supabase
      .from("vocabulary_entries")
      .select("meaning")
      .neq("id", e.id)
      .limit(50);
    const meanings = Array.from(
      new Set(
        (data ?? [])
          .map((d) => d.meaning)
          .filter((m) => m && m !== excludeMeaning),
      ),
    );
    return shuffle(meanings).slice(0, 3);
  };

  // Build the payload; when an exercise must degrade (e.g. too few entries
  // for distractors, noun without article), persist the effective type so
  // answer validation matches what the learner was served.
  const build = async (): Promise<{
    ok: boolean;
    error?: string;
    exercise?: ExercisePayload;
  }> => {
  switch (exerciseType) {
    case "flashcard": {
      return {
        ok: true,
        exercise: {
          ...base,
          prompt: `Recall the meaning of “${e.lemma}”`,
          front: { lemma: e.lemma, article: e.article, plural: e.plural },
          back: {
            meaning: e.meaning,
            translation: e.translation,
            exampleSentence: e.example_sentence,
            exampleTranslation: e.example_translation,
            audioUrl: e.audio_url,
            imageUrl: e.image_url,
          },
        },
      };
    }
    case "recognition": {
      const distractors = await loadDistractors(e.meaning);
      if (distractors.length === 0) {
        // Not enough entries for multiple choice — degrade to active recall.
        return {
          ok: true,
          exercise: {
            ...base,
            exerciseType: "active_recall",
            prompt: `Type the German word for “${e.meaning}”`,
          },
        };
      }
      const articlePrefix = e.article ? `${e.article} ` : "";
      return {
        ok: true,
        exercise: {
          ...base,
          prompt: `What does “${articlePrefix}${e.lemma}” mean?`,
          options: shuffle([e.meaning, ...distractors]),
        },
      };
    }
    case "active_recall": {
      return {
        ok: true,
        exercise: {
          ...base,
          prompt: `Type the German word for “${e.meaning}”`,
        },
      };
    }
    case "article": {
      if (!isNoun(e.pos) || !e.article) {
        // Non-nouns never get article practice — degrade to active recall.
        return {
          ok: true,
          exercise: {
            ...base,
            exerciseType: "active_recall",
            prompt: `Type the German word for “${e.meaning}”`,
          },
        };
      }
      // Ask for the article directly in front of the noun. Masking the noun
      // out of an example sentence produced blanks like "Machen Sie ein
      // _____." where der/die/das cannot fit (the determiner there is "ein").
      return {
        ok: true,
        exercise: {
          ...base,
          prompt: `_____ ${e.lemma}`,
          options: shuffle(["der", "die", "das"]),
        },
      };
    }
    case "sentence": {
      if (!e.example_sentence) {
        return {
          ok: true,
          exercise: {
            ...base,
            exerciseType: "active_recall",
            prompt: `Type the German word for “${e.meaning}”`,
          },
        };
      }
      const masked = maskWordInSentence(e.example_sentence, e.lemma);
      if (masked) {
        return {
          ok: true,
          exercise: {
            ...base,
            prompt: "Complete the sentence:",
            maskedSentence: masked,
          },
        };
      }
      // Lemma does not occur in the stored sentence: use it as context for a
      // recognition question (no generated examination content).
      const distractors = await loadDistractors(e.meaning);
      if (distractors.length === 0) {
        return {
          ok: true,
          exercise: {
            ...base,
            exerciseType: "active_recall",
            prompt: `Type the German word for “${e.meaning}” (context: ${e.example_sentence})`,
          },
        };
      }
      return {
        ok: true,
        exercise: {
          ...base,
          exerciseType: "recognition",
          prompt: `In context — “${e.example_sentence}” — what does “${e.lemma}” mean?`,
          options: shuffle([e.meaning, ...distractors]),
        },
      };
    }
    case "audio": {
      if (!e.audio_url) {
        const noAudioDistractors = await loadDistractors(e.meaning);
        if (noAudioDistractors.length === 0) {
          return {
            ok: true,
            exercise: {
              ...base,
              exerciseType: "active_recall",
              prompt: `Type the German word for “${e.meaning}”`,
            },
          };
        }
        return {
          ok: true,
          exercise: {
            ...base,
            exerciseType: "recognition",
            prompt: `What does “${e.lemma}” mean?`,
            options: shuffle([e.meaning, ...noAudioDistractors]),
          },
        };
      }
      const distractors = await loadDistractors(e.meaning);
      if (distractors.length === 0) {
        return {
          ok: true,
          exercise: {
            ...base,
            exerciseType: "active_recall",
            prompt: "Listen, then type what you heard.",
          },
        };
      }
      return {
        ok: true,
        exercise: {
          ...base,
          prompt: "Listen and choose the meaning:",
          options: shuffle([e.meaning, ...distractors]),
        },
      };
    }
    default:
      return { ok: false, error: `Unknown exercise type: ${exerciseType}` };
  }
  };

  const result = await build();
  if (!result.ok || !result.exercise) return result;

  if (result.exercise.exerciseType !== item.exercise_type) {
    await supabase
      .from("learning_session_items")
      .update({
        exercise_type: result.exercise.exerciseType,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id)
      .eq("answered", false);
  }

  return result;
}

// ---------------------------------------------------------------------------
// Phase 4/5/6 — submit an answer: validate, schedule (FSRS), persist
// ---------------------------------------------------------------------------

export async function submitAnswer(input: {
  itemId: string;
  answer?: string;
  selfRating?: FSRSRatingName;
}): Promise<SubmitResult> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const { data: item, error: itemError } = await supabase
    .from("learning_session_items")
    .select(
      "id, exercise_type, item_kind, session_id, answered, vocabulary_entry_id, learning_sessions ( user_id, status, session_date, new_word_target, reviews_target )",
    )
    .eq("id", input.itemId)
    .maybeSingle();

  if (itemError) return { ok: false, error: itemError.message };
  if (!item) return { ok: false, error: "Session item not found." };

  const sessionRef = Array.isArray(item.learning_sessions)
    ? item.learning_sessions[0]
    : item.learning_sessions;
  if (!sessionRef || sessionRef.user_id !== userId) {
    return { ok: false, error: "Not authorised." };
  }
  if (sessionRef.status !== "active") {
    return { ok: false, error: "This session is already completed." };
  }
  if (item.answered) {
    return { ok: false, error: "Item already answered.", alreadyAnswered: true };
  }

  const { data: entry, error: entryError } = await supabase
    .from("vocabulary_entries")
    .select(
      "id, lemma, article, plural, meaning, translation, example_sentence, example_translation, pos",
    )
    .eq("id", item.vocabulary_entry_id)
    .single();
  if (entryError || !entry) return { ok: false, error: "Entry not found." };

  const e = entry as DbEntry;
  const exerciseType = item.exercise_type as ExerciseType;
  const answer = (input.answer ?? "").trim();

  // ---- 1. Validate the answer server-side (never trusts client options) ----
  let correct = false;
  let correctAnswer: string | null = null;
  let explanation: string | undefined;

  switch (exerciseType) {
    case "flashcard": {
      if (!input.selfRating || !["Again", "Hard", "Good", "Easy"].includes(input.selfRating)) {
        return { ok: false, error: "Flashcards require a recall rating." };
      }
      correct = input.selfRating !== "Again";
      correctAnswer = e.meaning;
      break;
    }
    case "recognition":
    case "audio": {
      correctAnswer = e.meaning;
      correct = checkChoice(answer, e.meaning);
      if (!correct && e.example_sentence) {
        explanation = `“${e.lemma}” — ${e.example_sentence}${
          e.example_translation ? ` (${e.example_translation})` : ""
        }`;
      }
      break;
    }
    case "active_recall": {
      correctAnswer = e.article ? `${e.article} ${e.lemma}` : e.lemma;
      correct = checkSpelling(answer, e.lemma);
      if (!correct && e.example_sentence) {
        explanation = `Example: ${e.example_sentence}`;
      }
      break;
    }
    case "article": {
      if (!e.article) return { ok: false, error: "Entry has no article." };
      correctAnswer = e.article;
      correct = checkArticle(answer, e.article);
      if (!correct) {
        explanation = `${e.article} ${e.lemma}`;
      }
      break;
    }
    case "sentence": {
      // The blank may not include the article, but learners naturally type
      // the whole noun phrase ("der Apfel"), so accept both forms.
      const { answer: expected, forms } = sentenceAnswerForms(
        e.example_sentence,
        e.lemma,
        e.article,
      );
      correctAnswer = expected;
      correct = forms.some((form) => checkSpelling(answer, form));
      if (!correct) {
        explanation = e.example_sentence ?? undefined;
      }
      break;
    }
    default:
      return { ok: false, error: `Unknown exercise type: ${exerciseType}` };
  }

  // ---- 2. Load scheduling state, progress, dimensions ----
  const [fsrsRes, progressRes, dimsRes] = await Promise.all([
    supabase
      .from("fsrs_states")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", e.id)
      .maybeSingle(),
    supabase
      .from("user_vocabulary_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", e.id)
      .maybeSingle(),
    supabase
      .from("learning_dimensions")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", e.id)
      .maybeSingle(),
  ]);

  const fsrsRow = fsrsRes.data;
  const progressRow = progressRes.data;
  const dimsRow = dimsRes.data;

  // ---- 3. Determine FSRS rating and update scheduling state ----
  const card = rowToCard(fsrsRow as never);
  const rating = deriveRating({
    exerciseType,
    correct,
    selfRating: input.selfRating,
    cardState: card.state,
    consecutiveCorrect: progressRow?.consecutive_correct ?? 0,
  });
  const { nextCard, log } = fsrsService.applyManualReview({
    card,
    reviewed: new Date(),
    rating,
  });

  const rowValues = cardToRowValues(nextCard, rating);
  const { error: fsrsUpsertError } = await supabase.from("fsrs_states").upsert({
    user_id: userId,
    vocabulary_entry_id: e.id,
    ...rowValues,
    updated_at: new Date().toISOString(),
  });
  if (fsrsUpsertError) return { ok: false, error: fsrsUpsertError.message };

  // ---- 4. Append-only review history (full FSRS log) ----
  const { error: historyError } = await supabase.from("review_history").insert({
    user_id: userId,
    vocabulary_entry_id: e.id,
    exercise_type: exerciseType,
    correctness: correct,
    fsrs_rating: { Again: 1, Hard: 2, Good: 3, Easy: 4 }[rating],
    fsrs_state: log.state,
    stability: log.stability,
    difficulty: log.difficulty,
    scheduled_days: log.scheduled_days,
    due_at: log.due.toISOString(),
    reviewed_at: new Date().toISOString(),
  });
  if (historyError) return { ok: false, error: historyError.message };

  // ---- 5. Learning dimensions (mastery — separate from FSRS) ----
  const prevScores: DimensionScores = dimsRow
    ? {
        recognition: dimsRow.recognition,
        activeRecall: dimsRow.active_recall,
        articleKnowledge: dimsRow.article_knowledge,
        contextualUsage: dimsRow.contextual_usage,
      }
    : ZERO_DIMENSIONS;
  const nextScores = updateDimensionsForExercise(prevScores, exerciseType, correct);

  // ---- 6. Progress counters + mastery gate ----
  const firstCorrectInSession = !(await supabase
    .from("learning_session_items")
    .select("id")
    .eq("session_id", item.session_id)
    .eq("vocabulary_entry_id", e.id)
    .eq("correct", true)
    .neq("id", item.id)
    .limit(1)
    .then((r) => (r.data ?? []).length > 0));

  const counters = updateProgressCounters(
    {
      consecutiveCorrect: progressRow?.consecutive_correct ?? 0,
      sessionsSuccessful: progressRow?.sessions_successful ?? 0,
    },
    correct,
    firstCorrectInSession,
  );

  const mastered = isMastered({
    scores: nextScores,
    pos: e.pos,
    sessionsSuccessful: counters.sessionsSuccessful,
    consecutiveCorrect: counters.consecutiveCorrect,
    hasArticle: Boolean(e.article),
    hasExample: Boolean(e.example_sentence),
  });

  const { error: progressError } = await supabase.from("user_vocabulary_progress").upsert({
    user_id: userId,
    vocabulary_entry_id: e.id,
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
    vocabulary_entry_id: e.id,
    recognition: nextScores.recognition,
    active_recall: nextScores.activeRecall,
    article_knowledge: nextScores.articleKnowledge,
    contextual_usage: nextScores.contextualUsage,
    updated_at: new Date().toISOString(),
  });
  if (dimsError) return { ok: false, error: dimsError.message };

  // ---- 7. Mark item answered ----
  const { error: itemError2 } = await supabase
    .from("learning_session_items")
    .update({
      answered: true,
      correct,
      fsrs_rating: { Again: 1, Hard: 2, Good: 3, Easy: 4 }[rating],
      updated_at: new Date().toISOString(),
    })
    .eq("id", item.id)
    .eq("answered", false);
  if (itemError2) return { ok: false, error: itemError2.message };

  // ---- 8. Close the session as soon as its last item is answered ----
  // This runs before the activity bookkeeping below: a later write must never
  // leave an all-answered session marked "active" (which the dashboard would
  // offer to resume into a completion screen).
  const { data: remaining } = await supabase
    .from("learning_session_items")
    .select("id")
    .eq("session_id", item.session_id)
    .eq("answered", false)
    .limit(1);

  const sessionComplete = (remaining ?? []).length === 0;

  if (sessionComplete) {
    await supabase
      .from("learning_sessions")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", item.session_id)
      .eq("user_id", userId);
  }

  // ---- 9. Daily activity (atomic bump in user's timezone) ----
  const { data: prefs } = await supabase
    .from("study_preferences")
    .select("timezone")
    .eq("user_id", userId)
    .maybeSingle();
  const timezone = prefs?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);

  const { error: bumpError } = await supabase.rpc("bump_daily_activity", {
    p_user_id: userId,
    p_activity_date: today,
    p_new_words: item.item_kind === "new" ? 1 : 0,
    p_reviews: item.item_kind !== "new" ? 1 : 0,
    p_correct: correct ? 1 : 0,
    p_incorrect: correct ? 0 : 1,
    p_reviews_target: sessionRef.reviews_target ?? 0,
  });
  // The item is already answered; failing the whole submission here would
  // strand the learner on a card the server refuses to accept again. Log and
  // continue — the study log itself is complete.
  if (bumpError) console.error("daily activity bump failed:", bumpError.message);

  // ---- 10. Goal bookkeeping ----
  const { data: activity } = await supabase
    .from("daily_study_activity")
    .select("*")
    .eq("user_id", userId)
    .eq("activity_date", today)
    .maybeSingle();

  const { data: sessionItems } = await supabase
    .from("learning_session_items")
    .select("item_kind, answered")
    .eq("session_id", item.session_id);

  const plannedNew = (sessionItems ?? []).filter((i) => i.item_kind === "new").length;
  const plannedReviews = (sessionItems ?? []).filter((i) => i.item_kind !== "new").length;

  if (activity && !activity.goal_completed) {
    const goalDone = isDailyGoalCompleted({
      correct: activity.correct_count,
      incorrect: activity.incorrect_count,
      newWordsIntroduced: activity.new_words_introduced,
      plannedNewTarget: plannedNew,
      reviewsCompleted: activity.reviews_completed,
      plannedReviewTarget: plannedReviews,
    });
    if (goalDone) {
      const { error: goalError } = await supabase
        .from("daily_study_activity")
        .update({ goal_completed: true, completed_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("activity_date", today);
      // RLS filtered this update to 0 rows for a long time (no UPDATE policy),
      // and PostgREST reports that as success — so never swallow it silently.
      if (goalError) {
        console.error("daily goal update failed:", goalError.message);
      }
    }
  }

  return {
    ok: true,
    correct,
    correctAnswer,
    explanation,
    nextDue: nextCard.due.toISOString(),
    sessionComplete,
  };
}

// ---------------------------------------------------------------------------
// Phase 6/7 — dashboard data
// ---------------------------------------------------------------------------

export interface DashboardData {
  today: {
    date: string;
    reviewsCompleted: number;
    newWordsIntroduced: number;
    correct: number;
    incorrect: number;
    goalCompleted: boolean;
  } | null;
  streak: { current: number; longest: number };
  dueReviews: number;
  forgotten: number;
  newAvailable: number;
  activeSession: DailySessionSummary | null;
  totals: {
    studied: number;
    mastered: number;
    weak: number;
  };
  dailyNewTarget: number;
}

export async function getDashboardData(): Promise<{ ok: boolean; error?: string; data?: DashboardData }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const [prefsRes, activityRes, streakRes, sessionRes, progressRes, fsrsRes, totalRes] =
    await Promise.all([
      supabase
        .from("study_preferences")
        .select("daily_new_words_target, timezone")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("daily_study_activity")
        .select("*")
        .eq("user_id", userId)
        .order("activity_date", { ascending: false })
        .limit(1),
      supabase
        .from("daily_study_activity")
        .select("activity_date, correct_count, incorrect_count")
        .eq("user_id", userId)
        .order("activity_date", { ascending: false })
        .limit(400),
      supabase
        .from("learning_sessions")
        .select("id, status, session_date, new_word_target, reviews_target")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1),
      fetchAllRows<{
        vocabulary_entry_id: string;
        status: string;
        mastered: boolean;
      }>((from, to) =>
        supabase
          .from("user_vocabulary_progress")
          .select("vocabulary_entry_id, status, mastered")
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
      // Vocabulary is shared content: "new available" is a property of the
      // whole library, so count the table rather than iterating its rows.
      supabase.from("vocabulary_entries").select("id", { count: "exact", head: true }),
    ]);

  if (progressRes.error) return { ok: false, error: progressRes.error };
  if (fsrsRes.error) return { ok: false, error: fsrsRes.error };
  if (totalRes.error) return { ok: false, error: totalRes.error.message };

  const prefs = prefsRes.data;
  const timezone = prefs?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);

  const activity = activityRes.data?.[0] ?? null;
  // Every day with at least one answered word counts toward the streak, so a
  // self-paced study card or a quiz keeps it alive just like a daily session.
  const activityDays = (streakRes.data ?? [])
    .filter((r) => (r.correct_count ?? 0) + (r.incorrect_count ?? 0) > 0)
    .map((r) => r.activity_date as string);
  const streak = computeStreaks(activityDays, today);

  const progressRows = progressRes.rows;
  const fsrsRows = fsrsRes.rows;

  // Session planning snapshot for "today's session overview".
  const fsrsByEntry = new Map(fsrsRows.map((r) => [r.vocabulary_entry_id, r]));
  const now = Date.now();

  // Count from the learner's own progress/FSRS rows (complete — paged above)
  // rather than by walking vocabulary rows: the library is shared and far
  // larger than one PostgREST page, so a due review on page 2 would otherwise
  // never be reported. "New" is then the library total minus everything this
  // learner has already been shown.
  let introduced = 0;
  let dueReviews = 0;
  let forgotten = 0;
  for (const p of progressRows) {
    if (p.status === "new") continue;
    introduced += 1;
    const fsrs = fsrsByEntry.get(p.vocabulary_entry_id);
    if (p.status === "relearning" || (fsrs && fsrs.lapses > 0 && p.status === "learning")) {
      forgotten += 1;
    }
    if (fsrs?.due_at && Date.parse(fsrs.due_at) <= now) {
      dueReviews += 1;
    }
  }
  const newAvailable = Math.max(0, (totalRes.count ?? 0) - introduced);

  const latestSession = sessionRes.data?.[0] ?? null;
  let activeSession: DailySessionSummary | null = null;
  // Only today's still-unfinished session can be resumed. An old or fully
  // answered session must never produce a "Resume session" button that lands
  // on a completion screen.
  if (
    latestSession &&
    latestSession.status === "active" &&
    latestSession.session_date === today
  ) {
    const { data: counts } = await supabase
      .from("learning_session_items")
      .select("answered, item_kind")
      .eq("session_id", latestSession.id);
    const items = counts ?? [];
    const answeredItems = items.filter((i) => i.answered).length;
    if (items.length > 0 && answeredItems < items.length) {
      activeSession = {
        sessionId: latestSession.id,
        status: "active",
        totalItems: items.length,
        answeredItems,
        newPlanned: items.filter((i) => i.item_kind === "new").length,
        reviewsPlanned: items.filter((i) => i.item_kind !== "new").length,
      };
    }
  }

  // Weak vocabulary: in relearning, flagged "Needs review" (FSRS Again), or
  // 2+ FSRS lapses.
  const weakIds = new Set<string>();
  for (const p of progressRows) {
    if (p.status === "relearning") weakIds.add(p.vocabulary_entry_id);
  }
  for (const f of fsrsRows) {
    if (f.lapses >= 2 || f.last_rating === 1) weakIds.add(f.vocabulary_entry_id);
  }

  const data: DashboardData = {
    today: activity
      ? {
          date: activity.activity_date,
          reviewsCompleted: activity.reviews_completed,
          newWordsIntroduced: activity.new_words_introduced,
          correct: activity.correct_count,
          incorrect: activity.incorrect_count,
          goalCompleted: activity.goal_completed,
        }
      : null,
    streak,
    dueReviews,
    forgotten,
    newAvailable,
    activeSession,
    totals: {
      studied: introduced,
      mastered: progressRows.filter((p) => p.mastered).length,
      // Match the progress distribution: a mastered word is never counted as
      // weak, even if its FSRS lapse history still looks rough.
      weak: progressRows.filter(
        (p) => !p.mastered && weakIds.has(p.vocabulary_entry_id),
      ).length,
    },
    dailyNewTarget: prefs?.daily_new_words_target ?? 10,
  };

  return { ok: true, data };
}

// ---------------------------------------------------------------------------
// Phase 7 — daily progress view data
// ---------------------------------------------------------------------------

export interface ProgressViewData {
  streak: { current: number; longest: number };
  recentDays: Array<{
    date: string;
    reviews: number;
    newWords: number;
    correct: number;
    incorrect: number;
    goalCompleted: boolean;
  }>;
  masteryBreakdown: {
    mastered: number;
    learning: number;
    /** Introduced words in relearning or with repeated lapses. */
    weak: number;
    /** Library words the learner has never been shown. */
    notStarted: number;
  };
}

export async function getProgressViewData(): Promise<{
  ok: boolean;
  error?: string;
  data?: ProgressViewData;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const [prefsRes, activityRes, streakRes, progressRes, fsrsRes, totalRes] = await Promise.all([
    supabase
      .from("study_preferences")
      .select("timezone")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("daily_study_activity")
      .select("*")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false })
      .limit(30),
    supabase
      .from("daily_study_activity")
      .select("activity_date, correct_count, incorrect_count")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false })
      .limit(400),
    fetchAllRows<{ vocabulary_entry_id: string; status: string; mastered: boolean }>(
      (from, to) =>
        supabase
          .from("user_vocabulary_progress")
          .select("vocabulary_entry_id, status, mastered")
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
    // The library is shared content: "not started" is a property of the whole
    // table, not of the learner's progress rows, which only exist for words
    // they have already answered.
    supabase.from("vocabulary_entries").select("id", { count: "exact", head: true }),
  ]);

  if (streakRes.error) return { ok: false, error: streakRes.error.message };
  if (progressRes.error) return { ok: false, error: progressRes.error };
  if (fsrsRes.error) return { ok: false, error: fsrsRes.error };
  if (totalRes.error) return { ok: false, error: totalRes.error.message };

  const timezone = prefsRes.data?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);
  // Streak = consecutive days with at least one answered word (sessions,
  // quizzes and self-paced study cards all bump the activity row).
  const activityDays = (streakRes.data ?? [])
    .filter((a) => (a.correct_count ?? 0) + (a.incorrect_count ?? 0) > 0)
    .map((a) => a.activity_date as string);

  const progressRows = progressRes.rows;
  const weakIds = new Set<string>();
  for (const p of progressRows) {
    if (p.status === "relearning") weakIds.add(p.vocabulary_entry_id);
  }
  for (const f of fsrsRes.rows) {
    if (f.lapses >= 2 || f.last_rating === 1) weakIds.add(f.vocabulary_entry_id);
  }

  // A distribution must partition the library: mastered, weak, learning and
  // not-started never overlap, and together they equal the vocabulary total.
  const introducedIds = new Set(
    progressRows
      .filter((p) => p.status !== "new")
      .map((p) => p.vocabulary_entry_id),
  );
  const masteredCount = progressRows.filter((p) => p.mastered).length;
  const weakCount = progressRows.filter(
    (p) => !p.mastered && weakIds.has(p.vocabulary_entry_id),
  ).length;
  const learningCount = Math.max(0, introducedIds.size - masteredCount - weakCount);
  const notStartedCount = Math.max(0, (totalRes.count ?? 0) - introducedIds.size);

  return {
    ok: true,
    data: {
      streak: computeStreaks(activityDays, today),
      recentDays: (activityRes.data ?? []).map((a) => ({
        date: a.activity_date,
        reviews: a.reviews_completed,
        newWords: a.new_words_introduced,
        correct: a.correct_count,
        incorrect: a.incorrect_count,
        goalCompleted: a.goal_completed,
      })),
      masteryBreakdown: {
        mastered: masteredCount,
        learning: learningCount,
        weak: weakCount,
        notStarted: notStartedCount,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Phase 5 — per-entry mastery detail (vocabulary detail screen)
// ---------------------------------------------------------------------------

export async function getEntryMastery(vocabularyEntryId: string): Promise<{
  ok: boolean;
  error?: string;
  data?: {
    scores: DimensionScores;
    overall: number;
    noun: boolean;
    /** Whether article knowledge is a dimension this word can exercise. */
    hasArticle: boolean;
    /** Whether contextual usage is a dimension this word can exercise. */
    hasExample: boolean;
    mastered: boolean;
    sessionsSuccessful: number;
    consecutiveCorrect: number;
    nextDue: string | null;
    reviews: number;
  };
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const [dimsRes, progressRes, fsrsRes, entryRes, historyRes] = await Promise.all([
    supabase
      .from("learning_dimensions")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId)
      .maybeSingle(),
    supabase
      .from("user_vocabulary_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId)
      .maybeSingle(),
    supabase
      .from("fsrs_states")
      .select("due_at")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId)
      .maybeSingle(),
    supabase
      .from("vocabulary_entries")
      .select("pos, article, example_sentence")
      .eq("id", vocabularyEntryId)
      .maybeSingle(),
    supabase
      .from("review_history")
      .select("id")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId),
  ]);

  if (!entryRes.data) return { ok: false, error: "Entry not found." };

  const dims = dimsRes.data;
  const scores: DimensionScores = dims
    ? {
        recognition: dims.recognition,
        activeRecall: dims.active_recall,
        articleKnowledge: dims.article_knowledge,
        contextualUsage: dims.contextual_usage,
      }
    : ZERO_DIMENSIONS;
  const noun = isNoun(entryRes.data.pos);
  const hasArticle = Boolean(entryRes.data.article);
  const hasExample = Boolean(entryRes.data.example_sentence);
  const sessionsSuccessful = progressRes.data?.sessions_successful ?? 0;
  const consecutiveCorrect = progressRes.data?.consecutive_correct ?? 0;
  const mastered = isMastered({
    scores,
    pos: entryRes.data.pos,
    sessionsSuccessful,
    consecutiveCorrect,
    hasArticle,
    hasExample,
  });

  // Self-heal rows written before the mastery gate accounted for words that
  // cannot exercise every dimension (no article / no example sentence).
  if (progressRes.data && progressRes.data.mastered !== mastered) {
    await supabase
      .from("user_vocabulary_progress")
      .update({ mastered, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId);
  }

  return {
    ok: true,
    data: {
      scores,
      overall:
        Math.round(
          applicableOverallScore(scores, noun, hasArticle, hasExample) * 10,
        ) / 10,
      noun,
      hasArticle,
      hasExample,
      mastered,
      sessionsSuccessful,
      consecutiveCorrect,
      nextDue: fsrsRes.data?.due_at ?? null,
      reviews: (historyRes.data ?? []).length,
    },
  };
}
