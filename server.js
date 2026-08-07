const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function isDayFlowRoute(urlPath) {
  if (urlPath === "/" || urlPath === "") return true;
  if (urlPath === "/gainers" || urlPath === "/losers" || urlPath === "/watchlist") return true;
  if (urlPath === "/compare") return true;
  if (/^\/coin\/[^/]+$/.test(urlPath)) return true;
  return false;
}

function resolveFile(urlPath) {
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT, safePath);

  if (urlPath === "/" || urlPath === "") {
    return path.join(ROOT, "index.html");
  }

  if (urlPath.startsWith("/game")) {
    const gamePath = path.join(ROOT, "game", "index.html");
    if (fs.existsSync(gamePath)) return gamePath;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return filePath;
  }

  if (isDayFlowRoute(urlPath)) {
    return path.join(ROOT, "index.html");
  }

  return null;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  const filePath = resolveFile(urlPath);

  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("500 Internal Server Error");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`DayFlow läuft auf http://localhost:${PORT}`);
  console.log("");
  console.log("Direkt-Links:");
  console.log(`  Startseite:      http://localhost:${PORT}/`);
  console.log(`  Top Gainer:      http://localhost:${PORT}/gainers`);
  console.log(`  Top Loser:       http://localhost:${PORT}/losers`);
  console.log(`  Watchlist:       http://localhost:${PORT}/watchlist`);
  console.log(`  Preisvergleich:  http://localhost:${PORT}/compare`);
  console.log(`  Bitcoin Detail:  http://localhost:${PORT}/coin/bitcoin`);
  console.log(`  Jump Game:       http://localhost:${PORT}/game`);
});
