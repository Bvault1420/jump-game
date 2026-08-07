import { NextResponse } from "next/server";
import { generateGameCodeWithAI } from "@/lib/ai/generateGameCode";
import { AIError, getAIErrorMessage } from "@/lib/ai/errors";
import { getCurrentUser } from "@/lib/getUser";
import { parseGameType } from "@/lib/gameGenerator";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * POST /api/games/create
 * Body: { title, description, gameType }
 * Generates game code via AI (with dummy fallback) and stores in Supabase.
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

  let codeResult;

  try {
    codeResult = await generateGameCodeWithAI(
      gameType,
      title,
      description
    );
  } catch (error) {
    if (error instanceof AIError && error.code === "CONTENT_FILTER") {
      return NextResponse.json(
        { error: getAIErrorMessage(error) },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: getAIErrorMessage(error),
      },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("games")
    .insert({
      creator_id: user.id,
      title,
      description,
      code: codeResult.code,
      likes: 0,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    id: data.id,
    codeSource: codeResult.source,
    provider: codeResult.provider,
    message: codeResult.message,
  });
}
