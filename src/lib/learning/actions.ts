"use server";

// ============================================================================
// Wortara — M5 Learning Engine server actions (Phases 2, 4, 5, 6)
// Session start/resume, exercise payloads, answer submission with FSRS
// scheduling, learning-dimension updates, review history and daily activity.
// ============================================================================

import { createClient } from "../supabase/server";
import { requireUserId } from "../auth/server";
import { fetchAllRows } from "../supabase/paging";
import { shuffle } from "../shuffle";
import { deriveRating, rowToCard } from "./fsrs-store";
import {
  dimensionScoresFromRow,
  loadReviewState,
  saveReview,
  type SupabaseClient,
} from "./review-store";
import {
  checkArticle,
  checkChoice,
  checkSpelling,
  isNoun,
  maskWordInSentence,
  sentenceAnswerForms,
} from "./answer-check";
import {
  evaluateMastered,
  nextWeakFlag,
  updateDimensionsForExercise,
  updateProgressCounters,
  type DimensionScores,
} from "./mastery";
import { recordDailyActivity } from "./activity";
import { loadPublishedDetail } from "../vocabulary/details-query";
import type { VocabularyDetailContent } from "../vocabulary/details-schema";
import { planSession, type SessionCandidate } from "./session";
import {
  CEFR_LEVEL_OPTIONS,
  DAILY_GOAL_OPTIONS,
  DEFAULT_STUDY_PREFERENCES,
  isValidTimeZone,
  type StudyPreferences,
} from "./preferences";
import { addDays, computeStreaks, isDailyGoalCompleted, localDateInTimeZone } from "./streak";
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
    /** Optional published enrichment; null when the entry has none. */
    detail?: VocabularyDetailContent | null;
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
    }    >((from, to) =>
      supabase
        .from("vocabulary_entries")
        .select("id, level, book_id, chapter_id, pos, example_sentence, audio_url")
        .order("id", { ascending: true })
        .range(from, to),
    ),
    fetchAllRows<{ vocabulary_entry_id: string; status: string }>((from, to) =>
      supabase
        .from("user_vocabulary_progress")
        .select("vocabulary_entry_id, status")
        .eq("user_id", userId)
        .order("vocabulary_entry_id", { ascending: true })
        .range(from, to),
    ),
    fetchAllRows<{ vocabulary_entry_id: string; due_at: string | null; lapses: number }>(
      (from, to) =>
        supabase
          .from("fsrs_states")
          .select("vocabulary_entry_id, due_at, lapses")
          .eq("user_id", userId)
          .order("vocabulary_entry_id", { ascending: true })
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
    currentLevel: prefs?.current_cefr_level ?? null,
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

  const [{ data: entry, error: entryError }, detailResult] = await Promise.all([
    supabase
      .from("vocabulary_entries")
      .select(
        "id, lemma, article, plural, meaning, translation, example_sentence, example_translation, pos, audio_url, image_url",
      )
      .eq("id", item.vocabulary_entry_id)
      .single(),
    loadPublishedDetail(supabase, item.vocabulary_entry_id),
  ]);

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
      detail: detailResult.detail,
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

  // Fallback payloads for when an exercise cannot be served as planned.
  const degrade = (prompt = `Type the German word for “${e.meaning}”`) => ({
    ok: true,
    exercise: {
      ...base,
      exerciseType: "active_recall" as const,
      prompt,
    },
  });
  const choice = (prompt: string, distractors: string[]) => ({
    ok: true,
    exercise: {
      ...base,
      prompt,
      options: shuffle([e.meaning, ...distractors]),
    },
  });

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
        // Not enough entries for multiple choice — degrade to active recall.
        if (distractors.length === 0) return degrade();
        const articlePrefix = e.article ? `${e.article} ` : "";
        return choice(`What does “${articlePrefix}${e.lemma}” mean?`, distractors);
      }
      case "active_recall":
        return degrade();
      case "article": {
        // Non-nouns never get article practice — degrade to active recall.
        if (!isNoun(e.pos) || !e.article) return degrade();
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
        if (!e.example_sentence) return degrade();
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
          return degrade(
            `Type the German word for “${e.meaning}” (context: ${e.example_sentence})`,
          );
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
          if (noAudioDistractors.length === 0) return degrade();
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
        if (distractors.length === 0) return degrade("Listen, then type what you heard.");
        return choice("Listen and choose the meaning:", distractors);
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

  // Item, session and vocabulary entry in one round-trip. The entry is joined
  // through the foreign key; the session ownership/status checks stay local.
  const { data: item, error: itemError } = await supabase
    .from("learning_session_items")
    .select(
      "id, exercise_type, item_kind, session_id, answered, vocabulary_entry_id, learning_sessions ( user_id, status, session_date, new_word_target, reviews_target ), vocabulary_entries ( id, lemma, article, plural, meaning, translation, example_sentence, example_translation, pos )",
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

  const entryRef = Array.isArray(item.vocabulary_entries)
    ? item.vocabulary_entries[0]
    : item.vocabulary_entries;
  if (!entryRef) return { ok: false, error: "Entry not found." };

  const e = entryRef as DbEntry;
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
      // An English meaning can map to more than one German word ("to use" →
      // benutzen / verwenden / nutzen), so any entry with the same meaning is
      // accepted as a correct answer too.
      const accepted = [e.lemma];
      if (e.article) accepted.push(`${e.article} ${e.lemma}`);
      if (e.meaning) {
        const { data: siblings } = await supabase
          .from("vocabulary_entries")
          .select("lemma, article")
          .eq("meaning", e.meaning)
          .neq("id", e.id);
        for (const sibling of (siblings ?? []) as { lemma: string | null; article: string | null }[]) {
          if (!sibling.lemma) continue;
          accepted.push(sibling.lemma);
          if (sibling.article) accepted.push(`${sibling.article} ${sibling.lemma}`);
        }
      }
      correct = accepted.some((form) => checkSpelling(answer, form));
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

  // ---- 2. Load scheduling state, progress, dimensions + timezone ----
  const [{ fsrsRow, progressRow, dimsRow }, { data: prefs }] = await Promise.all([
    loadReviewState(supabase, userId, e.id),
    supabase
      .from("study_preferences")
      .select("timezone")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  // ---- 3. Determine FSRS rating ----
  const card = rowToCard(fsrsRow);
  const rating = deriveRating({
    exerciseType,
    correct,
    selfRating: input.selfRating,
    cardState: card.state,
    consecutiveCorrect: progressRow?.consecutive_correct ?? 0,
  });

  // ---- 4. Learning dimensions (mastery — separate from FSRS) ----
  const nextScores = updateDimensionsForExercise(
    dimensionScoresFromRow(dimsRow),
    exerciseType,
    correct,
  );

  // ---- 5. Progress counters + mastery gate ----
  const timezone = prefs?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);

  // sessions_successful counts distinct days with a correct answer — the
  // same rule in daily sessions, study cards and quizzes.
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
    pos: e.pos,
    sessionsSuccessful: counters.sessionsSuccessful,
    consecutiveCorrect: counters.consecutiveCorrect,
    hasArticle: Boolean(e.article),
    hasExample: Boolean(e.example_sentence),
    wasMastered: progressRow?.mastered ?? false,
  });

  const weak = nextWeakFlag({
    previousWeak: progressRow?.weak ?? false,
    correct,
    hard: rating === "Hard",
    consecutiveCorrect: counters.consecutiveCorrect,
    mastered,
  });

  // ---- 6. Persist schedule, history, progress and dimensions ----
  const { nextCard, error: saveError } = await saveReview({
    supabase,
    userId,
    entryId: e.id,
    exerciseType,
    correct,
    rating,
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

  // ---- 8. Close the session when its last item is answered, and bump the
  // daily activity row. Both start after the item is marked answered and do
  // not depend on each other, so they run in parallel. A later activity failure
  // must never leave an all-answered session marked "active".
  const closeSession = async (): Promise<boolean> => {
    const { data: remaining } = await supabase
      .from("learning_session_items")
      .select("id")
      .eq("session_id", item.session_id)
      .eq("answered", false)
      .limit(1);

    const complete = (remaining ?? []).length === 0;
    if (complete) {
      await supabase
        .from("learning_sessions")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", item.session_id)
        .eq("user_id", userId);
    }
    return complete;
  };

  // ---- 9. Daily activity + goal (shared write path, user's timezone) ----
  // The item is already answered; failing the whole submission here would
  // strand the learner on a card the server refuses to accept again. Log and
  // continue — the study log itself is complete.
  const logActivity = async (): Promise<void> => {
    const activityError = await recordDailyActivity(supabase, userId, timezone, {
      newWords: item.item_kind === "new" ? 1 : 0,
      reviews: item.item_kind !== "new" ? 1 : 0,
      correct: correct ? 1 : 0,
      incorrect: correct ? 0 : 1,
    });
    if (activityError) console.error("daily activity update failed:", activityError);
  };

  const [sessionComplete] = await Promise.all([closeSession(), logActivity()]);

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
// Shared learner state (dashboard + progress)
// ---------------------------------------------------------------------------

interface ProgressRow {
  vocabulary_entry_id: string;
  status: string;
  mastered: boolean;
  weak: boolean;
}

interface FsrsRow {
  vocabulary_entry_id: string;
  due_at: string | null;
  lapses: number;
  last_rating: number | null;
}

interface ActivityRow {
  activity_date: string;
  reviews_completed: number;
  new_words_introduced: number;
  correct_count: number;
  incorrect_count: number;
  goal_completed: boolean;
}

interface LearnerSnapshot {
  timezone: string;
  dailyNewTarget: number;
  currentCefrLevel: string;
  hasPreferences: boolean;
  today: string;
  recentActivity: ActivityRow[];
  /** Most recent 400 activity rows; also feeds the streak calendar. */
  allActivity: ActivityRow[];
  activityDays: string[];
  progressRows: ProgressRow[];
  fsrsRows: FsrsRow[];
  totalWords: number;
}

/**
 * Load the learner's progress/FSRS rows, activity and preferences.
 * Progress and FSRS are paged because the library and a heavy learner's rows
 * exceed the PostgREST 1000-row cap.
 */
async function loadLearnerSnapshot(
  supabase: SupabaseClient,
  userId: string,
  recentActivityLimit: number,
): Promise<{ error?: string; snapshot?: LearnerSnapshot }> {
  const [prefsRes, activityRes, progressRes, fsrsRes, totalRes] =
    await Promise.all([
      supabase
        .from("study_preferences")
        .select("daily_new_words_target, timezone, current_cefr_level")
        .eq("user_id", userId)
        .maybeSingle(),
      // One activity read (up to 400 days) serves both the recent-days list
      // and the streak/calendar counts.
      supabase
        .from("daily_study_activity")
        .select("*")
        .eq("user_id", userId)
        .order("activity_date", { ascending: false })
        .limit(400),
      fetchAllRows<ProgressRow>((from, to) =>
        supabase
          .from("user_vocabulary_progress")
          .select("vocabulary_entry_id, status, mastered, weak")
          .eq("user_id", userId)
          .order("vocabulary_entry_id", { ascending: true })
          .range(from, to),
      ),
      fetchAllRows<FsrsRow>((from, to) =>
        supabase
          .from("fsrs_states")
          .select("vocabulary_entry_id, due_at, lapses, last_rating")
          .eq("user_id", userId)
          .order("vocabulary_entry_id", { ascending: true })
          .range(from, to),
      ),
      // Vocabulary is shared content: totals are a property of the whole
      // library, so count the table rather than iterating its rows.
      supabase.from("vocabulary_entries").select("id", { count: "exact", head: true }),
    ]);

  if (activityRes.error) return { error: activityRes.error.message };
  if (progressRes.error) return { error: progressRes.error };
  if (fsrsRes.error) return { error: fsrsRes.error };
  if (totalRes.error) return { error: totalRes.error.message };

  const timezone = prefsRes.data?.timezone ?? "UTC";
  const today = localDateInTimeZone(new Date(), timezone);
  const allActivity = (activityRes.data ?? []) as ActivityRow[];
  // Every day with at least one answered word counts toward the streak, so a
  // self-paced study card or a quiz keeps it alive just like a daily session.
  const activityDays = allActivity
    .filter((r) => (r.correct_count ?? 0) + (r.incorrect_count ?? 0) > 0)
    .map((r) => r.activity_date as string);

  return {
    snapshot: {
      timezone,
      dailyNewTarget: prefsRes.data?.daily_new_words_target ?? 10,
      currentCefrLevel: prefsRes.data?.current_cefr_level ?? DEFAULT_STUDY_PREFERENCES.currentCefrLevel,
      hasPreferences: prefsRes.data !== null,
      today,
      recentActivity: allActivity.slice(0, recentActivityLimit),
      allActivity,
      activityDays,
      progressRows: progressRes.rows,
      fsrsRows: fsrsRes.rows,
      totalWords: totalRes.count ?? 0,
    },
  };
}

/**
 * Weak vocabulary: the stored `weak` flag (set by any wrong answer or
 * "Hard to recall" rating, cleared after two correct answers in a row or on
 * mastery). The dashboard, progress page, vocabulary list and study "hard"
 * list all read this one flag.
 */
function isWeakRow(p: ProgressRow): boolean {
  return p.weak && !p.mastered;
}

// ---------------------------------------------------------------------------
// Phase 6/7 — dashboard data
// ---------------------------------------------------------------------------

export interface DashboardData {
  timezone: string;
  dailyNewTarget: number;
  currentCefrLevel: string;
  hasPreferences: boolean;
  today: {
    date: string;
    reviewsCompleted: number;
    newWordsIntroduced: number;
    correct: number;
    incorrect: number;
    goalCompleted: boolean;
  } | null;
  streak: { current: number; longest: number };
  /** Dates (newest first) that have an activity row — powers the 7-day strip. */
  recentActivityDates: string[];
  dueReviews: number;
  forgotten: number;
  newAvailable: number;
  activeSession: DailySessionSummary | null;
  /** Today's daily session (active or completed), if one exists. */
  todaySession: DailySessionSummary | null;
  /** New words planned for today's goal (session plan or saved preference). */
  goalNewTarget: number;
  /** Reviews planned for today's goal (0 when no session today). */
  goalReviewTarget: number;
  totals: {
    studied: number;
    mastered: number;
    weak: number;
  };
}

export async function getDashboardData(): Promise<{ ok: boolean; error?: string; data?: DashboardData }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  // Latest session (with its items embedded) loads in parallel with the
  // learner snapshot, so the dashboard needs one snapshot read, not two.
  const [snapshotResult, sessionRes] = await Promise.all([
    loadLearnerSnapshot(supabase, userId, 7),
    supabase
      .from("learning_sessions")
      .select(
        "id, status, session_date, new_word_target, reviews_target, learning_session_items(answered, item_kind)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  const { error: snapshotError, snapshot } = snapshotResult;
  if (snapshotError || !snapshot) {
    return { ok: false, error: snapshotError ?? "Could not load learner state." };
  }
  const { today, progressRows, fsrsRows, totalWords } = snapshot;
  const sessionRows = sessionRes.data;

  const activity = snapshot.recentActivity[0] ?? null;
  const streak = computeStreaks(snapshot.activityDays, today);

  // Session planning snapshot for "today's session overview".
  const fsrsByEntry = new Map(fsrsRows.map((r) => [r.vocabulary_entry_id, r]));
  const now = Date.now();

  // Count from the learner's own progress/FSRS rows (complete — paged above)
  // rather than by walking vocabulary rows: the library is shared and far
  // larger than one PostgREST page, so a due review on page 2 would otherwise
  // never be reported. "New" is then the library total minus everything this
  // learner has already been shown.
  // Same buckets as `planSession`: a recovery word counts as forgotten only
  // when it is due now, and it is not also counted in dueReviews. Introduced
  // words without an FSRS row (quiz-only words) count as due now.
  let introduced = 0;
  let dueReviews = 0;
  let forgotten = 0;
  for (const p of progressRows) {
    if (p.status === "new") continue;
    introduced += 1;
    const fsrs = fsrsByEntry.get(p.vocabulary_entry_id);
    const due = !fsrs?.due_at || Date.parse(fsrs.due_at) <= now;
    if (!due) continue;
    const recovering =
      p.status === "relearning" || Boolean(fsrs && fsrs.lapses > 0 && p.status === "learning");
    if (recovering) forgotten += 1;
    else dueReviews += 1;
  }
  const newAvailable = Math.max(0, totalWords - introduced);

  const latestSession = sessionRows?.[0] ?? null;
  let todaySession: DailySessionSummary | null = null;
  let activeSession: DailySessionSummary | null = null;
  if (latestSession && latestSession.session_date === today) {
    const items = (latestSession.learning_session_items ?? []) as Array<{
      answered: boolean;
      item_kind: string;
    }>;
    const answeredItems = items.filter((i) => i.answered).length;
    if (items.length > 0) {
      todaySession = {
        sessionId: latestSession.id,
        status: latestSession.status === "completed" ? "completed" : "active",
        totalItems: items.length,
        answeredItems,
        newPlanned: items.filter((i) => i.item_kind === "new").length,
        reviewsPlanned: items.filter((i) => i.item_kind !== "new").length,
      };
      // Only a still-unfinished session can be resumed.
      if (todaySession.status === "active" && answeredItems < items.length) {
        activeSession = todaySession;
      }
    }
  }

  const goalNewTarget = todaySession ? todaySession.newPlanned : snapshot.dailyNewTarget;
  const goalReviewTarget = todaySession ? todaySession.reviewsPlanned : 0;
  const goalCompleted = activity
    ? activity.goal_completed ||
      isDailyGoalCompleted({
        correct: activity.correct_count,
        incorrect: activity.incorrect_count,
        newWordsIntroduced: activity.new_words_introduced,
        plannedNewTarget: goalNewTarget,
        reviewsCompleted: activity.reviews_completed,
        plannedReviewTarget: goalReviewTarget,
      })
    : false;

  const data: DashboardData = {
    timezone: snapshot.timezone,
    dailyNewTarget: snapshot.dailyNewTarget,
    currentCefrLevel: snapshot.currentCefrLevel,
    hasPreferences: snapshot.hasPreferences,
    today: activity
      ? {
          date: activity.activity_date,
          reviewsCompleted: activity.reviews_completed,
          newWordsIntroduced: activity.new_words_introduced,
          correct: activity.correct_count,
          incorrect: activity.incorrect_count,
          goalCompleted,
        }
      : null,
    streak,
    recentActivityDates: snapshot.recentActivity.map((a) => a.activity_date),
    dueReviews,
    forgotten,
    newAvailable,
    activeSession,
    todaySession,
    goalNewTarget,
    goalReviewTarget,
    totals: {
      studied: introduced,
      mastered: progressRows.filter((p) => p.mastered).length,
      weak: progressRows.filter(isWeakRow).length,
    },
  };

  return { ok: true, data };
}

// ---------------------------------------------------------------------------
// Study preferences (onboarding + settings)
// ---------------------------------------------------------------------------

export async function getStudyPreferences(): Promise<{
  ok: boolean;
  error?: string;
  preferences?: StudyPreferences;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("study_preferences")
    .select("current_cefr_level, daily_new_words_target, timezone")
    .eq("user_id", auth.userId!)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };

  if (!data) {
    return { ok: true, preferences: { ...DEFAULT_STUDY_PREFERENCES } };
  }

  return {
    ok: true,
    preferences: {
      currentCefrLevel: data.current_cefr_level,
      dailyNewWordsTarget: data.daily_new_words_target,
      timezone: data.timezone,
      exists: true,
    },
  };
}

export async function saveStudyPreferences(input: {
  level: string;
  dailyNewWordsTarget: number;
  timezone: string;
}): Promise<{ ok: boolean; error?: string }> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const level = input.level.trim();
  if (!(CEFR_LEVEL_OPTIONS as readonly string[]).includes(level)) {
    return { ok: false, error: "Choose a level: A1 or A2." };
  }
  if (!(DAILY_GOAL_OPTIONS as readonly number[]).includes(input.dailyNewWordsTarget)) {
    return { ok: false, error: "Choose 5, 10, 15 or 20 new words per day." };
  }
  const timezone = input.timezone.trim();
  if (!isValidTimeZone(timezone)) {
    return {
      ok: false,
      error: "Enter a valid timezone (for example Europe/Berlin).",
    };
  }

  const { error } = await supabase.from("study_preferences").upsert(
    {
      user_id: auth.userId!,
      current_cefr_level: level,
      daily_new_words_target: input.dailyNewWordsTarget,
      timezone,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Phase 7 — daily progress view data
// ---------------------------------------------------------------------------

export interface ProgressViewData {
  timezone: string;
  streak: { current: number; longest: number };
  recentDays: Array<{
    date: string;
    reviews: number;
    newWords: number;
    correct: number;
    incorrect: number;
    goalCompleted: boolean;
  }>;
  /** Last 371 days (53 weeks), oldest first, zero-filled — powers the streak calendar. */
  calendarDays: Array<{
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
    /** Introduced words with the stored weak flag (not mastered). */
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

  const { error: snapshotError, snapshot } = await loadLearnerSnapshot(supabase, userId, 30);
  if (snapshotError || !snapshot) {
    return { ok: false, error: snapshotError ?? "Could not load learner state." };
  }
  const { today, progressRows, totalWords } = snapshot;

  // A distribution must partition the library: mastered, weak, learning and
  // not-started never overlap, and together they equal the vocabulary total.
  const introducedIds = new Set(
    progressRows
      .filter((p) => p.status !== "new")
      .map((p) => p.vocabulary_entry_id),
  );
  const masteredCount = progressRows.filter((p) => p.mastered).length;
  const weakCount = progressRows.filter(isWeakRow).length;
  const learningCount = Math.max(0, introducedIds.size - masteredCount - weakCount);
  const notStartedCount = Math.max(0, totalWords - introducedIds.size);

  // Streak calendar: last 53 weeks (371 days), zero-filled so missed days show.
  // The snapshot already holds the last 400 activity rows, which covers every
  // day in that window (at most one row per day).
  const calendarStart = addDays(today, -370);
  const calendarByDate = new Map(
    snapshot.allActivity
      .filter((a) => a.activity_date >= calendarStart && a.activity_date <= today)
      .map((a) => [a.activity_date, a]),
  );
  const calendarDays: ProgressViewData["calendarDays"] = [];
  for (let i = 370; i >= 0; i--) {
    const date = addDays(today, -i);
    const a = calendarByDate.get(date);
    const active = Boolean(a && a.correct_count + a.incorrect_count > 0);
    calendarDays.push({
      date,
      reviews: active ? a!.reviews_completed : 0,
      newWords: active ? a!.new_words_introduced : 0,
      correct: active ? a!.correct_count : 0,
      incorrect: active ? a!.incorrect_count : 0,
      goalCompleted: active ? a!.goal_completed : false,
    });
  }

  return {
    ok: true,
    data: {
      timezone: snapshot.timezone,
      streak: computeStreaks(snapshot.activityDays, today),
      recentDays: snapshot.recentActivity.map((a) => ({
        date: a.activity_date,
        reviews: a.reviews_completed,
        newWords: a.new_words_introduced,
        correct: a.correct_count,
        incorrect: a.incorrect_count,
        goalCompleted: a.goal_completed,
      })),
      calendarDays,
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
    noun: boolean;
    /** Whether article knowledge is a dimension this word can exercise. */
    hasArticle: boolean;
    /** Whether contextual usage is a dimension this word can exercise. */
    hasExample: boolean;
    mastered: boolean;
    weak: boolean;
    reviews: number;
  };
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;

  const [dimsRes, progressRes, entryRes, historyRes] = await Promise.all([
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
      .from("vocabulary_entries")
      .select("pos, article, example_sentence")
      .eq("id", vocabularyEntryId)
      .maybeSingle(),
    supabase
      .from("review_history")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId),
  ]);

  if (!entryRes.data) return { ok: false, error: "Entry not found." };

  const scores: DimensionScores = dimensionScoresFromRow(dimsRes.data);
  const noun = isNoun(entryRes.data.pos);
  const hasArticle = Boolean(entryRes.data.article);
  const hasExample = Boolean(entryRes.data.example_sentence);
  const sessionsSuccessful = progressRes.data?.sessions_successful ?? 0;
  const consecutiveCorrect = progressRes.data?.consecutive_correct ?? 0;
  const mastered = evaluateMastered({
    scores,
    pos: entryRes.data.pos,
    sessionsSuccessful,
    consecutiveCorrect,
    hasArticle,
    hasExample,
    wasMastered: progressRes.data?.mastered ?? false,
  });
  const weak = Boolean(progressRes.data?.weak) && !mastered;

  // Self-heal rows written before the mastery gate accounted for words that
  // cannot exercise every dimension (no article / no example sentence).
  if (
    progressRes.data &&
    (progressRes.data.mastered !== mastered ||
      Boolean(progressRes.data.weak) !== weak)
  ) {
    await supabase
      .from("user_vocabulary_progress")
      .update({ mastered, weak, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", vocabularyEntryId);
  }

  return {
    ok: true,
    data: {
      scores,
      noun,
      hasArticle,
      hasExample,
      mastered,
      weak,
      reviews: historyRes.count ?? 0,
    },
  };
}
