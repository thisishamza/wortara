// ============================================================================
// Wortara — vocabulary details: content types, validation and read helpers
// ----------------------------------------------------------------------------
// Pure module (no server imports) so it can be used by the import script, the
// server query layer, unit tests and UI components alike.
//
// Import files use snake_case keys that match the database columns. The UI
// model uses camelCase. Every JSONB field is normalized on read, so malformed
// rows cannot break a card.
// ============================================================================

import type { VocabularyDetail } from "../../types/database";

export type DetailReviewStatus = "draft" | "reviewed" | "published";

export const DETAIL_REVIEW_STATUSES: readonly DetailReviewStatus[] = [
  "draft",
  "reviewed",
  "published",
];

// ---------------------------------------------------------------------------
// Content structures
// ---------------------------------------------------------------------------

export interface WordBreakdownPart {
  part: string;
  meaning: string;
  note?: string;
}

export interface CommonPairing {
  phrase: string;
  translation: string;
  example?: string;
}

export const RELATION_TYPES = [
  "synonym",
  "antonym",
  "word_family",
  "confusable",
  "related",
] as const;
export type RelationType = (typeof RELATION_TYPES)[number];

export interface RelationItem {
  type: RelationType;
  lemma: string;
  note?: string;
}

export interface SourceRef {
  label: string;
  url?: string;
  note?: string;
}

export const VERB_PERSONS = [
  "ich",
  "du",
  "er/sie/es",
  "wir",
  "ihr",
  "sie/Sie",
] as const;
export type VerbPerson = (typeof VERB_PERSONS)[number];
export type VerbPersonForms = Record<VerbPerson, string>;

export interface VerbGovernment {
  pattern: string;
  example?: string;
}

export interface VerbImperative {
  singular?: string;
  plural?: string;
  polite?: string;
}

export interface VerbFormsDetail {
  participle: string;
  auxiliary: string;
  present: VerbPersonForms;
  simplePast: VerbPersonForms;
  presentPerfect: VerbPersonForms;
  imperative?: VerbImperative;
  separablePrefix?: string;
  government?: VerbGovernment[];
}

export const NOUN_CASES = [
  "nominative",
  "accusative",
  "dative",
  "genitive",
] as const;
export type NounCase = (typeof NOUN_CASES)[number];

export interface NounFormsDetail {
  gender: "der" | "die" | "das";
  plural: string;
  cases: Record<NounCase, string>;
  weakNoun?: boolean;
  note?: string;
}

export interface AdjectiveFormsDetail {
  comparative: string | null;
  superlative: string | null;
  predicative?: string | null;
  note?: string;
}

/** Content fields in the shape the app renders. */
export interface VocabularyDetailContent {
  whereYouSee: string | null;
  breakdown: WordBreakdownPart[];
  memoryTrick: string | null;
  commonPairings: CommonPairing[];
  verbForms: VerbFormsDetail | null;
  nounForms: NounFormsDetail | null;
  adjectiveForms: AdjectiveFormsDetail | null;
  ipa: string | null;
  usageNote: string | null;
  relations: RelationItem[];
  sources: SourceRef[];
}

// ---------------------------------------------------------------------------
// Database row
// ---------------------------------------------------------------------------

/** Columns the app reads for rendering. */
export const DETAIL_CONTENT_COLUMNS =
  "vocabulary_entry_id, where_you_see, breakdown, memory_trick, common_pairings, verb_forms, noun_forms, adjective_forms, ipa, usage_note, relations, sources" as const;

export type VocabularyDetailsContentRow = Pick<
  VocabularyDetail,
  | "vocabulary_entry_id"
  | "where_you_see"
  | "breakdown"
  | "memory_trick"
  | "common_pairings"
  | "verb_forms"
  | "noun_forms"
  | "adjective_forms"
  | "ipa"
  | "usage_note"
  | "relations"
  | "sources"
>;

export function emptyDetailContent(): VocabularyDetailContent {
  return {
    whereYouSee: null,
    breakdown: [],
    memoryTrick: null,
    commonPairings: [],
    verbForms: null,
    nounForms: null,
    adjectiveForms: null,
    ipa: null,
    usageNote: null,
    relations: [],
    sources: [],
  };
}

export function isDetailEmpty(detail: VocabularyDetailContent | null | undefined): boolean {
  if (!detail) return true;
  return (
    !detail.whereYouSee &&
    detail.breakdown.length === 0 &&
    !detail.memoryTrick &&
    detail.commonPairings.length === 0 &&
    !detail.verbForms &&
    !detail.nounForms &&
    !detail.adjectiveForms &&
    !detail.ipa &&
    !detail.usageNote &&
    detail.relations.length === 0 &&
    detail.sources.length === 0
  );
}

