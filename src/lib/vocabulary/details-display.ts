// ============================================================================
// Wortara — vocabulary details display helpers
// ----------------------------------------------------------------------------
// Shared labels/formatting for the detail page and the study-card panels.
// ============================================================================

import type { NounCase, RelationType } from "./details-schema";

export const NOUN_CASE_LABELS: Record<NounCase, string> = {
  nominative: "Nominative",
  accusative: "Accusative",
  dative: "Dative",
  genitive: "Genitive",
};

export const RELATION_LABELS: Record<RelationType, string> = {
  synonym: "Synonym",
  antonym: "Antonym",
  word_family: "Word family",
  confusable: "Easy to confuse",
  related: "Related",
};

export function formatIpa(ipa: string): string {
  const trimmed = ipa.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("[")) return trimmed;
  return `/${trimmed}/`;
}
