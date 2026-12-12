"use client";

// ============================================================================
// Wortara — M4 Password Reset Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { resetPassword } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";

export default function ForgotPasswordScreen() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <div className="container auth-shell">
      <AuthAside />
      <div className="card auth-card stack">
        <h1>Forgot password</h1>
        {success ? <div className="alert-success" role="status">Password reset link sent.</div> : null}
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <form
          className="stack"
          action={async (formData: FormData) => {
            setPending(true);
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
            <input id="email" name="email" className="input" type="email" autoComplete="email" required />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Sending…" : "Send reset link"}
          </button>
        </form>
        <div className="row">
          <a className="btn btn-secondary" href="/login">
            Back to login
          </a>
        </div>
      </div>
    </div>
  );
}
