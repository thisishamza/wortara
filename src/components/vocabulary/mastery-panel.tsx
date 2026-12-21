"use client";

// ============================================================================
// Wortara — M5 Vocabulary Mastery Indicators (Phase 5/7)
// Shows the four approved learning dimensions separately; overall is
// supplementary.
// ============================================================================

import { useEffect, useState } from "react";
import { getEntryMastery } from "../../lib/learning/actions";

interface MasteryState {
  scores: {
    recognition: number;
    activeRecall: number;
    articleKnowledge: number;
    contextualUsage: number;
  };
  overall: number;
  noun: boolean;
  hasArticle: boolean;
  hasExample: boolean;
  mastered: boolean;
  weak: boolean;
  sessionsSuccessful: number;
  consecutiveCorrect: number;
  nextDue: string | null;
  reviews: number;
}

// Fixed locale keeps SSR and client render identical (no hydration mismatch).
const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

function DimensionTile({ label, value }: { label: string; value: number }) {
  const rounded = Math.round(value);
  return (
    <div className="mastery-metric-card">
      <div className="mastery-metric-top">
        <span className="mastery-metric-label">{label}</span>
        <span className="mastery-metric-pct">{rounded}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} score`}
      >
        <div className="progress-fill" style={{ width: `${rounded}%` }} />
      </div>
    </div>
  );
}

export function MasteryPanel({ entryId }: { entryId: string }) {
  const [state, setState] = useState<MasteryState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const result = await getEntryMastery(entryId);
      if (result.ok && result.data) {
        setState(result.data);
      } else {
        setError(result.error ?? "Could not load mastery data.");
      }
    };
    void load();
  }, [entryId]);

  if (error) {
    return (
      <div className="alert-error" role="alert">
        {error}
      </div>
    );
  }
  if (!state) {
    return (
      <section className="surface" aria-label="Mastery">
        <p className="muted">Loading mastery…</p>
      </section>
    );
  }

  // Only show dimensions the word can actually exercise: a noun without a
  // stored article, or a word without an example sentence, is not penalised
  // for a score it can never raise (see the mastery gate).
  const tiles = [
    { label: "Recognition", value: state.scores.recognition },
    { label: "Active recall", value: state.scores.activeRecall },
    ...(state.noun && state.hasArticle
      ? [{ label: "Article knowledge", value: state.scores.articleKnowledge }]
      : []),
    ...(state.hasExample
      ? [{ label: "Contextual usage", value: state.scores.contextualUsage }]
      : []),
  ];

  const notStarted = state.reviews === 0;

  return (
    <section className="surface stack" aria-labelledby="mastery-panel-heading">
      <div className="row">
        <h2 id="mastery-panel-heading">Mastery</h2>
        <span
          className={`badge ${
            state.mastered
              ? "badge-mastered"
              : state.weak
                ? "badge-weak"
                : notStarted
                  ? ""
                  : "badge-learning"
          }`}
        >
          {state.mastered
            ? "Mastered"
            : state.weak
              ? "Weak"
              : notStarted
                ? "Not started"
                : "Learning"}
        </span>
      </div>

      <div
        className={`mastery-dimensions-grid ${
          tiles.length === 3 ? "is-standard-grid" : "is-noun-grid"
        }`}
      >
        {tiles.map((tile) => (
          <DimensionTile key={tile.label} label={tile.label} value={tile.value} />
        ))}
      </div>

      <div className="mastery-stats-bar">
        <div className="mastery-stat-chip">
          <span className="meta-key">Overall (supplementary)</span>
          <strong>{Math.round(state.overall)}%</strong>
        </div>
        <div className="mastery-stat-chip">
          <span className="meta-key">Reviews</span>
          <strong>{state.reviews}</strong>
        </div>
        <div className="mastery-stat-chip">
          <span className="meta-key">Successful sessions</span>
          <strong>{state.sessionsSuccessful}</strong>
        </div>
        <div className="mastery-stat-chip">
          <span className="meta-key">Streak</span>
          <strong>{state.consecutiveCorrect} in a row</strong>
        </div>
        {state.nextDue ? (
          <div className="mastery-stat-chip">
            <span className="meta-key">Next review</span>
            <strong>{dateFormatter.format(new Date(state.nextDue))}</strong>
          </div>
        ) : null}
      </div>

      {!state.mastered ? (
        <p className="muted" style={{ fontSize: 13 }}>
          Mastery builds through consistent recall across multiple study sessions.
        </p>
      ) : null}
    </section>
  );
}