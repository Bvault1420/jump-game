import { NextResponse } from "next/server";
import { getAIStatus } from "@/lib/ai/config";

/**
 * GET /api/ai/status
 * Returns which AI providers are configured (no secrets).
 */
export async function GET() {
  return NextResponse.json(getAIStatus());
}
