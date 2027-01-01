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
import { WordCard } from "../learning/word-card";
import { SessionTopbar } from "../ui/session-topbar";
import { CompleteMetrics } from "../ui/complete-metrics";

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
    const countFor = (value: StudyRating) =>
      records.filter((r) => r.rating === value).length;
    const recalled = records.filter((r) => r.rating !== "review").length;

    return (
      <div className="surface stack session-complete">
        <span className="rd-complete-badge">Session complete</span>
        <h1 className="rd-complete-title">Good work. You showed up.</h1>
        <p className="rd-complete-sub">
          {total} {total === 1 ? "card" : "cards"} studied in {scopeLabel}
        </p>

        <CompleteMetrics
          metrics={[
            { value: recalled, label: "Recalled" },
            { value: countFor("easy"), label: "Easy" },
            { value: countFor("hard"), label: "Hard to recall" },
            { value: countFor("review"), label: "Needs review" },
          ]}
        />

        <p className="rd-complete-note">
          FSRS schedules your next reviews based on the ratings you gave each word.
        </p>

        <div className="complete-actions">
          <a className="btn btn-primary" href={`/study/run?${againQuery}`}>
            Study again
          </a>
          <a className="btn btn-secondary" href={`/study/run?${hardParams}`}>
            Practise hard words
          </a>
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

      <SessionTopbar
        left={
          <span className="session-topbar-left">
            <span className={`badge ${mode === "hard" ? "badge-hard" : "badge-new"}`}>
              {mode === "hard" ? "Hard to recall" : "Study"}
            </span>
            <span className="muted scope-label">{scopeLabel}</span>
          </span>
        }
        counter={`${index + 1} of ${total} · ${percent}%`}
        percent={percent}
        ariaLabel="Study progress"
      />

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <WordCard
        word={word}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        onSkip={advance}
        tags={
          <div className="word-tags">
            {word.pos ? <span className="entry-pos">{word.pos}</span> : null}
            {word.level ? <span className="entry-level">{word.level}</span> : null}
            {word.notDueYet ? (
              <span className="badge badge-hard">Not due yet</span>
            ) : null}
          </div>
        }
        ratings={STUDY_RATINGS.map((option) => ({
          key: option.value,
          label: option.label,
          hint: option.hint,
          tone: option.fsrs.toLowerCase(),
          onSelect: () => void rate(option.value),
        }))}
        pending={pending}
        ratingPrompt="How well did you recall this word?"
      />
    </div>
  );
}
