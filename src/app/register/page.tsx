"use client";

// ============================================================================
// Wortara — M4 Registration Screen
// Milestone M4 (Authorization): auth screens wiring; approved design tokens.
// ============================================================================

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "../../lib/auth/actions";
import { AuthAside } from "../../components/auth/auth-aside";

export default function RegisterScreen() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="container auth-shell">
      <AuthAside />
      <div className="card auth-card stack">
        <h1>Create account</h1>
        {notice ? <div className="alert-success" role="status">{notice}</div> : null}
        {error ? <div className="alert-error" role="alert">{error}</div> : null}
        <form
          className="stack"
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
                router.push("/dashboard");
              }
            } else {
              setError(result.error ?? "Could not create account.");
            }
          }}
        >
          <div className="field">
            <label className="label" htmlFor="displayName">
              Display name (optional)
            </label>
            <input id="displayName" name="displayName" className="input" autoComplete="name" />
          </div>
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
            <input id="password" name="password" className="input" type="password" autoComplete="new-password" required minLength={6} />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Creating…" : "Create account"}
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
