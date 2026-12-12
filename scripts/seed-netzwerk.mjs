#!/usr/bin/env node
// ============================================================================
// Wortara — seed the Netzwerk JSON vocabulary into a Wortara account.
//
// Usage:
//   SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-netzwerk.mjs [--dry-run] file.json ...
//
// Vocabulary is shared content: the service-role key is required because the
// content layer has no client write policies (RLS only allows reads).
// Pass one or more Wortara JSON vocabulary exports (see src/lib/json/parse.ts).
// --dry-run only parses and prints what would be created (no writes).
// Each file becomes one book ("Netzwerk Neu A1") with one chapter per
// "Kapitel n: Title" label.
// Re-running is safe: lemmas that already exist in the target book are skipped.
//
// The parsing/planning logic is shared with the app (src/lib/json/parse.ts,
// src/lib/import/plan.ts) so a seeded file and an uploaded file produce
// identical rows — hence the .ts imports, which Node runs via type stripping.
// ============================================================================

import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { parseVocabularyJson } from "../src/lib/json/parse.ts";
import { planImport } from "../src/lib/import/plan.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const INSERT_CHUNK_SIZE = 200;

function readEnvFile() {
  const path = resolve(ROOT, ".env");
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

function env(name) {
  if (process.env[name]) return process.env[name].trim();
  const match = readEnvFile().match(new RegExp(`^${name}=(.*)$`, "m"));
  return match ? match[1].trim() : "";
}

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

async function ensureBook(supabase, plan) {
  const existing = await supabase
    .from("books")
    .select("id")
    .eq("title", plan.bookTitle)
    .limit(1);
  if (existing.error) fail(`could not read books: ${existing.error.message}`);
  if (existing.data?.[0]) return existing.data[0].id;

  const inserted = await supabase
    .from("books")
    .insert({
      title: plan.bookTitle,
      level: plan.bookLevel,
      source: plan.source,
    })
    .select("id")
    .single();
  if (inserted.error) fail(`could not create book "${plan.bookTitle}": ${inserted.error.message}`);
  return inserted.data.id;
}

async function ensureChapters(supabase, bookId, plan) {
  const ids = new Map();
  if (plan.chapters.length === 0) return ids;

  const existing = await supabase.from("chapters").select("id, number, title").eq("book_id", bookId);
  if (existing.error) fail(`could not read chapters: ${existing.error.message}`);

  const byKey = new Map();
  for (const row of existing.data ?? []) {
    byKey.set(`${row.number ?? ""}|${row.title}`, row.id);
  }

  for (const chapter of plan.chapters) {
    const known = byKey.get(chapter.key);
    if (known) {
      ids.set(chapter.label, known);
      continue;
    }
    const { data, error } = await supabase
      .from("chapters")
      .insert({
        book_id: bookId,
        level: chapter.level ?? plan.bookLevel ?? "n/a",
        number: chapter.number,
        title: chapter.title,
      })
      .select("id")
      .single();
    if (error) fail(`could not create chapter "${chapter.label}": ${error.message}`);
    ids.set(chapter.label, data.id);
    byKey.set(chapter.key, data.id);
  }

  return ids;
}

function loadFile(filePath) {
  const name = basename(filePath);
  const path = resolve(ROOT, filePath);
  if (!existsSync(path)) fail(`${filePath} not found`);

  const { rows, notes, error } = parseVocabularyJson(readFileSync(path, "utf8"));
  if (error) fail(`${name}: ${error}`);

  return { name, rows, notes, plan: planImport(rows, name) };
}

function report(name, rows, plan, notes) {
  console.log(
    `\n${name}: ${rows.length} rows → book "${plan.bookTitle}" ` +
      `(${plan.chapters.length} chapter${plan.chapters.length === 1 ? "" : "s"})`,
  );
  for (const note of notes) console.log(`  note: ${note}`);
  for (const chapter of plan.chapters) {
    console.log(`  - ${chapter.number ?? "—"}. ${chapter.title}`);
  }
}

/** Read every lemma already stored for this book, page by page. */
async function fetchExistingKeys(supabase, bookId) {
  const keys = new Set();
  const PAGE_SIZE = 1000; // PostgREST returns at most 1000 rows per request

  for (let from = 0; ; from += PAGE_SIZE) {
    const page = await supabase
      .from("vocabulary_entries")
      .select("lemma, chapter_id")
      .eq("book_id", bookId)
      .range(from, from + PAGE_SIZE - 1);
    if (page.error) fail(`could not read existing entries: ${page.error.message}`);

    const rows = page.data ?? [];
    for (const row of rows) {
      keys.add(`${row.chapter_id ?? ""}::${row.lemma.trim().toLowerCase()}`);
    }
    if (rows.length < PAGE_SIZE) break;
  }

  return keys;
}

async function seedFile(supabase, loaded) {
  const { name, rows, plan, notes } = loaded;
  report(name, rows, plan, notes);

  const bookId = await ensureBook(supabase, plan);
  const chapterIds = await ensureChapters(supabase, bookId, plan);

  const chapterIdFor = (row) =>
    row.chapter ? chapterIds.get(row.chapter.trim()) ?? null : null;

  // Skip what a previous run already loaded — keyed exactly like the
  // (book, chapter, lemma) unique index, so a lemma that legitimately
  // appears in two chapters is still seeded once per chapter.
  const alreadyLoaded = await fetchExistingKeys(supabase, bookId);

  const pending = rows.filter(
    (row) => !alreadyLoaded.has(`${chapterIdFor(row) ?? ""}::${row.lemma.trim().toLowerCase()}`),
  );
  const skipped = rows.length - pending.length;
  if (skipped > 0) console.log(`  ${skipped} row(s) already imported — skipping them`);

  const toPayload = (row) => ({
    book_id: bookId,
    chapter_id: chapterIdFor(row),
    lemma: row.lemma,
    meaning: row.meaning,
    translation: row.translation || null,
    example_sentence: row.exampleSentence || null,
    example_translation: row.exampleTranslation || null,
    pos: row.pos || null,
    level: row.level || null,
    article: row.article || null,
    plural: row.plural || null,
    verb_forms: row.verbForms && row.verbForms.length > 0 ? row.verbForms : null,
    source: plan.source,
    enrichment_status: "draft",
  });

  let inserted = 0;
  const failures = [];

  for (let start = 0; start < pending.length; start += INSERT_CHUNK_SIZE) {
    const chunk = pending.slice(start, start + INSERT_CHUNK_SIZE);
    const { error: chunkError } = await supabase
      .from("vocabulary_entries")
      .insert(chunk.map(toPayload));

    if (!chunkError) {
      inserted += chunk.length;
      continue;
    }

    // Fall back to row-by-row so a rejected chunk only loses its own rows.
    for (const row of chunk) {
      const { error: rowError } = await supabase.from("vocabulary_entries").insert(toPayload(row));
      if (rowError) failures.push(`${row.lemma}: ${rowError.message}`);
      else inserted += 1;
    }
  }

  console.log(`  ✓ imported ${inserted} of ${rows.length} rows`);
  if (failures.length > 0) {
    console.log(`  ✗ ${failures.length} row(s) failed, first few:`);
    for (const failure of failures.slice(0, 5)) console.log(`    - ${failure}`);
  }

  return { name, rows: rows.length, inserted, failed: failures.length };
}

async function main() {
  const files = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
  if (files.length === 0) {
    fail("pass at least one JSON vocabulary file, e.g. node scripts/seed-netzwerk.mjs export.json");
  }
  const targets = files;
  const dryRun = process.argv.includes("--dry-run");

  if (dryRun) {
    console.log("Dry run — parsing only, nothing is written.");
    const loaded = targets.map(loadFile);
    for (const file of loaded) report(file.name, file.rows, file.plan, file.notes);
    const rows = loaded.reduce((sum, file) => sum + file.rows.length, 0);
    const chapters = loaded.reduce((sum, file) => sum + file.plan.chapters.length, 0);
    console.log(`\nWould import ${rows} rows across ${loaded.length} book(s) and ${chapters} chapter(s).`);
    return;
  }

  const url = env("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");

  if (!url || !serviceKey) {
    fail("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing (see .env) — seeding writes shared content and needs the service role.");
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  console.log("Using Supabase service role key (RLS bypass).");

  const results = [];
  for (const file of targets) {
    results.push(await seedFile(supabase, loadFile(file)));
  }

  const totals = results.reduce(
    (sum, result) => ({
      rows: sum.rows + result.rows,
      inserted: sum.inserted + result.inserted,
      failed: sum.failed + result.failed,
    }),
    { rows: 0, inserted: 0, failed: 0 },
  );

  console.log(
    `\nDone: ${totals.inserted}/${totals.rows} rows imported` +
      (totals.failed > 0 ? `, ${totals.failed} failed` : "") +
      ".\nOpen /vocabulary (or /books) to browse them.",
  );
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
