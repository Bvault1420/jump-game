import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase environment variables (public — safe for browser).
 * Empty values are allowed so the app can start before keys are configured.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Returns true when both Supabase env vars are set. */
export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/**
 * Browser-side Supabase client.
 * Uses placeholder URL/key when env vars are empty so Next.js can compile and boot.
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder"
);
