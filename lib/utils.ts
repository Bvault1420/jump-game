/**
 * Utility helpers shared across the app.
 * `cn` merges class names — useful when combining Tailwind classes conditionally.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
