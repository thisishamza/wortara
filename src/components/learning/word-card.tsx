"use client";

// ============================================================================
// Wortara — shared vocabulary card
// ----------------------------------------------------------------------------
// Front (lemma, article, plural, audio) with a reveal step, then meaning,
// translation, example and a row of recall ratings. Used by the daily session
// (flashcard) and by the self-paced study runner.
// ============================================================================

import type { ReactNode } from "react";
import { AudioPlayButton } from "../ui/audio-play-button";
import type { VocabularyDetailContent } from "../../lib/vocabulary/details-schema";
import { VocabularyDetailsPanel } from "./vocabulary-details";

export interface WordCardWord {
  lemma: string;
  article: string | null;
  plural?: string | null;
  meaning: string;
  translation?: string | null;
  exampleSentence?: string | null;
  exampleTranslation?: string | null;
  audioUrl?: string | null;
  /** Optional published enrichment; hidden when absent. */
  detail?: VocabularyDetailContent | null;
}

export interface WordCardRating {
  key: string;
  label: string;
  hint: string;
  /** CSS suffix for rating-<tone>, e.g. "good" or "easy". */
  tone: string;
  onSelect: () => void;
}

interface WordCardProps {
  word: WordCardWord;
  revealed: boolean;
  onReveal: () => void;
  /** Extra badges under the lemma (study cards show part of speech / level). */
  tags?: ReactNode;
  /** Optional "skip" action, shown before and after reveal. */
  onSkip?: () => void;
  ratings: WordCardRating[];
  pending: boolean;
  ratingPrompt: string;
}

export function WordCard({
  word,
  revealed,
  onReveal,
  tags,
  onSkip,
  ratings,
  pending,
  ratingPrompt,
}: WordCardProps) {
  return (
    <div className="surface stack study-card">
      <div className="study-word-stage">
        <div className="study-lemma-row">
          <h2 className="study-lemma" lang="de">
            {word.article ? <span className="detail-article">{word.article}</span> : null}
            {word.lemma}
          </h2>
          <AudioPlayButton
            src={word.audioUrl ?? null}
            fallbackText={word.lemma}
            label={`Listen to ${word.lemma}`}
          />
        </div>
        {word.plural ? (
          <p className="muted study-plural" lang="de">
            Plural: {word.plural}
          </p>
        ) : null}
        {tags}
      </div>

      {!revealed ? (
        <div className="study-reveal-row">
          <button type="button" className="btn btn-primary" onClick={onReveal}>
            Show answer
          </button>
          {onSkip ? (
            <button type="button" className="skip-link-btn" onClick={onSkip}>
              Skip for now
            </button>
          ) : null}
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

          <VocabularyDetailsPanel detail={word.detail} className="vdetail-embedded" />

          <div className="stack" style={{ gap: 10 }}>
            <p className="muted" style={{ fontSize: 13 }}>
              {ratingPrompt}
            </p>
            <div className="rating-row">
              {ratings.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`rating-btn rating-${item.tone}`}
                  disabled={pending}
                  onClick={item.onSelect}
                >
                  <span className="rating-btn-label">{item.label}</span>
                  <span className="rating-btn-hint">{item.hint}</span>
                </button>
              ))}
            </div>
            {onSkip ? (
              <div className="row card-actions">
                <button
                  type="button"
                  className="skip-link-btn"
                  onClick={onSkip}
                  disabled={pending}
                >
                  Skip for now
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
