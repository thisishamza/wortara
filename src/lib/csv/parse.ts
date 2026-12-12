// ============================================================================
// Wortara — CSV parsing + header mapping for vocabulary imports.
// Pure functions (no runtime deps) so they are testable via node:test.
//
// Why this exists: the previous implementation split raw lines on "," which
// (a) broke quoted fields containing commas (`"die Autobahn, -en"`) and
// (b) only understood `lemma`/`meaning` headers, so textbook exports using
// `German`/`English` produced 206/206 empty rows and the import never ran.
// ============================================================================

import type { VocabularyImportRow } from "./validate";

/** Split CSV text into a matrix of cells (RFC 4180: quotes, escapes, CRLF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  // Strip a UTF-8 BOM so the first header is not "\uFEFFchapter".
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];

    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char === "\r") {
      // handled by the following \n; a lone \r is a line break too
      if (source[i + 1] === "\n") continue;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

/** Normalize a header for matching: lowercase, drop spaces/underscores/hyphens, strip BOM. */
function normalizeHeader(header: string): string {
  return header.replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[\s_-]+/g, "");
}

/**
 * Header → row-field aliases. Matching is normalized, so
 * "German Word", "german_word" and "GERMANWORD" all resolve.
 * Optional row fields (chapter, verbForms) are only mapped when the file
 * actually carries them — verbForms has no CSV header equivalent.
 */
const HEADER_ALIASES: Partial<Record<keyof VocabularyImportRow, string[]>> = {
  lemma: ["lemma", "german", "germanword", "word", "wort", "deutsch", "headword"],
  meaning: ["meaning", "english", "englishmeaning", "bedeutung", "definition", "gloss"],
  translation: ["translation", "uebersetzung", "übersetzung", "englisch"],
  exampleSentence: ["examplesentence", "example", "germanexample", "beispiel", "sentence"],
  exampleTranslation: ["exampletranslation", "exampleenglish", "examplemeaning"],
  pos: ["pos", "partofspeech", "wortart", "grammar"],
  level: ["level", "cefr", "difficulty"],
  article: ["article", "artikel"],
  plural: ["plural", "pluralform"],
  chapter: ["chapter", "kapitel", "section", "unit"],
};

/** Resolve a parsed header row into a column index map (absent fields are undefined). */
export function resolveColumns(headers: string[]): Partial<Record<keyof VocabularyImportRow, number>> {
  const columns: Partial<Record<keyof VocabularyImportRow, number>> = {};
  const normalized = headers.map(normalizeHeader);

  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    if (!aliases) continue;
    for (const alias of aliases) {
      const index = normalized.indexOf(alias);
      if (index !== -1) {
        columns[field as keyof VocabularyImportRow] = index;
        break;
      }
    }
  }
  return columns;
}

const ARTICLE_PREFIX = /^(der|die|das)\s+/i;
// Plural markers such as ", -en", ", -e", ", -er", ", -"
const PLURAL_MARKER = /,\s*(-{1,2}\S*)\s*$/;

/**
 * Normalize a German textbook lemma:
 *  - drop syllable/stress markers ("zusammen|gehören" → "zusammengehören")
 *  - lift a leading article into `article` ("die Autobahn" → article "die")
 *  - lift a trailing plural marker into `plural` ("die Autobahn, -en" → "-en")
 */
export function normalizeGerman(raw: string): { lemma: string; article: string; plural: string } {
  let lemma = raw.replace(/\|/g, "").replace(/\s+/g, " ").trim();
  let article = "";
  let plural = "";

  const articleMatch = lemma.match(ARTICLE_PREFIX);
  if (articleMatch) {
    article = articleMatch[1].toLowerCase();
    lemma = lemma.slice(articleMatch[0].length).trim();
  }

  const pluralMatch = lemma.match(PLURAL_MARKER);
  if (pluralMatch) {
    plural = pluralMatch[1].trim();
    lemma = lemma.slice(0, pluralMatch.index).trim();
  }

  return { lemma, article, plural };
}

/** Map a matrix of CSV cells (first row = headers) onto vocabulary import rows. */
export function mapRowsToVocabulary(matrix: string[][]): VocabularyImportRow[] {
  if (matrix.length < 2) return [];

  const headers = matrix[0];
  const columns = resolveColumns(headers);
  const rows: VocabularyImportRow[] = [];

  for (const cells of matrix.slice(1)) {
    const read = (field: keyof VocabularyImportRow): string => {
      const index = columns[field];
      if (index === undefined) return "";
      return (cells[index] ?? "").trim();
    };

    const german = read("lemma");
    const normalized = normalizeGerman(german);
    const chapter = read("chapter");

    rows.push({
      lemma: normalized.lemma,
      meaning: read("meaning"),
      translation: read("translation"),
      exampleSentence: read("exampleSentence"),
      exampleTranslation: read("exampleTranslation"),
      pos: read("pos"),
      level: read("level"),
      article: read("article") || normalized.article,
      plural: read("plural") || normalized.plural,
      ...(chapter ? { chapter } : {}),
    });
  }

  return rows;
}

export interface ParsedVocabularyCsv {
  rows: VocabularyImportRow[];
  headers: string[];
  /** Human-readable parse failure, if the file could not be read as CSV. */
  error?: string;
}

/** Parse raw CSV text into vocabulary import rows. */
export function parseVocabularyCsv(text: string): ParsedVocabularyCsv {
  const matrix = parseCsv(text);

  if (matrix.length === 0) {
    return { rows: [], headers: [], error: "The file is empty." };
  }

  const headers = matrix[0].map((h) => h.trim());
  const columns = resolveColumns(headers);

  if (columns.lemma === undefined && columns.meaning === undefined) {
    return {
      rows: [],
      headers,
      error: `No recognizable columns found. Expected headers such as "German" + "English" or "lemma" + "meaning" (got: ${headers.join(", ")}).`,
    };
  }

  return { rows: mapRowsToVocabulary(matrix), headers };
}
