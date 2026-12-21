// ============================================================================
// Wortara — M5 learning engine unit tests
// Run: node --test src/lib/learning/engine.test.ts
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";

import {
  checkArticle,
  checkChoice,
  checkSpelling,
  isNoun,
  maskWordInSentence,
  sentenceAnswerForms,
} from "./answer-check.ts";
import {
  MASTERY_MIN_SESSIONS,
  ZERO_DIMENSIONS,
  dimensionsForExercise,
  evaluateMastered,
  isMastered,
  nextWeakFlag,
  overallScore,
  updateDimensionsForExercise,
  updateProgressCounters,
} from "./mastery.ts";
import { assignExerciseType, effectiveNewTarget, planSession, type SessionCandidate } from "./session.ts";
import { addDays, computeStreaks, isDailyGoalCompleted, localDateInTimeZone } from "./streak.ts";
import { cardToRowValues, deriveRating, rowToCard, stateToText, textToState } from "./fsrs-store.ts";
import { State } from "ts-fsrs";

// ---------------------------------------------------------------------------
// Answer validation (Phase 3)
// ---------------------------------------------------------------------------

test("active recall accepts exact German answer with umlauts", () => {
  assert.equal(checkSpelling("Überweisung", "Überweisung"), true);
  assert.equal(checkSpelling("Straße", "Straße"), true);
});

test("minor capitalisation differences are not marked incorrect", () => {
  assert.equal(checkSpelling("entscheidung", "Entscheidung"), true);
  assert.equal(checkSpelling("ENTSCHEIDUNG", "Entscheidung"), true);
});

test("common transliterations of umlauts are accepted", () => {
  assert.equal(checkSpelling("ueberweisung", "Überweisung"), true);
  assert.equal(checkStrasse("strasse", "Straße"), true);
  assert.equal(checkSpelling("uber", "über"), true);
});

function checkStrasse(a: string, b: string): boolean {
  return checkSpelling(a, b);
}

test("wrong answers are rejected", () => {
  assert.equal(checkSpelling("Haus", "Maus"), false);
  assert.equal(checkSpelling("", "Haus"), false);
  assert.equal(checkSpelling("Hauss", "Haus"), false);
});

test("extra whitespace is tolerated", () => {
  assert.equal(checkSpelling("  der Hund  ", "der Hund"), true);
});

test("article validation is case-insensitive", () => {
  assert.equal(checkArticle("DIE", "die"), true);
  assert.equal(checkArticle("der", "das"), false);
});

test("choice validation normalises whitespace", () => {
  assert.equal(checkChoice(" the house ", "the house"), true);
});

test("maskWordInSentence masks lemma with simple inflections", () => {
  const masked = maskWordInSentence("Ich entscheide mich.", "entscheiden");
  assert.ok(masked);
  assert.ok(masked.includes("_____"));
  assert.equal(maskWordInSentence("No verb here.", "entscheiden"), null);
});

test("sentence answers accept the noun with or without its article", () => {
  const { answer, forms } = sentenceAnswerForms("Ich esse einen Apfel.", "Apfel", "der");
  assert.equal(answer, "Apfel");
  assert.ok(forms.includes("Apfel"));
  assert.ok(forms.includes("der Apfel"));
  assert.ok(forms.some((form) => checkSpelling("der Apfel", form)));
  assert.ok(forms.some((form) => checkSpelling("Apfel", form)));
  assert.ok(!forms.some((form) => checkSpelling("die Birne", form)));
});

test("sentence answers fall back to the lemma when it is not in the sentence", () => {
  const { answer, forms } = sentenceAnswerForms("Ein anderer Satz.", "gehen", null);
  assert.equal(answer, "gehen");
  assert.deepEqual(forms, ["gehen"]);
});

test("isNoun recognises noun POS labels", () => {
  assert.equal(isNoun("noun"), true);
  assert.equal(isNoun("Substantiv"), true);
  assert.equal(isNoun("verb"), false);
  assert.equal(isNoun(null), false);
});

// ---------------------------------------------------------------------------
// Learning dimensions & mastery (Phase 5)
// ---------------------------------------------------------------------------

