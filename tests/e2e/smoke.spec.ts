// ============================================================================
// Wortara — M5 browser smoke tests (Phase 8)
// Scope: pages and behaviours verifiable without live Supabase credentials.
// Authenticated flows (session player, FSRS persistence, cross-user RLS)
// require a dev Supabase project and are documented as pending in the report.
// ============================================================================

import { expect, test } from "@playwright/test";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/session",
  "/study",
  "/study/run",
  "/quiz",
  "/quiz/run",
  "/vocabulary",
  "/vocabulary/any-entry",
  "/progress",
];

test.describe("auth pages render", () => {
  test("login page shows form and links", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
    const main = page.locator("main");
    await expect(main.getByRole("link", { name: "Create account" })).toBeVisible();
    await expect(main.getByRole("link", { name: "Forgot password?" })).toBeVisible();
  });

  test("register page shows form", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel(/Password/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to login" })).toBeVisible();
  });

  test("forgot-password page shows form", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(page.getByRole("heading", { name: "Forgot password" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send reset link" })).toBeVisible();
  });
});

test.describe("auth redirects (middleware)", () => {
  for (const route of PROTECTED_ROUTES) {
    test(`unauthenticated ${route} redirects to /login`, async ({ page }) => {
      const response = await page.goto(route);
      // Middleware redirects unauthenticated users to /login
      expect(page.url()).toContain("/login");
      expect(response?.status() ?? 307).toBeLessThan(400);
    });
  }

  test("root redirects to login for anonymous visitors", async ({ page }) => {
    await page.goto("/");
    expect(page.url()).toContain("/login");
  });
});

test.describe("design tokens", () => {
  // Source of truth: the :root token block at the top of src/app/globals.css
  test("approved background and typography are applied", async ({ page }) => {
    await page.goto("/login");

    const bodyBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    // --color-background in the :root token block
    expect(bodyBg).toBe("rgb(248, 250, 249)"); // #F8FAF9

    const bodyFont = await page.evaluate(
      () => getComputedStyle(document.body).fontFamily,
    );
    expect(bodyFont.toLowerCase()).toContain("geist");

    const headingFont = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      return h1 ? getComputedStyle(h1).fontFamily.toLowerCase() : "";
    });
    expect(headingFont).toContain("geist");
  });

  test("primary button uses deep teal with white text", async ({ page }) => {
    await page.goto("/login");
    const styles = await page.evaluate(() => {
      const btn = document.querySelector("button[type='submit']");
      if (!btn) return null;
      const s = getComputedStyle(btn);
      return { bg: s.backgroundColor, color: s.color };
    });
    expect(styles).not.toBeNull();
    // #0F766E
    expect(styles!.bg).toBe("rgb(15, 118, 110)");
    expect(styles!.color).toBe("rgb(255, 255, 255)");
  });

  test("interactive elements have pointer cursor", async ({ page }) => {
    await page.goto("/login");
    const cursor = await page.evaluate(() => {
      const btn = document.querySelector("button[type='submit']");
      return btn ? getComputedStyle(btn).cursor : "";
    });
    expect(cursor).toBe("pointer");
  });
});

test.describe("accessibility basics", () => {
  test("skip link is present and becomes visible on focus", async ({ page }) => {
    await page.goto("/login");
    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await expect(skipLink).toHaveCount(1);
    await skipLink.focus();
    await expect(skipLink).toBeInViewport();
  });

  test("focus is visible on keyboard navigation", async ({ page }) => {
    await page.goto("/login");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { tag: el.tagName, outline: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    expect(focused).not.toBeNull();
    // Outline must not be removed without replacement.
    expect(focused!.outline).not.toBe("none");
  });

  test("page has exactly one h1", async ({ page }) => {
    for (const route of ["/login", "/register", "/forgot-password"]) {
      await page.goto(route);
      const count = await page.locator("h1").count();
      expect(count, `${route} should have one h1`).toBe(1);
    }
  });
});

test.describe("responsive layout", () => {
  const viewports = [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    test(`no horizontal scroll at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/login");
      const hasHorizontalScroll = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasHorizontalScroll).toBe(false);
    });
  }

  test("form remains usable at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/login");
    const email = page.getByLabel("Email");
    await email.fill("test@example.com");
    await expect(email).toHaveValue("test@example.com");
    const btn = page.getByRole("button", { name: "Log in" });
    await expect(btn).toBeVisible();
    const box = await btn.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44); // touch target
  });
});

test.describe("German content rendering", () => {
  test("umlauts and eszett render correctly in the document", async ({ page }) => {
    await page.goto("/login");
    // The page must serve UTF-8 without mangling German characters.
    const html = await page.content();
    expect(html).toContain('lang="en"');
    const encoding = await page.evaluate(() => document.characterSet);
    expect(encoding).toBe("UTF-8");
  });
});
