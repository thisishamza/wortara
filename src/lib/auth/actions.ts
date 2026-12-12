"use server";

// ============================================================================
// Wortara — M3 Auth Server Actions (Supabase Auth flows)
// Milestone M3 (Authorization): Authentication implementation foundation.
// ============================================================================

import { createClient } from "../supabase/server";
import { AuthenticationError } from "./server";

export interface SignUpInput {
  email: string;
  password: string;
  displayName?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export async function signUp(input: SignUpInput): Promise<{
  ok: boolean;
  error?: string;
  /** true when Supabase requires email confirmation before login. */
  needsConfirmation?: boolean;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { display_name: input.displayName ?? input.email.split("@")[0] },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data.user) {
    // Email confirmation may be disabled; session may be absent until confirmed.
    return { ok: false, error: "Email confirmation required." };
  }
  return { ok: true, needsConfirmation: !data.session };
}

export async function signIn(input: SignInInput): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function signOut(): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { ok: false };
  }
  return { ok: true };
}

export async function resetPassword(email: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