test("noun weights: 15/35/20/30 and non-noun: 20/45/35", () => {
  const nounPerfect = { recognition: 100, activeRecall: 100, articleKnowledge: 100, contextualUsage: 100 };
  assert.equal(overallScore(nounPerfect, true), 100);

  const nonNounPerfect = { ...nounPerfect };
  assert.equal(overallScore(nonNounPerfect, false), 100);

  // Weighted check for nouns: recognition 15% contributes 15 points at 100.
  const onlyRecog = { ...ZERO_DIMENSIONS, recognition: 100 };
  assert.equal(overallScore(onlyRecog, true), 15);
  assert.equal(overallScore(onlyRecog, false), 20);
});

test("one correct answer never masters a word", () => {
  const afterOne = updateDimensionsForExercise(ZERO_DIMENSIONS, "recognition", true);
  assert.equal(
    isMastered({
      scores: afterOne,
      pos: "noun",
      sessionsSuccessful: MASTERY_MIN_SESSIONS,
      consecutiveCorrect: 5,
    }),
    false,
  );
});

test("repeated success across sessions reaches mastery", () => {
  let scores = ZERO_DIMENSIONS;
  // 3 sessions x repeated correct answers across all exercise types.
  for (let session = 0; session < 3; session++) {
    for (const ex of ["recognition", "active_recall", "article", "sentence"]) {
      for (let i = 0; i < 12; i++) {
        scores = updateDimensionsForExercise(scores, ex, true);
      }
    }
  }
  assert.equal(
    isMastered({ scores, pos: "noun", sessionsSuccessful: 3, consecutiveCorrect: 5 }),
    true,
  );
});

test("incorrect answers lower the affected dimension", () => {
  const high = { ...ZERO_DIMENSIONS, recognition: 80 };
  const afterWrong = updateDimensionsForExercise(high, "recognition", false);
  assert.ok(afterWrong.recognition < high.recognition);
});

test("article dimension only updates via article exercise", () => {
  assert.deepEqual(dimensionsForExercise("article"), ["articleKnowledge"]);
  assert.deepEqual(dimensionsForExercise("recognition"), ["recognition"]);
  const after = updateDimensionsForExercise(ZERO_DIMENSIONS, "recognition", true);
  assert.equal(after.articleKnowledge, 0);
});

test("progress counters reset consecutive on failure and gate sessions", () => {
  const p1 = updateProgressCounters(
    { consecutiveCorrect: 2, sessionsSuccessful: 1, lastSuccessDate: "2026-12-06" },
    true,
    "2026-12-07",
  );
  assert.equal(p1.consecutiveCorrect, 3);
  assert.equal(p1.sessionsSuccessful, 2);
  assert.equal(p1.lastSuccessDate, "2026-12-07");

  // A second correct answer on the same day does not add a successful session.
  const p1b = updateProgressCounters(p1, true, "2026-12-07");
  assert.equal(p1b.consecutiveCorrect, 4);
  assert.equal(p1b.sessionsSuccessful, 2);

  const p2 = updateProgressCounters(p1, false, "2026-12-07");
  assert.equal(p2.consecutiveCorrect, 0);
  assert.equal(p2.sessionsSuccessful, 2); // failure does not add a successful session
  assert.equal(p2.lastSuccessDate, "2026-12-07");
});

test("flashcards raise recognition and active recall", () => {
  assert.deepEqual(dimensionsForExercise("flashcard"), ["recognition", "activeRecall"]);
});

test("weak flag: wrong or Hard sets it, two correct in a row clears it", () => {
  assert.equal(
    nextWeakFlag({ previousWeak: false, correct: false, consecutiveCorrect: 0, mastered: false }),
    true,
  );
  assert.equal(
    nextWeakFlag({ previousWeak: false, correct: true, hard: true, consecutiveCorrect: 1, mastered: false }),
    true,
  );
  // One correct answer does not clear an existing flag.
  assert.equal(
    nextWeakFlag({ previousWeak: true, correct: true, consecutiveCorrect: 1, mastered: false }),
    true,
  );
  // The second correct answer in a row clears it.
  assert.equal(
    nextWeakFlag({ previousWeak: true, correct: true, consecutiveCorrect: 2, mastered: false }),
    false,
  );
  // A mastered word is never weak.
  assert.equal(
    nextWeakFlag({ previousWeak: true, correct: true, consecutiveCorrect: 5, mastered: true }),
    false,
  );
});

