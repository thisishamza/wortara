"use client";

// ============================================================================
// Wortara — Quiz player
// ----------------------------------------------------------------------------
// Answers one question at a time without feedback (a quiz measures, it does
// not teach), then submits the whole set in one call. Correctness is decided
// server-side against the stored question set — the browser only ever sends
// what the learner typed or picked.
// ============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getQuizAttempt,
  submitQuiz,
  type PublicQuizQuestion,
  type QuizResult,
} from "../../lib/quiz/actions";
import { QUIZ_TYPE_LABELS } from "../../lib/quiz/generator";
import { SessionTopbar } from "../ui/session-topbar";

interface QuizRunnerProps {
  attemptId: string;
}

type ReviewFilter = "all" | "missed";

export function QuizRunner({ attemptId }: QuizRunnerProps) {
  const router = useRouter();

  const [questions, setQuestions] = useState<PublicQuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [hoverReady, setHoverReady] = useState(false);
  const advanceTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const loaded = await getQuizAttempt(attemptId);
      if (cancelled) return;
      if (!loaded.ok || !loaded.attempt) {
        setError(loaded.error ?? "Could not load this quiz.");
        return;
      }
      if (loaded.attempt.status === "completed") {
        router.replace("/quiz");
        return;
      }
      setQuestions(loaded.attempt.questions);
    })();
    return () => {
      cancelled = true;
    };
  }, [attemptId, router]);

  const total = questions?.length ?? 0;
  const question = questions?.[index] ?? null;
  const answeredCount = useMemo(
    () => (questions ?? []).filter((q) => (answers[q.id] ?? "").trim().length > 0).length,
    [questions, answers],
  );

  const setAnswer = useCallback((questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }, []);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }, []);

  // Any manual navigation cancels the pending auto-advance, so a fast click on
  // "Next" can never skip a question (or leave the old options on screen).
  const goTo = useCallback(
    (next: number) => {
      clearAdvanceTimer();
      setHoverReady(false);
      setIndex(Math.max(0, Math.min(total - 1, next)));
    },
    [clearAdvanceTimer, total],
  );

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  // A new question must not show a hovered option just because the pointer is
  // still resting where the previous answer was clicked.
  const questionId = question?.id;
  useEffect(() => {
    setHoverReady(false);
  }, [questionId]);

  const submit = useCallback(async () => {
    if (pending) return;
    setPending(true);
    setError(null);

    const submitted = await submitQuiz({ attemptId, answers });
    setPending(false);

    if (!submitted.ok || !submitted.result) {
      setError(submitted.error ?? "Could not submit the quiz.");
      return;
    }
    setReviewFilter("all");
    setResult(submitted.result);
  }, [attemptId, answers, pending]);

  // ---------------- Result ----------------
  if (result) {
    const percent = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
    const missedCount = Math.max(0, result.total - result.correct);
    const scopeLabel = [result.bookTitle, result.chapterTitle, result.level]
      .filter(Boolean)
      .join(" · ");

    const visibleReview =
      reviewFilter === "missed"
        ? result.review.filter((item) => !item.correct)
        : result.review;

    return (
      <div className="quiz-result-shell">
        <section className="surface quiz-summary-card" aria-labelledby="quiz-complete-heading">
          <div className="stack" style={{ gap: 4 }}>
            <h1 id="quiz-complete-heading">Quiz complete</h1>
            <p className="muted" style={{ fontSize: 14 }}>
              {scopeLabel || "All vocabulary"}
            </p>
          </div>

          <div className="quiz-score-hero">
            <span className="quiz-score-number">
              {result.correct}/{result.total}
            </span>
            <div className="quiz-score-meta">
              <span>
                <strong>{percent}%</strong> accuracy
              </span>
              <span className="queue-sep" aria-hidden="true">
                ·
              </span>
              <span>
                <strong>{result.correct}</strong> correct
              </span>
              <span className="queue-sep" aria-hidden="true">
                ·
              </span>
              <span>
                <strong>{missedCount}</strong> missed
              </span>
            </div>
          </div>

          <div className="complete-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => router.push("/quiz")}
            >
              Take another quiz
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => router.push("/dashboard")}
            >
              Back to dashboard
            </button>
          </div>
        </section>

        <section className="surface stack" aria-labelledby="review-heading">
          <div className="row">
            <h2 id="review-heading">Review</h2>

            {missedCount > 0 ? (
              <div
                className="review-filter-tabs"
                role="group"
                aria-label="Filter reviewed questions"
              >
                <button
                  type="button"
                  className="review-filter-tab"
                  aria-pressed={reviewFilter === "all"}
                  onClick={() => setReviewFilter("all")}
                >
                  All ({result.total})
                </button>
                <button
                  type="button"
                  className="review-filter-tab"
                  aria-pressed={reviewFilter === "missed"}
                  onClick={() => setReviewFilter("missed")}
                >
                  Missed ({missedCount})
                </button>
              </div>
            ) : (
              <span className="muted" style={{ fontSize: 13 }}>
                {result.total} {result.total === 1 ? "question" : "questions"}
              </span>
            )}
          </div>

          <ol className="review-list">
            {visibleReview.map((item) => (
              <li key={item.id} className="review-row">
                <div className="review-row-main">
                  <span
                    className={`review-status-icon ${
                      item.correct ? "is-correct" : "is-incorrect"
                    }`}
                    aria-label={item.correct ? "Correct" : "Incorrect"}
                  >
                    {item.correct ? (
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m5 13 4 4L19 7" />
                      </svg>
                    ) : (
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    )}
                  </span>

                  <div className="review-row-body">
                    <p
                      className="review-prompt"
                      lang={item.type === "article" ? "de" : "en"}
                    >
                      {item.prompt}
                    </p>

                    <div className="review-answer-line">
                      <span className="review-answer-label">Your answer:</span>
                      {item.correct ? (
                        <strong>{item.given.trim() || "Answered"}</strong>
                      ) : (
                        <>
                          <span className="review-answer-wrong">
                            {item.given.trim() || "Not answered"}
                          </span>
                          <span className="review-answer-right">
                            → {item.answerDisplay}
                          </span>
                        </>
                      )}
                    </div>

                    {item.context ? (
                      <p
                        className="review-context"
                        lang={item.type === "article" ? "en" : "de"}
                      >
                        {item.context}
                      </p>
                    ) : null}

                    {item.contextTranslation ? (
                      <p className="muted" style={{ fontSize: 13 }} lang="en">
                        {item.contextTranslation}
                      </p>
                    ) : null}

                    {item.options && !item.correct ? (
                      <div className="quiz-review-chips">
                        {item.options.map((option) => {
                          const isCorrectOption = option === item.answerDisplay;
                          const isGivenOption =
                            !isCorrectOption && option.trim() === item.given.trim();
                          return (
                            <span
                              key={option}
                              className={`quiz-review-chip ${
                                isCorrectOption
                                  ? "is-correct"
                                  : isGivenOption
                                    ? "is-wrong"
                                    : ""
                              }`}
                            >
                              {option}
                            </span>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="review-row-meta">
                  <span className="review-direction">{QUIZ_TYPE_LABELS[item.type]}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  // ---------------- Loading / error ----------------
  if (error && !questions) {
    return (
      <div className="surface stack quiz-shell">
        <div className="alert-error" role="alert">
          {error}
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => router.push("/quiz")}>
          Back to quizzes
        </button>
      </div>
    );
  }

  if (!questions || !question) {
    return (
      <div className="surface stack quiz-shell">
        <p className="muted">Loading quiz…</p>
      </div>
    );
  }

  const given = answers[question.id] ?? "";
  const isLast = index >= total - 1;
  const percent = Math.round((answeredCount / total) * 100);

  const choose = (value: string) => {
    setAnswer(question.id, value);
    // Advance on the first pick so the quiz keeps its pace; re-selecting a
    // different option on the same question does not jump away.
    if (!isLast && !given) {
      clearAdvanceTimer();
      advanceTimer.current = window.setTimeout(() => {
        advanceTimer.current = null;
        setHoverReady(false);
        setIndex((prev) => Math.min(prev + 1, total - 1));
      }, 260);
    }
  };

  return (
    <div className="stack quiz-shell">
      <h1 className="sr-only">Vocabulary quiz</h1>

      <SessionTopbar
        left={<span className="review-direction">{QUIZ_TYPE_LABELS[question.type]}</span>}
        counter={`Question ${index + 1} of ${total} · ${answeredCount} answered`}
        percent={percent}
        ariaLabel="Quiz progress"
      />

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="surface stack study-card">
        <h2 className="quiz-prompt" lang={question.type === "article" ? "de" : "en"}>
          {question.prompt}
        </h2>
        {question.context ? (
          <p className="muted quiz-context" lang={question.type === "article" ? "en" : "de"}>
            {question.context}
          </p>
        ) : null}
        {question.contextTranslation ? (
          <p className="muted quiz-context-translation" lang="en">
            {question.contextTranslation}
          </p>
        ) : null}

        {question.options ? (
          <div
            key={question.id}
            className={`option-list quiz-options${hoverReady ? "" : " no-hover"}`}
            onMouseMove={() => {
              if (!hoverReady) setHoverReady(true);
            }}
          >
            {question.options.map((option) => (
              <button
                key={`${question.id}:${option}`}
                type="button"
                className="btn btn-secondary option"
                onClick={() => choose(option)}
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!isLast) goTo(index + 1);
            }}
          >
            <div className="field filter-field">
              <label className="label" htmlFor="quiz-answer">
                Your answer
              </label>
              <input
                id="quiz-answer"
                className="input"
                value={given}
                onChange={(e) => setAnswer(question.id, e.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={question.type === "article" ? "der / die / das…" : "Type in German…"}
              />
            </div>
            {!isLast ? (
              <button type="submit" className="btn btn-secondary">
                Next question
              </button>
            ) : null}
          </form>
        )}
      </div>

      <div className="quiz-nav">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          Previous
        </button>

        {isLast ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void submit()}
            disabled={pending}
          >
            {pending ? "Submitting…" : "Submit quiz"}
          </button>
        ) : question.options ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => goTo(index + 1)}
          >
            Next
          </button>
        ) : null}
      </div>

      {isLast && answeredCount < total ? (
        <p className="hint quiz-hint">
          {total - answeredCount} {total - answeredCount === 1 ? "question" : "questions"} still
          unanswered — they will count as incorrect.
        </p>
      ) : null}
    </div>
  );
}