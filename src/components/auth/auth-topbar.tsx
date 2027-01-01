// ============================================================================
// Wortara — auth top bar (login / register / password reset)
// Shared brand mark, auth links and theme toggle.
// ============================================================================

import { ThemeToggle } from "../theme/theme-toggle";

export function AuthTopbar() {
  return (
    <div className="auth-topbar-new">
      <div className="auth-topbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">W</span> Wortara
        </div>
        <div className="auth-topbar-actions">
          <a className="auth-topbar-link" href="/login">
            Log in
          </a>
          <a className="btn btn-primary auth-topbar-pill" href="/register">
            Create account
          </a>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
