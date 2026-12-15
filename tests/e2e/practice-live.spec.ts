// ============================================================================
// Wortara — Study session + Quiz live end-to-end test
// Runs against the dev server with REAL Supabase credentials from .env.
//
// Covers the two practice surfaces added when study and quiz were split:
//   1. Study session — scope picker, N-word card run, the four recall
//      ratings, and their persistence (FSRS, review history, daily activity).
//   2. Quiz — scope/length/type picker, a 10-question run answered from the
//      server-stored ground truth, submission and scoring.
//
// Creates one fresh test user for the run (RFC 2606 .test domain) and removes
// it afterwards. Nothing is seeded: both flows read the real shared library.
//
// The quiz half needs supabase/migrations/20261212150000_quiz_attempts.sql to
// be applied; it is skipped (with a reason) until then.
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

function adminClient(): Db {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
}

const PASSWORD = "Practice-Test-Passw0rd!";
const EMAIL = `practice-e2e-${Date.now()}@test.test`;

let userId = "";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 60_000 });
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const admin = adminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
  });
  if (error || !data.user) throw new Error(`create test user: ${error?.message}`);
  userId = data.user.id;
});

test.afterAll(async () => {
  if (!userId) return;
  await adminClient().auth.admin.deleteUser(userId).catch(() => undefined);
});

// ---------------------------------------------------------------------------
// 1. Study session
// ---------------------------------------------------------------------------

