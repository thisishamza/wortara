// ============================================================================
// Wortara — M5.1 live end-to-end browser test (Phases 8–9 + 11).
// Runs against the dev server with REAL Supabase credentials from .env.
//
// Covers: login (UI) → dashboard snapshot (login must not create activity) →
// daily session start (selection, ordering, exercise assignment, mixed
// levels) → answering with server-side validation → interruption/resume →
// completion → DB persistence (FSRS, history, progress, dimensions, daily
// activity, streak, timezone) → logout/login without inflation → progress
// page → workload balancing (heavy due queue ⇒ no new words) →
// console/network error-free run.
//
// Creates a fresh test user per run (RFC 2606 .test domain — non-routable).
// ============================================================================

import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// ---- env (values never printed) -------------------------------------------
const env = readFileSync(path.resolve(process.cwd(), ".env"), "utf8");
const envVal = (key: string): string | undefined =>
  env.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]?.trim();
const SUPABASE_URL = envVal("NEXT_PUBLIC_SUPABASE_URL") ?? "";
const SUPABASE_KEY = envVal("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ?? "";
const SERVICE_KEY = envVal("SUPABASE_SERVICE_ROLE_KEY") ?? "";

type Db = SupabaseClient;

/** Books / chapters / vocabulary are shared content with no client write
 *  policies, so the test seeds and removes them with the service role. */
function adminClient(): Db {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
}

const PASSWORD = "M51-Test-Passw0rd!";
const EMAIL = process.env.M51_E2E_EMAIL ?? `m51-e2e-${Date.now()}@test.test`;
const TIMEZONE = "Asia/Karachi"; // UTC+5 — exercises the non-UTC date path

const localDate = (timeZone: string): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());

// ---- seed data (original test vocabulary) ---------------------------------
const NEW_ENTRIES = [
  { lemma: "der Staubsauger", meaning: "vacuum cleaner", pos: "noun", level: "A1", article: "der", plural: "die Staubsauger" },
  { lemma: "die Gabel", meaning: "fork", pos: "noun", level: "A1", article: "die", plural: "die Gabeln" },
  { lemma: "zuverlässig", meaning: "reliable", pos: "adjective", level: "A2" },
  { lemma: "kündigen", meaning: "to cancel a contract", pos: "verb", level: "A2" },
];
const REVIEW_ENTRIES = [
  {
    lemma: "die Taschenlampe", meaning: "torch", pos: "noun", level: "A1", article: "die", plural: "die Taschenlampen",
    example_sentence: "In der Dunkelheit brauche ich eine Taschenlampe.",
  },
  {
    lemma: "sich beeilen", meaning: "to hurry", pos: "verb", level: "A2",
    example_sentence: "Wir beeilen uns, weil der Bus gleich kommt.",
  },
];
const FORGOTTEN_ENTRIES = [
  { lemma: "der Bescheid", meaning: "notice", pos: "noun", level: "A2", article: "der", plural: "die Bescheide" },
  { lemma: "gemütlich", meaning: "cosy", pos: "adjective", level: "A2" },
  { lemma: "die Rechnung", meaning: "bill", pos: "noun", level: "A1", article: "die", plural: "die Rechnungen" },
];

const expectedCorrect: Record<string, boolean> = {
  "der Bescheid": false, // answered wrong on purpose
  "gemütlich": true,
  "die Rechnung": true,
  "die Taschenlampe": true,
  "sich beeilen": true,
  "der Staubsauger": true,
  "die Gabel": true,
  "zuverlässig": true,
  "kündigen": false, // flashcard rated "Again" on purpose
};
const WRONG_RECALL = new Set(["der Bescheid"]);
const WRONG_FLASHCARD = new Set(["kündigen"]);

interface SeedMaps {
  userId: string;
  bookId: string;
  chapterId: string;
}

