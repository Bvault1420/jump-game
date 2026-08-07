import { getImageProvider, getProviderConfig } from "@/lib/ai/config";
import { AIError, classifyHttpStatus } from "@/lib/ai/errors";
import { buildImagePrompt } from "@/lib/ai/prompts";

export interface GenerateImageResult {
  success: boolean;
  placeholder: boolean;
  url?: string;
  provider?: string;
  message: string;
}

const IMAGE_TIMEOUT_MS = 90000;

/**
 * Generates a game asset image via OpenAI DALL-E or returns a placeholder plan.
 * Gemini Imagen support is prepared when GEMINI_IMAGE_MODEL + key are set.
 */
export async function generateGameImage(
  title: string,
  description: string,
  gameType: string
): Promise<GenerateImageResult> {
  const imageProvider = getImageProvider();

  if (!imageProvider) {
    return {
      success: false,
      placeholder: true,
      message:
        "No image API key configured. Set OPENAI_API_KEY or GEMINI_API_KEY.",
    };
  }

  const prompt = buildImagePrompt(title, description, gameType);

  if (imageProvider === "openai") {
    return generateOpenAIImage(prompt);
  }

  return generateGeminiImagePlaceholder(prompt);
}

async function generateOpenAIImage(prompt: string): Promise<GenerateImageResult> {
  const config = getProviderConfig("openai");
  if (!config?.imageModel) {
    return {
      success: false,
      placeholder: true,
      message: "OpenAI image model not configured.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), IMAGE_TIMEOUT_MS);

  try {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.imageModel,
        prompt,
        n: 1,
        size: "1024x1024",
        response_format: "url",
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      const err = classifyHttpStatus(res.status, "openai");
      err.message = `${err.message}: ${body.slice(0, 200)}`;
      throw err;
    }

    const data = await res.json();
    const url = data?.data?.[0]?.url;

    if (!url) {
      throw new AIError("No image URL in response", "INVALID_RESPONSE", {
        provider: "openai",
      });
    }

    return {
      success: true,
      placeholder: false,
      url,
      provider: "openai",
      message: "Image generated with DALL-E.",
    };
  } catch (error) {
    if (error instanceof AIError) {
      return {
        success: false,
        placeholder: true,
        provider: "openai",
        message: error.message,
      };
    }
    return {
      success: false,
      placeholder: true,
      provider: "openai",
      message:
        error instanceof Error ? error.message : "Image generation failed.",
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Gemini Imagen — structure ready; returns placeholder until Imagen API is enabled.
 * Wire to Google Imagen endpoint when GEMINI_IMAGE_MODEL is available in your project.
 */
async function generateGeminiImagePlaceholder(
  prompt: string
): Promise<GenerateImageResult> {
  const config = getProviderConfig("gemini");
  if (!config) {
    return {
      success: false,
      placeholder: true,
      message: "Gemini API key missing.",
    };
  }

  // Prepared endpoint shape for Imagen — enable when your Google Cloud project supports it
  const model = config.imageModel || "imagen-3.0-generate-002";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${config.apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: { sampleCount: 1 },
      }),
    });

    if (!res.ok) {
      return {
        success: false,
        placeholder: true,
        provider: "gemini",
        message: `Gemini image API not available (${res.status}). Use OPENAI_API_KEY for DALL-E or enable Imagen in Google AI Studio.`,
      };
    }

    const data = await res.json();
    const bytes = data?.predictions?.[0]?.bytesBase64Encoded;

    if (bytes) {
      return {
        success: true,
        placeholder: false,
        url: `data:image/png;base64,${bytes}`,
        provider: "gemini",
        message: "Image generated with Gemini Imagen.",
      };
    }

    return {
      success: false,
      placeholder: true,
      provider: "gemini",
      message: "Unexpected Gemini image response format.",
    };
  } catch {
    return {
      success: false,
      placeholder: true,
      provider: "gemini",
      message: `Gemini image generation prepared (model: ${model}). Configure Imagen access or use OpenAI DALL-E.`,
    };
  }
}
