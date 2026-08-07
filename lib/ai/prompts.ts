import type { GameType } from "@/lib/gameGenerator";

/**
 * Prompt templates for game code generation.
 * Swap or extend these when tuning AI output quality.
 */

export function buildGameCodePrompt(
  gameType: GameType,
  title: string,
  description: string
): string {
  return `You are an expert HTML5 canvas mini-game developer.

Create a COMPLETE, playable JavaScript mini-game as a single IIFE (Immediately Invoked Function Expression).

REQUIREMENTS:
- Game type: ${gameType}
- Title: ${title}
- Player idea: ${description}
- Use document.getElementById("game") to get the canvas element (already in the page).
- Set canvas width 400 and height 300.
- Use 2d canvas context only — no external libraries.
- Include score display and simple game-over or restart logic where appropriate.
- Runner: auto-movement, jump with Space or click/tap.
- Clicker: click targets to increase score.
- Platformer: arrow keys to move, Space to jump, simple platforms.
- Output ONLY raw JavaScript code — no markdown fences, no explanation text.
- Code must be safe to run in a browser sandbox (no fetch, no eval, no DOM access outside canvas).
- Wrap everything in (function () { ... })();`;
}

export function buildImagePrompt(
  title: string,
  description: string,
  gameType: string
): string {
  return `Pixel-art style mini-game thumbnail asset for a "${gameType}" game called "${title}". ${description}. Vibrant colors, game UI aesthetic, no text in image, square composition.`;
}
