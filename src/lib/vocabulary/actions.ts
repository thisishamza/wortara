"use server";

// ============================================================================
// Wortara — Vocabulary Server Actions (read-only)
// Vocabulary is shared content: every signed-in user reads the same rows and
// no client write is allowed (RLS grants SELECT only). Content is created and
// maintained through the service-role key (RLS bypass), via the SQL in
// supabase/migrations/ and direct row updates.
// ============================================================================

import { createClient } from "../supabase/server";
import { requireUserId } from "../auth/server";
import { fetchAllRows } from "../supabase/paging";
import type { VocabularyEntry } from "../../types/database";
import { loadPublishedDetail } from "./details-query";
import type { VocabularyDetailContent } from "./details-schema";

export type VocabularyUserState = "mastered" | "weak" | "learning";

export interface ListVocabularyEntriesParams {
  level?: string;
  pos?: string;
  bookId?: string;
  chapterId?: string;
  search?: string;
  /** Filter by the learner's own state: weak, learning or mastered. */
  status?: VocabularyUserState;
  limit?: number;
  offset?: number;
}

interface UserProgressRow {
  vocabulary_entry_id: string;
  status: string;
  mastered: boolean;
  weak: boolean;
}

/** Map a progress row onto the list badge state (undefined = not started). */
function vocabularyUserState(
  row: Pick<UserProgressRow, "status" | "mastered" | "weak"> | undefined,
): VocabularyUserState | undefined {
  if (!row || row.status === "new") return undefined;
  if (row.mastered) return "mastered";
  if (row.weak) return "weak";
  return "learning";
}

// Supabase query builder (kept loose — the builder type is very large).
function applyEntryFilters(query: any, params: ListVocabularyEntriesParams): any {
  let q = query;
  if (params.level) q = q.eq("level", params.level);
  if (params.pos) q = q.eq("pos", params.pos);
  if (params.bookId) q = q.eq("book_id", params.bookId);
  if (params.chapterId) q = q.eq("chapter_id", params.chapterId);
  if (params.search) {
    // Strip characters that would break PostgREST's or() expression syntax
    // (comma closes a condition, parens/quotes delimit values).
    const term = params.search.trim().replace(/[",()]/g, "");
    if (term.length > 0) {
      // meaning holds the English gloss in this dataset, so search it too.
      q = q.or(
        `lemma.ilike.%${term}%,meaning.ilike.%${term}%,translation.ilike.%${term}%`,
      );
    }
  }
  return q;
}

export async function listVocabularyEntries(
  params: ListVocabularyEntriesParams,
): Promise<{
  ok: boolean;
  error?: string;
  entries?: VocabularyEntry[];
  count?: number;
  /** Per-entry state for the entries on this page (absent = not started). */
  states?: Record<string, VocabularyUserState>;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();
  const userId = auth.userId!;
  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;

  // Status filter: fetch only this learner's rows that match the state, then
  // keep the entries in scope that belong to them.
  if (params.status) {
    const progressRes = await fetchAllRows<UserProgressRow>((from, to) => {
      let query = supabase
        .from("user_vocabulary_progress")
        .select("vocabulary_entry_id, status, mastered, weak")
        .eq("user_id", userId)
        .neq("status", "new");
      if (params.status === "mastered") {
        query = query.eq("mastered", true);
      } else if (params.status === "weak") {
        query = query.eq("mastered", false).eq("weak", true);
      } else {
        query = query.eq("mastered", false).eq("weak", false);
      }
      return query.order("vocabulary_entry_id", { ascending: true }).range(from, to);
    });
    if (progressRes.error) return { ok: false, error: progressRes.error };
    const matchingIds = new Set(
      progressRes.rows
        .filter((row) => vocabularyUserState(row) === params.status)
        .map((row) => row.vocabulary_entry_id),
    );

    const entriesRes = await fetchAllRows<VocabularyEntry>((from, to) =>
      applyEntryFilters(
        supabase
          .from("vocabulary_entries")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(from, to),
        params,
      ),
    );
    if (entriesRes.error) return { ok: false, error: entriesRes.error };
    const filtered = entriesRes.rows.filter((entry) => matchingIds.has(entry.id));
    const states: Record<string, VocabularyUserState> = {};
    for (const entry of filtered) states[entry.id] = params.status;
    return {
      ok: true,
      entries: filtered.slice(offset, offset + limit),
      count: filtered.length,
      states,
    };
  }

  const query = applyEntryFilters(
    supabase
      .from("vocabulary_entries")
      // count: "exact" is required for the total-word count + pagination; without
      // it PostgREST returns count = null and the list shows no totals at all.
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1),
    params,
  );

  const { data, error, count } = await query;

  if (error) {
    return { ok: false, error: error.message };
  }

  const entries = (data ?? []) as VocabularyEntry[];
  const states: Record<string, VocabularyUserState> = {};
  if (entries.length > 0) {
    const { data: progressRows, error: progressError } = await supabase
      .from("user_vocabulary_progress")
      .select("vocabulary_entry_id, status, mastered, weak")
      .eq("user_id", userId)
      .in(
        "vocabulary_entry_id",
        entries.map((entry) => entry.id),
      );
    if (progressError) return { ok: false, error: progressError.message };
    for (const row of (progressRows ?? []) as UserProgressRow[]) {
      const state = vocabularyUserState(row);
      if (state) states[row.vocabulary_entry_id] = state;
    }
  }

  return { ok: true, entries, count: count ?? 0, states };
}

type VocabularyEntryWithRefs = VocabularyEntry & {
  books: { title: string } | null;
  chapters: { title: string } | null;
};

export async function getVocabularyEntry(entryId: string): Promise<{
  ok: boolean;
  error?: string;
  entry?: VocabularyEntry;
  bookTitle?: string | null;
  chapterTitle?: string | null;
  detail?: VocabularyDetailContent | null;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const [{ data, error }, detailResult] = await Promise.all([
    supabase
      .from("vocabulary_entries")
      .select("*, books(title), chapters(title)")
      .eq("id", entryId)
      .single(),
    loadPublishedDetail(supabase, entryId),
  ]);

  if (error) {
    return { ok: false, error: error.message };
  }
  const row = data as VocabularyEntryWithRefs;
  return {
    ok: true,
    entry: row,
    bookTitle: row.books?.title ?? null,
    chapterTitle: row.chapters?.title ?? null,
    // Details are optional enrichment: a failed lookup hides the panels only.
    detail: detailResult.detail,
  };
}
