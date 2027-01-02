// ============================================================================
// Wortara — vocabulary quiz generator unit tests
// Run: node --test src/lib/quiz/generator.test.ts
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";

import {
  QUIZ_COUNT_DEFAULT,
  QUIZ_TYPES,
  buildQuiz,
  isQuizAnswerCorrect,
  quizAnswerDisplay,
  type QuizEntry,
} from "./generator.ts";

/** Deterministic RNG (mulberry32) so shuffles are reproducible. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function entry(overrides: Partial<QuizEntry> & { id: string; lemma: string; meaning: string }): QuizEntry {
  return {
    article: null,
    plural: null,
    translation: null,
    pos: null,
    ...overrides,
  };
}

const NOUNS: QuizEntry[] = [
  entry({ id: "e1", lemma: "Hund", meaning: "dog", article: "der", pos: "noun", plural: "Hunde" }),
  entry({ id: "e2", lemma: "Katze", meaning: "cat", article: "die", pos: "noun", plural: "Katzen" }),
  entry({ id: "e3", lemma: "Haus", meaning: "house", article: "das", pos: "noun", plural: "Häuser" }),
  entry({ id: "e4", lemma: "Mädchen", meaning: "girl", article: "das", pos: "noun" }),
];

const MIXED: QuizEntry[] = [
  ...NOUNS,
  entry({ id: "e5", lemma: "laufen", meaning: "to run", pos: "verb" }),
  entry({ id: "e6", lemma: "schnell", meaning: "fast", pos: "adjective" }),
];

// ---------------------------------------------------------------------------
// Length and identification
// ---------------------------------------------------------------------------

test("builds the requested number of questions", () => {
  const { questions } = buildQuiz({ entries: MIXED, count: 10, random: seededRandom(1) });
  assert.equal(questions.length, MIXED.length);
  assert.equal(questions.length, 6);
});

test("question count defaults to 10 and never exceeds the pool", () => {
  assert.equal(QUIZ_COUNT_DEFAULT, 10);
  const { questions } = buildQuiz({ entries: NOUNS, random: seededRandom(2) });
  assert.equal(questions.length, NOUNS.length);
});

test("question ids are stable and unique", () => {
  const { questions } = buildQuiz({ entries: MIXED, count: 5, random: seededRandom(3) });
  assert.deepEqual(
    questions.map((q) => q.id),
    ["q1", "q2", "q3", "q4", "q5"],
  );
});

test("no entry is used twice in one quiz", () => {
  const { questions } = buildQuiz({ entries: MIXED, count: 6, random: seededRandom(4) });
  const ids = questions.map((q) => q.entryId);
  assert.equal(new Set(ids).size, ids.length);
});

test("an empty scope produces an empty quiz", () => {
  const { questions, skipped } = buildQuiz({ entries: [], random: seededRandom(5) });
  assert.equal(questions.length, 0);
  assert.equal(skipped, 0);
});

// ---------------------------------------------------------------------------
// Question formats
// ---------------------------------------------------------------------------

test("German → English questions offer four unmarked options", () => {
  const { questions } = buildQuiz({
    entries: MIXED,
    count: 6,
    types: ["de_en"],
    random: seededRandom(6),
  });
  assert.ok(questions.length > 0);
  for (const question of questions) {
    assert.equal(question.type, "de_en");
    assert.ok(question.options);
    assert.equal(question.options!.length, 4);
    assert.ok(question.options!.includes(question.answer));
    // The correct option must never be marked in a distinguishable way.
    assert.equal(new Set(question.options!).size, question.options!.length);
  }
});

test("German → English prompts carry the article for nouns", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["de_en"],
    random: seededRandom(7),
  });
  const withArticle = questions.find((q) => q.entryId === "e1");
  assert.ok(withArticle);
  assert.match(withArticle!.prompt, /der Hund/);
});

test("English → German questions require typed recall with no options", () => {
  const { questions } = buildQuiz({
    entries: MIXED,
    count: 6,
    types: ["en_de"],
    random: seededRandom(8),
  });
  for (const question of questions) {
    assert.equal(question.type, "en_de");
    assert.equal(question.options, null);
    assert.ok(question.answer.length > 0);
  }
});

test("English → German accepts a noun with or without its article", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["en_de"],
    random: seededRandom(9),
  });
  const noun = questions.find((q) => q.entryId === "e1");
  assert.ok(noun);
  assert.equal(isQuizAnswerCorrect(noun!, "Hund"), true);
  assert.equal(isQuizAnswerCorrect(noun!, "der Hund"), true);
  assert.equal(isQuizAnswerCorrect(noun!, "die Hund"), false);
  assert.equal(isQuizAnswerCorrect(noun!, "Katze"), false);
});

test("English → German accepts another entry with the same meaning", () => {
  const entries: QuizEntry[] = [
    entry({ id: "u1", lemma: "benutzen", meaning: "to use", pos: "verb" }),
    entry({ id: "u2", lemma: "nutzen", meaning: "to use", pos: "verb" }),
    entry({ id: "u3", lemma: "Hund", meaning: "dog", article: "der", pos: "noun" }),
  ];
  const { questions } = buildQuiz({
    entries,
    count: 3,
    types: ["en_de"],
    random: seededRandom(9),
  });
  const useQuestion = questions.find((q) => q.entryId === "u1" || q.entryId === "u2");
  assert.ok(useQuestion);
  assert.equal(isQuizAnswerCorrect(useQuestion!, "benutzen"), true);
  assert.equal(isQuizAnswerCorrect(useQuestion!, "nutzen"), true);
  assert.equal(isQuizAnswerCorrect(useQuestion!, "bezahlen"), false);
});

test("English → German accepts a same-meaning entry outside the quiz scope", () => {
  const entries: QuizEntry[] = [
    entry({ id: "s1", lemma: "benutzen", meaning: "to use", pos: "verb" }),
    entry({ id: "s2", lemma: "Hund", meaning: "dog", article: "der", pos: "noun" }),
  ];
  const library: QuizEntry[] = [
    ...entries,
    entry({ id: "s3", lemma: "verwenden", meaning: "to use", pos: "verb" }),
  ];
  const { questions } = buildQuiz({
    entries,
    library,
    count: 2,
    types: ["en_de"],
    random: seededRandom(9),
  });
  const useQuestion = questions.find((q) => q.entryId === "s1");
  assert.ok(useQuestion);
  assert.equal(isQuizAnswerCorrect(useQuestion!, "benutzen"), true);
  assert.equal(isQuizAnswerCorrect(useQuestion!, "verwenden"), true);
  assert.equal(isQuizAnswerCorrect(useQuestion!, "bezahlen"), false);
  // Library entries never add questions of their own.
  assert.equal(questions.some((q) => q.entryId === "s3"), false);
});

test("fill-the-article questions only use nouns that have an article", () => {
  const { questions } = buildQuiz({
    entries: MIXED,
    count: 6,
    types: ["article"],
    random: seededRandom(10),
  });
  assert.ok(questions.length > 0);
  for (const question of questions) {
    // Article-only means article-only: no vocabulary question fallback.
    assert.equal(question.type, "article");
    assert.deepEqual(question.options, ["der", "die", "das"]);
    assert.ok(["der", "die", "das"].includes(question.answer));
  }
  // Only the nouns produced a question; the verb and adjective were skipped.
  assert.equal(questions.length, NOUNS.length);
  const verb = questions.find((q) => q.entryId === "e5");
  const adjective = questions.find((q) => q.entryId === "e6");
  assert.equal(verb, undefined);
  assert.equal(adjective, undefined);
});

test("article questions ask about the noun, not a gapped sentence", () => {
  const entries: QuizEntry[] = [
    { ...NOUNS[0]!, exampleSentence: "Der Hund bellt laut." },
    { ...NOUNS[1]!, exampleSentence: "Die Katze schläft." },
  ];
  const { questions } = buildQuiz({
    entries,
    count: 2,
    types: ["article"],
    random: seededRandom(16),
  });

  assert.equal(questions.length, 2);
  for (const question of questions) {
    assert.equal(question.type, "article");
    // The blank belongs where the article goes, directly before the noun.
    assert.match(question.prompt, /^_____ \S+/);
    const lemma = entries.find((e) => e.id === question.entryId)!.lemma;
    assert.ok(question.prompt.endsWith(lemma));
    // A sentence with the noun removed would leave nothing to choose for.
    assert.ok(!question.prompt.includes("bellt"));
    assert.ok(!question.prompt.includes("schläft"));
    assert.equal(question.context, entries.find((e) => e.id === question.entryId)!.meaning);
  }
});

test("article-only selection never falls back to another format", () => {
  const { questions, skipped } = buildQuiz({
    entries: [MIXED[4]!, MIXED[5]!], // verb + adjective only
    count: 2,
    types: ["article"],
    random: seededRandom(11),
  });
  assert.equal(questions.length, 0);
  assert.equal(skipped, 2);
});

test("mixed preferences rotate across the requested formats", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["de_en", "en_de", "article"],
    random: seededRandom(12),
  });
  const byType = new Map<string, number>();
  for (const question of questions) {
    byType.set(question.type, (byType.get(question.type) ?? 0) + 1);
  }
  for (const type of ["de_en", "en_de", "article"] as const) {
    assert.ok((byType.get(type) ?? 0) > 0, `expected at least one ${type} question`);
  }
});

test("context questions fill the blank in the example sentence", () => {
  const entries = [
    entry({
      id: "ctx1",
      lemma: "Hund",
      meaning: "dog",
      article: "der",
      pos: "noun",
      exampleSentence: "Der Hund bellt laut.",
    }),
  ];
  const { questions } = buildQuiz({
    entries,
    count: 1,
    types: ["context"],
    random: seededRandom(18),
  });
  assert.equal(questions.length, 1);
  const question = questions[0]!;
  assert.equal(question.type, "context");
  assert.equal(question.prompt, "Complete the sentence:");
  assert.equal(question.options, null);
  assert.match(question.context ?? "", /_____/);
  assert.equal(isQuizAnswerCorrect(question, "Hund"), true);
  assert.equal(isQuizAnswerCorrect(question, "der Hund"), true);
  assert.equal(isQuizAnswerCorrect(question, "Katze"), false);
});

test("all four quiz formats are selectable", () => {
  assert.deepEqual([...QUIZ_TYPES], ["de_en", "en_de", "article", "context"]);
});

test("distractors come from the whole scope, not only the chosen questions", () => {
  const entries = Array.from({ length: 20 }, (_, index) =>
    entry({
      id: `pool-${index}`,
      lemma: `Wort${index}`,
      meaning: `meaning ${index}`,
    }),
  );
  const { questions } = buildQuiz({
    entries,
    count: 5,
    types: ["de_en"],
    random: seededRandom(21),
  });
  assert.equal(questions.length, 5);
  const distinctOptions = new Set(questions.flatMap((question) => question.options ?? []));
  // A pool built only from the five chosen entries can contain at most five
  // distinct meanings — exactly the option bleeding this guards against.
  assert.ok(distinctOptions.size > 5);
});

test("English → German questions do not show the plural", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["en_de"],
    random: seededRandom(22),
  });
  assert.ok(questions.length > 0);
  for (const question of questions) {
    assert.equal(question.type, "en_de");
    assert.equal(question.context, null);
  }
});

// ---------------------------------------------------------------------------
// Answer validation (server-side truth)
// ---------------------------------------------------------------------------

test("German → English choice is validated exactly", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["de_en"],
    random: seededRandom(13),
  });
  const question = questions[0]!;
  assert.equal(isQuizAnswerCorrect(question, question.answer), true);
  assert.equal(isQuizAnswerCorrect(question, `  ${question.answer}  `), true);
  assert.equal(isQuizAnswerCorrect(question, "definitely not the answer"), false);
  assert.equal(isQuizAnswerCorrect(question, ""), false);
});

test("article answers are case-insensitive", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["article"],
    random: seededRandom(14),
  });
  const question = questions[0]!;
  assert.equal(isQuizAnswerCorrect(question, question.answer.toUpperCase()), true);
  assert.equal(isQuizAnswerCorrect(question, question.answer === "der" ? "die" : "der"), false);
});

test("answer display shows the article form for nouns", () => {
  const { questions } = buildQuiz({
    entries: NOUNS,
    count: 4,
    types: ["en_de"],
    random: seededRandom(15),
  });
  const question = questions.find((q) => q.entryId === "e1");
  assert.ok(question);
  assert.equal(quizAnswerDisplay(question!), "der Hund");
});

test("entries without a usable meaning are skipped", () => {
  const entries = [
    entry({ id: "x1", lemma: "foo", meaning: "   " }),
    entry({ id: "x2", lemma: "Bar", meaning: "baz" }),
  ];
  const { questions, skipped } = buildQuiz({ entries, count: 5, random: seededRandom(16) });
  assert.equal(skipped, 1);
  assert.equal(questions.length, 1);
  assert.equal(questions[0]!.entryId, "x2");
});

test("a single-word de_en-only scope cannot invent a choice question", () => {
  const { questions, skipped } = buildQuiz({
    entries: [NOUNS[0]!],
    count: 1,
    types: ["de_en"],
    random: seededRandom(17),
  });
  assert.equal(questions.length, 0);
  assert.equal(skipped, 1);
});

test("a single-word scope may use another selected format", () => {
  const { questions } = buildQuiz({
    entries: [NOUNS[0]!],
    count: 1,
    types: ["de_en", "en_de"],
    random: seededRandom(17),
  });
  assert.equal(questions.length, 1);
  assert.equal(questions[0]!.type, "en_de");
  assert.equal(questions[0]!.options, null);
});
