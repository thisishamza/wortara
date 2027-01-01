"use client";

// ============================================================================
// Wortara — M4 Registration Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { signUp } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";
import { AuthTopbar } from "../../components/auth/auth-topbar";

export default function RegisterScreen() {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");

  return (
    <div className="page" id="register">
      <AuthTopbar />
      <div className="auth-page">
        <div className="auth-shell">
          <AuthAside />
          <div className="card auth-card stack auth-card-register">
            <div className="auth-card-head">
              <h1>Create account</h1>
              <p className="sub">
                Start building a German vocabulary habit that lasts.
              </p>
            </div>
            {notice ? <div className="alert-success" role="status">{notice}</div> : null}
            {error ? <div className="alert-error" role="alert">{error}</div> : null}
            <form
              className="auth-form"
              action={async (formData: FormData) => {
                setPending(true);
                setError(null);
                setNotice(null);
                const result = await signUp({
                  email: String(formData.get("email") ?? ""),
                  password: String(formData.get("password") ?? ""),
                  displayName: String(formData.get("displayName") ?? "") || undefined,
                });
                setPending(false);
                if (result.ok) {
                  if (result.needsConfirmation) {
                    // Confirmation email sent — user must verify before logging in.
                    setNotice("Account created — check your email to confirm your address, then log in.");
                  } else {
                    // Session issued directly (email confirmation disabled).
                    window.location.assign("/onboarding");
                  }
                } else {
                  setError(result.error ?? "Could not create account.");
                }
              }}
            >
              <div className="field">
                <label className="label" htmlFor="displayName">
                  Display name · optional
                </label>
                <input
                  id="displayName"
                  name="displayName"
                  className="input"
                  placeholder="How should we address you?"
                  autoComplete="name"
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  className="input"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="field">
                <div className="row between">
                  <label className="label" htmlFor="password">
                    Password
                  </label>
                </div>
                <div className="password-input-wrap">
                  <input
                    id="password"
                    name="password"
                    className="input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    required
                    minLength={8}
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
                <p className="auth-field-hint">Use at least 8 characters.</p>
              </div>
              <div className="auth-utility-row">
                <label className="auth-checkbox-label">
                  <input type="checkbox" name="terms" />
                  <span>I agree to the terms and privacy policy.</span>
                </label>
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={pending}
              >
                {pending ? "Creating…" : "Create account"}
              </button>
            </form>
            <div className="auth-foot">
              <span className="muted">Already have an account?</span>
              <a className="auth-teal-link" href="/login" aria-label="Back to login">
                Log in →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
