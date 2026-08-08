import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getUser";
import { getSupabaseServerClientOrNull } from "@/lib/supabaseServer";

/**
 * POST /api/games/create
 * Body: { title, description }
 * Creates a new game for the authenticated user.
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

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description are required." },
      { status: 400 }
    );
  }

  const code = "// TODO: KI-Code";

  const { error } = await supabase.from("games").insert({
    creator_id: user.id,
    title,
    description,
    code,
    likes: 0,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
