"use client";

// ============================================================================
// Wortara — M4 Login Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { signIn } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";
import { AuthTopbar } from "../../components/auth/auth-topbar";

export default function LoginScreen() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  if (done) {
    return (
      <div className="page" id="login">
        <AuthTopbar />
        <div className="auth-page">
          <div className="auth-shell">
            <AuthAside />
            <div className="card auth-card">
              <div className="auth-card-head">
                <h1>Welcome back</h1>
                <p className="sub">Redirecting to your dashboard…</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page" id="login">
      <AuthTopbar />
      <div className="auth-page">
        <div className="auth-shell">
          <AuthAside />

          <div className="card auth-card stack">
            <div className="auth-card-head">
              <h1>Log in</h1>
              <p className="sub">
                Welcome back. Pick up where your German practice left off.
              </p>
            </div>

            {error ? (
              <div className="alert-error" role="alert">
                {error}
              </div>
            ) : null}

            <form
              className="auth-form"
              action={async (formData: FormData) => {
                setPending(true);
                setError(null);
                const email = String(formData.get("email") ?? "");
                const password = String(formData.get("password") ?? "");
                const result = await signIn({ email, password });
                setPending(false);
                if (result.ok) {
                  setDone(true);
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
                <div className="row between">
                  <label className="label" htmlFor="password">
                    Password
                  </label>
                  <a className="auth-inline-link" href="/forgot-password">
                    Forgot password?
                  </a>
                </div>
                <div className="password-input-wrap">
                  <input
                    id="password"
                    name="password"
                    className="input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (!e.target.value) setShowPassword(false);
                    }}
                  />
                  {password ? (
                    <button
                      type="button"
                      className="password-show-toggle"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide text" : "Show text"}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="auth-utility-row">
                <label className="auth-checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <span className="muted auth-secure-note">Secure sign-in</span>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={pending}
              >
                {pending ? "Logging in…" : "Log in"}
              </button>
            </form>

            <div className="auth-foot">
              <span className="muted">
                New to Wortara?
              </span>
              <a className="auth-teal-link" href="/register">
                Create an account →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}