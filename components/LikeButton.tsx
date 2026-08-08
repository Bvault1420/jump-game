"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface LikeButtonProps {
  gameId: string;
  initialLikes: number;
  initialLiked: boolean;
  /** Compact icon-only style for feed overlay */
  variant?: "default" | "pill";
  onUpdate?: (liked: boolean, likes: number) => void;
}

/**
 * Toggle like on a game via POST /api/likes/toggle.
 */
export default function LikeButton({
  gameId,
  initialLikes,
  initialLiked,
  variant = "default",
  onUpdate,
}: LikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("/api/likes/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        throw new Error(data.error ?? "Failed to toggle like");
      }

      const newLiked = data.liked as boolean;
      const newLikes = newLiked ? likes + 1 : Math.max(0, likes - 1);
      setLiked(newLiked);
      setLikes(newLikes);
      onUpdate?.(newLiked, newLikes);
    } catch {
      // silent — could show toast later
    } finally {
      setLoading(false);
    }
  }

  const label = liked ? "Liked" : "Like";

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className={cn(
          "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300",
          liked
            ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40 scale-105"
            : "bg-white/10 text-white hover:bg-white/20 hover:scale-105",
          loading && "opacity-60"
        )}
      >
        <span className={cn("transition-transform", liked && "scale-125")}>
          {liked ? "❤️" : "🤍"}
        </span>
        <span>{likes}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      className={cn(
        "rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300",
        liked
          ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/30"
          : "border border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10",
        loading && "opacity-60"
      )}
    >
      {label} · {likes}
    </button>
  );
}
