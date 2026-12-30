// ============================================================================
// Wortara — vocabulary details import script (service role)
// ----------------------------------------------------------------------------
// Usage:
//   node --env-file=.env scripts/import-vocabulary-details.ts <file.json> \
//     [--status draft|reviewed|published] [--dry-run]
//
// The JSON file is an array (or { "items": [...] }) of items using the
// snake_case keys from supabase/migrations/20261228120000_vocabulary_details.sql.
// Each item is identified by `entryId` (UUID) or by `lemma` (+ optional `level`;
// an ambiguous lemma is an error).
//
// Validation runs before any write. Writes are idempotent upserts keyed by
// vocabulary_entry_id, so re-running the same file fixes/refreshes rows.
// Default status is "draft"; only "published" rows are visible to learners.
// ============================================================================

import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import {
  DETAIL_REVIEW_STATUSES,
  nounFormsToRow,
  validateDetailItem,
  verbFormsToRow,
  type DetailReviewStatus,
  type ValidatedDetailContent,
} from "../src/lib/vocabulary/details-schema.ts";
import type { VocabularyDetail } from "../src/types/database.ts";

interface EntryRef {
  id: string;
  lemma: string;
  level: string | null;
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv: string[]): {
  file: string;
  status: DetailReviewStatus;
  dryRun: boolean;
} {
  let file = "";
  let status: DetailReviewStatus = "draft";
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--status") {
      const value = argv[++i];
      if (!value || !(DETAIL_REVIEW_STATUSES as readonly string[]).includes(value)) {
        fail(`--status must be one of: ${DETAIL_REVIEW_STATUSES.join(", ")}`);
      }
      status = value as DetailReviewStatus;
    } else if (arg.startsWith("--")) {
      fail(`Unknown option: ${arg}`);
    } else if (!file) {
      file = arg;
    } else {
      fail(`Unexpected argument: ${arg}`);
    }
  }

  if (!file) {
    fail(
      "Usage: node --env-file=.env scripts/import-vocabulary-details.ts <file.json> [--status draft|reviewed|published] [--dry-run]",
    );
  }
  return { file, status, dryRun };
}

const { file, status, dryRun } = parseArgs(process.argv.slice(2));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  fail("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Run with --env-file=.env.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const raw = JSON.parse(await readFile(file, "utf8")) as unknown;
const items: unknown[] = Array.isArray(raw)
  ? raw
  : raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items)
    ? ((raw as { items: unknown[] }).items)
    : fail('Import file must be a JSON array or { "items": [...] }.');

if (items.length === 0) fail("Import file has no items.");

type RowToWrite = Omit<VocabularyDetail, "created_at" | "updated_at">;

async function resolveEntry(item: Record<string, unknown>): Promise<EntryRef> {
  const entryId = typeof item.entryId === "string" ? item.entryId.trim() : "";
  if (entryId) {
    const { data, error } = await supabase
      .from("vocabulary_entries")
      .select("id, lemma, level")
      .eq("id", entryId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new Error(`vocabulary_entries has no row with id ${entryId}.`);
    return data as EntryRef;
  }

  const lemma = typeof item.lemma === "string" ? item.lemma.trim() : "";
  if (!lemma) throw new Error("Provide entryId or lemma.");

  let query = supabase.from("vocabulary_entries").select("id, lemma, level").eq("lemma", lemma);
  if (typeof item.level === "string" && item.level.trim()) {
    query = query.eq("level", item.level.trim().toUpperCase());
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as EntryRef[];
  if (rows.length === 0) {
    throw new Error(`No vocabulary entry matches lemma "${lemma}"${item.level ? ` at level ${item.level}` : ""}.`);
  }
  if (rows.length > 1) {
    throw new Error(
      `Lemma "${lemma}" matches ${rows.length} entries (${rows
        .map((r) => `${r.id} ${r.level ?? "?"}`)
        .join(", ")}). Add level or entryId.`,
    );
  }
  return rows[0];
}

function toRow(
  entryId: string,
  content: ValidatedDetailContent,
  reviewStatus: DetailReviewStatus,
): RowToWrite {
  const emptyToNull = <T,>(value: T[]): T[] | null => (value.length > 0 ? value : null);
  return {
    vocabulary_entry_id: entryId,
    where_you_see: content.whereYouSee,
    breakdown: emptyToNull(content.breakdown),
    memory_trick: content.memoryTrick,
    common_pairings: emptyToNull(content.commonPairings),
    verb_forms: verbFormsToRow(content.verbForms),
    noun_forms: nounFormsToRow(content.nounForms),
    adjective_forms: content.adjectiveForms,
    ipa: content.ipa,
    usage_note: content.usageNote,
    relations: emptyToNull(content.relations),
    sources: emptyToNull(content.sources),
    content_key: content.contentKey,
    review_status: reviewStatus,
    reviewed_at: reviewStatus === "draft" ? null : new Date().toISOString(),
  };
}

const rows: RowToWrite[] = [];
const errors: string[] = [];
const seenEntries = new Map<string, number>();
const entriesCache = new Map<string, EntryRef>();

for (let index = 0; index < items.length; index++) {
  const rawItem = items[index];
  const label = `Item ${index + 1}`;
  const validation = validateDetailItem(rawItem);
  if (!validation.ok) {
    errors.push(`${label}: ${validation.errors.join(" ")}`);
    continue;
  }

  const item = rawItem as Record<string, unknown>;
  try {
    const cacheKey = typeof item.entryId === "string" && item.entryId.trim()
      ? `id:${item.entryId.trim()}`
      : `lemma:${String(item.lemma).trim()}|${String(item.level ?? "").trim().toUpperCase()}`;
    let entry = entriesCache.get(cacheKey);
    if (!entry) {
      entry = await resolveEntry(item);
      entriesCache.set(cacheKey, entry);
    }
    const firstIndex = seenEntries.get(entry.id);
    if (firstIndex !== undefined) {
      errors.push(
        `${label} (${entry.lemma}): duplicate entry in this file (already used by item ${firstIndex + 1}).`,
      );
      continue;
    }
    seenEntries.set(entry.id, index);
    rows.push(toRow(entry.id, validation.value, status));
  } catch (caught) {
    errors.push(`${label}: ${caught instanceof Error ? caught.message : String(caught)}`);
  }
}

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} error(s). Nothing was written.`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `Validated ${rows.length} item(s) as ${status}${dryRun ? " (dry run, nothing written)" : ""}.`,
);

if (dryRun) process.exit(0);

let written = 0;
for (let i = 0; i < rows.length; i += 50) {
  const chunk = rows.slice(i, i + 50);
  const { error } = await supabase
    .from("vocabulary_details")
    .upsert(chunk, { onConflict: "vocabulary_entry_id" });
  if (error) {
    console.error(
      `Upsert failed after ${written} row(s): ${error.message}. Fix the cause and re-run; upserts are idempotent.`,
    );
    process.exit(1);
  }
  written += chunk.length;
}

console.log(`Wrote ${written} row(s) to vocabulary_details.`);
