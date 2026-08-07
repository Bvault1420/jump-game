/**
 * AI provider configuration from environment variables.
 * Server-only — never import in client components.
 */

export type AIProvider = "openai" | "groq" | "gemini";

export interface AIProviderConfig {
  provider: AIProvider;
  apiKey: string;
  chatModel: string;
  imageModel?: string;
}

const PROVIDER_ORDER: AIProvider[] = ["openai", "groq", "gemini"];

/** Returns true when at least one AI provider key is set. */
export function isAIConfigured(): boolean {
  return getConfiguredProvider() !== null;
}

/** Returns which image-capable provider is available (OpenAI or Gemini). */
export function getImageProvider(): "openai" | "gemini" | null {
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  return null;
}

/**
 * Resolves the active AI provider.
 * Uses AI_PROVIDER if set, otherwise first provider with a key.
 */
export function getConfiguredProvider(): AIProvider | null {
  const forced = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (forced === "openai" || forced === "groq" || forced === "gemini") {
    const cfg = getProviderConfig(forced);
    return cfg ? forced : null;
  }

  for (const p of PROVIDER_ORDER) {
    if (getProviderConfig(p)) return p;
  }

  return null;
}

/** Full config for a provider, or null if key missing. */
export function getProviderConfig(provider: AIProvider): AIProviderConfig | null {
  switch (provider) {
    case "openai": {
      const apiKey = process.env.OPENAI_API_KEY?.trim();
      if (!apiKey) return null;
      return {
        provider: "openai",
        apiKey,
        chatModel: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        imageModel: process.env.OPENAI_IMAGE_MODEL?.trim() || "dall-e-3",
      };
    }
    case "groq": {
      const apiKey = process.env.GROQ_API_KEY?.trim();
      if (!apiKey) return null;
      return {
        provider: "groq",
        apiKey,
        chatModel:
          process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
      };
    }
    case "gemini": {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) return null;
      return {
        provider: "gemini",
        apiKey,
        chatModel:
          process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash",
        imageModel:
          process.env.GEMINI_IMAGE_MODEL?.trim() || "imagen-3.0-generate-002",
      };
    }
    default:
      return null;
  }
}

/** Public status for /api/ai/status (no secrets exposed). */
export function getAIStatus() {
  const active = getConfiguredProvider();
  const imageProvider = getImageProvider();

  return {
    configured: active !== null,
    activeProvider: active,
    imageProvider,
    providers: {
      openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
      groq: Boolean(process.env.GROQ_API_KEY?.trim()),
      gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
    },
    forcedProvider: process.env.AI_PROVIDER?.trim() || null,
  };
}
