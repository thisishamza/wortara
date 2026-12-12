import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bookTitleFromFileName,
  parseChapterLabel,
  planImport,
} from "./plan.ts";
import type { VocabularyImportRow } from "../csv/validate";

const row = (overrides: Partial<VocabularyImportRow>): VocabularyImportRow => ({
  lemma: "Haus",
  meaning: "house",
  translation: "",
  exampleSentence: "",
  exampleTranslation: "",
  pos: "noun",
  level: "",
  article: "",
  plural: "",
  ...overrides,
});

test("bookTitleFromFileName turns a file name into a book title", () => {
  assert.equal(bookTitleFromFileName("netzwerk-neu-a1.json"), "Netzwerk Neu A1");
  assert.equal(bookTitleFromFileName("my_vocabulary.CSV"), "My Vocabulary");
  assert.equal(bookTitleFromFileName(""), "Imported vocabulary");
});

test("parseChapterLabel splits number and title", () => {
  assert.deepEqual(parseChapterLabel("Kapitel 1: Guten Tag!"), {
    number: "1",
    title: "Guten Tag!",
  });
  assert.deepEqual(parseChapterLabel("Kapitel 12 — Zusammen leben"), {
    number: "12",
    title: "Zusammen leben",
  });
  assert.deepEqual(parseChapterLabel("Review"), { number: null, title: "Review" });
});

test("planImport groups rows into one book with chapters in chapter order", () => {
  const plan = planImport(
    [
      row({ lemma: "gut", level: "A1", chapter: "Kapitel 1: Guten Tag!" }),
      row({ lemma: "Hund", level: "A1", chapter: "Kapitel 1: Guten Tag!" }),
      row({ lemma: "Schule", level: "A1", chapter: "Kapitel 2: Freunde" }),
      row({ lemma: "dann", level: "A1" }),
    ],
    "netzwerk-neu-a1.json",
  );

  assert.equal(plan.bookTitle, "Netzwerk Neu A1");
  assert.equal(plan.bookLevel, "A1");
  assert.equal(plan.source, "netzwerk-neu-a1.json");
  assert.deepEqual(
    plan.chapters.map((chapter) => chapter.label),
    ["Kapitel 1: Guten Tag!", "Kapitel 2: Freunde"],
  );
  assert.equal(plan.chapters[0].number, "1");
  assert.equal(plan.chapters[0].title, "Guten Tag!");
  assert.equal(plan.chapters[0].level, "A1");
});

test("planImport orders shuffled chapters by chapter number", () => {
  const plan = planImport(
    [
      row({ chapter: "Kapitel 10: Zusammen leben" }),
      row({ lemma: "Buch", chapter: "Kapitel 2: Nach der Schulzeit" }),
      row({ lemma: "Stuhl", chapter: "Kapitel 1: Und was machst du?" }),
      row({ lemma: "Tisch", chapter: "Review" }),
    ],
    "netzwerk-neu-a2.json",
  );

  assert.deepEqual(
    plan.chapters.map((chapter) => chapter.number),
    ["1", "2", "10", null],
  );
});

test("planImport leaves the book level empty when rows disagree", () => {
  const plan = planImport(
    [row({ level: "A1" }), row({ lemma: "Buch", level: "B1" })],
    "mixed.csv",
  );

  assert.equal(plan.bookLevel, null);
  assert.deepEqual(plan.chapters, []);
});
