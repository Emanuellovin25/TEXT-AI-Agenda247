// /api/closebot-reply · where CloseBot sends Sofía's replies (the webhook source's "Message Send" request)
//
// POST https://<site>/api/closebot-reply?key=<CLOSEBOT_REPLY_SECRET>
//   body: { "contactId": "<the contact id>", "message": "<the reply>" }
//   (the key can also go in an "x-reply-key" header, or as "Authorization: Bearer <key>")
//
// The field names are forgiving, so the template in CloseBot can use what its variables give:
//   contact id: contactId, contact_id, contact.id, leadId, lead_id, lead.id, externalContactId
//   reply text: message, body, text, reply, content, message.body, message.text  (or messages: [ … ])
// The reply waits in Redis until the demo page picks it up from /api/chat.

const crypto = require("crypto");
const { TTL, env, redis, validId, repliesKey, readBody, send } = require("./_closebot");

const get = (obj, path) => path.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), obj);
const first = (obj, paths) => {
  for (const p of paths) {
    const v = get(obj, p);
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number") return String(v);
  }
  return null;
};
const ID_PATHS = ["contactId", "contact_id", "contact.id", "leadId", "lead_id", "lead.id", "externalContactId", "data.contactId"];
const TEXT_PATHS = ["message", "body", "text", "reply", "content", "message.body", "message.text", "data.message", "data.body"];

function sameSecret(got, want) {
  const a = Buffer.from(String(got || "")), b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "POST only" });
  }
  const secret = env("CLOSEBOT_REPLY_SECRET");
  const url = new URL(req.url, "http://x");
  const got = url.searchParams.get("key") || req.headers["x-reply-key"] || String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!secret || !sameSecret(got, secret)) return send(res, 401, { error: "unauthorized" });

  try {
    const body = await readBody(req);
    const id = first(body, ID_PATHS);
    let texts = [];
    if (Array.isArray(body.messages)) texts = body.messages.map((m) => (typeof m === "string" ? m : first(m || {}, TEXT_PATHS))).filter(Boolean);
    else { const t = first(body, TEXT_PATHS); if (t) texts = [t]; }
    if (!validId(id) || !texts.length) {
      // shown in CloseBot's test result, so the template can be fixed there
      return send(res, 400, { error: "Faltan contactId y message", received: Object.keys(body || {}) });
    }
    const at = Date.now();
    const key = repliesKey(id);
    await redis([...texts.map((text) => ["RPUSH", key, JSON.stringify({ text: text.slice(0, 2000), at })]), ["EXPIRE", key, String(TTL)]]);
    return send(res, 200, { ok: true, stored: texts.length });
  } catch (e) {
    console.error(e);
    return send(res, 500, { error: "Error del servidor" });
  }
};
