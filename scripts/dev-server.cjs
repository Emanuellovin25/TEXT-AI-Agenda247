// Local preview: the static site (with Vercel's cleanUrls: /demo → demo.html) plus the functions in api/.
// npm run dev → http://localhost:4174 (reads .env.local: ANTHROPIC_API_KEY, LEAD_WEBHOOK_URL…).
// Without ANTHROPIC_API_KEY the demo answers with its built-in flow, as on Vercel.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT) || 4174;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const api = /^\/api\/([a-z0-9-]+)\/?$/i.exec(url.pathname);
  if (api) {
    const file = path.join(ROOT, "api", `${api[1]}.js`);
    if (!fs.existsSync(file)) { res.statusCode = 404; return res.end("Not found"); }
    try {
      await require(file)(req, res);
    } catch (e) {
      console.error(e);
      if (!res.headersSent) { res.statusCode = 500; res.end("Error"); }
    }
    return;
  }
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  let file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT + path.sep) || /(^|[\\/])(\.|api[\\/]|node_modules|scripts)/.test(path.relative(ROOT, file))) {
    res.statusCode = 404; return res.end("Not found");
  }
  if (!path.extname(file) && fs.existsSync(file + ".html")) file += ".html";
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.statusCode = 404; return res.end("Not found"); }
    res.setHeader("Content-Type", TYPES[path.extname(file).toLowerCase()] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    fs.createReadStream(file).pipe(res);
  });
}).listen(PORT, () => {
  console.log(`http://localhost:${PORT}  (Claude: ${process.env.ANTHROPIC_API_KEY ? "on" : "off, built-in flow"})`);
});