// ---------------------------------------------------------------------------
// Small type guards and string helpers
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Strict validation (import pipeline)
// ---------------------------------------------------------------------------

export interface ValidatedDetailContent extends VocabularyDetailContent {
  contentKey: string | null;
}

export type DetailValidationResult =
  | { ok: true; value: ValidatedDetailContent }
  | { ok: false; errors: string[] };

const IMPORT_KEYS = new Set([
  "entryId",
  "lemma",
  "level",
  "where_you_see",
  "breakdown",
  "memory_trick",
  "common_pairings",
  "verb_forms",
  "noun_forms",
  "adjective_forms",
  "ipa",
  "usage_note",
  "relations",
  "sources",
  "content_key",
]);

/**
 * Validate one import item and return normalized content.
 * Unknown keys and incomplete structures are errors: the import script must
 * never write half-checked content into the database.
 */
export function validateDetailItem(raw: unknown): DetailValidationResult {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return { ok: false, errors: ["Item must be an object."] };
  }

  for (const key of Object.keys(raw)) {
    if (!IMPORT_KEYS.has(key)) {
      errors.push(`Unknown field "${key}".`);
    }
  }

  if (!cleanText(raw.entryId) && !cleanText(raw.lemma)) {
    errors.push("Provide entryId or lemma.");
  }

  const whereYouSee = optionalText(raw.where_you_see, "where_you_see", errors);
  const memoryTrick = optionalText(raw.memory_trick, "memory_trick", errors);
  const ipa = optionalText(raw.ipa, "ipa", errors);
  const usageNote = optionalText(raw.usage_note, "usage_note", errors);
  const contentKey = optionalText(raw.content_key, "content_key", errors);

  const breakdown = readBreakdownStrict(raw.breakdown, errors);
  const commonPairings = readPairingsStrict(raw.common_pairings, errors);
  const relations = readRelationsStrict(raw.relations, errors);
  const sources = readSourcesStrict(raw.sources, errors);
  const verbForms = readVerbFormsStrict(raw.verb_forms, errors);
  const nounForms = readNounFormsStrict(raw.noun_forms, errors);
  const adjectiveForms = readAdjectiveFormsStrict(raw.adjective_forms, errors);

  const content: VocabularyDetailContent = {
    whereYouSee,
    breakdown,
    memoryTrick,
    commonPairings,
    verbForms,
    nounForms,
    adjectiveForms,
    ipa,
    usageNote,
    relations,
    sources,
  };
  if (isDetailEmpty(content)) {
    errors.push("Item has no content.");
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { ...content, contentKey } };
}

function optionalText(value: unknown, field: string, errors: string[]): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    errors.push(`${field} must be a string.`);
    return null;
  }
  return value.trim().length > 0 ? value.trim() : null;
}

function optionalObjectText(
  record: Record<string, unknown>,
  key: string,
  field: string,
  errors: string[],
): string | undefined {
  const value = record[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    errors.push(`${field}.${key} must be a string.`);
    return undefined;
  }
  const text = value.trim();
  if (text.length === 0) {
    errors.push(`${field}.${key} must not be empty.`);
    return undefined;
  }
  return text;
}

