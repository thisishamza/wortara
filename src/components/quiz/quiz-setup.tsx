"use client";

// ============================================================================
// Wortara — Quiz setup
// ----------------------------------------------------------------------------
// Scope a vocabulary quiz: level / book / chapter, how many questions, and
// which formats to mix. Starting a quiz creates the attempt server-side and
// navigates straight into the player.
// ============================================================================

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FilterSelect, type FilterOption } from "../ui/filter-select";
import type { PracticeCatalog } from "../../lib/practice/actions";
import { startQuiz } from "../../lib/quiz/actions";
import {
  QUIZ_COUNT_DEFAULT,
  QUIZ_COUNT_OPTIONS,
  QUIZ_TYPE_HINTS,
  QUIZ_TYPE_LABELS,
  QUIZ_TYPES,
  type QuizQuestionType,
} from "../../lib/quiz/generator";

interface QuizSetupProps {
  catalog: PracticeCatalog;
  /** Learner's saved CEFR level (P0-1 onboarding/settings). */
  defaultLevel?: string;
}

export function QuizSetup({ catalog, defaultLevel = "" }: QuizSetupProps) {
  const router = useRouter();

  const [level, setLevel] = useState(() =>
    catalog.levels.some((l) => l.value === defaultLevel) ? defaultLevel : "",
  );
  const [bookId, setBookId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [count, setCount] = useState(QUIZ_COUNT_DEFAULT);
  const [types, setTypes] = useState<QuizQuestionType[]>([...QUIZ_TYPES]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visibleBooks = useMemo(
    () => catalog.books.filter((book) => !level || book.level === level),
    [catalog.books, level],
  );
  const selectedBook = visibleBooks.find((book) => book.id === bookId) ?? null;

  const levelOptions: FilterOption[] = [
    { value: "", label: "All levels" },
    ...catalog.levels.map((l) => ({ value: l.value, label: l.label })),
  ];

  const bookOptions: FilterOption[] = [
    { value: "", label: "All books" },
    ...visibleBooks.map((book) => ({
      value: book.id,
      label: `${book.title}${book.level ? ` · ${book.level}` : ""} (${book.wordCount})`,
    })),
  ];

  const chapterOptions: FilterOption[] = [
    { value: "", label: "All chapters" },
    ...(selectedBook?.chapters ?? []).map((chapter) => ({
      value: chapter.id,
      label: `${chapter.number ? `${chapter.number}. ` : ""}${chapter.title} (${chapter.wordCount})`,
    })),
  ];

  const wordsInScope = selectedBook
    ? chapterId
      ? (selectedBook.chapters.find((c) => c.id === chapterId)?.wordCount ?? 0)
      : selectedBook.wordCount
    : level
      ? (catalog.levels.find((l) => l.value === level)?.wordCount ?? catalog.totalWords)
      : catalog.totalWords;

  const toggleType = (type: QuizQuestionType) => {
    setTypes((prev) => {
      const next = prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type];
      return next.length > 0 ? next : prev;
    });
  };

  const start = async () => {
    setPending(true);
    setError(null);

    const result = await startQuiz({
      level: level || undefined,
      bookId: bookId || undefined,
      chapterId: chapterId || undefined,
      count,
      types,
    });

    setPending(false);

    if (!result.ok || !result.attemptId) {
      setError(result.error ?? "Could not start the quiz.");
      return;
    }
    router.push(`/quiz/run?attempt=${result.attemptId}`);
  };

  const notEnoughWords = wordsInScope > 0 && wordsInScope < count;

  return (
    <div className="stack practice-setup">
      <header className="editorial-header">
        <h1>Vocabulary quiz</h1>
        <p className="muted">
          Choose your scope and question count, mixing German to English,
          English to German, article questions and example-sentence questions. Grammar quizzes will arrive later in a separate mode.
        </p>
      </header>

      <section className="surface stack" aria-labelledby="quiz-scope-heading">
        <div className="row">
          <h2 id="quiz-scope-heading">Which words?</h2>
          <span className="muted scope-count">
            {wordsInScope} {wordsInScope === 1 ? "word" : "words"} in scope
          </span>
        </div>

        <div className="filter-grid">
          <FilterSelect
            label="Level"
            value={level}
            options={levelOptions}
            onChange={(next) => {
              setLevel(next);
              setBookId("");
              setChapterId("");
            }}
          />
          <FilterSelect
            label="Book"
            value={bookId}
            options={bookOptions}
            onChange={(next) => {
              setBookId(next);
              setChapterId("");
            }}
          />
          <FilterSelect
            label="Chapter"
            value={chapterId}
            options={chapterOptions}
            onChange={setChapterId}
          />
        </div>
        {!bookId ? <p className="hint">Pick a book to choose a single chapter.</p> : null}
      </section>

      <section className="surface stack" aria-labelledby="quiz-length-heading">
        <h2 id="quiz-length-heading">How many questions?</h2>
        <div className="chip-row" role="group" aria-label="Number of questions">
          {QUIZ_COUNT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`chip ${count === option ? "is-selected" : ""}`}
              aria-pressed={count === option}
              onClick={() => setCount(option)}
            >
              {option}
            </button>
          ))}
        </div>
        {notEnoughWords ? (
          <p className="hint">
            This scope holds {wordsInScope} {wordsInScope === 1 ? "word" : "words"} — the quiz
            will use {wordsInScope} questions.
          </p>
        ) : null}
      </section>

      <section className="surface stack" aria-labelledby="quiz-types-heading">
        <h2 id="quiz-types-heading">Question types</h2>
        <div className="mode-grid mode-grid--four">
          {QUIZ_TYPES.map((type) => {
            const selected = types.includes(type);
            return (
              <button
                key={type}
                type="button"
                className={`mode-card ${selected ? "is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => toggleType(type)}
              >
                <span className="mode-title">{QUIZ_TYPE_LABELS[type]}</span>
                <span className="muted mode-desc">{QUIZ_TYPE_HINTS[type]}</span>
              </button>
            );
          })}
        </div>
        <p className="hint">
          Types rotate through the quiz. At least one must stay selected. Article questions
          only use nouns that have an article — other words are skipped rather than turned
          into a different question type.
        </p>
      </section>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="setup-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void start()}
          disabled={pending}
        >
          {pending ? "Starting quiz…" : `Start ${count}-question quiz`}
        </button>
      </div>
    </div>
  );
}
