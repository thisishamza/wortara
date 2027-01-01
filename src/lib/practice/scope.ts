// ============================================================================
// Wortara — shared scope helpers for Study and Quiz setup
// ----------------------------------------------------------------------------
// Both setup screens pick level → book → chapter from the same catalog.
// These pure helpers keep the visible book list, chapter options and
// "words in scope" count identical on both screens.
// ============================================================================

import type { PracticeBook, PracticeCatalog } from "./actions";

export interface ScopeSelection {
  level?: string;
  bookId?: string;
  chapterId?: string;
}

export function getVisibleBooks(catalog: PracticeCatalog, level: string): PracticeBook[] {
  return catalog.books.filter((book) => !level || book.level === level);
}

export function getSelectedBook(
  visibleBooks: PracticeBook[],
  bookId: string,
): PracticeBook | null {
  return visibleBooks.find((book) => book.id === bookId) ?? null;
}

export function getChapterOptions(
  selectedBook: PracticeBook | null,
): Array<{ value: string; label: string }> {
  return [
    { value: "", label: "All chapters" },
    ...(selectedBook?.chapters ?? []).map((chapter) => ({
      value: chapter.id,
      label: `${chapter.number ? `${chapter.number}. ` : ""}${chapter.title} (${chapter.wordCount})`,
    })),
  ];
}

export function getWordsInScope(
  catalog: PracticeCatalog,
  scope: ScopeSelection,
): number {
  const visibleBooks = getVisibleBooks(catalog, scope.level ?? "");
  const selectedBook = getSelectedBook(visibleBooks, scope.bookId ?? "");
  if (selectedBook) {
    if (scope.chapterId) {
      return selectedBook.chapters.find((c) => c.id === scope.chapterId)?.wordCount ?? 0;
    }
    return selectedBook.wordCount;
  }
  if (scope.level) {
    return catalog.levels.find((l) => l.value === scope.level)?.wordCount ?? catalog.totalWords;
  }
  return catalog.totalWords;
}
