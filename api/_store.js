// Where /admin keeps its demos, their openings and their conversations.
//
// - On Vercel: Upstash Redis (Vercel → the project → Storage → Upstash for Redis), through its REST API, no library.
//   Vercel gives the project KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL and _TOKEN).
// - On this Mac without them (npm run dev, not on Vercel): a file, .data/store.json, that does the same few commands.
// - On Vercel without them: no store. /admin says so, and the demos of api/_demos.json go on working.
//
// The keys:
//   demos            hash: slug → the clinic's demo, JSON (see api/_admin.js)
//   ev:<slug>        list: what happened with a demo, newest first, JSON { t, tipo: abierta|conversacion|llamada, … }
//   convs:<slug>     list: the ids of its conversations, newest first
//   conv:<id>        a conversation of a personalised demo, JSON (90 days)
//   login:<ip>       failed passwords (15 minutes)
//   llamada:<id>     a call booked with the creator, JSON (12 months; api/_tools.js), and llamadas, their ids, newest first
//   formulario:<id>  a new client's form, JSON (12 months; api/formulario.js), and formularios, their ids, newest first
//   rl:form:<ip>     forms sent from one connection in a day
//   rl:chat:<ip>:<n>, rl:chat:<ip>:d<n>  requests to /api/chat from one connection in a 10-minute window and in a
//                    day, to stop a script (api/_limits.js)
//   admin:rev        a number that goes up with every change (a demo saved, an opening, each message of a chat):
//                    /admin asks for it every few seconds and loads everything again only when it moved
//   admin:vivo       hash: conversation id → { slug, t, n, prueba, donde }, its last message: the chats going on now
//                    (/admin drops the ones older than 15 minutes)

const fs = require("node:fs");
const path = require("node:path");

const URL_ = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const FILE = path.join(__dirname, "..", ".data", "store.json");

const kind = URL_ && TOKEN ? "redis" : process.env.VERCEL ? "" : "file";

/* ------------------------------------------------------------ Upstash Redis over REST */

async function redis(cmds, timeoutMs) {
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds.map((c) => c.map(String))),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`Redis ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).map((x) => {
    if (x.error) throw new Error(`Redis: ${x.error}`);
    return x.result;
  });
}

/* ------------------------------------------------------------ the same commands, in a file */

function load() {
  try {
    const d = JSON.parse(fs.readFileSync(FILE, "utf8"));
    const now = Date.now();
    for (const [k, t] of Object.entries(d.exp || {})) if (t <= now) { delete d.kv[k]; delete d.exp[k]; }
    return d;
  } catch {
    return { kv: {}, exp: {} };
  }
}
function save(d) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(d));
}

function fileRun(cmds) {
  const d = load();
  let dirty = false;
  const out = cmds.map(([op, key, ...a]) => {
    op = String(op).toUpperCase();
    const v = d.kv[key];
    const write = (val) => { d.kv[key] = val; dirty = true; };
    switch (op) {
      case "GET": return typeof v === "string" ? v : null;
      case "MGET": return [key, ...a].map((k) => (typeof d.kv[k] === "string" ? d.kv[k] : null));
      case "SET": {
        const i = a.findIndex((x) => String(x).toUpperCase() === "EX");
        if (a.some((x) => String(x).toUpperCase() === "NX") && v !== undefined) return null;
        write(String(a[0]));
        if (i >= 0) d.exp[key] = Date.now() + Number(a[i + 1]) * 1000; else delete d.exp[key];
        return "OK";
      }
      case "DEL": { let n = 0; for (const k of [key, ...a]) if (k in d.kv) { delete d.kv[k]; delete d.exp[k]; n++; } dirty ||= n > 0; return n; }
      case "INCR": { const n = (Number(v) || 0) + 1; write(String(n)); return n; }
      case "EXPIRE": if (!(key in d.kv)) return 0; d.exp[key] = Date.now() + Number(a[0]) * 1000; dirty = true; return 1;
      case "HGET": return v && typeof v === "object" && !Array.isArray(v) && a[0] in v ? v[a[0]] : null;
      case "HSET": { const h = v && typeof v === "object" && !Array.isArray(v) ? v : {}; for (let i = 0; i < a.length; i += 2) h[a[i]] = String(a[i + 1]); write(h); return a.length / 2; }
      case "HDEL": { if (!v || typeof v !== "object") return 0; let n = 0; for (const f of a) if (f in v) { delete v[f]; n++; } dirty ||= n > 0; return n; }
      case "HGETALL": return v && typeof v === "object" && !Array.isArray(v) ? Object.entries(v).flat() : [];
      case "LPUSH": { const l = Array.isArray(v) ? v : []; for (const x of a) l.unshift(String(x)); write(l); return l.length; }
      case "LTRIM": { if (!Array.isArray(v)) return "OK"; write(v.slice(Number(a[0]), Number(a[1]) + 1)); return "OK"; }
      case "LRANGE": { if (!Array.isArray(v)) return []; const end = Number(a[1]); return v.slice(Number(a[0]), end < 0 ? v.length + end + 1 : end + 1); }
      case "LREM": { if (!Array.isArray(v)) return 0; const l = v.filter((x) => x !== String(a[1])); write(l); return v.length - l.length; }
      default: throw new Error(`store: ${op} is not in the file store`);
    }
  });
  if (dirty) save(d);
  return out;
}

/* ------------------------------------------------------------ what the rest uses */

/** Several commands in one trip: run([["HGET", "demos", "x"], ["LRANGE", "ev:x", 0, 9]]) → [result, result]. */
async function run(cmds, { timeoutMs = 4000 } = {}) {
  if (!kind) throw new Error("no store");
  return kind === "redis" ? redis(cmds, timeoutMs) : fileRun(cmds);
}
const one = async (...cmd) => (await run([cmd]))[0];
const pairs = (flat) => { const o = {}; for (let i = 0; i + 1 < (flat || []).length; i += 2) o[flat[i]] = flat[i + 1]; return o; };
const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

/** With the commands of any change /admin should see: it then loads everything again (see admin:rev above). */
const BUMP = ["INCR", "admin:rev"];

module.exports = { kind, ready: Boolean(kind), run, one, pairs, json, BUMP };
