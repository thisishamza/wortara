"use client";

// ============================================================================
// Wortara — M4 Login Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";

export default function LoginScreen() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="container auth-shell">
        <AuthAside />
        <div className="card auth-card stack">
          <h1>Logged in.</h1>
          <p className="muted">Redirecting to your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container auth-shell">
      <AuthAside />
      <div className="card auth-card stack">
        <h1>Log in</h1>
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <form
          className="stack"
          action={async (formData: FormData) => {
            setPending(true);
            const email = String(formData.get("email") ?? "");
            const password = String(formData.get("password") ?? "");
            const result = await signIn({ email, password });
            setPending(false);
            if (result.ok) {
              setDone(true);
              // Navigate to the dashboard (M5.1 fix: the success screen
              // previously never redirected).
              router.push("/dashboard");
            } else {
              setError(result.error ?? "Login failed.");
            }
          }}
        >
          <div className="field">
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" className="input" type="email" autoComplete="email" required />
          </div>
          <div className="field">
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              className="input"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Logging in…" : "Log in"}
          </button>
        </form>
        <div className="row">
          <a className="btn btn-secondary" href="/forgot-password">
            Forgot password?
          </a>
          <a className="btn btn-secondary" href="/register">
            Create account
          </a>
        </div>
      </div>
    </div>
  );
}
