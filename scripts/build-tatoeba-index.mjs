#!/usr/bin/env node
// Build a local Tatoeba index so vocabulary enrichment can find short German
// example sentences + English translations without hitting the slow API.
//
// Inputs (download from https://tatoeba.org/eng/downloads):
//   deu_sentences.tsv, eng_sentences.tsv, links.csv (extracted from links.tar.bz2)
// Output (gitignored):
//   scripts/.tatoeba-index.json
//
// Usage:
//   node scripts/build-tatoeba-index.mjs /path/to/deu_sentences.tsv \
//     /path/to/eng_sentences.tsv /path/to/links.csv

import { createReadStream, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "scripts/.tatoeba-index.json");
const [dePath, enPath, linksPath] = process.argv.slice(2);
if (!dePath || !enPath || !linksPath) {
  console.error("usage: build-tatoeba-index.mjs deu_sentences.tsv eng_sentences.tsv links.csv");
  process.exit(1);
}

const fold = (w) =>
  w.toLowerCase().replace(/ß/g, "ss").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
const tokenize = (s) => s.match(/[\p{L}\p{N}ÄÖÜäöüß]+/gu)?.map(fold).filter(Boolean) ?? [];
const BLOCKED = /wiktionary|wikipedia|tatoeba|bescheuert|idiot|dummkopf|scheiße|verdammt|arsch/i;

console.log("Reading German sentences...");
const de = new Map();
for await (const line of createInterface({ input: createReadStream(dePath) })) {
  const [id, , text] = line.split("\t");
  if (!id || !text) continue;
  const words = tokenize(text);
  if (
    words.length >= 3 &&
    words.length <= 12 &&
    text.length <= 70 &&
    !/\d/.test(text) &&
    !BLOCKED.test(text)
  ) {
    de.set(Number(id), text);
  }
}
console.log(`  ${de.size} short German sentences`);

console.log("Reading English sentences...");
const en = new Map();
for await (const line of createInterface({ input: createReadStream(enPath) })) {
  const [id, , text] = line.split("\t");
  if (id && text) en.set(Number(id), text);
}
console.log(`  ${en.size} English sentences`);

console.log("Reading translation links...");
const deEn = new Map();
for await (const line of createInterface({ input: createReadStream(linksPath) })) {
  const [a, b] = line.split("\t");
  const deId = Number(a);
  const enId = Number(b);
  if (!de.has(deId) || !en.has(enId)) continue;
  let list = deEn.get(deId);
  if (!list) deEn.set(deId, (list = []));
  if (list.length < 3) list.push(en.get(enId));
}
console.log(`  ${deEn.size} German sentences with an English translation`);

console.log("Building token index...");
const index = new Map();
const sentences = {};
for (const [id, enTexts] of deEn) {
  const deText = de.get(id);
  sentences[id] = [deText, enTexts[0]];
  for (const token of new Set(tokenize(deText))) {
    let ids = index.get(token);
    if (!ids) index.set(token, (ids = []));
    if (ids.length < 500) ids.push(id);
  }
}
const prefix = new Map();
for (const token of index.keys()) {
  const p = token.slice(0, 4);
  let tokens = prefix.get(p);
  if (!tokens) prefix.set(p, (tokens = []));
  tokens.push(token);
}

const output = {
  _meta: { generated: new Date().toISOString(), deSentences: Object.keys(sentences).length },
  prefix: Object.fromEntries(prefix),
  index: Object.fromEntries(index),
  sentences,
};
writeFileSync(OUT, JSON.stringify(output));
console.log(`Wrote ${OUT} (${(JSON.stringify(output).length / 1024 / 1024).toFixed(1)} MB)`);
