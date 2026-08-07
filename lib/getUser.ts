import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

/**
 * Returns the currently authenticated user (server-side).
 * Uses supabase.auth.getUser() with the cookie-based server client.
 */
export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return null;
  return data.user;
}
