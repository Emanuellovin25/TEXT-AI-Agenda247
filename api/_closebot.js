// Shared by /api/chat and /api/closebot-reply (Vercel skips files that start with "_" as routes).
//
// The demo's messages go to CloseBot's webhook source; CloseBot answers by POSTing to /api/closebot-reply.
// Those replies wait in Redis (Upstash, through its REST API) until the page picks them up from /api/chat.
//
// Environment (Vercel → Settings → Environment Variables):
//   CLOSEBOT_SOURCE_ID      the webhook source's id (the {sourceId} of its event endpoint)
//   CLOSEBOT_API_KEY        the CloseBot API key, sent as X-CB-KEY
//   CLOSEBOT_REPLY_SECRET   any long random text; CloseBot's "Message Send" request carries it (?key=…)
//   KV_REST_API_URL / KV_REST_API_TOKEN   set by Vercel's Upstash integration
//                           (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN also work)
//   CLOSEBOT_API_BASE       optional, default https://api.closebot.com

const TTL = 60 * 60 * 24; // a demo conversation is kept one day
const MAX_MESSAGES = 40; // messages one visitor can send in a conversation

const env = (k) => (process.env[k] || "").trim();
const redisUrl = () => env("KV_REST_API_URL") || env("UPSTASH_REDIS_REST_URL");
const redisToken = () => env("KV_REST_API_TOKEN") || env("UPSTASH_REDIS_REST_TOKEN");

function configured() {
  return Boolean(env("CLOSEBOT_SOURCE_ID") && env("CLOSEBOT_API_KEY") && env("CLOSEBOT_REPLY_SECRET") && redisUrl() && redisToken());
}

// several Redis commands in one request: [["RPUSH", key, value], ["EXPIRE", key, 86400]] → their results
async function redis(commands) {
  const r = await fetch(`${redisUrl().replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${redisToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`Redis ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).map((x) => {
    if (x.error) throw new Error(`Redis: ${x.error}`);
    return x.result;
  });
}

// the page makes its own id (a UUID); CloseBot gives it back as the contact id
const validId = (id) => typeof id === "string" && /^[A-Za-z0-9_.:@+-]{6,100}$/.test(id);
const repliesKey = (id) => `wa-demo:replies:${id}`;
const countKey = (id) => `wa-demo:sent:${id}`;

async function readBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  let raw = typeof req.body === "string" ? req.body : Buffer.isBuffer(req.body) ? req.body.toString("utf8") : null;
  if (raw == null) {
    raw = await new Promise((resolve) => {
      let s = "";
      req.on("data", (c) => { s += c; });
      req.on("end", () => resolve(s));
      req.on("error", () => resolve(""));
    });
  }
  try { return JSON.parse(raw || "{}"); } catch { return { body: raw }; }
}

function send(res, status, json) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(json));
}

module.exports = { TTL, MAX_MESSAGES, env, configured, redis, validId, repliesKey, countKey, readBody, send };