test("mastered words keep the badge through one miss", () => {
  const masteredScores = {
    recognition: 90,
    activeRecall: 90,
    articleKnowledge: 90,
    contextualUsage: 90,
  };
  // One miss: consecutive resets to 0, scores fall by 30% on the tested dimension.
  const afterMiss = updateDimensionsForExercise(masteredScores, "recognition", false);
  assert.equal(
    evaluateMastered({
      scores: afterMiss,
      pos: "noun",
      sessionsSuccessful: 5,
      consecutiveCorrect: 0,
      wasMastered: true,
    }),
    true,
  );
  // Not mastered before: the strict gate still applies.
  assert.equal(
    evaluateMastered({
      scores: afterMiss,
      pos: "noun",
      sessionsSuccessful: 5,
      consecutiveCorrect: 0,
      wasMastered: false,
    }),
    false,
  );
  // A second miss drops the overall score below the threshold and removes mastery.
  const afterSecondMiss = updateDimensionsForExercise(afterMiss, "active_recall", false);
  assert.equal(
    evaluateMastered({
      scores: updateDimensionsForExercise(afterSecondMiss, "article", false),
      pos: "noun",
      sessionsSuccessful: 5,
      consecutiveCorrect: 0,
      wasMastered: true,
    }),
    false,
  );
});

// ---------------------------------------------------------------------------
// Session planning (Phase 2)
// ---------------------------------------------------------------------------

function candidate(overrides: Partial<SessionCandidate> & { id: string }): SessionCandidate {
  return {
    vocabularyEntryId: overrides.id,
    level: overrides.level ?? null,
    bookId: overrides.bookId ?? null,
    chapterId: overrides.chapterId ?? null,
    pos: overrides.pos ?? null,
    exampleSentence: overrides.exampleSentence ?? null,
    audioUrl: overrides.audioUrl ?? null,
    progressStatus: overrides.progressStatus ?? null,
    dueAt: overrides.dueAt ?? null,
    lapses: overrides.lapses ?? 0,
  };
}

test("workload balancing: full / half / zero new words", () => {
  assert.equal(effectiveNewTarget(5, 10), 10); // due <= target
  assert.equal(effectiveNewTarget(20, 10), 5); // half
  assert.equal(effectiveNewTarget(31, 10), 0); // > 3x target
});

test("mixed A1/A2 session: forgotten A1, due A1, new A2", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const plan = planSession({
    now,
    newWordTarget: 10,
    candidates: [
      candidate({ id: "f1", level: "A1", progressStatus: "relearning", dueAt: "2026-11-01T00:00:00Z", lapses: 2 }),
      candidate({ id: "r1", level: "A1", progressStatus: "review", dueAt: "2026-12-01T00:00:00Z" }),
      candidate({ id: "r2", level: "A1", progressStatus: "review", dueAt: "2026-12-06T00:00:00Z" }),
      candidate({ id: "n1", level: "A2" }),
      candidate({ id: "n2", level: "A2" }),
      candidate({ id: "future", level: "A2", progressStatus: "review", dueAt: "2026-12-20T00:00:00Z" }),
    ],
  });

  assert.equal(plan.forgottenItems.length, 1);
  assert.equal(plan.forgottenItems[0].vocabularyEntryId, "f1");
  assert.equal(plan.reviewItems.length, 2);
  assert.deepEqual(
    plan.reviewItems.map((i) => i.vocabularyEntryId),
    ["r1", "r2"], // oldest due first
  );
  assert.equal(plan.newItems.length, 2);
  // future-due review is not scheduled
  assert.ok(!plan.newItems.some((i) => i.vocabularyEntryId === "future"));
  assert.ok(!plan.reviewItems.some((i) => i.vocabularyEntryId === "future"));
});

test("not-yet-due recovery item is not scheduled", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const plan = planSession({
    now,
    newWordTarget: 10,
    candidates: [
      // rated "Again": relearning, but FSRS pushed the due date out
      candidate({ id: "later", progressStatus: "relearning", dueAt: "2026-12-09T10:00:00Z", lapses: 1 }),
      // lapses > 0 + learning, also not due yet
      candidate({ id: "soon", progressStatus: "learning", dueAt: "2026-12-07T12:00:00Z", lapses: 3 }),
      // due now → recovery work
      candidate({ id: "due", progressStatus: "relearning", dueAt: "2026-12-07T09:00:00Z", lapses: 1 }),
    ],
  });

  assert.deepEqual(
    plan.forgottenItems.map((i) => i.vocabularyEntryId),
    ["due"],
  );
  assert.equal(plan.reviewItems.length, 0);
});

