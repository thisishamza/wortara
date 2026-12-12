// ============================================================================
// Wortara — Vocabulary row types + validation
// Shared by the JSON parse/plan pipeline (src/lib/json/parse.ts,
// src/lib/import/plan.ts) that feeds scripts/seed-netzwerk.mjs, plus the unit
// tests. Pure functions, no external runtime dependencies (node:test).
// ============================================================================

/** One inflected form + its gloss, as shipped by JSON (Netzwerk) exports. */
export interface VocabularyVerbForm {
  form: string;
  meaning: string;
}

export interface VocabularyImportRow {
  lemma: string;
  meaning: string;
  translation: string;
  exampleSentence: string;
  exampleTranslation: string;
  pos: string;
  level: string;
  article: string;
  plural: string;
  /** Textbook chapter label ("Kapitel 1: Guten Tag!") — JSON + CSV imports. */
  chapter?: string;
  /** Principal parts / form glosses — JSON imports only. */
  verbForms?: VocabularyVerbForm[];
}

export interface ValidationIssue {
  rowNumber: number;
  field: string;
  message: string;
}

export interface VocabularyImportBatchInput {
  fileName: string;
  rows: VocabularyImportRow[];
}

export interface VocabularyImportBatchResult {
  valid: boolean;
  errors: ValidationIssue[];
  totalRows: number;
  successful: number;
  duplicates: string[];
}

const GERMAN_CHARACTERS = /[äöüßÄÖÜ]/;

/**
 * Validate a single vocabulary import row.
 * Requires lemma + meaning; optional fields may be empty.
 * German characters (ä, ö, ü, ß) are permitted.
 */
export function validateVocabularyRow(
  row: Partial<VocabularyImportRow>,
  rowNumber: number,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!row.lemma || row.lemma.trim().length === 0) {
    errors.push(`row ${rowNumber}: missing lemma`);
  }
  if (!row.meaning || row.meaning.trim().length === 0) {
    errors.push(`row ${rowNumber}: missing meaning`);
  }
  if (row.article && !["der", "die", "das"].includes(row.article)) {
    errors.push(`row ${rowNumber}: invalid article "${row.article}"`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Detect duplicate lemmas within an import batch.
 * The key mirrors the database uniqueness rule (chapter + lemma), so the same
 * word appearing in two different chapters of one textbook is not a duplicate.
 */
export function detectDuplicateKeys(
  rows: Pick<VocabularyImportRow, "lemma" | "chapter">[],
): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const row of rows) {
    const chapter = (row.chapter ?? "").trim();
    const key = `${chapter}::${row.lemma.trim().toLowerCase()}`;
    if (seen.has(key)) {
      duplicates.add(row.lemma.trim().toLowerCase());
    }
    seen.add(key);
  }

  return [...duplicates];
}

/**
 * Validate a full CSV import batch: row validity + duplicate detection.
 */
export function validateImportBatch(
  input: VocabularyImportBatchInput,
): VocabularyImportBatchResult {
  const errors: ValidationIssue[] = [];
  let successful = 0;

  input.rows.forEach((row, index) => {
    const rowNumber = index + 1;
    const result = validateVocabularyRow(row, rowNumber);
    if (result.valid) {
      successful += 1;
    } else {
      result.errors.forEach((message) => errors.push({ rowNumber, field: "lemma", message }));
    }
  });

  const duplicates = detectDuplicateKeys(input.rows);

  return {
    valid: errors.length === 0 && duplicates.length === 0,
    errors,
    totalRows: input.rows.length,
    successful,
    duplicates,
  };
}

/**
 * Check that German text contains supported umlauts / eszett.
 */
export function containsGermanCharacters(value: string): boolean {
  return GERMAN_CHARACTERS.test(value);
}