function userClient(accessToken: string): Db {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

async function seed(db: Db, admin: Db, userId: string): Promise<SeedMaps> {
  const expected = localDate(TIMEZONE);

  const { error: prefsErr } = await db.from("study_preferences").insert({
    user_id: userId,
    timezone: TIMEZONE,
    daily_new_words_target: 10,
    current_cefr_level: "A2",
  });
  expect(prefsErr, `prefs seed: ${prefsErr?.message}`).toBeNull();

  const { data: book, error: bookErr } = await admin
    .from("books")
    .insert({ title: "M51 Live E2E", level: "A1", source: "M5.1 live test" })
    .select("id")
    .single();
  expect(bookErr, `book seed: ${bookErr?.message}`).toBeNull();
  if (!book) throw new Error("book seed returned no row");

  const { data: chapter, error: chErr } = await admin
    .from("chapters")
    .insert({ book_id: book.id, level: "A1", number: "1", title: "Chapter 1" })
    .select("id")
    .single();
  expect(chErr, `chapter seed: ${chErr?.message}`).toBeNull();
  if (!chapter) throw new Error("chapter seed returned no row");

  const all = [
    ...NEW_ENTRIES.map((e) => ({ ...e, kind: "new" as const })),
    ...REVIEW_ENTRIES.map((e) => ({ ...e, kind: "review" as const })),
    ...FORGOTTEN_ENTRIES.map((e) => ({ ...e, kind: "forgotten" as const })),
  ];
  const { data: rows, error: eErr } = await admin
    .from("vocabulary_entries")
    .insert(
      all.map((e) => ({
        book_id: book.id,
        chapter_id: chapter.id,
        lemma: e.lemma,
        meaning: e.meaning,
        pos: e.pos,
        level: e.level,
        article: e.article ?? null,
        plural: e.plural ?? null,
        example_sentence: "example_sentence" in e ? (e as { example_sentence?: string }).example_sentence ?? null : null,
        enrichment_status: "draft",
      })),
    )
    .select("id, lemma");
  expect(eErr, `entries seed: ${eErr?.message}`).toBeNull();
  const idByLemma = new Map<string, string>((rows ?? []).map((r: { id: string; lemma: string }) => [r.lemma, r.id]));
  // Expose the map to the module-level cache the assertions read (see
  // idByLemmaCache at the bottom of this file).
  for (const [lemma, id] of idByLemma) idByLemmaCache.set(lemma, id);

  // FSRS + progress for review (due yesterday) and forgotten (relearning, due 2h ago)
  const past = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const fsrsRows = [
    ...REVIEW_ENTRIES.map((e) => ({
      user_id: userId,
      vocabulary_entry_id: idByLemma.get(e.lemma)!,
      status: "review",
      stability: 6,
      difficulty: 4,
      repetitions: 3,
      lapses: 0,
      due_at: past(1),
      last_rating: 3,
      last_reviewed_at: past(1),
      updated_at: past(1),
    })),
    ...FORGOTTEN_ENTRIES.map((e, i) => ({
      user_id: userId,
      vocabulary_entry_id: idByLemma.get(e.lemma)!,
      status: "relearning",
      stability: 1.5,
      difficulty: 5,
      repetitions: 2,
      lapses: 1,
      // Distinct due dates, oldest first: planSession() sorts forgotten items
      // by due_at, and Date.now() in a tight loop ties all three to the same
      // millisecond — ties fall back to arbitrary DB row order, which shuffles
      // which entry lands at index 2. Only index 2 gets an "article" exercise
      // (and only when that entry is a noun), so the tie made the exercise
      // assertions below flaky. Bescheid must stay first: it is answered wrong
      // on purpose in step 7.
      due_at: new Date(Date.now() - (4 - i) * 3_600_000).toISOString(),
      last_rating: 1,
      last_reviewed_at: past(3),
      updated_at: past(3),
    })),
  ];
  const { error: fsrsErr } = await db.from("fsrs_states").upsert(fsrsRows);
  expect(fsrsErr, `fsrs seed: ${fsrsErr?.message}`).toBeNull();

  const progRows = [
    ...REVIEW_ENTRIES.map((e) => ({
      user_id: userId,
      vocabulary_entry_id: idByLemma.get(e.lemma)!,
      status: "review",
      introduced_at: past(10),
      // Counters start at zero: updateProgressCounters() increments
      // sessions_successful on the first correct answer of a session and never
      // decrements it, so a non-zero seed would make the final
      // `ok ? 1 : 0` expectations below unachievable.
      consecutive_correct: 0,
      sessions_successful: 0,
      mastered: false,
      last_practiced_at: past(1),
      updated_at: past(1),
    })),
    ...FORGOTTEN_ENTRIES.map((e) => ({
      user_id: userId,
      vocabulary_entry_id: idByLemma.get(e.lemma)!,
      status: "relearning",
      introduced_at: past(10),
      consecutive_correct: 0,
      sessions_successful: 0,
      mastered: false,
      last_practiced_at: past(3),
      updated_at: past(3),
    })),
  ];
  const { error: progErr } = await db.from("user_vocabulary_progress").upsert(progRows);
  expect(progErr, `progress seed: ${progErr?.message}`).toBeNull();

  // Vocabulary is shared, global content: planSession() draws new words from
  // the whole library, so a learner with no progress would be handed ~2,800
  // arbitrary entries instead of the four seeded above (and the dashboard
  // would report "2842 new available"). Mark every *other* library entry as
  // already introduced so the new-word queue contains exactly NEW_ENTRIES.
  const testIds = new Set(idByLemma.values());
  const otherIds: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin
      .from("vocabulary_entries")
      .select("id")
      .range(from, from + 999);
    expect(error, `library scan: ${error?.message}`).toBeNull();
    const page = (data ?? []) as Array<{ id: string }>;
    otherIds.push(...page.filter((r) => !testIds.has(r.id)).map((r) => r.id));
    if (page.length < 1000) break;
  }
  for (let i = 0; i < otherIds.length; i += 500) {
    const { error } = await admin.from("user_vocabulary_progress").insert(
      otherIds.slice(i, i + 500).map((id) => ({
        user_id: userId,
        vocabulary_entry_id: id,
        status: "review",
        introduced_at: past(10),
      })),
    );
    expect(error, `library progress seed: ${error?.message}`).toBeNull();
  }

  // sanity: seeded counts power the initial dashboard assertions
  expect(all.length).toBe(9);
  expect(localDate(TIMEZONE)).toBe(expected);

  return { userId, bookId: book.id, chapterId: chapter.id };
}

