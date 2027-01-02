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

function articleClass(article: string): string {
  const a = article.toLowerCase();
  if (a === "der") return "der";
  if (a === "die") return "die";
  if (a === "das") return "das";
  return "";
}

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
      <div className="flash-stage">
        <div className="flash-word" lang="de">
          {word.article ? (
            <span className={`art ${articleClass(word.article)}`}>{word.article}</span>
          ) : null}
          {word.lemma}
        </div>
        {word.plural ? (
          <p className="flash-plural" lang="de">
            Plural: {word.plural}
          </p>
        ) : null}
        {tags}
        {word.audioUrl ? (
        <AudioPlayButton
          src={word.audioUrl}
          fallbackText={word.lemma}
          label={`Listen to ${word.lemma}`}
        />
      ) : null}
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
          <div className="answer-panel stack">
            <div className="answer-box">
              <span className="meta-key">Meaning</span>
              <p className="answer-meaning">{word.meaning}</p>
              {/* Most entries carry the same gloss twice; only show a
                  translation when it adds something to the meaning. */}
              {word.translation &&
              word.translation.trim().toLowerCase() !== word.meaning.trim().toLowerCase() ? (
                <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                  {word.translation}
                </p>
              ) : null}
              {word.exampleSentence ? (
                <div className="example-box">
                  <p className="de" lang="de">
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
                  className={`rating ${item.tone}`}
                  disabled={pending}
                  onClick={item.onSelect}
                >
                  <b>{item.label}</b>
                  <span>{item.hint}</span>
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
