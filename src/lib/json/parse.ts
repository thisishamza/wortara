// ============================================================================
// Wortara — JSON vocabulary import (Netzwerk "neu" export format)
// Pure functions, no runtime dependencies (testable via node:test).
//
// Why this exists: the CSV importer expects `lemma` + `meaning` columns, while
// the Netzwerk JSON export ships a different shape:
//
//   { word, level, chapter, lemma, article, plural, pos, verb_forms,
//     example, example_translation, breakdown, pairings,
//     memory_cue, meaning_in_language }
//
// Two quirks drive the mapping below:
//   * there is no `meaning` field — the English gloss lives in `memory_cue`
//     ("Schulzeit = school time"), so that is what the app's required
//     `meaning` column is filled from;
//   * `example_translation` is *not* a translation of `example` — for 2792 of
//     2805 entries it repeats the same word gloss, and for the rest it is
//     truncated noise. It is therefore only kept when it differs from the
//     gloss, so the app never displays a "translation" like "you" under
//     "Ordnen Sie zu.".
//
// Imports use an explicit `.ts` extension so the same module can be loaded by
// Next.js and by the standalone seed script (scripts/seed-netzwerk.mjs).
// ============================================================================

import { normalizeGerman } from "../csv/parse.ts";
import type { VocabularyImportRow, VocabularyVerbForm } from "../csv/validate";

export interface ParsedVocabularyJson {
  rows: VocabularyImportRow[];
  /** Field names present in the file — shown in the import preview. */
  fields: string[];
  /** Non-blocking observations about the file, surfaced in the preview. */
  notes: string[];
  error?: string;
}

const VALID_ARTICLE = /^(der|die|das)$/i;
const CONTAINER_KEYS = ["items", "vocabulary", "entries", "words", "data"];

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** True when the text starts like JSON rather than a CSV header row. */
export function looksLikeJsonVocabulary(text: string): boolean {
  const head = text.trimStart().slice(0, 1);
  return head === "[" || head === "{";
}

/**
 * English gloss for an entry.
 * `meaning`/`english` win when present; otherwise the `memory_cue` gloss after
 * "=" or "->", then the (equally gloss-like) `example_translation`, then the
 * quoted part of `meaning_in_language`.
 */
function extractGloss(item: Record<string, unknown>): string {
  const cue = asString(item.memory_cue) || asString(item.memoryCue);
  const separator = cue.search(/=|->/);
  if (separator !== -1) {
    const gloss = cue.slice(separator + (cue[separator] === "=" ? 1 : 2)).trim();
    if (gloss) return gloss;
  }

  const exampleTranslation =
    asString(item.example_translation) || asString(item.exampleTranslation);
  if (exampleTranslation) return exampleTranslation;
  if (cue) return cue;

  const inLanguage =
    asString(item.meaning_in_language) || asString(item.meaningInLanguage);
  const quoted = inLanguage.match(/['‘’"]([^'‘’"]+)['‘’"]/);
  return quoted ? quoted[1].trim() : "";
}

/** Normalize `verb_forms: [{ form, meaning }]`; ignores anything else. */
function normalizeVerbForms(value: unknown): VocabularyVerbForm[] {
  if (!Array.isArray(value)) return [];

  const forms: VocabularyVerbForm[] = [];
  for (const entry of value) {
    if (!isPlainObject(entry)) continue;
    const form = asString(entry.form) || asString(entry.word);
    if (!form) continue;
    forms.push({
      form,
      meaning: asString(entry.meaning) || asString(entry.translation),
    });
  }
  return forms;
}
/** Map one JSON object onto an import row; null when there is no lemma. */
export function normalizeJsonEntry(item: unknown): VocabularyImportRow | null {
  if (!isPlainObject(item)) return null;

  const rawLemma =
    asString(item.lemma) ||
    asString(item.word) ||
    asString(item.german) ||
    asString(item.headword);
  if (!rawLemma) return null;

  const normalized = normalizeGerman(rawLemma);

  // Only der/die/das are accepted by the database; composite articles
  // ("der/die Kranke") are dropped and reported as a note by the caller.
  const rawArticle = asString(item.article);
  const article = VALID_ARTICLE.test(rawArticle)
    ? rawArticle.toLowerCase()
    : normalized.article;

  const explicitMeaning =
    asString(item.meaning) || asString(item.english) || asString(item.translation);
  const meaning = explicitMeaning || extractGloss(item);
  const rawTranslation = asString(item.translation);
  const translation =
    explicitMeaning && rawTranslation && rawTranslation !== meaning
      ? rawTranslation
      : "";

  const example =
    asString(item.example) ||
    asString(item.example_sentence) ||
    asString(item.exampleSentence) ||
    asString(item.sentence);
  const exampleTranslationRaw =
    asString(item.example_translation) || asString(item.exampleTranslation);
  const exampleTranslation =
    example && exampleTranslationRaw && exampleTranslationRaw !== meaning
      ? exampleTranslationRaw
      : "";

  const chapter =
    asString(item.chapter) || asString(item.kapitel) || asString(item.section);

  const verbForms = normalizeVerbForms(item.verb_forms ?? item.verbForms);

  return {
    lemma: normalized.lemma,
    meaning,
    translation,
    exampleSentence: example,
    exampleTranslation,
    pos: asString(item.pos) || asString(item.partOfSpeech),
    level: asString(item.level),
    article,
    plural: asString(item.plural) || normalized.plural,
    ...(chapter ? { chapter } : {}),
    ...(verbForms.length > 0 ? { verbForms } : {}),
  };
}

/** Pull the array out of `{ items: [...] }` style wrappers. */
function findArray(parsed: unknown): unknown[] | null {
  if (Array.isArray(parsed)) return parsed;
  if (!isPlainObject(parsed)) return null;
  for (const key of CONTAINER_KEYS) {
    if (Array.isArray(parsed[key])) return parsed[key] as unknown[];
  }
  return null;
}

/** Parse a raw JSON file into vocabulary import rows. */
export function parseVocabularyJson(text: string): ParsedVocabularyJson {
  const trimmed = text.trim();
  if (!trimmed) {
    return { rows: [], fields: [], notes: [], error: "The file is empty." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      rows: [],
      fields: [],
      notes: [],
      error: "This file is not valid JSON.",
    };
  }

  const list = findArray(parsed);
  if (!list) {
    return {
      rows: [],
      fields: [],
      notes: [],
      error:
        'Expected a JSON array of vocabulary objects (or an object with an "items" array).',
    };
  }

  const rows: VocabularyImportRow[] = [];
  const fields = new Set<string>();
  const droppedArticles = new Set<string>();

  for (const item of list) {
    if (isPlainObject(item)) {
      for (const key of Object.keys(item)) fields.add(key);

      const rawArticle = asString(item.article);
      if (rawArticle && !VALID_ARTICLE.test(rawArticle)) {
        droppedArticles.add(rawArticle);
      }
    }

    const row = normalizeJsonEntry(item);
    if (row) rows.push(row);
  }

  if (rows.length === 0) {
    return {
      rows: [],
      fields: [...fields],
      notes: [],
      error:
        "No vocabulary objects found — every entry needs a `lemma` (or `word`) field.",
    };
  }

  const notes: string[] = [];
  if (droppedArticles.size > 0) {
    notes.push(
      `Combined articles (${[...droppedArticles].join(", ")}) cannot be stored — the database accepts only der/die/das, so those entries were imported without an article.`,
    );
  }

  return { rows, fields: [...fields], notes };
}
