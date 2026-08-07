"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Logout page — signs out the user and redirects to /login.
 */
export default function LogoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured()) {
      router.push("/login");
      return;
    }

    const { error: signOutError } = await supabase.auth.signOut();

    setLoading(false);

    if (signOutError) {
      setError(signOutError.message);
      return;
    }

    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Logout
        </h1>
        <p className="mt-2 text-zinc-400">
          Sign out of your JumpGame account.
        </p>
      </header>

      <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-8">
        {error && (
          <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="w-full rounded-xl bg-red-500/90 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50"
        >
          {loading ? "Signing out…" : "Logout"}
        </button>
      </div>
    </div>
  );
}
