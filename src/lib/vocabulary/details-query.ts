// ============================================================================
// Wortara — vocabulary details: published-content reads
// ----------------------------------------------------------------------------
// Server-side only helper shared by the detail page, the study runner and the
// daily session. Takes the caller's Supabase client so each action uses the
// client it already has (no extra auth round-trip).
//
// Details are optional enrichment: callers fall back to "no details" when the
// query fails, so the core vocabulary flow never breaks. RLS also limits
// signed-in readers to published rows; the filters below make that explicit.
// ============================================================================

import type { createClient } from "../supabase/server";
import {
  DETAIL_CONTENT_COLUMNS,
  detailFromRow,
  isDetailEmpty,
  type VocabularyDetailContent,
  type VocabularyDetailsContentRow,
} from "./details-schema";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export async function loadPublishedDetail(
  supabase: SupabaseClient,
  entryId: string,
): Promise<{ detail: VocabularyDetailContent | null; error?: string }> {
  const { data, error } = await supabase
    .from("vocabulary_details")
    .select(DETAIL_CONTENT_COLUMNS)
    .eq("vocabulary_entry_id", entryId)
    .eq("review_status", "published")
    .maybeSingle();

  if (error) return { detail: null, error: error.message };
  if (!data) return { detail: null };

  const detail = detailFromRow(data as VocabularyDetailsContentRow);
  return { detail: isDetailEmpty(detail) ? null : detail };
}

export async function loadPublishedDetails(
  supabase: SupabaseClient,
  entryIds: string[],
): Promise<{ details: Record<string, VocabularyDetailContent>; error?: string }> {
  const ids = Array.from(new Set(entryIds.filter(Boolean)));
  if (ids.length === 0) return { details: {} };

  const { data, error } = await supabase
    .from("vocabulary_details")
    .select(DETAIL_CONTENT_COLUMNS)
    .in("vocabulary_entry_id", ids)
    .eq("review_status", "published");

  if (error) return { details: {}, error: error.message };

  const details: Record<string, VocabularyDetailContent> = {};
  for (const row of (data ?? []) as VocabularyDetailsContentRow[]) {
    const detail = detailFromRow(row);
    if (!isDetailEmpty(detail)) details[row.vocabulary_entry_id] = detail;
  }
  return { details };
}