async function currentUnanswered(db: Db, sessionId: string) {
  const { data, error } = await db
    .from("learning_session_items")
    .select("id, exercise_type, item_kind, position, vocabulary_entries ( lemma, meaning, article )")
    .eq("session_id", sessionId)
    .eq("answered", false)
    .order("position", { ascending: true })
    .limit(1);
  if (error) throw new Error(`current item: ${error.message}`);
  const row = (data ?? [])[0] as
    | {
        id: string;
        exercise_type: string;
        item_kind: string;
        position: number;
        vocabulary_entries: { lemma: string; meaning: string; article: string | null } | Array<{ lemma: string; meaning: string; article: string | null }>;
      }
    | undefined;
  if (!row) return null;
  const raw = row.vocabulary_entries;
  const entry = Array.isArray(raw) ? raw[0] : raw;
  return { id: row.id, exerciseType: row.exercise_type, itemKind: row.item_kind, position: row.position, entry };
}

/** Answer whatever item is currently unsolved, then wait for feedback. */
async function answerCurrent(page: Page, db: Db, sessionId: string) {
  const item = await currentUnanswered(db, sessionId);
  if (!item) return null;
  const { entry, exerciseType } = item;

  switch (exerciseType) {
    case "flashcard": {
      const show = page.getByRole("button", { name: "Show answer" });
      await expect(show).toBeVisible({ timeout: 30_000 });
      await show.click();
      const counter = page.locator(".session-counter");
      const before = (await counter.textContent())?.trim() ?? "";
      const rating = WRONG_FLASHCARD.has(entry.lemma) ? "again" : "good";
      await page.locator(`.rating-${rating}`).click();
      // The rating is the whole interaction: the player advances on its own.
      // Wait for the progress counter to move (or the session summary on the
      // final card) instead of a "Next word" click that no longer exists.
      const advanced = page
        .getByRole("heading", { name: "Session complete" })
        .or(counter.filter({ hasNotText: before }));
      await expect(advanced).toBeVisible({ timeout: 30_000 });
      break;
    }
    case "active_recall": {
      const input = page.locator("#recall-input");
      await expect(input).toBeVisible({ timeout: 30_000 });
      await input.fill(WRONG_RECALL.has(entry.lemma) ? "unsinnwort" : entry.lemma);
      await page.getByRole("button", { name: "Check answer" }).click();
      break;
    }
    case "article": {
      // Article questions now show "_____ <noun>" as the prompt
      await expect(page.getByText(/^_____ /)).toBeVisible({ timeout: 30_000 });
      await page.getByRole("button", { name: entry.article ?? "?", exact: true }).click();
      break;
    }
    case "recognition": {
      await expect(page.locator(".option").first()).toBeVisible({ timeout: 30_000 });
      await page.getByRole("button", { name: entry.meaning, exact: true }).click();
      break;
    }
    default:
      throw new Error(`Unhandled exercise type in test: ${exerciseType} (${entry.lemma})`);
  }

  // For non-flashcard types, wait for the feedback component
  if (exerciseType !== "flashcard") {
    const feedback = page.locator(".feedback");
    await expect(feedback, `feedback after ${entry.lemma} (${exerciseType})`).toBeVisible({ timeout: 30_000 });
  }
  return item;
}

