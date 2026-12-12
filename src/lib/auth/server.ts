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
