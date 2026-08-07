/**
 * Fallback creator label when profile display_name is missing.
 */
export function formatCreatorName(
  displayName?: string | null,
  creatorId?: string
): string {
  if (displayName?.trim()) return displayName.trim();
  if (creatorId) return `Player_${creatorId.slice(0, 6)}`;
  return "Unknown";
}
