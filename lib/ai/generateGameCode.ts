import {
  getConfiguredProvider,
  getProviderConfig,
  isAIConfigured,
} from "@/lib/ai/config";
import { chatCompletion, extractJavaScriptCode } from "@/lib/ai/client";
import { AIError, getAIErrorMessage } from "@/lib/ai/errors";
import { buildGameCodePrompt } from "@/lib/ai/prompts";
import {
  generateGameCode as generateDummyGameCode,
  type GameType,
} from "@/lib/gameGenerator";

export type CodeSource = "ai" | "fallback";

export interface GenerateGameCodeResult {
  code: string;
  source: CodeSource;
  provider?: string;
  message?: string;
}

/**
 * Generates game JavaScript via configured AI provider.
 * Falls back to dummy templates when no key is set or on recoverable errors.
 */
export async function generateGameCodeWithAI(
  gameType: GameType,
  title: string,
  description: string
): Promise<GenerateGameCodeResult> {
  if (!isAIConfigured()) {
    return {
      code: generateDummyGameCode(gameType, description),
      source: "fallback",
      message: "No AI provider configured — using template code.",
    };
  }

  const providerName = getConfiguredProvider();
  const config = providerName ? getProviderConfig(providerName) : null;

  if (!config) {
    return {
      code: generateDummyGameCode(gameType, description),
      source: "fallback",
      message: "AI provider misconfigured — using template code.",
    };
  }

  try {
    const prompt = buildGameCodePrompt(gameType, title, description);

    const raw = await chatCompletion(config, [
      {
        role: "system",
        content:
          "You output only executable JavaScript for canvas mini-games. No markdown.",
      },
      { role: "user", content: prompt },
    ]);

    const code = extractJavaScriptCode(raw);

    return {
      code,
      source: "ai",
      provider: config.provider,
      message: `Generated with ${config.provider} (${config.chatModel})`,
    };
  } catch (error) {
    const message = getAIErrorMessage(error);

    if (error instanceof AIError && error.code === "CONTENT_FILTER") {
      throw error;
    }

    console.error("[AI] Game code generation failed:", error);

    return {
      code: generateDummyGameCode(gameType, description),
      source: "fallback",
      provider: config.provider,
      message: message,
    };
  }
}
