import { cache } from "react";
import { createClient } from "../supabase/server";

/**
 * Wortara — M3 auth server helpers: session validation + error handling.
 */
export class AuthenticationError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export interface AuthUser {
  id: string;
  email: string | null;
}

/**
 * Validate the session once per request and reuse the result.
 * getClaims verifies the JWT locally when asymmetric signing keys are set,
 * and falls back to the Auth server check otherwise.
 */
export const getUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims) return null;
    const claims = data.claims as { sub?: string; email?: string };
    if (!claims.sub) return null;
    return { id: claims.sub, email: claims.email ?? null };
  } catch {
    return null;
  }
});

/**
 * Require a signed-in user for a server action. Returns either the user id or
 * the standard error message, so callers stay one line:
 *   const auth = await requireUserId();
 *   if (auth.error) return { ok: false, error: auth.error };
 */
export async function requireUserId(): Promise<
  { userId: string; error?: undefined } | { userId?: undefined; error: string }
> {
  const user = await getUser();
  if (!user) return { error: "Authentication required" };
  return { userId: user.id };
}
