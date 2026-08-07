import { NextResponse } from "next/server";
import { formatCreatorName } from "@/lib/creatorName";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * GET /api/comments/list?gameId=...
 * Returns all comments for a game with author names.
 */
export async function GET(request: Request) {
  const supabase = await getSupabaseServerClientOrNull();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const gameId = searchParams.get("gameId")?.trim() ?? "";

  if (!gameId) {
    return NextResponse.json({ error: "gameId is required." }, { status: 400 });
  }

  const { data: comments, error } = await supabase
    .from("comments")
    .select("*")
    .eq("game_id", gameId)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const userIds = [...new Set((comments ?? []).map((c) => c.user_id))];
  const profileMap = new Map<string, string>();

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", userIds);

    profiles?.forEach((p) => profileMap.set(p.id, p.display_name));
  }

  const result = (comments ?? []).map((c) => ({
    ...c,
    author_name: formatCreatorName(profileMap.get(c.user_id), c.user_id),
  }));

  return NextResponse.json(result);
}
