import { NextResponse } from "next/server";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * GET /api/games/list
 * Returns all games sorted by created_at DESC.
 */
export async function GET() {
  const supabase = await getSupabaseServerClientOrNull();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Add keys to .env.local." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("games")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}
