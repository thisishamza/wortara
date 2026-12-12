"use client";

// ============================================================================
// Wortara — M4 Logout Button
// Milestone M4 (Authorization): auth screens wiring.
// ============================================================================

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { signOut } from "../../lib/auth/actions";

export function LogoutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn btn-secondary btn-block"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await signOut();
          if (result.ok) {
            router.push("/login");
          }
        });
      }}
    >
      {pending ? "Logging out…" : "Log out"}
    </button>
  );
}
