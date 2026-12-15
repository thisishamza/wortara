"use client";

// ============================================================================
// Wortara — M5 Session Player (Phase 7)
// Flashcard / recognition / active recall / article / sentence / audio
// with immediate feedback and FSRS submission.
// ============================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getSession,
  loadExercise,
  submitAnswer,
  type ExercisePayload,
} from "../../lib/learning/actions";
import type { FSRSRatingName } from "../../lib/learning/types";
import { AudioPlayButton } from "../ui/audio-play-button";

interface SessionItemView {
  id: string;
  exerciseType: string;
  itemKind: "new" | "review" | "forgotten";
  position: number;
  answered: boolean;
  correct: boolean | null;
  lemma: string;
  article: string | null;
  meaning: string;
}

interface SessionView {
  id: string;
  status: "active" | "completed";
  totalItems: number;
  answeredItems: number;
  newPlanned: number;
  reviewsPlanned: number;
  items: SessionItemView[];
}

interface Feedback {
  correct: boolean;
  correctAnswer: string | null;
  explanation?: string;
}

const RATING_ITEMS: { rating: FSRSRatingName; label: string; hint: string }[] = [
  { rating: "Again", label: "Again", hint: "Forgot" },
  { rating: "Hard", label: "Hard", hint: "Effort" },
  { rating: "Good", label: "Good", hint: "Recalled" },
  { rating: "Easy", label: "Easy", hint: "Instant" },
];

