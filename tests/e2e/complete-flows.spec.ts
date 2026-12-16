// ============================================================================
// Wortara — complete end-to-end flows
// Login (fixed test account) → dashboard → daily session (flashcard run)
// → study run (card run with recall ratings) → quiz (all question types,
// answered from the server-stored ground truth) → vocabulary search +
// word detail → progress → a mastery drive on one target word
// (Reisebüro: scoped study runs lift its dimensions, chapter-scoped quiz
// attempts supply the required successful sessions) → dashboard "Mastered"
// count comparison.
//
// Runs against the already-running dev server. For the :3001 instance use:
//   WORTARA_BASE_URL=http://localhost:3001 npx playwright test tests/e2e/complete-flows.spec.ts
// ============================================================================

import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

// ---- env (values never printed) -------------------------------------------
const env = readFileSync(path.resolve(process.cwd(), ".env"), "utf8");
const envVal = (key: string): string | undefined =>
  env.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]?.trim();
const SUPABASE_URL = envVal("NEXT_PUBLIC_SUPABASE_URL") ?? "";
const SERVICE_KEY = envVal("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const EMAIL = "test.local@example.com";
const PASSWORD = "Test@123";
const USER_ID = "e2a631f6-b7af-46d1-b13b-b77353d0e423";

// Target word for the mastery drive: a noun with an article and an example
// sentence, located in a chapter with fewer words than the study limit, so
// scoped study runs deterministically include it.
const TARGET_ID = "c9e5cafd-6ed3-4c74-87fd-82078ef9d580";
const TARGET_CHAPTER_ID = "3c3967d3-fa76-48a8-b3d3-eca267b001d6";

interface StoredQuestion {
  id: string;
  type: "de_en" | "en_de" | "article";
  prompt: string;
  options: string[] | null;
  answer: string;
}

function adminClient() {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
}

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 60_000 });
}

/** Reads the "Mastered" value from the dashboard's vocabulary summary. */
async function masteredValue(page: Page): Promise<number> {
  const el = page.locator(".vocab-stat", { hasText: "Mastered" }).locator(".metric-value");
  const text = ((await el.textContent()) ?? "0").trim();
  return parseInt(text, 10);
}

/** Reads the total from the session counter (e.g. "0 of 10"). */
async function readTotalFromCounter(page: Page): Promise<number> {
  const counter = page.locator(".session-counter").first();
  await counter.waitFor({ state: "visible", timeout: 30_000 });
  const text = (await counter.textContent()) ?? "";
  const match = text.match(/(\d+) of (\d+)/);
  if (!match) throw new Error(`cannot parse counter text: ${text}`);
  return parseInt(match[2]!, 10);
}

// ---------------------------------------------------------------------------
// Daily session — every new-word item is a flashcard: "Show answer", then
// rate Easy (the rating advances to the next card immediately).
// ---------------------------------------------------------------------------

async function finishDailySession(page: Page) {
  const total = await readTotalFromCounter(page);
  for (let i = 0; i < total; i++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    await page.getByRole("button", { name: /Easy Instant/ }).click();
  }
  await expect(page.getByRole("heading", { name: "Session complete" })).toBeVisible({
    timeout: 30_000,
  });
  // total of total answered, 0 incorrect (every flashcard was rated Easy)
  const values = await page.locator(".complete-metric-value").allTextContents();
  expect(values).toHaveLength(3);
  expect(values[1]).toBe("0");
}

// ---------------------------------------------------------------------------
// Study run — generic drain: reveal each card ("Show answer") and rate it
// Easy, until the "Study complete" summary appears.
// ---------------------------------------------------------------------------

async function drainStudyRun(page: Page) {
  // Drain exactly `total` cards: reveal each ("Show answer") and rate it
  // Easy, then wait for the "Study complete" summary.
  const total = await readTotalFromCounter(page);
  for (let i = 0; i < total; i++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    await page.getByRole("button", { name: /Easy Instant/ }).click();
  }
  await expect(page.getByRole("heading", { name: "Study complete" })).toBeVisible({
    timeout: 30_000,
  });
}

