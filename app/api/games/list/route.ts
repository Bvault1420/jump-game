import { NextResponse } from "next/server";
import { formatCreatorName } from "@/lib/creatorName";
import { getCurrentUser } from "@/lib/getUser";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";
import type { GameFeedItem } from "@/lib/types";

/**
 * GET /api/games/list
 * Returns games sorted by likes (DESC) then created_at (DESC).
 * Includes creator name, comment count, and liked state for current user.
 */
export async function GET() {
  const supabase = await getSupabaseServerClientOrNull();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Add keys to .env.local." },
      { status: 503 }
    );
  }

  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .order("likes", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = games ?? [];
  const gameIds = rows.map((g) => g.id);
  const creatorIds = [...new Set(rows.map((g) => g.creator_id))];

  const profileMap = new Map<string, string>();
  if (creatorIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", creatorIds);
    profiles?.forEach((p) => profileMap.set(p.id, p.display_name));
  }

  const commentCountMap = new Map<string, number>();
  if (gameIds.length > 0) {
    const { data: comments } = await supabase
      .from("comments")
      .select("game_id")
      .in("game_id", gameIds);

    comments?.forEach((c) => {
      commentCountMap.set(
        c.game_id,
        (commentCountMap.get(c.game_id) ?? 0) + 1
      );
    });
  }

  const user = await getCurrentUser();
  const likedSet = new Set<string>();

  if (user && gameIds.length > 0) {
    const { data: likes } = await supabase
      .from("likes")
      .select("game_id")
      .eq("user_id", user.id)
      .in("game_id", gameIds);

    likes?.forEach((l) => likedSet.add(l.game_id));
  }

  const feed: GameFeedItem[] = rows.map((game) => ({
    ...game,
    creator_name: formatCreatorName(
      profileMap.get(game.creator_id),
      game.creator_id
    ),
    liked: likedSet.has(game.id),
    comment_count: commentCountMap.get(game.id) ?? 0,
  }));

  return NextResponse.json(feed);
}