test("filters restrict by level and book", () => {
  const plan = planSession({
    newWordTarget: 10,
    filters: { level: "A2", bookId: "b1" },
    candidates: [
      candidate({ id: "a", level: "A2", bookId: "b1" }),
      candidate({ id: "b", level: "A1", bookId: "b1" }),
      candidate({ id: "c", level: "A2", bookId: "b2" }),
    ],
  });
  assert.deepEqual(plan.newItems.map((i) => i.vocabularyEntryId), ["a"]);
});

test("heavy review workload reduces new words", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const due = Array.from({ length: 12 }, (_, i) =>
    candidate({
      id: `r${i}`,
      progressStatus: "review",
      dueAt: "2026-12-01T00:00:00Z",
    }),
  );
  const fresh = Array.from({ length: 20 }, (_, i) => candidate({ id: `n${i}` }));
  const plan = planSession({ now, newWordTarget: 10, candidates: [...due, ...fresh] });
  assert.equal(plan.effectiveNewTarget, 5); // 12 due in (10, 30] -> half
  assert.equal(plan.newItems.length, 5);
});

test("exercise assignment: article only for nouns, new words are flashcards", () => {
  const noun = candidate({ id: "n", pos: "noun" });
  const verb = candidate({ id: "v", pos: "verb" });
  assert.equal(assignExerciseType(noun, "new", 0), "flashcard");

  // Walk the review rotation for a noun — article appears, never for verbs.
  const nounTypes = Array.from({ length: 8 }, (_, i) => assignExerciseType(noun, "review", i));
  const verbTypes = Array.from({ length: 8 }, (_, i) => assignExerciseType(verb, "review", i));
  assert.ok(nounTypes.includes("article"));
  assert.ok(!verbTypes.includes("article"));
});

test("sentence exercise assigned only when example sentence exists", () => {
  const withExample = candidate({ id: "a", pos: "verb", exampleSentence: "Ich gehe." });
  const without = candidate({ id: "b", pos: "verb" });
  const typesA = Array.from({ length: 8 }, (_, i) => assignExerciseType(withExample, "review", i));
  const typesB = Array.from({ length: 8 }, (_, i) => assignExerciseType(without, "review", i));
  assert.ok(typesA.includes("sentence"));
  assert.ok(!typesB.includes("sentence"));
});

test("audio exercise assigned only when audio exists", () => {
  const withAudio = candidate({ id: "a", audioUrl: "https://x/y.mp3" });
  const without = candidate({ id: "b" });
  const typesA = Array.from({ length: 8 }, (_, i) => assignExerciseType(withAudio, "review", i));
  const typesB = Array.from({ length: 8 }, (_, i) => assignExerciseType(without, "review", i));
  assert.ok(typesA.includes("audio"));
  assert.ok(!typesB.includes("audio"));
});

// ---------------------------------------------------------------------------
// Streaks & daily goal (Phase 6)
// ---------------------------------------------------------------------------

test("consecutive goal days produce correct current and longest streaks", () => {
  const days = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05", "2026-12-06"];
  const result = computeStreaks(days, "2026-12-07");
  assert.equal(result.current, 2); // 12-05, 12-06 (today pending)
  assert.equal(result.longest, 3); // 12-01..12-03
});

test("today completed extends the current streak", () => {
  const days = ["2026-12-05", "2026-12-06", "2026-12-07"];
  const result = computeStreaks(days, "2026-12-07");
  assert.equal(result.current, 3);
});

test("duplicate days never inflate a streak", () => {
  const days = ["2026-12-06", "2026-12-06", "2026-12-07"];
  const result = computeStreaks(days, "2026-12-07");
  assert.equal(result.current, 2);
  assert.equal(result.longest, 2);
});

test("broken streak resets current to run after the gap", () => {
  const days = ["2026-12-01", "2026-12-02", "2026-12-06"];
  const result = computeStreaks(days, "2026-12-07");
  assert.equal(result.current, 1); // only 12-06
  assert.equal(result.longest, 2);
});

test("empty history yields zero streaks", () => {
  assert.deepEqual(computeStreaks([], "2026-12-07"), { current: 0, longest: 0 });
});

