import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getUser";
import { generateGameCode, parseGameType } from "@/lib/gameGenerator";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * POST /api/games/create
 * Body: { title, description, gameType }
 * Generates dummy game code and stores the game in Supabase.
 */
export async function POST(request: Request) {
  const supabase = await getSupabaseServerClientOrNull();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Add keys to .env.local." },
      { status: 503 }
    );
  }

  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const gameTypeRaw =
    typeof body.gameType === "string" ? body.gameType.trim() : "runner";
  const gameType = parseGameType(gameTypeRaw);

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description are required." },
      { status: 400 }
    );
  }

  if (!gameType) {
    return NextResponse.json(
      { error: "Invalid gameType. Use runner, clicker, or platformer." },
      { status: 400 }
    );
  }

  // Dummy generator today — swap with AI API call later
  const code = generateGameCode(gameType, description);

  const { data, error } = await supabase
    .from("games")
    .insert({
      creator_id: user.id,
      title,
      description,
      code,
      likes: 0,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, id: data.id });
}