function requiredObjectText(
  record: Record<string, unknown>,
  key: string,
  field: string,
  errors: string[],
): string {
  const value = record[key];
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${field}.${key} is required.`);
    return "";
  }
  return value.trim();
}

function readArray(value: unknown, field: string, errors: string[]): unknown[] | null {
  if (value === undefined || value === null) return null;
  if (!Array.isArray(value)) {
    errors.push(`${field} must be an array.`);
    return null;
  }
  return value;
}

function rejectUnknownKeys(
  record: Record<string, unknown>,
  allowed: readonly string[],
  field: string,
  errors: string[],
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) {
      errors.push(`Unknown field "${field}.${key}".`);
    }
  }
}

function readBreakdownStrict(value: unknown, errors: string[]): WordBreakdownPart[] {
  const list = readArray(value, "breakdown", errors);
  if (!list) return [];
  const out: WordBreakdownPart[] = [];
  list.forEach((entry, index) => {
    const field = `breakdown[${index}]`;
    if (!isRecord(entry)) {
      errors.push(`${field} must be an object.`);
      return;
    }
    rejectUnknownKeys(entry, ["part", "meaning", "note"], field, errors);
    const part = requiredObjectText(entry, "part", field, errors);
    const meaning = requiredObjectText(entry, "meaning", field, errors);
    const note = optionalObjectText(entry, "note", field, errors);
    if (part && meaning) out.push({ part, meaning, ...(note ? { note } : {}) });
  });
  return out;
}

function readPairingsStrict(value: unknown, errors: string[]): CommonPairing[] {
  const list = readArray(value, "common_pairings", errors);
  if (!list) return [];
  const out: CommonPairing[] = [];
  list.forEach((entry, index) => {
    const field = `common_pairings[${index}]`;
    if (!isRecord(entry)) {
      errors.push(`${field} must be an object.`);
      return;
    }
    rejectUnknownKeys(entry, ["phrase", "translation", "example"], field, errors);
    const phrase = requiredObjectText(entry, "phrase", field, errors);
    const translation = requiredObjectText(entry, "translation", field, errors);
    const example = optionalObjectText(entry, "example", field, errors);
    if (phrase && translation) {
      out.push({ phrase, translation, ...(example ? { example } : {}) });
    }
  });
  return out;
}

function readRelationsStrict(value: unknown, errors: string[]): RelationItem[] {
  const list = readArray(value, "relations", errors);
  if (!list) return [];
  const out: RelationItem[] = [];
  list.forEach((entry, index) => {
    const field = `relations[${index}]`;
    if (!isRecord(entry)) {
      errors.push(`${field} must be an object.`);
      return;
    }
    rejectUnknownKeys(entry, ["type", "lemma", "note"], field, errors);
    const type = requiredObjectText(entry, "type", field, errors);
    if (type && !(RELATION_TYPES as readonly string[]).includes(type)) {
      errors.push(`${field}.type must be one of: ${RELATION_TYPES.join(", ")}.`);
      return;
    }
    const lemma = requiredObjectText(entry, "lemma", field, errors);
    const note = optionalObjectText(entry, "note", field, errors);
    if (type && lemma) {
      out.push({
        type: type as RelationType,
        lemma,
        ...(note ? { note } : {}),
      });
    }
  });
  return out;
}

function readSourcesStrict(value: unknown, errors: string[]): SourceRef[] {
  const list = readArray(value, "sources", errors);
  if (!list) return [];
  const out: SourceRef[] = [];
  list.forEach((entry, index) => {
    const field = `sources[${index}]`;
    if (!isRecord(entry)) {
      errors.push(`${field} must be an object.`);
      return;
    }
    rejectUnknownKeys(entry, ["label", "url", "note"], field, errors);
    const label = requiredObjectText(entry, "label", field, errors);
    const url = optionalObjectText(entry, "url", field, errors);
    if (url && !isHttpUrl(url)) {
      errors.push(`${field}.url must be an http(s) URL.`);
    }
    const note = optionalObjectText(entry, "note", field, errors);
    if (label && (!url || isHttpUrl(url))) {
      out.push({ label, ...(url ? { url } : {}), ...(note ? { note } : {}) });
    }
  });
  return out;
}

const VERB_FORM_KEYS = [
  "participle",
  "auxiliary",
  "present",
  "simple_past",
  "present_perfect",
  "imperative",
  "separable_prefix",
  "government",
] as const;

function readPersonFormsStrict(
  value: unknown,
  field: string,
  errors: string[],
): VerbPersonForms | undefined {
  if (!isRecord(value)) {
    errors.push(`${field} must be an object with the six person forms.`);
    return undefined;
  }
  rejectUnknownKeys(value, VERB_PERSONS, field, errors);
  const forms = {} as VerbPersonForms;
  let complete = true;
  for (const person of VERB_PERSONS) {
    const form = value[person];
    if (typeof form !== "string" || form.trim().length === 0) {
      errors.push(`${field}.${person} is required.`);
      complete = false;
    } else {
      forms[person] = form.trim();
    }
  }
  return complete ? forms : undefined;
}

function readVerbFormsStrict(value: unknown, errors: string[]): VerbFormsDetail | null {
  if (value === undefined || value === null) return null;
  if (!isRecord(value)) {
    errors.push("verb_forms must be an object.");
    return null;
  }
  rejectUnknownKeys(value, VERB_FORM_KEYS, "verb_forms", errors);

  const participle = requiredObjectText(value, "participle", "verb_forms", errors);
  const auxiliary = requiredObjectText(value, "auxiliary", "verb_forms", errors);
  const present = readPersonFormsStrict(value.present, "verb_forms.present", errors);
  const simplePast = readPersonFormsStrict(
    value.simple_past,
    "verb_forms.simple_past",
    errors,
  );
  const presentPerfect = readPersonFormsStrict(
    value.present_perfect,
    "verb_forms.present_perfect",
    errors,
  );

  let imperative: VerbImperative | undefined;
  if (value.imperative !== undefined && value.imperative !== null) {
    if (!isRecord(value.imperative)) {
      errors.push("verb_forms.imperative must be an object.");
    } else {
      rejectUnknownKeys(
        value.imperative,
        ["singular", "plural", "polite"],
        "verb_forms.imperative",
        errors,
      );
      const singular = optionalObjectText(
        value.imperative,
        "singular",
        "verb_forms.imperative",
        errors,
      );
      const plural = optionalObjectText(
        value.imperative,
        "plural",
        "verb_forms.imperative",
        errors,
      );
      const polite = optionalObjectText(
        value.imperative,
        "polite",
        "verb_forms.imperative",
        errors,
      );
      if (singular || plural || polite) {
        imperative = {
          ...(singular ? { singular } : {}),
          ...(plural ? { plural } : {}),
          ...(polite ? { polite } : {}),
        };
      }
    }
  }

  const separablePrefix = optionalObjectText(
    value,
    "separable_prefix",
    "verb_forms",
    errors,
  );

  let government: VerbGovernment[] | undefined;
  if (value.government !== undefined && value.government !== null) {
    if (!Array.isArray(value.government)) {
      errors.push("verb_forms.government must be an array.");
    } else {
      government = [];
      value.government.forEach((entry, index) => {
        const field = `verb_forms.government[${index}]`;
        if (!isRecord(entry)) {
          errors.push(`${field} must be an object.`);
          return;
        }
        rejectUnknownKeys(entry, ["pattern", "example"], field, errors);
        const pattern = requiredObjectText(entry, "pattern", field, errors);
        const example = optionalObjectText(entry, "example", field, errors);
        if (pattern) {
          government!.push({ pattern, ...(example ? { example } : {}) });
        }
      });
    }
  }

  if (!participle || !auxiliary || !present || !simplePast || !presentPerfect) {
    return null;
  }

  return {
    participle,
    auxiliary,
    present,
    simplePast,
    presentPerfect,
    ...(imperative ? { imperative } : {}),
    ...(separablePrefix ? { separablePrefix } : {}),
    ...(government && government.length > 0 ? { government } : {}),
  };
}

const NOUN_FORM_KEYS = ["gender", "plural", "cases", "weak_noun", "note"] as const;

function readNounFormsStrict(value: unknown, errors: string[]): NounFormsDetail | null {
  if (value === undefined || value === null) return null;
  if (!isRecord(value)) {
    errors.push("noun_forms must be an object.");
    return null;
  }
  rejectUnknownKeys(value, NOUN_FORM_KEYS, "noun_forms", errors);

  const gender = requiredObjectText(value, "gender", "noun_forms", errors);
  if (gender && gender !== "der" && gender !== "die" && gender !== "das") {
    errors.push("noun_forms.gender must be der, die or das.");
  }
  const plural = requiredObjectText(value, "plural", "noun_forms", errors);

  const cases = {} as Record<NounCase, string>;
  let casesComplete = false;
  if (!isRecord(value.cases)) {
    errors.push("noun_forms.cases must be an object with all four case forms.");
  } else {
    rejectUnknownKeys(value.cases, NOUN_CASES, "noun_forms.cases", errors);
    casesComplete = true;
    for (const nounCase of NOUN_CASES) {
      const form = value.cases[nounCase];
      if (typeof form !== "string" || form.trim().length === 0) {
        errors.push(`noun_forms.cases.${nounCase} is required.`);
        casesComplete = false;
      } else {
        cases[nounCase] = form.trim();
      }
    }
  }

  const weakNounValue = value.weak_noun;
  if (
    weakNounValue !== undefined &&
    weakNounValue !== null &&
    typeof weakNounValue !== "boolean"
  ) {
    errors.push("noun_forms.weak_noun must be a boolean.");
  }
  const note = optionalObjectText(value, "note", "noun_forms", errors);

  if (
    !plural ||
    (gender !== "der" && gender !== "die" && gender !== "das") ||
    !casesComplete
  ) {
    return null;
  }

  return {
    gender,
    plural,
    cases,
    ...(typeof weakNounValue === "boolean" ? { weakNoun: weakNounValue } : {}),
    ...(note ? { note } : {}),
  };
}

const ADJECTIVE_FORM_KEYS = ["comparative", "superlative", "predicative", "note"] as const;

function nullableText(
  record: Record<string, unknown>,
  key: string,
  field: string,
  errors: string[],
): string | null {
  const value = record[key];
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    errors.push(`${field}.${key} must be a string or null.`);
    return null;
  }
  return value.trim().length > 0 ? value.trim() : null;
}

function readAdjectiveFormsStrict(
  value: unknown,
  errors: string[],
): AdjectiveFormsDetail | null {
  if (value === undefined || value === null) return null;
  if (!isRecord(value)) {
    errors.push("adjective_forms must be an object.");
    return null;
  }
  rejectUnknownKeys(value, ADJECTIVE_FORM_KEYS, "adjective_forms", errors);
  const comparative = nullableText(value, "comparative", "adjective_forms", errors);
  const superlative = nullableText(value, "superlative", "adjective_forms", errors);
  const predicative = nullableText(value, "predicative", "adjective_forms", errors);
  const note = optionalObjectText(value, "note", "adjective_forms", errors);

  if (!comparative && !superlative && !note) {
    errors.push("adjective_forms needs a comparative, superlative or note.");
    return null;
  }
  return {
    comparative,
    superlative,
    ...(predicative ? { predicative } : {}),
    ...(note ? { note } : {}),
  };
}

// ---------------------------------------------------------------------------
// Row serialization (UI/validated model -> database JSONB, snake_case keys)
// ---------------------------------------------------------------------------

export function verbFormsToRow(forms: VerbFormsDetail | null): Record<string, unknown> | null {
  if (!forms) return null;
  return {
    participle: forms.participle,
    auxiliary: forms.auxiliary,
    present: forms.present,
    simple_past: forms.simplePast,
    present_perfect: forms.presentPerfect,
    ...(forms.imperative ? { imperative: forms.imperative } : {}),
    ...(forms.separablePrefix ? { separable_prefix: forms.separablePrefix } : {}),
    ...(forms.government && forms.government.length > 0
      ? { government: forms.government }
      : {}),
  };
}

export function nounFormsToRow(forms: NounFormsDetail | null): Record<string, unknown> | null {
  if (!forms) return null;
  return {
    gender: forms.gender,
    plural: forms.plural,
    cases: forms.cases,
    ...(typeof forms.weakNoun === "boolean" ? { weak_noun: forms.weakNoun } : {}),
    ...(forms.note ? { note: forms.note } : {}),
  };
}

// ---------------------------------------------------------------------------
// Lenient read normalization (database -> UI model)
// ---------------------------------------------------------------------------

function readBreakdownLenient(value: unknown): WordBreakdownPart[] {
  if (!Array.isArray(value)) return [];
  const out: WordBreakdownPart[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const part = cleanText(entry.part);
    const meaning = cleanText(entry.meaning);
    if (!part || !meaning) continue;
    const note = cleanText(entry.note);
    out.push({ part, meaning, ...(note ? { note } : {}) });
  }
  return out;
}

function readPairingsLenient(value: unknown): CommonPairing[] {
  if (!Array.isArray(value)) return [];
  const out: CommonPairing[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const phrase = cleanText(entry.phrase);
    const translation = cleanText(entry.translation);
    if (!phrase || !translation) continue;
    const example = cleanText(entry.example);
    out.push({ phrase, translation, ...(example ? { example } : {}) });
  }
  return out;
}

function readRelationsLenient(value: unknown): RelationItem[] {
  if (!Array.isArray(value)) return [];
  const out: RelationItem[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const type = cleanText(entry.type);
    const lemma = cleanText(entry.lemma);
    if (!type || !lemma) continue;
    if (!(RELATION_TYPES as readonly string[]).includes(type)) continue;
    const note = cleanText(entry.note);
    out.push({ type: type as RelationType, lemma, ...(note ? { note } : {}) });
  }
  return out;
}

function readSourcesLenient(value: unknown): SourceRef[] {
  if (!Array.isArray(value)) return [];
  const out: SourceRef[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const label = cleanText(entry.label);
    if (!label) continue;
    const rawUrl = cleanText(entry.url);
    const url = rawUrl && isHttpUrl(rawUrl) ? rawUrl : undefined;
    const note = cleanText(entry.note);
    out.push({ label, ...(url ? { url } : {}), ...(note ? { note } : {}) });
  }
  return out;
}

function readPersonFormsLenient(value: unknown): VerbPersonForms | null {
  if (!isRecord(value)) return null;
  const forms = {} as VerbPersonForms;
  for (const person of VERB_PERSONS) {
    const form = cleanText(value[person]);
    if (!form) return null;
    forms[person] = form;
  }
  return forms;
}

function readVerbFormsLenient(value: unknown): VerbFormsDetail | null {
  if (!isRecord(value)) return null;
  const participle = cleanText(value.participle);
  const auxiliary = cleanText(value.auxiliary);
  const present = readPersonFormsLenient(value.present);
  const simplePast = readPersonFormsLenient(value.simple_past);
  const presentPerfect = readPersonFormsLenient(value.present_perfect);
  if (!participle || !auxiliary || !present || !simplePast || !presentPerfect) {
    return null;
  }

  let imperative: VerbImperative | undefined;
  if (isRecord(value.imperative)) {
    const singular = cleanText(value.imperative.singular);
    const plural = cleanText(value.imperative.plural);
    const polite = cleanText(value.imperative.polite);
    if (singular || plural || polite) {
      imperative = {
        ...(singular ? { singular } : {}),
        ...(plural ? { plural } : {}),
        ...(polite ? { polite } : {}),
      };
    }
  }

  const separablePrefix = cleanText(value.separable_prefix);
  let government: VerbGovernment[] | undefined;
  if (Array.isArray(value.government)) {
    government = [];
    for (const entry of value.government) {
      if (!isRecord(entry)) continue;
      const pattern = cleanText(entry.pattern);
      if (!pattern) continue;
      const example = cleanText(entry.example);
      government.push({ pattern, ...(example ? { example } : {}) });
    }
  }

  return {
    participle,
    auxiliary,
    present,
    simplePast,
    presentPerfect,
    ...(imperative ? { imperative } : {}),
    ...(separablePrefix ? { separablePrefix } : {}),
    ...(government && government.length > 0 ? { government } : {}),
  };
}

function readNounFormsLenient(value: unknown): NounFormsDetail | null {
  if (!isRecord(value)) return null;
  const gender = cleanText(value.gender);
  const plural = cleanText(value.plural);
  if (gender !== "der" && gender !== "die" && gender !== "das") return null;
  if (!plural || !isRecord(value.cases)) return null;
  const cases = {} as Record<NounCase, string>;
  for (const nounCase of NOUN_CASES) {
    const form = cleanText(value.cases[nounCase]);
    if (!form) return null;
    cases[nounCase] = form;
  }
  const note = cleanText(value.note);
  return {
    gender,
    plural,
    cases,
    ...(typeof value.weak_noun === "boolean" ? { weakNoun: value.weak_noun } : {}),
    ...(note ? { note } : {}),
  };
}

function readAdjectiveFormsLenient(value: unknown): AdjectiveFormsDetail | null {
  if (!isRecord(value)) return null;
  const comparative = cleanText(value.comparative);
  const superlative = cleanText(value.superlative);
  const predicative = cleanText(value.predicative);
  const note = cleanText(value.note);
  if (!comparative && !superlative && !note) return null;
  return {
    comparative,
    superlative,
    ...(predicative ? { predicative } : {}),
    ...(note ? { note } : {}),
  };
}

/** Convert a database row (or partial content row) into the UI model. */
export function detailFromRow(
  row: Pick<
    VocabularyDetailsContentRow,
    | "where_you_see"
    | "breakdown"
    | "memory_trick"
    | "common_pairings"
    | "verb_forms"
    | "noun_forms"
    | "adjective_forms"
    | "ipa"
    | "usage_note"
    | "relations"
    | "sources"
  >,
): VocabularyDetailContent {
  return {
    whereYouSee: cleanText(row.where_you_see),
    breakdown: readBreakdownLenient(row.breakdown),
    memoryTrick: cleanText(row.memory_trick),
    commonPairings: readPairingsLenient(row.common_pairings),
    verbForms: readVerbFormsLenient(row.verb_forms),
    nounForms: readNounFormsLenient(row.noun_forms),
    adjectiveForms: readAdjectiveFormsLenient(row.adjective_forms),
    ipa: cleanText(row.ipa),
    usageNote: cleanText(row.usage_note),
    relations: readRelationsLenient(row.relations),
    sources: readSourcesLenient(row.sources),
  };
}
