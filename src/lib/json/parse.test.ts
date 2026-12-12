import { test } from "node:test";
import assert from "node:assert/strict";
import { looksLikeJsonVocabulary, parseVocabularyJson } from "./parse.ts";

const NETZWERK_ENTRY = {
  word: "die Schulzeit",
  level: "A1",
  chapter: "Kapitel 2: Nach der Schulzeit",
  lemma: "Schulzeit",
  article: "die",
  plural: "Schulzeiten",
  pos: "noun",
  verb_forms: [],
  example: "Die Schulzeit war wichtig.",
  example_translation: "The school time was important.",
  breakdown: [],
  pairings: [],
  memory_cue: "Schulzeit = school time",
  meaning_in_language: "die Schulzeit bedeutet 'school time' (Schulzeit)",
};

test("looksLikeJsonVocabulary distinguishes JSON from a CSV header", () => {
  assert.equal(looksLikeJsonVocabulary('[{"lemma":"Haus"}]'), true);
  assert.equal(looksLikeJsonVocabulary('  {"items":[]}'), true);
  assert.equal(looksLikeJsonVocabulary("lemma,meaning\nHaus,house"), false);
});

test("parseVocabularyJson maps a Netzwerk entry onto an import row", () => {
  const { rows, notes, error } = parseVocabularyJson(JSON.stringify([NETZWERK_ENTRY]));

  assert.equal(error, undefined);
  assert.deepEqual(notes, []);
  assert.equal(rows.length, 1);

  const row = rows[0];
  assert.equal(row.lemma, "Schulzeit");
  // The gloss comes from memory_cue — the file has no `meaning` field.
  assert.equal(row.meaning, "school time");
  assert.equal(row.article, "die");
  assert.equal(row.plural, "Schulzeiten");
  assert.equal(row.pos, "noun");
  assert.equal(row.level, "A1");
  assert.equal(row.chapter, "Kapitel 2: Nach der Schulzeit");
  assert.equal(row.exampleSentence, "Die Schulzeit war wichtig.");
  // `example_translation` is a word gloss for most entries in this export
  // (e.g. "Deutsch" → "German"); it is kept only when it really translates
  // the example sentence, so the app never shows a gloss as a translation.
  assert.equal(row.exampleTranslation, "The school time was important.");
});

test("parseVocabularyJson takes the gloss from an arrow-style memory cue", () => {
  const { rows } = parseVocabularyJson(
    JSON.stringify([
      { lemma: "ordnen", pos: "verb", memory_cue: "ordnen -> to assign, to match" },
    ]),
  );

  assert.equal(rows[0].meaning, "to assign, to match");
});

test("parseVocabularyJson keeps verb_forms and a differing example translation", () => {
  const { rows } = parseVocabularyJson(
    JSON.stringify([
      {
        lemma: "gehen",
        pos: "verb",
        memory_cue: "gehen = to go",
        example: "Ich gehe nach Hause.",
        example_translation: "I am going home.",
        verb_forms: [{ form: "gehen", meaning: "to go" }, null, { meaning: "to walk" }],
      },
    ]),
  );

  const row = rows[0];
  assert.equal(row.meaning, "to go");
  assert.equal(row.exampleTranslation, "I am going home.");
  // Entries without a form (and non-objects) are dropped.
  assert.deepEqual(row.verbForms, [{ form: "gehen", meaning: "to go" }]);
});

test("parseVocabularyJson drops combined articles and reports them", () => {
  const { rows, notes } = parseVocabularyJson(
    JSON.stringify([
      { lemma: "Kranke", article: "der/die", plural: "Kranken", memory_cue: "Kranke = sick person" },
      { lemma: "Hund", article: "der", plural: "Hunde", memory_cue: "Hund = dog" },
    ]),
  );

  assert.equal(rows[0].article, "");
  assert.equal(rows[1].article, "der");
  assert.equal(notes.length, 1);
  assert.match(notes[0], /der\/die/);
  assert.match(notes[0], /without an article/);
});

test("parseVocabularyJson reads an entry from a word field and lifts its article", () => {
  const { rows } = parseVocabularyJson(
    JSON.stringify([{ word: "die Autobahn, -en", meaning: "highway" }]),
  );

  assert.equal(rows[0].lemma, "Autobahn");
  assert.equal(rows[0].article, "die");
  assert.equal(rows[0].plural, "-en");
  assert.equal(rows[0].meaning, "highway");
});

test("parseVocabularyJson accepts wrapper objects", () => {
  const { rows } = parseVocabularyJson(
    JSON.stringify({ items: [{ lemma: "Haus", meaning: "house" }] }),
  );

  assert.equal(rows.length, 1);
  assert.equal(rows[0].lemma, "Haus");
});

test("parseVocabularyJson reports unreadable files", () => {
  assert.match(parseVocabularyJson("").error ?? "", /empty/);
  assert.match(parseVocabularyJson("{not json]").error ?? "", /not valid JSON/);
  assert.match(parseVocabularyJson('{"foo": 1}').error ?? "", /JSON array/);
  assert.match(parseVocabularyJson('[{"foo": 1}]').error ?? "", /lemma/);
});
