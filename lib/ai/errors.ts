/**
 * Structured errors for AI API calls — used for logging and user-facing messages.
 */

export type AIErrorCode =
  | "MISSING_KEY"
  | "RATE_LIMIT"
  | "TIMEOUT"
  | "API_ERROR"
  | "INVALID_RESPONSE"
  | "CONTENT_FILTER"
  | "UNKNOWN";

export class AIError extends Error {
  readonly code: AIErrorCode;
  readonly provider?: string;
  readonly statusCode?: number;

  constructor(
    message: string,
    code: AIErrorCode,
    options?: { provider?: string; statusCode?: number }
  ) {
    super(message);
    this.name = "AIError";
    this.code = code;
    this.provider = options?.provider;
    this.statusCode = options?.statusCode;
  }
}

/** Maps AI errors to safe client messages (German-friendly defaults). */
export function getAIErrorMessage(error: unknown): string {
  if (error instanceof AIError) {
    switch (error.code) {
      case "MISSING_KEY":
        return "Kein KI-API-Key konfiguriert. Dummy-Code wird verwendet.";
      case "RATE_LIMIT":
        return "KI-Limit erreicht. Bitte später erneut versuchen.";
      case "TIMEOUT":
        return "KI-Anfrage hat zu lange gedauert. Dummy-Code wird verwendet.";
      case "CONTENT_FILTER":
        return "Inhalt wurde von der KI abgelehnt. Bitte Beschreibung anpassen.";
      case "INVALID_RESPONSE":
        return "Ungültige KI-Antwort. Dummy-Code wird verwendet.";
      default:
        return error.message || "KI-Fehler. Dummy-Code wird verwendet.";
    }
  }

  if (error instanceof Error) return error.message;
  return "Unbekannter KI-Fehler.";
}

/** Classify HTTP status from provider APIs. */
export function classifyHttpStatus(
  status: number,
  provider: string
): AIError {
  if (status === 429) {
    return new AIError("Rate limit exceeded", "RATE_LIMIT", {
      provider,
      statusCode: status,
    });
  }
  if (status === 401 || status === 403) {
    return new AIError("Invalid API key or permission denied", "API_ERROR", {
      provider,
      statusCode: status,
    });
  }
  return new AIError(`API error (${status})`, "API_ERROR", {
    provider,
    statusCode: status,
  });
}
