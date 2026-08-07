import { AIError, classifyHttpStatus } from "@/lib/ai/errors";
import type { AIProviderConfig } from "@/lib/ai/config";

const DEFAULT_TIMEOUT_MS = 60000;

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

/**
 * Unified chat completion across OpenAI-compatible APIs and Gemini.
 */
export async function chatCompletion(
  config: AIProviderConfig,
  messages: ChatMessage[],
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    switch (config.provider) {
      case "openai":
      case "groq":
        return await openAICompatibleChat(config, messages, controller.signal);
      case "gemini":
        return await geminiChat(config, messages, controller.signal);
      default:
        throw new AIError("Unknown provider", "UNKNOWN");
    }
  } catch (error) {
    if (error instanceof AIError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new AIError("Request timed out", "TIMEOUT", {
        provider: config.provider,
      });
    }
    throw new AIError(
      error instanceof Error ? error.message : "Chat request failed",
      "UNKNOWN",
      { provider: config.provider }
    );
  } finally {
    clearTimeout(timer);
  }
}

async function openAICompatibleChat(
  config: AIProviderConfig,
  messages: ChatMessage[],
  signal: AbortSignal
): Promise<string> {
  const baseUrl =
    config.provider === "groq"
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";

  const res = await fetch(baseUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.chatModel,
      messages,
      temperature: 0.7,
      max_tokens: 4096,
    }),
    signal,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = classifyHttpStatus(res.status, config.provider);
    err.message = `${err.message}: ${body.slice(0, 200)}`;
    throw err;
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;

  if (!text || typeof text !== "string") {
    throw new AIError("Empty response from provider", "INVALID_RESPONSE", {
      provider: config.provider,
    });
  }

  return text;
}

async function geminiChat(
  config: AIProviderConfig,
  messages: ChatMessage[],
  signal: AbortSignal
): Promise<string> {
  const system = messages.find((m) => m.role === "system")?.content ?? "";
  const user = messages.find((m) => m.role === "user")?.content ?? "";
  const combined = system ? `${system}\n\n${user}` : user;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.chatModel}:generateContent?key=${config.apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: combined }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096,
      },
    }),
    signal,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = classifyHttpStatus(res.status, config.provider);
    err.message = `${err.message}: ${body.slice(0, 200)}`;
    throw err;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text || typeof text !== "string") {
    const blockReason = data?.candidates?.[0]?.finishReason;
    if (blockReason === "SAFETY") {
      throw new AIError("Content blocked by safety filter", "CONTENT_FILTER", {
        provider: config.provider,
      });
    }
    throw new AIError("Empty Gemini response", "INVALID_RESPONSE", {
      provider: config.provider,
    });
  }

  return text;
}

/** Strip markdown code fences and leading/trailing noise from model output. */
export function extractJavaScriptCode(raw: string): string {
  let code = raw.trim();

  const fenceMatch = code.match(/```(?:javascript|js)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    code = fenceMatch[1].trim();
  }

  if (!code.includes("function") && !code.includes("=>")) {
    throw new AIError("Response does not look like JavaScript", "INVALID_RESPONSE");
  }

  return code;
}
