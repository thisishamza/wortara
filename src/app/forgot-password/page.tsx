"use client";

// ============================================================================
// Wortara — M4 Password Reset Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { resetPassword } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";
import { AuthTopbar } from "../../components/auth/auth-topbar";

export default function ForgotPasswordScreen() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <div className="page" id="forgot-password">
      <AuthTopbar />
      <div className="auth-page">
        <div className="auth-shell">
          <AuthAside />
          <div className="card auth-card stack auth-card-forgot">
            <div className="auth-card-head">
              <h1 aria-label="Forgot password">
                <span aria-hidden="true">Reset your password</span>
              </h1>
              <p className="sub">
                Enter the email linked to your Wortara account. We&apos;ll send a reset link.
              </p>
            </div>
            {success ? (
              <div className="alert-success" role="status">
                Password reset link sent.
              </div>
            ) : null}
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
                const result = await resetPassword(email);
                setPending(false);
                if (result.ok) {
                  setSuccess(true);
                } else {
                  setError(result.error ?? "Could not send reset link.");
                }
              }}
            >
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
              <div className="auth-reset-note">
                You&apos;ll receive an email with a secure link to choose a new password.
              </div>
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={pending}>
                {pending ? "Sending…" : "Send reset link"}
              </button>
            </form>
            <div className="auth-foot">
              <span className="muted">Remember your password?</span>
              <a className="auth-teal-link" href="/login" aria-label="Back to login">
                Back to login →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
