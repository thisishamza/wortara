"use server";

// ============================================================================
// Wortara — practice catalog (shared by Study and Quiz setup screens)
// ----------------------------------------------------------------------------
// Both features start from the same question: "which level / book / chapter
// do I want to practise?" The catalog is read-only shared content
// (books → chapters → vocabulary_entries), so it is fetched once per setup
// render and passed to the client form as props.
// ============================================================================

import { createClient } from "../supabase/server";
import { requireUserId } from "../auth/server";

export interface PracticeChapter {
  id: string;
  number: string | null;
  title: string;
  wordCount: number;
}

export interface PracticeBook {
  id: string;
  title: string;
  level: string | null;
  edition: string | null;
  wordCount: number;
  chapters: PracticeChapter[];
}

export interface PracticeLevel {
  value: string;
  label: string;
  wordCount: number;
}

export interface PracticeCatalog {
  levels: PracticeLevel[];
  books: PracticeBook[];
  /** Words with no book/chapter are only reachable with no scope filter. */
  totalWords: number;
}

/** CEFR levels offered in the scope picker (only those with words show a count). */
const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

export async function getPracticeCatalog(): Promise<{
  ok: boolean;
  error?: string;
  catalog?: PracticeCatalog;
}> {
  const auth = await requireUserId();
  if (auth.error) return { ok: false, error: auth.error };
  const supabase = await createClient();

  const [booksRes, totalRes, ...levelCounts] = await Promise.all([
    supabase
      .from("books")
      .select(
        "id, title, level, edition, chapters(id, number, title, vocabulary_entries(count))",
      )
      .order("title", { ascending: true }),
    supabase
      .from("vocabulary_entries")
      .select("id", { count: "exact", head: true }),
    ...LEVELS.map((level) =>
      supabase
        .from("vocabulary_entries")
        .select("id", { count: "exact", head: true })
        .eq("level", level),
    ),
  ]);

  if (booksRes.error) return { ok: false, error: booksRes.error.message };
  if (totalRes.error) return { ok: false, error: totalRes.error.message };
  for (const res of levelCounts) {
    if (res.error) return { ok: false, error: res.error.message };
  }

  interface ChapterRow {
    id: string;
    number: string | null;
    title: string;
    vocabulary_entries: { count: number }[] | null;
  }

  const books: PracticeBook[] = (booksRes.data ?? []).map((book) => {
    const chapters: PracticeChapter[] = ((book.chapters as ChapterRow[] | null) ?? [])
      .map((chapter) => ({
        id: chapter.id,
        number: chapter.number,
        title: chapter.title,
        wordCount: chapter.vocabulary_entries?.[0]?.count ?? 0,
      }))
      // Chapters are numbered as strings in the schema ("1", "2", … "10");
      // sort numerically when both sides parse, lexically otherwise.
      .sort((a, b) => {
        const na = a.number === null ? Number.NaN : Number(a.number);
        const nb = b.number === null ? Number.NaN : Number(b.number);
        if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
        return (a.number ?? a.title).localeCompare(b.number ?? b.title);
      });

    return {
      id: book.id,
      title: book.title,
      level: book.level,
      edition: book.edition,
      wordCount: chapters.reduce((sum, c) => sum + c.wordCount, 0),
      chapters,
    };
  });

  const levels: PracticeLevel[] = LEVELS.map((level, index) => ({
    value: level,
    label: level,
    wordCount: levelCounts[index]?.count ?? 0,
  })).filter((level) => level.wordCount > 0);

  return {
    ok: true,
    catalog: {
      levels,
      books,
      totalWords: totalRes.count ?? 0,
    },
  };
}
