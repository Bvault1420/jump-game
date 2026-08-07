import { NextResponse } from "next/server";
import { formatCreatorName } from "@/lib/creatorName";
import { getCurrentUser } from "@/lib/getUser";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * GET /api/games/[id]
 * Returns a single game with social metadata.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await getSupabaseServerClientOrNull();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const { data: game, error } = await supabase
    .from("games")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !game) {
    return NextResponse.json({ error: "Game not found." }, { status: 404 });
  }

  const { count: commentCount } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("game_id", id);

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", game.creator_id)
    .maybeSingle();

  const user = await getCurrentUser();
  let liked = false;

  if (user) {
    const { data: likeRow } = await supabase
      .from("likes")
      .select("id")
      .eq("game_id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    liked = Boolean(likeRow);
  }

  return NextResponse.json({
    ...game,
    creator_name: formatCreatorName(profile?.display_name, game.creator_id),
    comment_count: commentCount ?? 0,
    liked,
  });
}
