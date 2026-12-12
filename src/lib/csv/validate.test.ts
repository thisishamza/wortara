import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateVocabularyRow,
  validateImportBatch,
  detectDuplicateKeys,
  containsGermanCharacters,
  type VocabularyImportRow,
} from "./validate.ts";

test("valid row passes with German characters", () => {
  const result = validateVocabularyRow(
    {
      lemma: "Mädchen",
      meaning: "girl",
      translation: "das Mädchen",
      exampleSentence: "Das Mädchen läuft schnell.",
      exampleTranslation: "The girl runs fast.",
      pos: "noun",
      level: "A2",
      article: "das",
      plural: "Mädchen",
    },
    1,
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test("row missing lemma is invalid", () => {
  const result = validateVocabularyRow({ lemma: "  ", meaning: "girl" }, 2);
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 1);
});

test("row with invalid article is invalid", () => {
  const result = validateVocabularyRow(
    { lemma: "Hund", meaning: "dog", article: "xyz" },
    3,
  );
  assert.equal(result.valid, false);
});

test("import batch flags invalid rows and duplicates", () => {
  const row = (lemma: string, meaning: string): VocabularyImportRow => ({
    lemma,
    meaning,
    translation: "",
    exampleSentence: "",
    exampleTranslation: "",
    pos: "",
    level: "",
    article: "",
    plural: "",
  });
  const batch = validateImportBatch({
    fileName: "test.csv",
    rows: [row("Hund", "dog"), row("Hund", "dog again")],
  });

  assert.equal(batch.totalRows, 2);
  assert.equal(batch.successful, 2); // both rows individually valid
  assert.deepEqual(batch.duplicates, ["hund"]);
  assert.equal(batch.valid, false);
});

test("the same lemma in two different chapters is not a duplicate", () => {
  const row = (lemma: string, chapter: string): VocabularyImportRow => ({
    lemma,
    meaning: "gloss",
    translation: "",
    exampleSentence: "",
    exampleTranslation: "",
    pos: "",
    level: "A1",
    article: "",
    plural: "",
    chapter,
  });
  const batch = validateImportBatch({
    fileName: "netzwerk-neu-a1.json",
    rows: [row("Karte", "Kapitel 1: Guten Tag!"), row("Karte", "Kapitel 3: In Hamburg")],
  });

  assert.deepEqual(batch.duplicates, []);
  assert.equal(batch.valid, true);
});

test("containsGermanCharacters supports umlauts and eszett", () => {
  assert.equal(containsGermanCharacters("Straße"), true);
  assert.equal(containsGermanCharacters("Größe"), true);
  assert.equal(containsGermanCharacters("Mädchen"), true);
  assert.equal(containsGermanCharacters("Hund"), false);
});
