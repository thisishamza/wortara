"use client";

// ============================================================================
// Wortara — Study session player
// ----------------------------------------------------------------------------
// One vocabulary card at a time, every detail on the card, and four recall
// ratings. Ratings are written through rateStudyWord (FSRS + mastery +
// daily activity) before the next card is shown, so closing the tab mid-run
// never loses progress.
// ============================================================================

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { rateStudyWord, type StudyMode, type StudyWord } from "../../lib/study/actions";
import { STUDY_RATINGS, type StudyRating } from "../../lib/study/ratings";
import { AudioPlayButton } from "../ui/audio-play-button";

interface StudyRunnerProps {
  words: StudyWord[];
  /** Human label for the scope, shown in the header. */
  scopeLabel: string;
  mode: StudyMode;
  /** Original query string — reused for "study again" / "hard words" links. */
  scopeQuery: string;
}

interface RatingRecord {
  wordId: string;
  rating: StudyRating;
}

export function StudyRunner({ words, scopeLabel, mode, scopeQuery }: StudyRunnerProps) {
  const router = useRouter();

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [records, setRecords] = useState<RatingRecord[]>([]);

  const total = words.length;
  const word = words[index];
  // Finished once the last card has been advanced past. Ratings advance
  // immediately, so there is no intermediate "next word" step to click.
  const finished = total > 0 && index >= total;

  const scopeParams = useMemo(() => new URLSearchParams(scopeQuery), [scopeQuery]);

  // Two restart URLs: the same scope again, and the same scope restricted to
  // the words flagged as hard to recall.
  const againQuery = scopeParams.toString();
  const hardParams = useMemo(() => {
    const params = new URLSearchParams(scopeQuery);
    params.set("mode", "hard");
    return params.toString();
  }, [scopeQuery]);

  const record = useCallback(
    (wordId: string, rating: StudyRating) => {
      setRecords((prev) => [...prev.filter((r) => r.wordId !== wordId), { wordId, rating }]);
    },
    [],
  );

  const advance = useCallback(() => {
    setRevealed(false);
    setError(null);
    setIndex((prev) => Math.min(prev + 1, total));
  }, [total]);

  const skip = useCallback(() => {
    advance();
  }, [advance]);

  const rate = useCallback(
    async (rating: StudyRating) => {
      if (!word || pending) return;
      setPending(true);
      setError(null);

      const result = await rateStudyWord({ entryId: word.id, rating });
      setPending(false);

      if (!result.ok) {
        setError(result.error ?? "Could not save your rating.");
        return;
      }

      // The rating is the whole interaction: record it and move straight on.
      record(word.id, rating);
      advance();
    },
    [word, pending, record, advance],
  );

  // ---------------- Summary ----------------
  if (finished) {
    const counts = STUDY_RATINGS.map((option) => ({
      ...option,
      count: records.filter((r) => r.rating === option.value).length,
    }));
    const recalled = counts
      .filter((c) => c.value !== "review")
      .reduce((sum, c) => sum + c.count, 0);

    return (
      <div className="surface stack session-complete">
        <h1>Study complete</h1>
        <p className="muted">
          {total} {total === 1 ? "card" : "cards"} studied in {scopeLabel}.
        </p>

        <div className="complete-metrics">
          <div className="complete-metric">
            <span className="complete-metric-value">{recalled}</span>
            <span className="complete-metric-label">Recalled</span>
          </div>
          <div className="complete-metric">
            <span className="complete-metric-value">
              {counts.find((c) => c.value === "hard")?.count ?? 0}
            </span>
            <span className="complete-metric-label">Hard to recall</span>
          </div>
          <div className="complete-metric">
            <span className="complete-metric-value">
              {counts.find((c) => c.value === "review")?.count ?? 0}
            </span>
            <span className="complete-metric-label">Needs review</span>
          </div>
        </div>

        <div className="rating-breakdown">
          {counts.map((option) => (
            <span key={option.value} className="rating-chip">
              <strong>{option.count}</strong> {option.label}
            </span>
          ))}
        </div>

        <p className="muted" style={{ fontSize: 13 }}>
          Next reviews are scheduled with FSRS — the words you flagged come back sooner.
        </p>

        <div className="complete-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => router.push(`/study/run?${againQuery}`)}
          >
            Study again
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.push(`/study/run?${hardParams}`)}
          >
            Practise hard words
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.push("/study")}
          >
            Change settings
          </button>
        </div>
      </div>
    );
  }

  if (!word) {
    return (
      <div className="surface stack">
        <div className="alert-error" role="alert">
          No words to study in this scope.
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => router.push("/study")}>
          Back to setup
        </button>
      </div>
    );
  }

  const percent = Math.round((index / total) * 100);

  return (
    <div className="stack session-shell">
      <h1 className="sr-only">Study session</h1>

      <div className="surface session-topbar">
        <div className="row">
          <span className={`badge ${mode === "hard" ? "badge-hard" : "badge-new"}`}>
            {mode === "hard" ? "Hard to recall" : "Study"}
          </span>
          <span className="muted scope-label">{scopeLabel}</span>
          <span className="session-counter">
            {index + 1} of {total} · {percent}%
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Study progress"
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
        <div className="study-word-stage">
          <div className="study-lemma-row">
            <h2 className="study-lemma" lang="de">
              {word.article ? <span className="detail-article">{word.article}</span> : null}
              {word.lemma}
            </h2>
            <AudioPlayButton
              src={word.audioUrl}
              fallbackText={word.lemma}
              label={`Listen to ${word.lemma}`}
            />
          </div>
          {word.plural ? (
            <p className="muted study-plural" lang="de">
              Plural: {word.plural}
            </p>
          ) : null}
          <div className="word-tags">
            {word.pos ? <span className="entry-pos">{word.pos}</span> : null}
            {word.level ? <span className="entry-level">{word.level}</span> : null}
          </div>
        </div>

        {!revealed ? (
          <div className="study-reveal-row">
            <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>
              Show answer
            </button>
            <button type="button" className="skip-link-btn" onClick={skip}>
              Skip for now
            </button>
          </div>
        ) : (
          <div className="stack">
            <div className="study-answer-panel stack">
              <div>
                <span className="meta-key">Meaning</span>
                <p className="study-meaning-text">{word.meaning}</p>
              </div>

              {/* Most entries carry the same gloss twice; only show a
                  translation when it adds something to the meaning. */}
              {word.translation &&
              word.translation.trim().toLowerCase() !== word.meaning.trim().toLowerCase() ? (
                <p className="muted">{word.translation}</p>
              ) : null}

              {word.exampleSentence ? (
                <div className="study-example-box">
                  <p className="example-quote" lang="de">
                    {word.exampleSentence}
                  </p>
                  {word.exampleTranslation ? (
                    <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                      {word.exampleTranslation}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="stack" style={{ gap: 10 }}>
              <p className="muted" style={{ fontSize: 13 }}>
                How well did you recall this word?
              </p>
              <div className="rating-row">
                {STUDY_RATINGS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`rating-btn rating-${option.fsrs.toLowerCase()}`}
                    disabled={pending}
                    onClick={() => void rate(option.value)}
                  >
                    <span className="rating-btn-label">{option.label}</span>
                    <span className="rating-btn-hint">{option.hint}</span>
                  </button>
                ))}
              </div>
              <div className="row card-actions">
                <button
                  type="button"
                  className="skip-link-btn"
                  onClick={skip}
                  disabled={pending}
                >
                  Skip for now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
