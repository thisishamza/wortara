import { defineConfig } from "@playwright/test";

/**
 * Wortara — M5 browser tests.
 * Runs against the already-running dev server (see M5 report): the suite is
 * started manually with `npm run dev` before `npx playwright test`.
 * Tests cover what is verifiable WITHOUT live Supabase credentials:
 * rendering, design tokens, auth redirects and responsive behaviour.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: process.env.WORTARA_BASE_URL ?? "http://localhost:3001",
    browserName: "chromium",
    headless: true,
  },
});
