import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getUser";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * POST /api/likes/toggle
 * Body: { gameId }
 * Toggles like for the authenticated user on a game.
 */
export async function POST(request: Request) {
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

  const body = await request.json();
  const gameId = typeof body.gameId === "string" ? body.gameId.trim() : "";

  if (!gameId) {
    return NextResponse.json({ error: "gameId is required." }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("likes")
    .select("id")
    .eq("game_id", gameId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error: deleteError } = await supabase
      .from("likes")
      .delete()
      .eq("id", existing.id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    const { data: game } = await supabase
      .from("games")
      .select("likes")
      .eq("id", gameId)
      .single();

    if (game) {
      await supabase
        .from("games")
        .update({ likes: Math.max(0, game.likes - 1) })
        .eq("id", gameId);
    }

    return NextResponse.json({ liked: false });
  }

  const { error: insertError } = await supabase.from("likes").insert({
    game_id: gameId,
    user_id: user.id,
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const { data: game } = await supabase
    .from("games")
    .select("likes")
    .eq("id", gameId)
    .single();

  if (game) {
    await supabase
      .from("games")
      .update({ likes: game.likes + 1 })
      .eq("id", gameId);
  }

  return NextResponse.json({ liked: true });
}