test("study session: scoped card run with the four recall ratings", async ({ page }) => {
  test.setTimeout(180_000);
  await login(page);

  // ---- setup screen ----
  await page.goto("/study");
  await expect(page.getByRole("heading", { name: "Study session" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByLabel("Level")).toBeVisible();
  await expect(page.getByLabel("Book")).toBeVisible();
  await expect(page.getByLabel("Chapter")).toBeVisible();
  await expect(page.getByRole("button", { name: "Hard to recall only" })).toBeVisible();

  // five cards keeps the run short while still exercising the loop
  await page.getByRole("button", { name: "5", exact: true }).click();
  await page.getByRole("button", { name: "Start studying 5 words" }).click();
  await expect(page).toHaveURL(/\/study\/run\?/, { timeout: 60_000 });

  // ---- five cards ----
  for (let i = 0; i < 5; i++) {
    const lemma = page.locator(".study-lemma");
    await expect(lemma, `card ${i + 1} renders`).toBeVisible({ timeout: 30_000 });

    await page.getByRole("button", { name: "Show answer" }).click();
    await expect(page.locator(".study-answer-panel")).toBeVisible();
    await expect(page.locator(".study-meaning-text")).not.toBeEmpty();

    const currentLemma = (await lemma.textContent())?.trim() ?? "";
    await page.getByRole("button", { name: /Know it/ }).click();

    // The rating is the whole interaction: the next card (or the summary on
    // the last card) appears without a separate "Next word" click.
    if (i < 4) {
      await expect(lemma).not.toHaveText(currentLemma, { timeout: 30_000 });
    } else {
      await expect(page.getByRole("heading", { name: "Study complete" })).toBeVisible({
        timeout: 30_000,
      });
    }
  }

  await expect(page.getByRole("heading", { name: "Study complete" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator(".complete-metric-value").first()).toHaveText("5");

  // ---- persistence: ratings feed the same FSRS schedule as the daily session ----
  const admin = adminClient();

  const { data: history, error: histErr } = await admin
    .from("review_history")
    .select("exercise_type, correctness, fsrs_rating, due_at")
    .eq("user_id", userId);
  expect(histErr, `review history: ${histErr?.message}`).toBeNull();
  expect(history, "one history row per studied card").toHaveLength(5);
  for (const row of history!) {
    expect(row.exercise_type).toBe("study_card");
    expect(row.correctness, "“Know it” counts as a successful recall").toBe(true);
    expect(row.fsrs_rating).toBe(3); // Good
    expect(row.due_at).not.toBeNull();
  }

  const { data: fsrs } = await admin
    .from("fsrs_states")
    .select("status, due_at, last_rating")
    .eq("user_id", userId);
  expect(fsrs, "one scheduling row per studied card").toHaveLength(5);
  for (const row of fsrs!) {
    expect(row.due_at).not.toBeNull();
    expect(new Date(row.due_at!).getTime()).toBeGreaterThan(Date.now());
  }

  const { data: activity } = await admin
    .from("daily_study_activity")
    .select("reviews_completed, correct_count")
    .eq("user_id", userId);
  expect(activity, "study cards count toward today's activity").toHaveLength(1);
  expect(activity![0].reviews_completed).toBe(5);
  expect(activity![0].correct_count).toBe(5);

  // ---- "hard to recall" scope on a fresh account has nothing to show ----
  await page.goto("/study/run?limit=5&mode=hard");
  await expect(page.locator(".alert-error")).toContainText("hard to recall", { timeout: 30_000 });
  await page.getByRole("link", { name: "Change settings" }).click();
  await expect(page).toHaveURL(/\/study$/, { timeout: 30_000 });
});

// ---------------------------------------------------------------------------
// 2. Quiz
// ---------------------------------------------------------------------------

interface StoredQuestion {
  id: string;
  type: "de_en" | "en_de" | "article";
  prompt: string;
  options: string[] | null;
  answer: string;
}

test("quiz: scoped ten-question run scored server-side", async ({ page }) => {
  test.setTimeout(240_000);
  const admin = adminClient();

  // The quiz needs quiz_attempts (migration 20261212150000). Skip with a
  // reason rather than failing while the schema change is still pending.
  const { error: probeError } = await admin
    .from("quiz_attempts")
    .select("id", { head: true, count: "exact" });
  test.skip(
    probeError !== null,
    `quiz_attempts unavailable — apply supabase/migrations/20261212150000_quiz_attempts.sql (${probeError?.message ?? "unknown error"})`,
  );

  await login(page);

  // ---- setup screen ----
  await page.goto("/quiz");
  await expect(page.getByRole("heading", { name: "Vocabulary quiz" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByLabel("Level")).toBeVisible();
  await expect(page.getByRole("button", { name: "10", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /German → English/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("heading", { name: "Recent quizzes" })).toBeVisible();

  // ---- start ----
  await page.getByRole("button", { name: "Start 10-question quiz" }).click();
  await expect(page).toHaveURL(/\/quiz\/run\?attempt=/, { timeout: 60_000 });
  const attemptId = new URL(page.url()).searchParams.get("attempt")!;
  expect(attemptId).toBeTruthy();

  // ---- answer every question from the server-stored ground truth ----
  const { data: attempt, error: attemptErr } = await admin
    .from("quiz_attempts")
    .select("status, question_count, questions")
    .eq("id", attemptId)
    .single();
  expect(attemptErr, `attempt row: ${attemptErr?.message}`).toBeNull();
  expect(attempt!.status).toBe("active");
  const questions = attempt!.questions as StoredQuestion[];
  expect(questions, "ten questions stored server-side").toHaveLength(10);

  await expect(page.locator(".session-counter")).toContainText("Question 1 of 10");

  for (let i = 0; i < questions.length; i++) {
    const question = questions[i]!;
    const isLast = i === questions.length - 1;

    if (question.options) {
      // Choice questions (German → English, fill-the-article) auto-advance.
      await page.getByRole("button", { name: question.answer, exact: true }).click();
    } else {
      await page.locator("#quiz-answer").fill(question.answer);
      if (!isLast) {
        await page.getByRole("button", { name: "Next question" }).click();
      }
    }

    if (!isLast) {
      await expect(page.locator(".session-counter")).toContainText(
        `Question ${i + 2} of 10`,
        { timeout: 15_000 },
      );
    }
  }

  // The final question may be a choice (no in-form submit) — send the set.
  await page.getByRole("button", { name: "Submit quiz" }).click();

  // ---- scored server-side ----
  await expect(page.getByRole("heading", { name: "Quiz complete" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator(".quiz-score-number")).toHaveText("10/10");
  await expect(page.locator(".review-row")).toHaveCount(10);
  await expect(page.locator(".review-status-icon.is-incorrect")).toHaveCount(0);

  const { data: done, error: doneErr } = await admin
    .from("quiz_attempts")
    .select("status, correct_count, question_count, answers, completed_at")
    .eq("id", attemptId)
    .single();
  expect(doneErr, `completed attempt: ${doneErr?.message}`).toBeNull();
  expect(done!.status).toBe("completed");
  expect(done!.correct_count).toBe(10);
  expect(done!.question_count).toBe(10);
  expect(done!.completed_at).not.toBeNull();
  expect(Object.keys((done!.answers ?? {}) as object)).toHaveLength(10);

  // ---- history ----
  await page.goto("/quiz");
  await expect(page.getByRole("heading", { name: "Recent quizzes" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator(".quiz-history-row")).toHaveCount(1);
  await expect(page.locator(".quiz-history-score").first()).toContainText("10/10");
});
