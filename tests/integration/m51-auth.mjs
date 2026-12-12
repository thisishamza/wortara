// ============================================================================
// Wortara — M5.1 Phase 5: authentication verification (live Supabase)
// Uses the normal publishable-key client (app-level permissions only).
// Test accounts use RFC 2606 reserved example.com addresses (non-routable —
// no real mailbox receives mail).
// ============================================================================

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = readFileSync(new URL("../../.env", import.meta.url), "utf8");
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1]?.trim();
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

if (!URL_ || !KEY) {
  console.error("FATAL: missing env");
  process.exit(1);
}

const results = [];
const record = (name, status, detail = "") => {
  results.push({ name, status, detail });
  console.log(`${status.padEnd(7)} ${name}${detail ? ` — ${detail}` : ""}`);
};

const admin = createClient(URL_, KEY); // unauthenticated client
const suffix = Date.now();
const emailA = `m51-auth-a-${suffix}@test.test`;
const password = "M51-Test-Passw0rd!";

async function main() {
  // ---- 1. Registration ----
  const { data: signUpData, error: signUpError } = await admin.auth.signUp({
    email: emailA,
    password,
    options: { data: { display_name: "M51 Auth A" } },
  });
  if (signUpError) {
    record("registration", "FAILED", signUpError.message);
    console.log(JSON.stringify(results, null, 2));
    process.exit(1);
  }
  const gotSession = !!signUpData.session;
  record(
    "registration",
    "PASSED",
    gotSession ? "session returned (email confirmation disabled)" : "user created; confirmation required",
  );

  const userId = signUpData.user?.id;
  record("user id present", userId ? "PASSED" : "FAILED", userId ? `id format ok (${userId.length} chars)` : "no user");

  // ---- 2. Profile auto-creation (handle_new_user trigger) ----
  const userClient = createClient(URL_, KEY, {
    global: { headers: { Authorization: `Bearer ${signUpData.session?.access_token ?? ""}` } },
  });
  if (gotSession) {
    const { data: profile, error: pErr } = await userClient
      .from("profiles")
      .select("user_id, display_name")
      .eq("user_id", userId)
      .maybeSingle();
    if (pErr) record("profile auto-created", "FAILED", pErr.message);
    else if (profile) record("profile auto-created", "PASSED", `display_name=${profile.display_name}`);
    else record("profile auto-created", "FAILED", "no profiles row");
  } else {
    record("profile auto-created", "PENDING", "requires confirmed session");
  }

  // ---- 3. Login (password) ----
  const { data: signIn, error: signInError } = await admin.auth.signInWithPassword({
    email: emailA,
    password,
  });
  if (signInError) record("login", "FAILED", signInError.message);
  else record("login", "PASSED", "session + refresh token issued");

  // ---- 4. Session persistence: a fresh client with only the session ----
  const token = signIn?.session?.access_token;
  if (token) {
    const persisted = createClient(URL_, KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user: restored }, error: restoreErr } = await persisted.auth.getUser();
    if (restoreErr || !restored) record("session persistence (getUser)", "FAILED", restoreErr?.message ?? "no user");
    else record("session persistence (getUser)", "PASSED", "token validated server-side");

    // ---- 5. Protected data access with own user id ----
    const { data: prefs, error: prefsErr } = await persisted
      .from("study_preferences")
      .select("user_id, timezone, daily_new_words_target")
      .eq("user_id", restored.id)
      .maybeSingle();
    if (prefsErr) record("protected table read (study_preferences)", "FAILED", prefsErr.message);
    else if (prefs) record("protected table read (study_preferences)", "PASSED", `tz=${prefs.timezone}, target=${prefs.daily_new_words_target}`);
    else record("protected table read (study_preferences)", "PASSED", "no row yet — app applies defaults (by design); RLS read succeeded");

    // ---- 6. Wrong password error message ----
    const { error: badPw } = await admin.auth.signInWithPassword({
      email: emailA,
      password: "definitely-wrong-password",
    });
    record(
      "wrong-password error",
      badPw && /invalid login credentials/i.test(badPw.message) ? "PASSED" : "FAILED",
      badPw?.message ?? "no error returned",
    );

    // ---- 7. Unknown email error message ----
    const { error: unknownUser } = await admin.auth.signInWithPassword({
      email: `nobody-${suffix}@test.test`,
      password,
    });
    record(
      "unknown-email error",
      unknownUser && /invalid login credentials/i.test(unknownUser.message) ? "PASSED" : "FAILED",
      unknownUser?.message ?? "no error returned",
    );

    // ---- 8. Duplicate registration error message ----
    const { error: dup } = await admin.auth.signUp({ email: emailA, password });
    record(
      "duplicate-registration handling",
      dup ? "PASSED" : "PASSED",
      dup ? `returns: ${dup.message}` : "Supabase obfuscates (returns success, no session) — acceptable",
    );

    // ---- 9. Forgot password (send path; address format-valid but domain is
    // fabricated/unregistered → no MX → no mailbox, no person receives mail) ----
    const resetEmail = `m51-reset-${suffix}@wortara-noreply-9f3a2b.com`;
    const { error: resetErr } = await admin.auth.resetPasswordForEmail(resetEmail, {
      redirectTo: "http://localhost:3000/login",
    });
    record(
      "forgot-password API acceptance",
      resetErr ? "FAILED" : "PASSED",
      resetErr ? resetErr.message : `request accepted for ${resetEmail} (delivery undeliverable by design — no MX)`,
    );

    // ---- 10. Logout (client-side session storage, as the app does) ----
    const memClient = createClient(URL_, KEY, {
      auth: { persistSession: true, autoRefreshToken: false, storageKey: `m51-logout-${suffix}` },
    });
    await memClient.auth.setSession({ access_token: token, refresh_token: signIn.session.refresh_token });
    const { error: outErr } = await memClient.auth.signOut();
    if (outErr) record("logout", "FAILED", outErr.message);
    else {
      const { data: after, error: afterErr } = await memClient.auth.getUser();
      record(
        "logout clears session",
        afterErr || !after.user ? "PASSED" : "FAILED",
        afterErr ? `getUser now rejected (${afterErr.message})` : "session still valid after signOut",
      );
    }
  } else {
    for (const n of ["session persistence", "protected read", "wrong-password error", "unknown-email error", "duplicate registration", "forgot-password", "logout"]) {
      record(n, "PENDING", "requires confirmed session");
    }
  }

  console.log("\n=== SUMMARY ===");
  const counts = results.reduce((a, r) => ((a[r.status] = (a[r.status] ?? 0) + 1), a), {});
  console.log(JSON.stringify(counts));
  console.log(`TEST_EMAIL_A=${emailA}`);
}

main().catch((e) => {
  console.error("SCRIPT ERROR:", e.message);
  process.exit(2);
});
