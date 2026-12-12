// ============================================================================
// Wortara — import planning (pure)
// Turns validated import rows + a file name into the book/chapter structure
// the vocabulary is stored under. Shared by the import server action and the
// standalone seed script (scripts/seed-netzwerk.mjs), so both create exactly
// the same structure. No runtime dependencies (testable via node:test).
// ============================================================================

import type { VocabularyImportRow } from "../csv/validate";

export interface PlannedChapter {
  /** Original label as it appears in the file, e.g. "Kapitel 1: Guten Tag!". */
  label: string;
  /** Stable identity for an already-existing chapter row (number + title). */
  key: string;
  number: string | null;
  title: string;
  level: string | null;
}

export interface ImportPlan {
  bookTitle: string;
  bookLevel: string | null;
  /** Provenance stored on every entry, e.g. "netzwerk-neu-a1.json". */
  source: string;
  chapters: PlannedChapter[];
}

/** "Kapitel 1: Guten Tag!" → { number: "1", title: "Guten Tag!" } */
const CHAPTER_LABEL = /^\s*(?:Kapitel\s*)?(\d+)\s*[:.\-–—]\s*(.+?)\s*$/i;

export function parseChapterLabel(label: string): { number: string | null; title: string } {
  const match = label.match(CHAPTER_LABEL);
  if (match) return { number: match[1], title: match[2] };
  return { number: null, title: label.trim() };
}

export function chapterKey(number: string | null, title: string): string {
  return `${number ?? ""}|${title.trim()}`;
}

/** "netzwerk-neu-a1.json" → "Netzwerk Neu A1" */
export function bookTitleFromFileName(fileName: string): string {
  const base = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!base) return "Imported vocabulary";

  return base
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Build the book/chapter structure for one import batch.
 * Chapters are ordered by their chapter number (falling back to first-seen
 * order for labels without one), so a shuffled export still produces a book
 * that reads like the textbook.
 */
export function planImport(
  rows: VocabularyImportRow[],
  fileName: string,
): ImportPlan {
  const chapters: PlannedChapter[] = [];
  const seen = new Set<string>();
  const levels = new Set<string>();

  for (const row of rows) {
    if (row.level) levels.add(row.level);

    const label = (row.chapter ?? "").trim();
    if (!label || seen.has(label)) continue;
    seen.add(label);

    const { number, title } = parseChapterLabel(label);
    chapters.push({
      label,
      key: chapterKey(number, title),
      number,
      title,
      level: row.level || null,
    });
  }

  chapters.sort((a, b) => {
    const left = a.number === null ? Number.POSITIVE_INFINITY : Number(a.number);
    const right = b.number === null ? Number.POSITIVE_INFINITY : Number(b.number);
    return left - right;
  });

  const distinctLevels = [...levels];

  return {
    bookTitle: bookTitleFromFileName(fileName),
    bookLevel: distinctLevels.length === 1 ? distinctLevels[0] : null,
    source: fileName,
    chapters,
  };
}
