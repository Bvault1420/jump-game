"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Navigation items for the three main areas of the app. */
const navItems = [
  { href: "/", label: "Feed", icon: "🎮" },
  { href: "/create", label: "Create", icon: "✨" },
  { href: "/profile", label: "Profile", icon: "👤" },
] as const;

/**
 * Main navigation bar.
 * - Desktop: fixed top bar with horizontal links
 * - Mobile: fixed bottom bar (app-style navigation)
 */
export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop navigation — top of the screen */}
      <header className="hidden md:block fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-white">
            Jump<span className="text-violet-400">Game</span>
          </Link>

          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-violet-500 text-white"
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

      {/* Mobile navigation — bottom of the screen */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-zinc-950/90 backdrop-blur-md"
        aria-label="Main navigation"
      >
        <ul className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-xl py-2 text-xs font-medium transition-colors",
                    isActive ? "text-violet-400" : "text-zinc-500"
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
