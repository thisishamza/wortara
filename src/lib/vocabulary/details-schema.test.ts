// ============================================================================
// Wortara — vocabulary details schema tests
// Run: node --test src/lib/vocabulary/details-schema.test.ts
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";

import {
  detailFromRow,
  emptyDetailContent,
  isDetailEmpty,
  validateDetailItem,
  nounFormsToRow,
  verbFormsToRow,
  VERB_PERSONS,
  type DetailValidationResult,
} from "./details-schema.ts";

function emptyRow() {
  return {
    where_you_see: null,
    breakdown: null,
    memory_trick: null,
    common_pairings: null,
    verb_forms: null,
    noun_forms: null,
    adjective_forms: null,
    ipa: null,
    usage_note: null,
    relations: null,
    sources: null,
  };
}

function validVerbItem() {
  const six = (forms: string[]) =>
    Object.fromEntries(VERB_PERSONS.map((person, i) => [person, forms[i]]));
  return {
    lemma: "heißen",
    level: "A1",
    where_you_see: "When people introduce themselves or ask your name.",
    memory_trick: "The question “Wie heißt du?” asks for your name.",
    verb_forms: {
      participle: "geheißen",
      auxiliary: "haben",
      present: six(["heiße", "heißt", "heißt", "heißen", "heißt", "heißen"]),
      simple_past: six(["hieß", "hießt", "hieß", "hießen", "hießt", "hießen"]),
      present_perfect: six([
        "habe geheißen",
        "hast geheißen",
        "hat geheißen",
        "haben geheißen",
        "habt geheißen",
        "haben geheißen",
      ]),
      imperative: { singular: "heiß!", plural: "heißt!", polite: "heißen Sie!" },
    },
    common_pairings: [{ phrase: "Wie heißt du?", translation: "What is your name?" }],
    sources: [{ label: "Wiktionary", url: "https://en.wiktionary.org/wiki/heißen" }],
    content_key: "pilot-2026-12-28",
  };
}

test("accepts a complete verb item and normalizes optional fields", () => {
  const result = validateDetailItem(validVerbItem());
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.verbForms?.participle, "geheißen");
  assert.equal(result.value.verbForms?.present.ich, "heiße");
  assert.equal(result.value.commonPairings.length, 1);
  assert.equal(result.value.sources[0].url, "https://en.wiktionary.org/wiki/heißen");
  assert.equal(result.value.contentKey, "pilot-2026-12-28");
});

test("rejects a verb table with a missing person", () => {
  const item = validVerbItem();
  delete (item.verb_forms.present as Record<string, string>).ihr;
  const result: DetailValidationResult = validateDetailItem(item);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.errors.some((e) => e.includes("verb_forms.present.ihr")));
});

test("rejects unknown fields and unsafe source URLs", () => {
  const item = {
    ...validVerbItem(),
    extra_field: "oops",
    sources: [{ label: "Bad", url: "javascript:alert(1)" }],
  };
  const result = validateDetailItem(item);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.errors.some((e) => e.includes('Unknown field "extra_field"')));
  assert.ok(result.errors.some((e) => e.includes("http(s) URL")));
});

test("rejects an item with no content", () => {
  const result = validateDetailItem({ lemma: "Name", level: "A1" });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.errors.includes("Item has no content."));
});

test("validates a noun item with all four cases", () => {
  const result = validateDetailItem({
    lemma: "Name",
    noun_forms: {
      gender: "der",
      plural: "die Namen",
      cases: {
        nominative: "der Name",
        accusative: "den Namen",
        dative: "dem Namen",
        genitive: "des Namens",
      },
      weak_noun: true,
    },
    where_you_see: "On forms and when you meet someone.",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.nounForms?.cases.dative, "dem Namen");
  assert.equal(result.value.nounForms?.weakNoun, true);
});

test("row serialization round-trips verb and noun forms through detailFromRow", () => {
  const verbResult = validateDetailItem(validVerbItem());
  assert.equal(verbResult.ok, true);
  if (!verbResult.ok) return;
  const verbRow = verbFormsToRow(verbResult.value.verbForms);
  assert.ok(verbRow && "simple_past" in verbRow && "present_perfect" in verbRow);
  const verbRead = detailFromRow({ ...emptyRow(), verb_forms: verbRow });
  assert.equal(verbRead.verbForms?.simplePast.ich, "hieß");
  assert.equal(verbRead.verbForms?.presentPerfect.wir, "haben geheißen");

  const nounResult = validateDetailItem({
    lemma: "Name",
    noun_forms: {
      gender: "der",
      plural: "die Namen",
      cases: {
        nominative: "der Name",
        accusative: "den Namen",
        dative: "dem Namen",
        genitive: "des Namens",
      },
      weak_noun: true,
    },
  });
  assert.equal(nounResult.ok, true);
  if (!nounResult.ok) return;
  const nounRow = nounFormsToRow(nounResult.value.nounForms);
  assert.ok(nounRow && nounRow.weak_noun === true);
  const nounRead = detailFromRow({ ...emptyRow(), noun_forms: nounRow });
  assert.equal(nounRead.nounForms?.weakNoun, true);
});

test("detailFromRow drops malformed JSON instead of throwing", () => {
  const detail = detailFromRow({
    where_you_see: "  On signs.  ",
    breakdown: [
      { part: " über", meaning: "over" },
      { part: "", meaning: "missing part" },
      "not an object",
    ],
    memory_trick: null,
    common_pairings: [{ phrase: "über etwas sprechen", translation: "to talk about something" }],
    verb_forms: { participle: "geheißen" }, // incomplete -> null
    noun_forms: { gender: "der", plural: "x", cases: { nominative: "x" } }, // incomplete
    adjective_forms: { comparative: "besser", superlative: "am besten" },
    ipa: "ˈhaɪ̯sən",
    usage_note: null,
    relations: [{ type: "unknown", lemma: "x" }],
    sources: [{ label: "Wiktionary", url: "ftp://bad.example" }],
  });

  assert.equal(detail.whereYouSee, "On signs.");
  assert.equal(detail.breakdown.length, 1);
  assert.equal(detail.verbForms, null);
  assert.equal(detail.adjectiveForms?.comparative, "besser");
  assert.equal(detail.relations.length, 0);
  assert.equal(detail.sources[0].url, undefined);
});

test("isDetailEmpty detects empty and non-empty content", () => {
  assert.equal(isDetailEmpty(null), true);
  assert.equal(isDetailEmpty(emptyDetailContent()), true);
  assert.equal(
    isDetailEmpty({ ...emptyDetailContent(), ipa: "ˈhaɪ̯sən" }),
    false,
  );
});
