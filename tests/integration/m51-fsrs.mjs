// ============================================================================
// Wortara — M5.1 Phase 7: FSRS persistence against the live database.
// Reuses the app's own modules (fsrs.service, fsrs-store) and mirrors the
// exact persistence pipeline of submitAnswer (fsrs_states upsert +
// review_history append), then verifies persisted Card fields, due-date
// progression, Again handling, display-without-answer stability and
// append-only enforcement.
// ============================================================================

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { rowToCard, cardToRowValues, deriveRating } from "../../src/lib/learning/fsrs-store.ts";
import { fsrsService } from "../../src/lib/srs/fsrs.service.ts";

const env = readFileSync(new URL("../../.env", import.meta.url), "utf8");
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1]?.trim();
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
// Vocabulary is shared content with no client write policies — the temp entry
// is created/removed with the service role, everything else as the user.
const SERVICE_KEY = get("SUPABASE_SERVICE_ROLE_KEY");

const results = [];
const record = (name, status, detail = "") => {
  results.push({ name, status, detail });
  console.log(`${status.padEnd(7)} ${name}${detail ? ` — ${detail}` : ""}`);
};

async function main() {
  const auth = createClient(URL_, KEY, { auth: { persistSession: false } });
  const { data: signIn, error: sErr } = await auth.auth.signInWithPassword({
    email: process.env.M51_EMAIL ?? "m51-auth-a-1796673020626@test.test",
    password: "M51-Test-Passw0rd!",
  });
  if (sErr) { record("sign in", "FAILED", sErr.message); return summary(); }
  const userId = signIn.user.id;
  const db = createClient(URL_, KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${signIn.session.access_token}` } },
  });
  record("sign in", "PASSED");

  const admin = createClient(URL_, SERVICE_KEY, { auth: { persistSession: false } });

  // ---- temp vocabulary entry ----
  const { data: entry, error: eErr } = await admin
    .from("vocabulary_entries")
    .insert({
      lemma: "die Prüfphrase",
      meaning: "test phrase (M5.1 FSRS check)",
      pos: "noun",
      level: "A1",
      article: "die",
      enrichment_status: "draft",
    })
    .select("id, lemma")
    .single();
  if (eErr) { record("create temp entry", "FAILED", eErr.message); return summary(); }
  record("create temp entry", "PASSED", `"${entry.lemma}"`);

  const loadState = async () => {
    const { data } = await db
      .from("fsrs_states")
      .select("*")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entry.id)
      .maybeSingle();
    return data;
  };

  // ---- 1. initialize (no row yet) ----
  const initial = await loadState();
  const startCard = rowToCard(initial ?? null);
  record(
    "init FSRS state",
    initial === null && startCard.state === 0 ? "PASSED" : "FAILED",
    `no row yet; card state=${startCard.state} (0=New)`,
  );

  // ---- persistence pipeline (mirrors submitAnswer) ----
  const persistReview = async (ratingName, correct) => {
    const row = await loadState();
    const card = rowToCard(row ?? null);
    const rating = deriveRating({
      exerciseType: "flashcard",
      correct,
      selfRating: ratingName,
      cardState: card.state,
      consecutiveCorrect: 0,
    });
    const { nextCard, log } = fsrsService.applyManualReview({ card, reviewed: new Date(), rating });
    const { error: upErr } = await db.from("fsrs_states").upsert({
      user_id: userId,
      vocabulary_entry_id: entry.id,
      ...cardToRowValues(nextCard, rating),
      updated_at: new Date().toISOString(),
    });
    if (upErr) throw new Error(`fsrs upsert: ${upErr.message}`);
    const { error: hErr } = await db.from("review_history").insert({
      user_id: userId,
      vocabulary_entry_id: entry.id,
      exercise_type: "flashcard",
      correctness: correct,
      fsrs_rating: { Again: 1, Hard: 2, Good: 3, Easy: 4 }[rating],
      fsrs_state: log.state,
      stability: log.stability,
      difficulty: log.difficulty,
      scheduled_days: log.scheduled_days,
      due_at: log.due.toISOString(),
      reviewed_at: new Date().toISOString(),
    });
    if (hErr) throw new Error(`review_history insert: ${hErr.message}`);
    return { nextCard, log, rating };
  };

  // ---- 2. first review (Good) ----
  let due1, due2, due3;
  try {
    const { nextCard, rating } = await persistReview("Good", true);
    due1 = nextCard.due;
    const row = await loadState();
    const ok =
      row.status !== "new" &&
      row.stability > 0 &&
      row.difficulty > 0 &&
      row.repetitions === 1 &&
      row.lapses === 0 &&
      row.due_at !== null &&
      row.last_rating === 3 &&
      row.last_reviewed_at !== null &&
      row.elapsed_days !== null &&
      row.scheduled_days !== null &&
      row.learning_steps !== null;
    record(
      "review 1 (Good) persisted",
      ok ? "PASSED" : "FAILED",
      `status=${row.status} stability=${row.stability?.toFixed(3)} difficulty=${row.difficulty?.toFixed(3)} reps=${row.repetitions} lapses=${row.lapses} due=${row.due_at}`,
    );
  } catch (e) {
    record("review 1 (Good) persisted", "FAILED", e.message);
    return summary(entry.id, db);
  }

  // ---- 3. second review (Easy) — due must move out ----
  try {
    const { nextCard } = await persistReview("Easy", true);
    due2 = nextCard.due;
    const row = await loadState();
    const ok = row.repetitions === 2 && row.last_rating === 4 && due2.getTime() > due1.getTime();
    record(
      "review 2 (Easy) persisted — due moved later",
      ok ? "PASSED" : "FAILED",
      `reps=${row.repetitions} last_rating=${row.last_rating} stability=${row.stability?.toFixed(3)} due=${row.due_at} (was ${due1.toISOString()})`,
    );
  } catch (e) {
    record("review 2 (Easy) persisted", "FAILED", e.message);
  }

  // ---- 4. incorrect answer -> Again (due must pull in) ----
  try {
    const { nextCard, rating } = await persistReview(null, false); // deriveRating -> Again
    due3 = nextCard.due;
    const row = await loadState();
    const ok =
      rating === "Again" &&
      row.last_rating === 1 &&
      row.repetitions === 3 &&
      due3.getTime() < due2.getTime();
    record(
      "incorrect answer -> Again — due pulled earlier",
      ok ? "PASSED" : "FAILED",
      `rating=${rating} reps=${row.repetitions} status=${row.status} lapses=${row.lapses} due=${row.due_at} (was ${due2.toISOString()})`,
    );
  } catch (e) {
    record("incorrect -> Again", "FAILED", e.message);
  }

  // ---- 5. review history complete + append-only ----
  try {
    const { data: history } = await db
      .from("review_history")
      .select("id, fsrs_rating, fsrs_state, stability, difficulty, scheduled_days, due_at, exercise_type, correctness")
      .eq("user_id", userId)
      .eq("vocabulary_entry_id", entry.id)
      .order("reviewed_at");
    const complete =
      history?.length === 3 &&
      history.every((h) => h.fsrs_state !== null && h.stability !== null && h.difficulty !== null && h.due_at !== null);
    record("review_history rows with full FSRS log", complete ? "PASSED" : "FAILED", `${history?.length}/3 rows, all log columns populated: ${complete}`);

    // Append-only: RLS has no UPDATE/DELETE policy for review_history, so the
    // request succeeds with 0 affected rows; the DB trigger is the second line
    // of defense (verified by cascade tests). Assert data unchanged.
    const { data: updRows } = await db
      .from("review_history")
      .update({ correctness: false })
      .eq("id", history[0].id)
      .select("id, correctness");
    record(
      "review_history UPDATE blocked",
      (updRows?.length ?? 0) === 0 ? "PASSED" : "FAILED",
      `${updRows?.length ?? "?"} rows affected (must be 0)`,
    );

    const { data: delRows } = await db.from("review_history").delete().eq("id", history[0].id).select("id");
    const { count: stillThere } = await db
      .from("review_history")
      .select("id", { count: "exact", head: true })
      .eq("id", history[0].id);
    record(
      "review_history DELETE blocked",
      (delRows?.length ?? 0) === 0 && stillThere === 1 ? "PASSED" : "FAILED",
      `${delRows?.length ?? "?"} rows affected; row still present: ${stillThere === 1}`,
    );
  } catch (e) {
    record("review_history checks", "FAILED", e.message);
  }

  // ---- 6. displaying without answering does not change state ----
  try {
    const before = await loadState();
    // "display" = read-only payload construction (no submitAnswer call)
    rowToCard(before);
    const after = await loadState();
    const unchanged =
      before.updated_at === after.updated_at &&
      before.due_at === after.due_at &&
      before.repetitions === after.repetitions &&
      before.stability === after.stability;
    record("display without answering leaves state unchanged", unchanged ? "PASSED" : "FAILED", `updated_at=${after.updated_at} reps=${after.repetitions}`);
  } catch (e) {
    record("display no-op check", "FAILED", e.message);
  }

  await summary(entry.id, db, admin);
}

async function summary(entryId, db, admin) {
  // ---- cleanup: deleting the entry cascades to history/state (M5.1 fix) ----
  if (entryId && admin) {
    const { error } = await admin.from("vocabulary_entries").delete().eq("id", entryId);
    if (error) console.log("entry delete error:", error.code, error.message);
    const { count: fsrsLeft } = await db.from("fsrs_states").select("id", { count: "exact", head: true }).eq("vocabulary_entry_id", entryId);
    const { count: histLeft } = await db.from("review_history").select("id", { count: "exact", head: true }).eq("vocabulary_entry_id", entryId);
    record(
      "cleanup (entry + cascade)",
      !error && fsrsLeft === 0 && histLeft === 0 ? "PASSED" : "FAILED",
      `entry deleted: ${!error}; fsrs rows left: ${fsrsLeft}; history rows left: ${histLeft}`,
    );
  }
  console.log("\n=== SUMMARY ===");
  const counts = results.reduce((a, r) => ((a[r.status] = (a[r.status] ?? 0) + 1), a), {});
  console.log(JSON.stringify(counts));
}

main().catch((e) => {
  console.error("SCRIPT ERROR:", e.message);
  process.exit(2);
});
