"use client";

// ============================================================================
// Wortara — M4 Login Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { signIn } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";

export default function LoginScreen() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="container auth-shell">
        <AuthAside />
        <div className="surface auth-card stack">
          <h1>Welcome back</h1>
          <p className="muted">Redirecting to your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container auth-shell">
      <AuthAside />

      <div className="surface auth-card stack">
        <div className="auth-card-head">
          <h1>Log in</h1>
          <p className="muted" style={{ fontSize: 14 }}>
            Sign in to continue your German study sessions.
          </p>
        </div>

        {error ? (
          <div className="alert-error" role="alert">
            {error}
          </div>
        ) : null}

        <form
          className="stack"
          action={async (formData: FormData) => {
            setPending(true);
            setError(null);
            const email = String(formData.get("email") ?? "");
            const password = String(formData.get("password") ?? "");
            const result = await signIn({ email, password });
            setPending(false);
            if (result.ok) {
              setDone(true);
              // A full navigation carries the freshly minted session cookie,
              // unlike a client-side push racing the middleware check.
              window.location.assign("/dashboard");
            } else {
              setError(result.error ?? "Login failed.");
            }
          }}
        >
          <div className="field filter-field">
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              className="input"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="field filter-field">
            <div className="auth-label-row">
              <label className="label" htmlFor="password">
                Password
              </label>
              <a className="auth-inline-link" href="/forgot-password">
                Forgot password?
              </a>
            </div>
            <input
              id="password"
              name="password"
              className="input"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Logging in…" : "Log in"}
          </button>
        </form>

        <div className="auth-footer">
          <span className="muted" style={{ fontSize: 13 }}>
            New to Wortara?
          </span>
          <a className="btn btn-secondary" href="/register">
            Create account
          </a>
        </div>
      </div>
    </div>
  );
}
