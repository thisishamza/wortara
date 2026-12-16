import { createClient } from "../supabase/server";
import type { User } from "@supabase/supabase-js";

/**
 * Wortara — M3 auth server helpers: session validation + error handling.
 */
export class AuthenticationError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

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