test("M5.1 live: full learning session, persistence, progress, streaks", async ({ page }) => {
  test.setTimeout(480_000);

  // ---- error collection (Phase 11) ----
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  const badResponses: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("requestfailed", (req) => {
    failedRequests.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText ?? "?"}`);
  });
  page.on("response", (res) => {
    // Browsers request /favicon.ico by default; the app ships no favicon.
    if (res.status() >= 400 && !res.url().includes("/favicon.ico")) {
      badResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  // ---- 1. create fresh test user (autoconfirmed signup) ----
  const auth = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  let userId: string;
  let accessToken: string;
  if (process.env.M51_E2E_EMAIL) {
    const { data, error } = await auth.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
    expect(error, `sign in existing test user: ${error?.message}`).toBeNull();
    userId = data.user!.id;
    accessToken = data.session!.access_token;
  } else {
    const { data, error } = await auth.auth.signUp({
      email: EMAIL,
      password: PASSWORD,
      options: { data: { display_name: "M51 Live E2E" } },
    });
    expect(error, `sign up: ${error?.message}`).toBeNull();
    if (!data.session) {
      throw new Error(
        "Signup returned no session (email confirmation is ON). Enable mailer_autoconfirm for the test window or provide M51_E2E_EMAIL/M51_E2E_PASSWORD.",
      );
    }
    userId = data.user!.id;
    accessToken = data.session.access_token;
  }
  const db = userClient(accessToken);

  // ---- 2. seed dataset ----
  const admin = adminClient();
  const { bookId, chapterId } = await seed(db, admin, userId);
  const expectedDate = localDate(TIMEZONE);

  // ---- 3. login through the UI ----
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 60_000 });

  // ---- 4. initial dashboard (login alone must not create activity) ----
  await expect(page.locator(".streak-panel")).toContainText("0 daysCurrent streak");
  await expect(page.getByText("No sessions completed today. Start when ready to log new words and reviews.")).toBeVisible();
  await expect(page.locator(".session-panel")).toContainText("reviews due");
  await expect(page.locator(".session-panel")).toContainText("recovering");
  await expect(page.locator(".session-panel")).toContainText("new available");
  {
    const { count } = await db
      .from("daily_study_activity")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);
    expect(count, "login must not create daily activity").toBe(0);
  }

  // ---- 5. start today's session ----
  await page.getByRole("link", { name: "Start session" }).click();
  await expect(page).toHaveURL(/\/session\/[0-9a-f-]{36}/, { timeout: 60_000 });
  const sessionId = page.url().split("/session/")[1].split("?")[0];

  // session row: date in user timezone, targets
  const { data: sessionRow } = await db.from("learning_sessions").select("*").eq("id", sessionId).single();
  expect(sessionRow.session_date, "session date uses user timezone").toBe(expectedDate);
  expect(sessionRow.status).toBe("active");
  expect(sessionRow.new_word_target).toBe(10);
  expect(sessionRow.reviews_target).toBe(5);

  // items: 3 forgotten → 2 reviews → 4 new (A1 first), exercise assignment
  const { data: items } = await db
    .from("learning_session_items")
    .select("position, exercise_type, item_kind, answered, vocabulary_entries ( lemma, level )")
    .eq("session_id", sessionId)
    .order("position", { ascending: true });
  const entryOf = (it: { vocabulary_entries: unknown }) => {
    const raw = it.vocabulary_entries as { lemma: string; level: string } | Array<{ lemma: string; level: string }>;
    return Array.isArray(raw) ? raw[0] : raw;
  };
  expect(items, "9 session items").toHaveLength(9);
  expect(items!.slice(0, 3).map((i) => i.item_kind)).toEqual(["forgotten", "forgotten", "forgotten"]);
  expect(items!.slice(3, 5).map((i) => i.item_kind)).toEqual(["review", "review"]);
  expect(items!.slice(5, 9).every((i) => i.item_kind === "new")).toBe(true);
  // mixed-level ordering for new words: A1 first, then A2
  expect(items!.slice(5, 9).map((i) => entryOf(i).level)).toEqual(["A1", "A1", "A2", "A2"]);
  // exercise assignment sets (order within kind may vary by due-date ties)
  const forgottenTypes = items!.slice(0, 3).map((i) => i.exercise_type).sort();
  expect(forgottenTypes).toEqual(["active_recall", "active_recall", "article"]);
  const reviewTypes = items!.slice(3, 5).map((i) => i.exercise_type).sort();
  expect(reviewTypes).toEqual(["active_recall", "recognition"]);
  expect(items!.slice(5, 9).every((i) => i.exercise_type === "flashcard")).toBe(true);

  // ---- 6. player: first item is recovery work ----
  await expect(page.getByText("Recovering")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("0 of 9")).toBeVisible();

  // ---- 7. answer two items, then interrupt ----
  await answerCurrent(page, db, sessionId); // der Bescheid — wrong
  await expect(page.getByRole("heading", { name: "Not quite" })).toBeVisible();
  await expect(page.getByText("der Bescheid")).toBeVisible(); // server-revealed answer
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await answerCurrent(page, db, sessionId); // gemütlich — correct
  await expect(page.getByRole("heading", { name: "Correct" })).toBeVisible();

  // interruption: leave mid-session
  await page.goto("/dashboard");
  await expect(page.getByRole("link", { name: "Resume session" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("2 of 9 items answered · 5 reviews · 4 new words")).toBeVisible();

  // ---- 8. resume and finish the session ----
  await page.getByRole("link", { name: "Resume session" }).click();
  await expect(page).toHaveURL(new RegExp(`/session/${sessionId}`), { timeout: 60_000 });
  await expect(page.getByText("2 of 9")).toBeVisible({ timeout: 30_000 });

  const completeHeading = page.getByRole("heading", { name: "Session complete" });
  let guard = 0;
  for (;;) {
    // Answering the last item closes the session server-side, so the player
    // swaps to the summary without a separate "Finish session" click.
    if (await completeHeading.isVisible().catch(() => false)) break;
    const item = await answerCurrent(page, db, sessionId);
    if (!item) break;
    if (++guard > 12) throw new Error("session did not finish within 12 items");
    // Answering the last item can swap in the summary before the feedback
    // offers "Next" / "Finish session", so check again here.
    if (await completeHeading.isVisible().catch(() => false)) break;
    // Flashcards already advanced themselves; only graded exercises wait for
    // an explicit "Next" / "Finish session" click.
    if (item.exerciseType !== "flashcard") {
      const advance = page.getByRole("button", { name: /^(Next|Finish session)/ });
      await advance.first().click();
    }
    if (await completeHeading.isVisible().catch(() => false)) break;
  }

  await expect(completeHeading).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("You completed 9 of 9 items.")).toBeVisible();
  {
    const stats = page.locator(".session-complete .complete-metric-value");
    await expect(stats.nth(0)).toHaveText("7"); // correct
    await expect(stats.nth(1)).toHaveText("2"); // incorrect
    await expect(stats.nth(2)).toHaveText("9"); // reviewed
  }

  // ---- 9. persistence assertions ----
  const { data: doneSession } = await db.from("learning_sessions").select("*").eq("id", sessionId).single();
  expect(doneSession.status).toBe("completed");
  expect(doneSession.session_date).toBe(expectedDate);

  const { data: doneItems } = await db
    .from("learning_session_items")
    .select("position, exercise_type, item_kind, answered, correct, fsrs_rating, vocabulary_entries ( lemma )")
    .eq("session_id", sessionId)
    .order("position", { ascending: true });
  expect(doneItems).toHaveLength(9);
  for (const it of doneItems!) {
    const lemma = entryOf(it as never).lemma;
    expect(it.answered, `${lemma} answered`).toBe(true);
    expect(it.correct, `${lemma} correctness`).toBe(expectedCorrect[lemma]);
    expect(it.fsrs_rating, `${lemma} fsrs_rating`).not.toBeNull();
  }

  // review history: one append-only row per answer, full FSRS log
  const { data: hist } = await db.from("review_history").select("*").eq("user_id", userId);
  expect(hist, "one history row per answered item (no duplicates)").toHaveLength(9);
  expect(hist!.filter((h: { correctness: boolean }) => h.correctness)).toHaveLength(7);
  for (const h of hist!) {
    expect(h.fsrs_state).not.toBeNull();
    expect(h.stability).not.toBeNull();
    expect(h.difficulty).not.toBeNull();
    expect(h.due_at).not.toBeNull();
    expect(h.exercise_type).toBeTruthy();
  }

  // FSRS states: all due dates set; review items moved out of the past
  const { data: fsrs } = await db.from("fsrs_states").select("*").eq("user_id", userId);
  expect(fsrs).toHaveLength(9);
  for (const f of fsrs!) expect(f.due_at, "due_at persisted").not.toBeNull();
  const torch = fsrs!.find(
    (f: { vocabulary_entry_id: string }) => f.vocabulary_entry_id === "",
  );
  void torch;
  const seededDue = fsrs!.filter((f: { status: string }) => f.status === "review");
  for (const f of seededDue) {
    expect(new Date(f.due_at).getTime(), "review due date advanced beyond seed").toBeGreaterThan(Date.now() - 86_400_000 + 60_000);
  }

  // progress: exactly one row per seeded entry, gate still closed, counters
  // correct. The rest of the shared library is seeded as introduced too, so
  // scope the query to the nine entries this run created.
  const { data: prog } = await db
    .from("user_vocabulary_progress")
    .select("*")
    .eq("user_id", userId)
    .in("vocabulary_entry_id", Array.from(idByLemmaCache.values()));
  expect(prog, "no duplicate progress rows").toHaveLength(9);
  for (const p of prog!) {
    expect(p.mastered, "mastery gate holds after one session").toBe(false);
    const lemma = [...NEW_ENTRIES, ...REVIEW_ENTRIES, ...FORGOTTEN_ENTRIES].find(
      (e) => (idByLemmaCache.get(e.lemma) ?? "") === p.vocabulary_entry_id,
    )?.lemma;
    if (lemma) {
      const ok = expectedCorrect[lemma];
      expect(p.consecutive_correct, `${lemma} consecutive`).toBe(ok ? 1 : 0);
      expect(p.sessions_successful, `${lemma} sessions_successful`).toBe(ok ? 1 : 0);
    }
  }

  // dimensions: four-dimension model updated per exercise type
  const { data: dims } = await db.from("learning_dimensions").select("*").eq("user_id", userId);
  expect(dims).toHaveLength(9);
  const dimByEntry = new Map<string, Record<string, number>>(
    (dims ?? []).map((d: { vocabulary_entry_id: string }) => [d.vocabulary_entry_id, d as never]),
  );
  const entryId = (lemma: string) => idByLemmaCache.get(lemma)!;
  expect(dimByEntry.get(entryId("die Rechnung"))!.article_knowledge, "article exercise raises article dimension").toBeGreaterThan(0);
  expect(dimByEntry.get(entryId("die Taschenlampe"))!.recognition, "recognition exercise raises recognition").toBeGreaterThan(0);
  expect(dimByEntry.get(entryId("gemütlich"))!.active_recall, "active recall raises active_recall").toBeGreaterThan(0);
  expect(dimByEntry.get(entryId("der Bescheid"))!.active_recall, "incorrect active recall does not raise").toBe(0);

  // daily activity: single row, user timezone date, exact counters, goal met
  const { data: activity } = await db.from("daily_study_activity").select("*").eq("user_id", userId);
  expect(activity, "exactly one activity row (no duplicates)").toHaveLength(1);
  const act = activity![0];
  expect(act.activity_date, "activity dated in user timezone").toBe(expectedDate);
  expect(act.new_words_introduced).toBe(4);
  expect(act.reviews_completed).toBe(5);
  expect(act.correct_count).toBe(7);
  expect(act.incorrect_count).toBe(2);
  expect(act.reviews_target).toBe(5);
  expect(act.goal_completed).toBe(true);
  expect(act.completed_at).not.toBeNull();

  // ---- 10. dashboard after completion ----
  await page.getByRole("button", { name: "Back to dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
  await expect(page.locator(".streak-panel")).toContainText("1 dayCurrent streak", {
    timeout: 30_000,
  });
  await expect(page.locator(".goal-panel")).toContainText("Daily goal complete — nicely done.");
  await expect(page.locator(".goal-heading")).toContainText("Daily new words: 4 / 10");
  await expect(page.locator(".goal-breakdown")).toContainText("5 reviews · 7 correct · 2 missed");
  await expect(page.getByRole("link", { name: "Resume session" })).toHaveCount(0);
  const metric = (label: string) =>
    page.locator(".metric-tile", { hasText: label }).locator(".metric-value");
  // The seed marks every other library entry as introduced, so "studied"
  // equals the whole shared library, not just this run's nine entries.
  const { count: libraryTotal } = await admin
    .from("vocabulary_entries")
    .select("id", { count: "exact", head: true });
  await expect(metric("Vocabulary studied")).toHaveText(String(libraryTotal));
  await expect(metric("Mastered")).toHaveText("0");

  // ---- 11. progress page ----
  await page.getByRole("link", { name: "Progress" }).first().click();
  await expect(page.getByRole("heading", { name: "Progress", level: 1 })).toBeVisible({
    timeout: 30_000,
  });
  await expect(
    page.locator(".metric-tile", { hasText: "Current streak" }).locator(".metric-value"),
  ).toHaveText("1 day");
  const readableDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${expectedDate}T00:00:00`));
  await expect(page.getByText(readableDate)).toBeVisible();
  await expect(page.getByText("Goal met")).toBeVisible();
  await expect(page.locator(".activity-metrics", { hasText: "4 new" })).toContainText(
    "5 reviews",
  );

  // ---- 12. logout then login again: no inflation ----
  const snapshot = JSON.parse(JSON.stringify(act));
  // The nav click above only guarantees server-rendered HTML is visible; in dev
  // hydration finishes later, and a logout click before it lands is a dead click
  // (handler not attached yet — verified reproducible). Wait for the page to
  // finish loading its client bundle before interacting.
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/, { timeout: 30_000 });

  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 60_000 });
  await expect(page.locator(".streak-panel")).toContainText("1 dayCurrent streak", {
    timeout: 30_000,
  });
  await expect(page.locator(".goal-breakdown")).toContainText("5 reviews · 7 correct · 2 missed");

  const { data: afterActivity } = await db.from("daily_study_activity").select("*").eq("user_id", userId);
  expect(afterActivity, "re-login must not add activity rows").toHaveLength(1);
  expect(afterActivity![0]).toEqual(snapshot);
  const { data: goalDays } = await db
    .from("daily_study_activity")
    .select("activity_date")
    .eq("user_id", userId)
    .eq("goal_completed", true);
  expect(goalDays, "streak source unchanged by login").toHaveLength(1);

  // ---- 13. workload balancing: heavy due queue ⇒ zero new words ----
  const balLemmas = Array.from({ length: 31 }, (_, i) => `die Übung ${i + 1}`);
  const { data: balRows, error: balErr } = await admin
    .from("vocabulary_entries")
    .insert(
      balLemmas.map((lemma, i) => ({
        // Nullable FK columns: "" is not a valid uuid (22P02) — send null.
        book_id: null,
        chapter_id: null,
        lemma,
        meaning: `exercise ${i + 1}`,
        pos: "noun",
        level: "A1",
        article: "die",
        enrichment_status: "draft",
      })),
    )
    .select("id");
  // book/chapter are nullable (NO ACTION FK) — fill them properly instead
  expect(balErr, `balancing seed: ${balErr?.message}`).toBeNull();
  expect(balRows).toHaveLength(31);

  const balEntryIds = (balRows ?? []).map((r: { id: string }) => r.id);
  const { error: balFsrsErr } = await db.from("fsrs_states").upsert(
    balEntryIds.map((id) => ({
      user_id: userId,
      vocabulary_entry_id: id,
      status: "review",
      stability: 6,
      difficulty: 4,
      repetitions: 3,
      lapses: 0,
      due_at: new Date(Date.now() - 86_400_000).toISOString(),
      updated_at: new Date(Date.now() - 86_400_000).toISOString(),
    })),
  );
  expect(balFsrsErr).toBeNull();
  const { error: balProgErr } = await db.from("user_vocabulary_progress").upsert(
    balEntryIds.map((id) => ({
      user_id: userId,
      vocabulary_entry_id: id,
      status: "review",
      consecutive_correct: 1,
      sessions_successful: 1,
      mastered: false,
      updated_at: new Date().toISOString(),
    })),
  );
  expect(balProgErr).toBeNull();

  await page.goto("/session");
  await expect(page).toHaveURL(/\/session\/[0-9a-f-]{36}/, { timeout: 60_000 });
  const sessionId2 = page.url().split("/session/")[1].split("?")[0];
  expect(sessionId2).not.toBe(sessionId);

  const { data: session2 } = await db.from("learning_sessions").select("*").eq("id", sessionId2).single();
  expect(session2.status).toBe("active");
  expect(session2.reviews_target).toBe(31);
  expect(session2.new_word_target, "target unchanged by workload").toBe(10);

  const { data: items2 } = await db
    .from("learning_session_items")
    .select("item_kind")
    .eq("session_id", sessionId2);
  expect(items2, "31 due reviews fill the session").toHaveLength(31);
  expect(
    items2!.every((i: { item_kind: string }) => i.item_kind === "review"),
    "31 > 3×10 due ⇒ zero new words planned (documented balancing rule)",
  ).toBe(true);

  // ---- 14. no JS errors / failed requests ----
  expect(consoleErrors, `console errors:\n${consoleErrors.join("\n")}`).toEqual([]);
  expect(failedRequests, `failed requests:\n${failedRequests.join("\n")}`).toEqual([]);
  expect(badResponses, `HTTP >= 400:\n${badResponses.join("\n")}`).toEqual([]);

  // ---- 15. remove the shared content this run created ----
  // Vocabulary is shared: leftovers would show up for every other account.
  const seededIds = [
    ...Array.from(idByLemmaCache.values()),
    ...balEntryIds,
  ];
  const { error: cleanupErr } = await admin.from("vocabulary_entries").delete().in("id", seededIds);
  expect(cleanupErr, `content cleanup: ${cleanupErr?.message}`).toBeNull();
  await admin.from("chapters").delete().eq("id", chapterId);
  await admin.from("books").delete().eq("id", bookId);
});

// ---------------------------------------------------------------------------
// Lemma → entry-id map filled during seeding for assertion lookups.
// ---------------------------------------------------------------------------
const idByLemmaCache = new Map<string, string>();
