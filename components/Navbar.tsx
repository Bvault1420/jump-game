"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { cn } from "@/lib/utils";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

const mainNavItems = [
  { href: "/", label: "Feed", icon: "🎮" },
  { href: "/create", label: "Create", icon: "✨" },
] as const;

/**
 * Navigation bar — glass effect, animated active states, auth-aware links.
 */
export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const authNavItems = user
    ? [
        { href: "/profile", label: "Profile", icon: "👤" },
        { href: "/logout", label: "Logout", icon: "🚪" },
      ]
    : [{ href: "/login", label: "Login", icon: "🔑" }];

  const allNavItems = [...mainNavItems, ...authNavItems];

  return (
    <>
      <header className="hidden md:block fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90"
          >
            Jump<span className="text-violet-400">Game</span>
          </Link>

          <ul className="flex items-center gap-1">
            {allNavItems.map((item) => {
              const isActive = pathname === item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-medium transition-all duration-300",
                      isActive
                        ? "bg-violet-500 text-white shadow-lg shadow-violet-500/30 scale-105"
                        : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-zinc-950/90 backdrop-blur-xl"
        aria-label="Main navigation"
      >
        <ul className="flex items-center justify-around px-1 py-2">
          {allNavItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-xl py-2 text-xs font-medium transition-all duration-300",
                    isActive
                      ? "text-violet-400 scale-110"
                      : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  <span className="text-lg leading-none" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
