"use client";

// ============================================================================
// Wortara — Quiz player
// ----------------------------------------------------------------------------
// Answers one question at a time without feedback (a quiz measures, it does
// not teach), then submits the whole set in one call. Correctness is decided
// server-side against the stored question set — the browser only ever sends
// what the learner typed or picked.
// ============================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getQuizAttempt,
  submitQuiz,
  type PublicQuizQuestion,
  type QuizResult,
} from "../../lib/quiz/actions";
import { QUIZ_TYPE_LABELS } from "../../lib/quiz/generator";

interface QuizRunnerProps {
  attemptId: string;
}

export function QuizRunner({ attemptId }: QuizRunnerProps) {
  const router = useRouter();

  const [questions, setQuestions] = useState<PublicQuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);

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
    setResult(submitted.result);
  }, [attemptId, answers, pending]);

  // ---------------- Result ----------------
  if (result) {
    const percent = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
    const scopeLabel = [result.bookTitle, result.chapterTitle, result.level]
      .filter(Boolean)
      .join(" · ");

    return (
      <div className="stack quiz-shell">
        <div className="surface stack session-complete">
          <h1>Quiz complete</h1>
          <p className="muted">{scopeLabel || "All vocabulary"}</p>

          <div className="quiz-score">
            <span className="quiz-score-value">
              {result.correct}/{result.total}
            </span>
            <span className="muted">{percent}% correct</span>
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
        </div>

        <section className="surface stack" aria-labelledby="review-heading">
          <h2 id="review-heading">Review</h2>
          <ol className="quiz-review">
            {result.review.map((item) => (
              <li key={item.id} className={`quiz-review-item ${item.correct ? "is-correct" : "is-wrong"}`}>
                <div className="quiz-review-top">
                  <span className="quiz-review-mark" aria-hidden="true">
                    {item.correct ? "✓" : "✕"}
                  </span>
                  <span className="quiz-type-badge">{QUIZ_TYPE_LABELS[item.type]}</span>
                  <span className="sr-only">{item.correct ? "Correct" : "Incorrect"}</span>
                </div>
                <p className="quiz-review-prompt" lang={item.type === "en_de" ? "en" : "de"}>
                  {item.prompt}
                </p>
                {item.options ? (
                  <p className="muted quiz-review-line">
                    Options: {item.options.join(" · ")}
                  </p>
                ) : null}
                <p className="quiz-review-line">
                  Your answer:{" "}
                  <strong>{item.given.trim() || "— not answered —"}</strong>
                </p>
                {!item.correct ? (
                  <p className="quiz-review-line quiz-review-answer">
                    Correct answer: <strong>{item.answerDisplay}</strong>
                  </p>
                ) : null}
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
      <div className="surface stack">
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
      <div className="surface stack">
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
      window.setTimeout(() => setIndex((prev) => Math.min(prev + 1, total)), 260);
    }
  };

  return (
    <div className="stack quiz-shell">
      <h1 className="sr-only">Vocabulary quiz</h1>

      <div className="surface session-topbar">
        <div className="row">
          <span className="quiz-type-badge">{QUIZ_TYPE_LABELS[question.type]}</span>
          <span className="session-counter">
            Question {index + 1} of {total} · {answeredCount} answered
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Quiz progress"
        >
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="surface stack study-card">
        <h2 className="quiz-prompt" lang={question.type === "en_de" ? "en" : "de"}>
          {question.prompt}
        </h2>
        {question.context ? (
          <p className="muted quiz-context" lang={question.type === "de_en" ? "de" : "en"}>
            {question.context}
          </p>
        ) : null}

        {question.options ? (
          <div className="option-list quiz-options">
            {question.options.map((option) => (
              <button
                key={option}
                type="button"
                className={`btn btn-secondary option ${given === option ? "is-selected" : ""}`}
                aria-pressed={given === option}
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
              if (!isLast) setIndex((prev) => Math.min(prev + 1, total));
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
          onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
          disabled={index === 0}
        >
          Previous
        </button>

        {question.options && !isLast ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIndex((prev) => Math.min(total - 1, prev + 1))}
          >
            Skip
          </button>
        ) : null}

        {isLast ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void submit()}
            disabled={pending}
          >
            {pending ? "Submitting…" : "Submit quiz"}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIndex((prev) => Math.min(total - 1, prev + 1))}
          >
            Next
          </button>
        )}
      </div>

      {answeredCount < total ? (
        <p className="hint quiz-hint">
          {total - answeredCount} {total - answeredCount === 1 ? "question" : "questions"} still
          unanswered — they will count as incorrect.
        </p>
      ) : null}
    </div>
  );
}