test("addDays crosses month boundaries", () => {
  assert.equal(addDays("2026-11-30", 1), "2026-12-01");
  assert.equal(addDays("2026-12-01", -1), "2026-11-30");
});

test("daily goal requires interactions plus both targets", () => {
  const base = {
    correct: 5,
    incorrect: 1,
    newWordsIntroduced: 10,
    plannedNewTarget: 10,
    reviewsCompleted: 4,
    plannedReviewTarget: 4,
  };
  assert.equal(isDailyGoalCompleted(base), true);
  assert.equal(isDailyGoalCompleted({ ...base, correct: 0, incorrect: 0 }), false);
  assert.equal(isDailyGoalCompleted({ ...base, newWordsIntroduced: 9 }), false);
  assert.equal(isDailyGoalCompleted({ ...base, reviewsCompleted: 3 }), false);
});

test("review-only day qualifies when review goal met (planned new = 0)", () => {
  assert.equal(
    isDailyGoalCompleted({
      correct: 8,
      incorrect: 2,
      newWordsIntroduced: 0,
      plannedNewTarget: 0,
      reviewsCompleted: 8,
      plannedReviewTarget: 8,
    }),
    true,
  );
});

test("localDateInTimeZone respects timezone boundaries", () => {
  const instant = new Date("2026-12-07T23:30:00Z");
  assert.equal(localDateInTimeZone(instant, "Europe/Berlin"), "2026-12-08");
  assert.equal(localDateInTimeZone(instant, "America/New_York"), "2026-12-07");
  assert.equal(localDateInTimeZone(instant, "UTC"), "2026-12-07");
});

// ---------------------------------------------------------------------------
// FSRS persistence & rating derivation (Phase 4)
// ---------------------------------------------------------------------------

test("card round-trips through fsrs_states row values", () => {
  const card = {
    due: new Date("2026-12-10T00:00:00Z"),
    stability: 3.5,
    difficulty: 6.2,
    elapsed_days: 4,
    scheduled_days: 3,
    reps: 5,
    lapses: 1,
    learning_steps: 0,
    state: State.Review,
    last_review: new Date("2026-12-07T00:00:00Z"),
  } as const;

  const values = cardToRowValues(card, "Good");
  const restored = rowToCard({
    status: values.status!,
    stability: values.stability!,
    difficulty: values.difficulty!,
    learning_steps: values.learning_steps!,
    elapsed_days: values.elapsed_days!,
    scheduled_days: values.scheduled_days!,
    repetitions: values.repetitions!,
    lapses: values.lapses!,
    due_at: values.due_at!,
    last_rating: values.last_rating!,
    last_reviewed_at: values.last_reviewed_at!,
  });

  assert.equal(restored.stability, 3.5);
  assert.equal(restored.difficulty, 6.2);
  assert.equal(restored.reps, 5);
  assert.equal(restored.lapses, 1);
  assert.equal(restored.state, State.Review);
  assert.equal(restored.due.toISOString(), "2026-12-10T00:00:00.000Z");
  assert.equal(restored.last_review?.toISOString(), "2026-12-07T00:00:00.000Z");
});

test("missing row yields a fresh New card", () => {
  const card = rowToCard(null);
  assert.equal(card.state, State.New);
  assert.equal(card.reps, 0);
  assert.equal(card.lapses, 0);
});

test("state text mapping round-trips", () => {
  for (const s of [State.New, State.Learning, State.Review, State.Relearning]) {
    assert.equal(textToState(stateToText(s)), s);
  }
});

test("deriveRating: incorrect -> Again, flashcard uses self-rating", () => {
  assert.equal(
    deriveRating({ exerciseType: "recognition", correct: false, cardState: State.Review, consecutiveCorrect: 0 }),
    "Again",
  );
  assert.equal(
    deriveRating({ exerciseType: "flashcard", correct: true, selfRating: "Hard", cardState: State.Learning, consecutiveCorrect: 0 }),
    "Hard",
  );
  assert.equal(
    deriveRating({ exerciseType: "active_recall", correct: true, cardState: State.Learning, consecutiveCorrect: 0 }),
    "Good",
  );
  assert.equal(
    deriveRating({ exerciseType: "active_recall", correct: true, cardState: State.Review, consecutiveCorrect: 3 }),
    "Easy",
  );
});
