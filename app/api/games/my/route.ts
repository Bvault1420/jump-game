import { NextResponse } from "next/server";
import { formatCreatorName } from "@/lib/creatorName";
import { getCurrentUser } from "@/lib/getUser";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";
import type { ProfileGame } from "@/lib/types";

/**
 * GET /api/games/my
 * Returns user's games with comment counts and aggregate stats.
 */
export async function GET() {
  const supabase = await getSupabaseServerClientOrNull();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .eq("creator_id", user.id)
    .order("likes", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = games ?? [];
  const gameIds = rows.map((g) => g.id);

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

  const profileGames: ProfileGame[] = rows.map((game) => ({
    ...game,
    comment_count: commentCountMap.get(game.id) ?? 0,
  }));

  const totalLikes = rows.reduce((sum, g) => sum + g.likes, 0);
  const totalComments = profileGames.reduce(
    (sum, g) => sum + g.comment_count,
    0
  );

  return NextResponse.json({
    games: profileGames,
    stats: {
      game_count: rows.length,
      total_likes: totalLikes,
      total_comments: totalComments,
    },
    user: {
      email: user.email,
      display_name: formatCreatorName(
        (
          await supabase
            .from("profiles")
            .select("display_name")
            .eq("id", user.id)
            .maybeSingle()
        ).data?.display_name,
        user.id
      ),
    },
  });
}
