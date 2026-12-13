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

// The headers of vercel.json, sent here as Vercel sends them, so the preview has the same security headers.
// Sources are a path or a path with (.*); a condition other than a "missing" host leaves the rule out.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const HEADER_RULES = (() => {
  try {
    return (JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8")).headers || [])
      .filter((r) => !r.has && (r.missing || []).every((m) => m.type === "host"))
      .map((r) => ({ re: new RegExp(`^${r.source.split("(.*)").map(esc).join("(.*)")}$`), missing: r.missing || [], headers: r.headers }));
  } catch (e) {
    console.error("vercel.json:", e.message);
    return [];
  }
})();
function vercelHeaders(req, res, pathname) {
  const host = String(req.headers.host || "").split(":")[0];
  for (const r of HEADER_RULES) {
    if (!r.re.test(pathname) || r.missing.some((m) => m.value === host)) continue;
    for (const h of r.headers) res.setHeader(h.key, h.value);
  }
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  vercelHeaders(req, res, url.pathname);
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
  else if (!path.extname(file) && fs.existsSync(path.join(file, "index.html"))) file = path.join(file, "index.html"); // /mx
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.statusCode = 404; return res.end("Not found"); }
    res.setHeader("Content-Type", TYPES[path.extname(file).toLowerCase()] || "application/octet-stream");
    if (!res.hasHeader("Cache-Control")) res.setHeader("Cache-Control", "no-cache"); // vercel.json's comes first
    fs.createReadStream(file).pipe(res);
  });
}).listen(PORT, () => {
  console.log(`http://localhost:${PORT}  (Claude: ${process.env.ANTHROPIC_API_KEY ? "on" : "off, built-in flow"})`);
});
