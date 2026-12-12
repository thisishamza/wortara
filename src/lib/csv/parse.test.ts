import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseCsv,
  parseVocabularyCsv,
  resolveColumns,
  normalizeGerman,
  mapRowsToVocabulary,
} from "./parse.ts";

test("parseCsv handles quoted fields containing commas", () => {
  const rows = parseCsv('lemma,meaning\n"die Autobahn, -en","highway, motorway"\n');
  assert.deepEqual(rows[1], ["die Autobahn, -en", "highway, motorway"]);
});

test("parseCsv handles escaped double quotes", () => {
  const rows = parseCsv('lemma,meaning\n"das W-Wort, ""-er","w-word"\n');
  assert.deepEqual(rows[1], ['das W-Wort, "-er', "w-word"]);
});

test("parseCsv handles CRLF and skips blank lines", () => {
  const rows = parseCsv("a,b\r\n1,2\r\n\r\n");
  assert.deepEqual(rows, [["a", "b"], ["1", "2"]]);
});

test("parseCsv strips a UTF-8 BOM from the first header", () => {
  const rows = parseCsv("\uFEFFChapter,German\nx,y\n");
  assert.equal(rows[0][0], "Chapter");
});

test("resolveColumns maps textbook headers case/format-insensitively", () => {
  const columns = resolveColumns(["Chapter", "German Word", "english_meaning"]);
  assert.equal(columns.lemma, 1);
  assert.equal(columns.meaning, 2);
});

test("resolveColumns prefers lemma/meaning over translation", () => {
  const columns = resolveColumns(["lemma", "meaning", "translation"]);
  assert.equal(columns.lemma, 0);
  assert.equal(columns.meaning, 1);
  assert.equal(columns.translation, 2);
});

test("normalizeGerman lifts article and plural marker", () => {
  assert.deepEqual(normalizeGerman("die Autobahn, -en"), {
    lemma: "Autobahn",
    article: "die",
    plural: "-en",
  });
  assert.deepEqual(normalizeGerman("das Butterbrot, -e"), {
    lemma: "Butterbrot",
    article: "das",
    plural: "-e",
  });
});

test("normalizeGerman drops syllable markers", () => {
  assert.equal(normalizeGerman("zusammen|gehören").lemma, "zusammengehören");
});

test("parseVocabularyCsv maps a German/English export onto import rows", () => {
  const csv = [
    'Chapter,Section,Subtopic,German,English',
    '"Kapitel 1","","","die Autobahn, -en","highway"',
    '"Kapitel 1","","","gut","good"',
  ].join("\n");

  const { rows, error } = parseVocabularyCsv(csv);
  assert.equal(error, undefined);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].lemma, "Autobahn");
  assert.equal(rows[0].article, "die");
  assert.equal(rows[0].plural, "-en");
  assert.equal(rows[0].meaning, "highway");
  assert.equal(rows[1].lemma, "gut");
  assert.equal(rows[1].meaning, "good");
});

test("parseVocabularyCsv rejects files with no recognizable columns", () => {
  const { rows, error } = parseVocabularyCsv("foo,bar\n1,2\n");
  assert.equal(rows.length, 0);
  assert.match(error ?? "", /No recognizable columns/);
});

test("mapRowsToVocabulary tolerates short rows", () => {
  const rows = mapRowsToVocabulary([
    ["lemma", "meaning"],
    ["Haus"],
  ]);
  assert.equal(rows[0].lemma, "Haus");
  assert.equal(rows[0].meaning, "");
});
