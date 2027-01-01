"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FilterSelect, type FilterOption } from "../ui/filter-select";
import type { PracticeCatalog } from "../../lib/practice/actions";
import {
  getChapterOptions,
  getSelectedBook,
  getVisibleBooks,
  getWordsInScope,
} from "../../lib/practice/scope";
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
  defaultLevel?: string;
  attempts?: Array<{
    id: string;
    correct: number;
    total: number;
    chapterTitle?: string | null;
    bookTitle?: string | null;
    level?: string | null;
    createdAt: string;
  }>;
}

const nf = new Intl.NumberFormat("en-GB");
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatAttemptDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : dateFmt.format(d);
}

export function QuizSetup({ catalog, defaultLevel = "", attempts = [] }: QuizSetupProps) {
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

  const visibleBooks = getVisibleBooks(catalog, level);
  const selectedBook = getSelectedBook(visibleBooks, bookId);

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

  const chapterOptions = getChapterOptions(selectedBook);
  const wordsInScope = getWordsInScope(catalog, { level, bookId, chapterId });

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
    <div className="wrap rd-quiz">
      <div className="page-head">
        <div>
          <h1>Vocabulary quiz</h1>
          <p>Choose your scope, question count, and question mix.</p>
        </div>
      </div>

      <div className="rd-quiz-stack">
        <section className="rd-card rd-quiz-card rd-quiz-card--scope" aria-labelledby="quiz-scope-heading">
          <div className="rd-study-card-head">
            <div>
              <span className="rd-card-kicker">01 · Scope</span>
              <h2 id="quiz-scope-heading">Which words?</h2>
            </div>
            <span className="rd-count-pill">
              {nf.format(wordsInScope)} {wordsInScope === 1 ? "word" : "words"} in scope
            </span>
          </div>

          <div className="rd-quiz-filters">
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
          {!bookId ? (
            <p className="rd-study-hint">Pick a book to choose a single chapter.</p>
          ) : (
            <p className="rd-study-hint">Pick a chapter to narrow the quiz to one chapter.</p>
          )}
        </section>

        <section className="rd-card rd-quiz-card rd-quiz-card--length" aria-labelledby="quiz-length-heading">
          <div className="rd-quiz-length-row">
            <div>
              <span className="rd-card-kicker">02 · Length</span>
              <h2 id="quiz-length-heading">How many questions?</h2>
            </div>
            <div className="rd-quiz-pills" role="group" aria-label="Number of questions">
              {QUIZ_COUNT_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="rd-pick-pill"
                  aria-pressed={count === option}
                  onClick={() => setCount(option)}
                >
                  {option}
                  {count === option ? <span className="check" aria-hidden="true">✓</span> : null}
                </button>
              ))}
            </div>
          </div>
          {notEnoughWords ? (
            <p className="rd-study-hint">
              This scope holds {wordsInScope} {wordsInScope === 1 ? "word" : "words"} — the quiz
              will use {wordsInScope} questions.
            </p>
          ) : null}
        </section>

        <section className="rd-card rd-quiz-card rd-quiz-card--types" aria-labelledby="quiz-types-heading">
          <div className="rd-study-card-head">
            <div>
              <span className="rd-card-kicker">03 · Question mix</span>
              <h2 id="quiz-types-heading">Choose question types</h2>
            </div>
            <span className="rd-quiz-note">Select at least one</span>
          </div>
          <div className="rd-type-grid">
            {QUIZ_TYPES.map((type) => {
              const selected = types.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  className="rd-type-card"
                  aria-pressed={selected}
                  onClick={() => toggleType(type)}
                >
                  <span className="rd-type-title">
                    {selected ? <span className="check" aria-hidden="true">✓</span> : null}
                    {QUIZ_TYPE_LABELS[type]}
                  </span>
                  <span className="rd-type-desc">{QUIZ_TYPE_HINTS[type]}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {error ? (
        <div className="alert-error" role="alert" style={{ marginTop: 14 }}>
          {error}
        </div>
      ) : null}

      <div className="rd-quiz-foot">
        <span className="rd-study-ready">
          {count} questions · {types.length} question {types.length === 1 ? "type" : "types"}
        </span>
        <button
          type="button"
          className="rd-btn-teal rd-quiz-start"
          onClick={() => void start()}
          disabled={pending}
        >
          {pending ? "Starting quiz…" : `Start ${count}-question quiz →`}
        </button>
      </div>

      <section className="rd-card rd-quiz-history" aria-labelledby="quiz-history-heading">
        <div className="rd-quiz-history-head">
          <h2 id="quiz-history-heading">Recent quizzes</h2>
          <span className="rd-quiz-history-link">View all history</span>
        </div>
        {attempts.length > 0 ? (
          <ul className="rd-quiz-history-list">
            {attempts.map((attempt) => {
              const scope = [attempt.chapterTitle, attempt.bookTitle, attempt.level]
                .filter(Boolean)
                .join(" · ");
              const percent =
                attempt.total > 0 ? Math.round((attempt.correct / attempt.total) * 100) : 0;
              return (
                <li key={attempt.id} className="rd-quiz-history-row quiz-history-row">
                  <span className="rd-quiz-history-main">
                    <strong className="quiz-history-score">
                      {attempt.correct}/{attempt.total}
                    </strong>
                    <span className="rd-quiz-pct">{percent}%</span>
                    <span className="rd-quiz-scope">{scope || "All vocabulary"}</span>
                  </span>
                  <span className="rd-quiz-date">{formatAttemptDate(attempt.createdAt)}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rd-quiz-empty">No quizzes yet. Your recent attempts will appear here.</p>
        )}
      </section>
    </div>
  );
}