/**
 * Drain a study run but only rate the card for `targetLemma` Easy; every
 * other card is skipped (skip advances without a rating, so this is fast).
 */
async function drainStudyRunTargeting(page: Page, targetLemma: string) {
  const total = await readTotalFromCounter(page);
  for (let i = 0; i < total; i++) {
    const lemma = ((await page.locator(".study-lemma").textContent()) ?? "");
    if (lemma.includes(targetLemma)) {
      await page.getByRole("button", { name: "Show answer" }).click();
      await page.getByRole("button", { name: /Easy Instant/ }).click();
    } else {
      await page.getByRole("button", { name: "Skip for now" }).click();
    }
  }
  await expect(page.getByRole("heading", { name: "Study complete" })).toBeVisible({
    timeout: 30_000,
  });
}

async function getAttemptQuestions(admin: ReturnType<typeof adminClient>, attemptId: string) {
  const { data, error } = await admin
    .from("quiz_attempts")
    .select("questions")
    .eq("id", attemptId)
    .single();
  expect(error, `attempt row: ${error?.message}`).toBeNull();
  const questions = (data!.questions ?? []) as StoredQuestion[];
  expect(questions.length).toBeGreaterThan(0);
  return questions;
}

/** Starts the default quiz (10 questions) and answers all of them correctly. */
async function runQuizFlow(page: Page) {
  await page.goto("/quiz");
  await expect(page.getByRole("heading", { name: "Vocabulary quiz" })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: /Start \d+-question quiz/ }).click();
  await expect(page).toHaveURL(/\/quiz\/run\?attempt=/, { timeout: 60_000 });
  const attemptId = new URL(page.url()).searchParams.get("attempt");
  expect(attemptId).toBeTruthy();

  const admin = adminClient();
  const questions = await getAttemptQuestions(admin, attemptId!);

  for (let i = 0; i < questions.length; i++) {
    const question = questions[i]!;
    if (question.options) {
      // Choice questions (German → English, choose the article) advance on pick.
      await page.getByRole("button", { name: question.answer, exact: true }).click();
    } else {
      // Typed questions (English → German) need a "Next question" action.
      await page.locator("#quiz-answer").fill(question.answer);
      if (i < questions.length - 1) {
        await page.getByRole("button", { name: "Next question" }).click();
      }
    }
  }
  await page.getByRole("button", { name: "Submit quiz" }).click();

  await expect(page.getByRole("heading", { name: "Quiz complete" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator(".quiz-score-number")).toHaveText(
    `${questions.length}/${questions.length}`,
  );
}

// ---------------------------------------------------------------------------
// Vocabulary — search "Ordner", open the resulting word detail page.
// ---------------------------------------------------------------------------

async function openWordDetail(page: Page) {
  await page.goto("/vocabulary");
  await page.getByLabel("Search").fill("Ordner");
  await page.getByRole("link", { name: /derOrdner/ }).first().click();
  await expect(page).toHaveURL(/\/vocabulary\/[0-9a-f-]{36}/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "derOrdner" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mastery" })).toBeVisible();
}

// ---------------------------------------------------------------------------
// Mastery drive helpers.
// ---------------------------------------------------------------------------

async function getTargetEntry(admin: ReturnType<typeof adminClient>) {
  const { data, error } = await admin
    .from("vocabulary_entries")
    .select("id,lemma,pos,article,example_sentence,chapter_id")
    .eq("id", TARGET_ID)
    .single();
  expect(error, `target entry: ${error?.message}`).toBeNull();
  const entry = data as {
    id: string;
    lemma: string;
    pos: string | null;
    article: string | null;
    example_sentence: string | null;
    chapter_id: string | null;
  };
  expect(entry.pos).toBe("noun");
  expect(entry.article).toBeTruthy();
  expect(entry.example_sentence).toBeTruthy();
  expect(entry.chapter_id).toBe(TARGET_CHAPTER_ID);
  return entry;
}

async function getTargetProgress(admin: ReturnType<typeof adminClient>) {
  const { data, error } = await admin
    .from("user_vocabulary_progress")
    .select("consecutive_correct,sessions_successful,mastered")
    .eq("user_id", USER_ID)
    .eq("vocabulary_entry_id", TARGET_ID)
    .single();
  expect(error, `target progress: ${error?.message}`).toBeNull();
  return data as { consecutive_correct: number; sessions_successful: number; mastered: boolean };
}

/** Scopes the quiz setup to the target's chapter via Book → Chapter filters. */
async function scopeQuizToChapter(page: Page) {
  await page.goto("/quiz");
  await expect(page.getByRole("heading", { name: "Vocabulary quiz" })).toBeVisible({
    timeout: 30_000,
  });
  const admin = adminClient();
  const { data: chapter } = await admin
    .from("chapters")
    .select("id, book_id, title")
    .eq("id", TARGET_CHAPTER_ID)
    .single();
  expect(chapter).toBeTruthy();
  const { data: book } = await admin
    .from("books")
    .select("id, title")
    .eq("id", (chapter as { book_id: string }).book_id)
    .single();
  expect(book).toBeTruthy();

  // Book filter
  await page.getByRole("button", { name: "All books" }).click();
  await page.locator(".custom-select-option", { hasText: (book as { title: string }).title }).click();
  // Chapter filter
  await page.getByRole("button", { name: "All chapters" }).click();
  await page.locator(".custom-select-option", { hasText: (chapter as { title: string }).title }).click();
  // 20 questions (the maximum offered) so the target is likely to be picked.
  await page.getByRole("button", { name: "20", exact: true }).click();
}

// ---------------------------------------------------------------------------

test("complete end-to-end flows", async ({ page }) => {
  test.setTimeout(900_000);

  const admin = adminClient();
  await getTargetEntry(admin);

  // Login with the fixed test account.
  await login(page);

  // Baseline "Mastered" figure on the dashboard.
  const masteredBefore = await masteredValue(page);

  // 1. Daily session: /session redirects into the session player.
  await page.goto("/session");
  await expect(page).toHaveURL(/\/session\/[0-9a-f-]{36}/, { timeout: 60_000 });
  await finishDailySession(page);

  // 2. Study run: /study → start 5 words → /study/run → finish with Easy ratings.
  await page.goto("/study");
  await page.getByRole("button", { name: "Start studying 5 words" }).click();
  await expect(page).toHaveURL(/\/study\/run\?limit=5&mode=all/, { timeout: 60_000 });
  await drainStudyRun(page);

  // 3. Quiz: start the default 10-question quiz and answer it correctly.
  await runQuizFlow(page);

  // 4. Vocabulary search + word detail.
  await openWordDetail(page);

  // 5. Progress page.
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: "Progress" })).toBeVisible({
    timeout: 30_000,
  });

  // ---- Mastery drive on the target word -------------------------------
  // Phase A: scoped study runs (chapter scope, limit 50 >= chapter size)
  // deterministically include the target; each run rates every card Easy,
  // giving the target one more correct touch in every applicable dimension.
  for (let i = 0; i < 6; i++) {
    await page.goto(`/study/run?chapterId=${TARGET_CHAPTER_ID}&limit=50&mode=all`);
    await drainStudyRunTargeting(page, "Reisebüro");
  }

  // Phase B: chapter-scoped quiz attempts (each completed attempt counts as
  // one successful session for the target if it has any correct answer).
  let progress = await getTargetProgress(admin);
  for (let i = 0; i < 5 && progress.sessions_successful < 3; i++) {
    await scopeQuizToChapter(page);
    await runQuizFlow(page);
    progress = await getTargetProgress(admin);
  }
  expect(progress.sessions_successful).toBeGreaterThanOrEqual(3);
  expect(progress.mastered).toBe(true);

  // Final dashboard — the "Mastered" number must have increased.
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({
    timeout: 30_000,
  });
  const masteredAfter = await masteredValue(page);
  console.log(`Mastered before=${masteredBefore} after=${masteredAfter}`);
  expect(masteredAfter).toBeGreaterThan(masteredBefore);
});
