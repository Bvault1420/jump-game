import { NextResponse } from "next/server";
import { generateGameImage } from "@/lib/ai/generateImage";
import { getCurrentUser } from "@/lib/getUser";

/**
 * POST /api/ai/generate-image
 * Body: { title, description, gameType }
 * Generates a game thumbnail asset (DALL-E or Gemini Imagen when configured).
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const gameType =
    typeof body.gameType === "string" ? body.gameType.trim() : "runner";

  if (!title || !description) {
    return NextResponse.json(
      { error: "title and description are required." },
      { status: 400 }
    );
  }

  const result = await generateGameImage(title, description, gameType);

  return NextResponse.json(result);
}
