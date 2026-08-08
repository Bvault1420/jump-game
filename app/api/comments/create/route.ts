import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getUser";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * POST /api/comments/create
 * Body: { gameId, text }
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
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (!gameId || !text) {
    return NextResponse.json(
      { error: "gameId and text are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      game_id: gameId,
      user_id: user.id,
      text,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, id: data.id });
}