export function SessionPlayer({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [session, setSession] = useState<SessionView | null>(null);
  const [exercise, setExercise] = useState<ExercisePayload | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    setIsDesktop(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const loadSession = useCallback(async () => {
    const result = await getSession(sessionId);
    if (!result.ok || !result.session) {
      setError(result.error ?? "Could not load session.");
      return;
    }
    setSession(result.session);
    return result.session;
  }, [sessionId]);

  const loadNextItem = useCallback(
    async (current?: SessionView) => {
      const s = current ?? (await loadSession());
      if (!s) return;
      if (s.status === "completed") {
        setExercise(null);
        return;
      }
      const next = s.items.find((i) => !i.answered);
      if (!next) {
        setExercise(null);
        return;
      }
      const result = await loadExercise(next.id);
      if (!result.ok || !result.exercise) {
        setError(result.error ?? "Could not load exercise.");
        return;
      }
      setExercise(result.exercise);
      setRevealed(false);
      setAnswer("");
      setFeedback(null);
      setError(null);
    },
    [loadSession],
  );

  useEffect(() => {
    void loadNextItem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const submit = useCallback(
    async (givenAnswer?: string, selfRating?: FSRSRatingName) => {
      if (!exercise || feedback || pending) return;
      setPending(true);
      const result = await submitAnswer({
        itemId: exercise.itemId,
        answer: givenAnswer,
        selfRating,
      });
      if (!result.ok) {
        setPending(false);
        // A duplicate submit (double click, retry after a partial failure) is
        // already stored — move on instead of trapping the learner on it.
        if (result.alreadyAnswered) {
          void loadNextItem();
          return;
        }
        setError(result.error ?? "Could not save your answer.");
        return;
      }

      const updatedSession = session
        ? {
            ...session,
            answeredItems: session.answeredItems + 1,
            items: session.items.map((i) =>
              i.id === exercise.itemId
                ? { ...i, answered: true, correct: result.correct ?? false }
                : i,
            ),
          }
        : null;
      if (updatedSession) setSession(updatedSession);

      // A flashcard rating is the whole interaction: there is no answer to
      // review, so move straight to the next card (or the summary) instead of
      // showing a "Next word" button.
      if (exercise.exerciseType === "flashcard") {
        setFeedback(null);
        await loadNextItem(updatedSession ?? undefined);
        setPending(false);
        return;
      }

      setPending(false);
      setFeedback({
        correct: result.correct ?? false,
        correctAnswer: result.correctAnswer ?? null,
        explanation: result.explanation,
      });
    },
    [exercise, feedback, pending, session, loadNextItem],
  );

  const next = useCallback(() => {
    // The last answer's feedback stays up until it is dismissed. Dismissing it
    // completes the run immediately; loading the next exercise here would
    // flash the old card while the summary is already due.
    if (session && session.totalItems > 0 && session.answeredItems >= session.totalItems) {
      setFeedback(null);
      return;
    }
    void loadNextItem();
  }, [session, loadNextItem]);

  const progress = useMemo(() => {
    if (!session) return { done: 0, total: 0, percent: 0 };
    const done = session.answeredItems;
    const total = session.totalItems;
    return { done, total, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [session]);

  if (!session) {
    if (error) {
      return (
        <div className="surface stack">
          <div className="alert-error" role="alert">
            {error}
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.push("/dashboard")}
          >
            Back to dashboard
          </button>
        </div>
      );
    }

    return (
      <div className="surface stack">
        <p className="muted">Loading session…</p>
      </div>
    );
  }

  // A session is only complete when nothing is left to answer. While the next
  // exercise is still loading, `exercise` is null — rendering the completion
  // screen then made a freshly resumed session look finished at 0 of 10.
  const allAnswered =
    session.totalItems > 0 && session.answeredItems >= session.totalItems;

  // ---- Session complete ----
  // Keep the last answer's feedback on screen until it is dismissed: the
  // learner must see whether the final word was right before the summary.
  if ((session.status === "completed" || allAnswered) && !feedback) {
    const correctCount = session.items.filter((i) => i.correct === true).length;
    const incorrectCount = Math.max(0, session.answeredItems - correctCount);

    return (
      <div className="surface stack session-complete">
        <h1 className="sr-only">Practice session</h1>
        <div className="stack" style={{ gap: 6 }}>
          <h2>Session complete</h2>
          <p className="muted">
            You completed {session.answeredItems} of {session.totalItems} items.
          </p>
        </div>

        <div className="complete-metrics">
          <div className="complete-metric">
            <span className="complete-metric-value">{correctCount}</span>
            <span className="complete-metric-label">Correct</span>
          </div>
          <div className="complete-metric">
            <span className="complete-metric-value">{incorrectCount}</span>
            <span className="complete-metric-label">Incorrect</span>
          </div>
          <div className="complete-metric">
            <span className="complete-metric-value">{session.answeredItems}</span>
            <span className="complete-metric-label">Reviewed</span>
          </div>
        </div>

        <p className="muted" style={{ fontSize: 13 }}>
          Your next review intervals are scheduled automatically with FSRS.
        </p>

        <div className="complete-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => router.push("/dashboard")}
          >
            Back to dashboard
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.push("/progress")}
          >
            View progress
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="surface stack">
        <div className="alert-error" role="alert">
          {error}
        </div>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => void loadNextItem()}>
            Try again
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
    );
  }

  if (!exercise) {
    return (
      <div className="surface stack">
        <p className="muted">Loading the next item…</p>
      </div>
    );
  }

  const entry = exercise.entry;
  const kindBadge =
    exercise.itemKind === "new"
      ? "New"
      : exercise.itemKind === "forgotten"
        ? "Recovering"
        : "Review";

  return (
    <div className="stack session-shell">
      <h1 className="sr-only">Practice session</h1>

      <div className="surface session-topbar">
        <div className="row">
          <span className={`badge badge-${exercise.itemKind}`}>{kindBadge}</span>
          <span className="session-counter">
            {progress.done} of {progress.total} · {progress.percent}%
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
        </div>
      </div>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      {/* ---------------- Flashcard ---------------- */}
      {exercise.exerciseType === "flashcard" && (
        <div className="surface stack study-card">
          <div className="study-word-stage">
            <div className="study-lemma-row">
              <h2 className="study-lemma" lang="de">
                {entry.article ? <span className="detail-article">{entry.article}</span> : null}
                {entry.lemma}
              </h2>
              <AudioPlayButton
                src={entry.audioUrl}
                fallbackText={entry.lemma}
                label={`Listen to ${entry.lemma}`}
              />
            </div>
            {entry.plural ? (
              <p className="muted study-plural" lang="de">
                Plural: {entry.plural}
              </p>
            ) : null}
          </div>

          {!revealed ? (
            <div className="study-reveal-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRevealed(true)}
              >
                Show answer
              </button>
            </div>
          ) : (
            <div className="stack">
              <div className="study-answer-panel stack">
                <div>
                  <span className="meta-key">Meaning</span>
                  <p className="study-meaning-text">{entry.meaning}</p>
                </div>

                {entry.translation &&
                entry.translation.trim().toLowerCase() !== entry.meaning.trim().toLowerCase() ? (
                  <p className="muted">{entry.translation}</p>
                ) : null}

                {entry.exampleSentence ? (
                  <div className="study-example-box">
                    <p className="example-quote" lang="de">
                      {entry.exampleSentence}
                    </p>
                    {entry.exampleTranslation ? (
                      <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                        {entry.exampleTranslation}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="stack" style={{ gap: 10 }}>
                <p className="muted" style={{ fontSize: 13 }}>
                  {pending ? "Saving your rating…" : "How well did you recall this word?"}
                </p>
                <div className="rating-row">
                  {RATING_ITEMS.map((item) => (
                    <button
                      key={item.rating}
                      type="button"
                      className={`rating-btn rating-${item.rating.toLowerCase()}`}
                      disabled={pending}
                      onClick={() => void submit(undefined, item.rating)}
                    >
                      <span className="rating-btn-label">{item.label}</span>
                      <span className="rating-btn-hint">{item.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- Multiple choice (recognition / audio) ---------------- */}
      {(exercise.exerciseType === "recognition" || exercise.exerciseType === "audio") && (
        <div className="surface stack study-card">
          {exercise.exerciseType === "audio" ? (
            <div className="stack">
              <AudioPlayButton
                src={entry.audioUrl}
                fallbackText={entry.lemma}
                label={`Listen to ${entry.lemma}`}
                variant="pill"
              />
              <p className="hint">Listen and choose the matching word or meaning.</p>
            </div>
          ) : null}

          <h2>{exercise.prompt}</h2>

          {!feedback ? (
            <div className="option-list">
              {(exercise.options ?? []).map((option) => (
                <button
                  key={option}
                  type="button"
                  className="btn btn-secondary option"
                  disabled={pending}
                  onClick={() => void submit(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* ---------------- Active recall ---------------- */}
      {exercise.exerciseType === "active_recall" && (
        <div className="surface stack study-card">
          <h2>{exercise.prompt}</h2>
          {!feedback ? (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(answer);
              }}
            >
              <div className="field filter-field">
                <label className="label" htmlFor="recall-input">
                  Your answer
                </label>
                <input
                  id="recall-input"
                  className="input"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  autoFocus={isDesktop}
                  placeholder="Type German word…"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={pending || answer.trim().length === 0}
              >
                Check answer
              </button>
            </form>
          ) : null}
        </div>
      )}

      {/* ---------------- Article exercise ---------------- */}
      {exercise.exerciseType === "article" && (
        <div className="surface stack study-card">
          <h2>Choose the article</h2>
          <p className="sentence-prompt" lang="de">
            {exercise.prompt}
          </p>
          <p className="muted" style={{ fontSize: 14 }}>
            {exercise.entry.meaning}
          </p>
          {!feedback ? (
            <div className="option-list article-options">
              {["der", "die", "das"].map((option) => (
                <button
                  key={option}
                  type="button"
                  className="btn btn-secondary option"
                  disabled={pending}
                  onClick={() => void submit(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* ---------------- Sentence fill-in ---------------- */}
      {exercise.exerciseType === "sentence" && (
        <div className="surface stack study-card">
          <h2>{exercise.prompt}</h2>
          {exercise.maskedSentence ? (
            <>
              <p className="sentence-prompt" lang="de">
                {exercise.maskedSentence}
              </p>
              {/* A blank like "Ich esse ein _____." is ambiguous without the
                  English gloss, so always show which word is expected. */}
              <p className="muted" style={{ fontSize: 14 }}>
                German for <strong>{exercise.entry.meaning}</strong>
                {exercise.entry.exampleTranslation ? (
                  <> · {exercise.entry.exampleTranslation}</>
                ) : null}
              </p>
            </>
          ) : null}
          {!feedback ? (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(answer);
              }}
            >
              <div className="field filter-field">
                <label className="label" htmlFor="sentence-input">
                  Missing word
                </label>
                <input
                  id="sentence-input"
                  className="input"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  autoFocus={isDesktop}
                  placeholder="Type missing word…"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={pending || answer.trim().length === 0}
              >
                Check answer
              </button>
            </form>
          ) : null}
        </div>
      )}

      {/* ---------------- Feedback (for typed / choice exercises) ---------------- */}
      {feedback && exercise.exerciseType !== "flashcard" ? (
        <div
          className={`surface stack feedback ${
            feedback.correct ? "feedback-correct" : "feedback-incorrect"
          }`}
        >
          <h3>{feedback.correct ? "Correct" : "Not quite"}</h3>
          {feedback.correctAnswer ? (
            <p>
              Answer: <strong>{feedback.correctAnswer}</strong>
            </p>
          ) : null}
          {feedback.explanation ? <p className="muted">{feedback.explanation}</p> : null}
          <button
            type="button"
            className="btn btn-primary"
            onClick={next}
            autoFocus={isDesktop}
          >
            {progress.done >= progress.total ? "Finish session" : "Next"}
          </button>
        </div>
      ) : null}
    </div>
  );
}