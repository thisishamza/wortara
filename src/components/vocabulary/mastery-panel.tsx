"use client";

// ============================================================================
// Wortara — M5 Vocabulary Mastery Indicators (Phase 5/7)
// Slim summary card on the redesigned word detail page.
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
  noun: boolean;
  hasArticle: boolean;
  hasExample: boolean;
  mastered: boolean;
  weak: boolean;
  reviews: number;
}

const STATUS_CLASS: Record<string, string> = {
  Mastered: "is-mastered",
  Weak: "is-weak",
  Learning: "is-learning",
  "Not started": "is-new",
};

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
      <section className="rd-card rd-vdetail-mastery" aria-label="Mastery">
        <p className="rd-vdetail-mastery-text">Loading mastery…</p>
      </section>
    );
  }

  const status = state.mastered
    ? "Mastered"
    : state.weak
      ? "Weak"
      : state.reviews === 0
        ? "Not started"
        : "Learning";

  const summary = state.mastered
    ? "You know this word well. It will come back for occasional review."
    : state.weak
      ? "This word needs more practice. It comes back sooner in your rotation."
      : state.reviews === 0
        ? "You have not practised this word yet."
        : "This word is still in your learning rotation.";

  return (
    <section
      className="rd-card rd-vdetail-mastery"
      aria-labelledby="mastery-panel-heading"
    >
      <div className="rd-vdetail-mastery-main">
        <h2 id="mastery-panel-heading" className="rd-vdetail-mastery-title">
          Your mastery
        </h2>
        <p className="rd-vdetail-mastery-text">{summary}</p>
      </div>
      <span className={`rd-vdetail-status ${STATUS_CLASS[status]}`}>{status}</span>
    </section>
  );
}
