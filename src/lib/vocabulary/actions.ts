"use server";

// ============================================================================
// Wortara — Vocabulary Server Actions (read-only)
// Vocabulary is shared content: every signed-in user reads the same rows and
// no client write is allowed (RLS grants SELECT only). Content is created and
// maintained server-side through scripts/seed-netzwerk.mjs and
// scripts/enrich-vocabulary.mjs, which use the service-role key.
// ============================================================================

import { createClient } from "../supabase/server";
import type { VocabularyEntry } from "../../types/database";

export interface ListVocabularyEntriesParams {
  level?: string;
  pos?: string;
  bookId?: string;
  chapterId?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function listVocabularyEntries(
  params: ListVocabularyEntriesParams,
): Promise<{ ok: boolean; error?: string; entries?: VocabularyEntry[]; count?: number }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required" };
  }

  let query = supabase
    .from("vocabulary_entries")
    // count: "exact" is required for the total-word count + pagination; without
    // it PostgREST returns count = null and the list shows no totals at all.
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(params.offset ?? 0, (params.offset ?? 0) + (params.limit ?? 20) - 1);

  if (params.level) {
    query = query.eq("level", params.level);
  }
  if (params.pos) {
    query = query.eq("pos", params.pos);
  }
  if (params.bookId) {
    query = query.eq("book_id", params.bookId);
  }
  if (params.chapterId) {
    query = query.eq("chapter_id", params.chapterId);
  }
  if (params.search) {
    // Strip characters that would break PostgREST's or() expression syntax
    // (comma closes a condition, parens/quotes delimit values).
    const term = params.search.trim().replace(/[",()]/g, "");
    if (term.length > 0) {
      // meaning holds the English gloss in this dataset, so search it too.
      query = query.or(
        `lemma.ilike.%${term}%,meaning.ilike.%${term}%,translation.ilike.%${term}%`,
      );
    }
  }

  const { data, error, count } = await query;

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, entries: (data ?? []) as VocabularyEntry[], count: count ?? 0 };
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
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required" };
  }

  const { data, error } = await supabase
    .from("vocabulary_entries")
    .select("*, books(title), chapters(title)")
    .eq("id", entryId)
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }
  const row = data as VocabularyEntryWithRefs;
  return {
    ok: true,
    entry: row,
    bookTitle: row.books?.title ?? null,
    chapterTitle: row.chapters?.title ?? null,
  };
}
