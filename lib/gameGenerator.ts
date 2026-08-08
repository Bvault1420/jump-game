/**
 * Supported mini-game types for the AI Game Creator.
 * Later, an AI API will pick or refine these based on the user's description.
 */
export type GameType = "runner" | "clicker" | "platformer";

const VALID_TYPES: GameType[] = ["runner", "clicker", "platformer"];

/** Validates and normalizes a game type string from the API/form. */
export function parseGameType(value: string): GameType | null {
  return VALID_TYPES.includes(value as GameType) ? (value as GameType) : null;
}

/**
 * Dummy game code generator — placeholder for future AI integration.
 *
 * Replace this function with an AI API call later; the rest of the app
 * (create route, play page, preview) can stay the same.
 *
 * @param gameType - runner | clicker | platformer
 * @param description - User description (injected as comment / future AI prompt)
 * @returns JavaScript source that runs inside a canvas-based mini-game
 */
export function generateGameCode(gameType: GameType, description: string): string {
  const promptComment = description
    .replace(/\*/g, "")
    .replace(/\n/g, " ")
    .slice(0, 200);

  switch (gameType) {
    case "runner":
      return generateRunnerCode(promptComment);
    case "clicker":
      return generateClickerCode(promptComment);
    case "platformer":
      return generatePlatformerCode(promptComment);
    default:
      return generateRunnerCode(promptComment);
  }
}

/** Endless runner — dodge obstacles with Space / tap. */
function generateRunnerCode(description: string): string {
  return `
// Dummy Runner — AI prompt placeholder: "${description}"
// Player auto-runs; press SPACE or tap to jump over obstacles.

(function () {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = 400;
  canvas.height = 300;

  const groundY = 240;
  let player = { x: 60, y: groundY - 40, w: 32, h: 40, vy: 0, jumping: false };
  let obstacles = [];
  let frame = 0;
  let score = 0;
  let alive = true;

  function spawnObstacle() {
    obstacles.push({ x: 420, w: 24, h: 36 + Math.random() * 20 });
  }

  function jump() {
    if (!player.jumping && alive) {
      player.vy = -11;
      player.jumping = true;
    }
  }

  canvas.addEventListener("click", jump);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") jump();
  });

  function update() {
    if (!alive) return;
    frame++;
    if (frame % 90 === 0) spawnObstacle();

    player.vy += 0.6;
    player.y += player.vy;
    if (player.y >= groundY - player.h) {
      player.y = groundY - player.h;
      player.vy = 0;
      player.jumping = false;
    }

    obstacles.forEach((o) => (o.x -= 4));
    obstacles = obstacles.filter((o) => o.x > -40);

    obstacles.forEach((o) => {
      if (
        player.x < o.x + o.w &&
        player.x + player.w > o.x &&
        player.y < groundY - o.h &&
        player.y + player.h > groundY - o.h
      ) {
        alive = false;
      }
    });

    if (alive) score += 1;
  }

  function draw() {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#334155";
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

    ctx.fillStyle = "#a78bfa";
    ctx.fillRect(player.x, player.y, player.w, player.h);

    ctx.fillStyle = "#f43f5e";
    obstacles.forEach((o) => {
      ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
    });

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "16px sans-serif";
    ctx.fillText("Score: " + score, 12, 28);
    if (!alive) {
      ctx.fillText("Game Over — tap to restart", 100, 150);
      canvas.onclick = () => location.reload();
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }
  loop();
})();
`.trim();
}

/** Clicker — tap the target to increase score. */
function generateClickerCode(description: string): string {
  return `
// Dummy Clicker — AI prompt placeholder: "${description}"
// Click the bouncing target to increase your score.

(function () {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = 400;
  canvas.height = 300;

  let score = 0;
  let target = { x: 200, y: 150, r: 28, vx: 2.5, vy: 2 };

  function drawTarget() {
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
    ctx.fillStyle = "#22d3ee";
    ctx.fill();
    ctx.strokeStyle = "#0891b2";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dist = Math.hypot(mx - target.x, my - target.y);
    if (dist <= target.r) {
      score += 1;
      target.r = Math.max(16, target.r - 1);
      target.x = 40 + Math.random() * 320;
      target.y = 40 + Math.random() * 220;
    }
  });

  function update() {
    target.x += target.vx;
    target.y += target.vy;
    if (target.x < target.r || target.x > canvas.width - target.r) target.vx *= -1;
    if (target.y < target.r || target.y > canvas.height - target.r) target.vy *= -1;
  }

  function draw() {
    ctx.fillStyle = "#1e1b4b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawTarget();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px sans-serif";
    ctx.fillText("Score: " + score, 12, 28);
    ctx.font = "13px sans-serif";
    ctx.fillText("Click the circle!", 12, 48);
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }
  loop();
})();
`.trim();
}

/** Platformer — move with arrows, jump with Space. */
function generatePlatformerCode(description: string): string {
  return `
// Dummy Platformer — AI prompt placeholder: "${description}"
// Arrow keys to move, SPACE to jump on platforms.

(function () {
  const canvas = document.getElementById("game");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = 400;
  canvas.height = 300;

  const platforms = [
    { x: 0, y: 260, w: 400, h: 40 },
    { x: 80, y: 200, w: 100, h: 16 },
    { x: 220, y: 150, w: 100, h: 16 },
    { x: 50, y: 100, w: 90, h: 16 },
  ];

  let player = { x: 40, y: 200, w: 24, h: 28, vx: 0, vy: 0 };
  const keys = {};

  window.addEventListener("keydown", (e) => (keys[e.code] = true));
  window.addEventListener("keyup", (e) => (keys[e.code] = false));

  function onPlatform(px, py, pw, ph) {
    for (const p of platforms) {
      if (
        px + pw > p.x &&
        px < p.x + p.w &&
        py + ph >= p.y &&
        py + ph <= p.y + p.h + 4 &&
        player.vy >= 0
      ) {
        return p.y - ph;
      }
    }
    return null;
  }

  function update() {
    player.vx = 0;
    if (keys["ArrowLeft"]) player.vx = -3;
    if (keys["ArrowRight"]) player.vx = 3;
    if (keys["Space"] && onPlatform(player.x, player.y, player.w, player.h) !== null) {
      player.vy = -9;
    }

    player.vy += 0.45;
    player.x += player.vx;
    player.y += player.vy;

    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

    const floor = onPlatform(player.x, player.y, player.w, player.h);
    if (floor !== null) {
      player.y = floor;
      player.vy = 0;
    }
    if (player.y > canvas.height) {
      player.x = 40;
      player.y = 200;
      player.vy = 0;
    }
  }

  function draw() {
    ctx.fillStyle = "#0c4a6e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#38bdf8";
    platforms.forEach((p) => ctx.fillRect(p.x, p.y, p.w, p.h));

    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(player.x, player.y, player.w, player.h);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "13px sans-serif";
    ctx.fillText("Arrows + Space", 12, 20);
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }
  loop();
})();
`.trim();
}

/**
 * Wraps generated JS in a minimal HTML document for iframe execution.
 */
export function wrapGameCodeForIframe(jsCode: string): string {
  const escaped = jsCode.replace(/<\/script/gi, "<\\/script");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    * { margin: 0; box-sizing: border-box; }
    body {
      background: #09090b;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      font-family: system-ui, sans-serif;
    }
    canvas { border-radius: 12px; max-width: 100%; }
  </style>
</head>
<body>
  <canvas id="game"></canvas>
  <script>${escaped}</script>
</body>
</html>`;
}
