// /api/chat · the WhatsApp demo ↔ CloseBot
//
// POST { contactId, message }      → the message goes to CloseBot's webhook source. { ok: true }
// GET  ?contactId=…&from=N          → CloseBot's replies from the N-th on: { messages: [{ text, at }], next }
//
// Not set up yet (see _closebot.js): { configured: false }, and the page answers with its built-in flow.
//
// What CloseBot receives (map it in the source's "Message Map": contactIdPath = contactId, bodyPath = message):
//   { "contactId": "…", "message": "…", "name": "Paciente (demo web)", "channel": "web-demo", "sentAt": "ISO date" }

const { MAX_MESSAGES, TTL, env, configured, redis, validId, repliesKey, countKey, readBody, send } = require("./_closebot");

module.exports = async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false });

  try {
    if (req.method === "GET") {
      const url = new URL(req.url, "http://x");
      const id = url.searchParams.get("contactId");
      const from = Math.max(0, parseInt(url.searchParams.get("from"), 10) || 0);
      if (!validId(id)) return send(res, 400, { error: "contactId" });
      const [items] = await redis([["LRANGE", repliesKey(id), String(from), "-1"]]);
      const messages = (items || []).map((s) => { try { return JSON.parse(s); } catch { return { text: String(s) }; } });
      return send(res, 200, { messages, next: from + messages.length });
    }

    if (req.method === "POST") {
      const body = await readBody(req);
      const id = body.contactId;
      const message = typeof body.message === "string" ? body.message.replace(/\s+/g, " ").trim().slice(0, 500) : "";
      if (!validId(id) || !message) return send(res, 400, { error: "contactId y message son obligatorios" });

      const [count] = await redis([["INCR", countKey(id)], ["EXPIRE", countKey(id), String(TTL)]]);
      if (count > MAX_MESSAGES) return send(res, 429, { error: "Límite de mensajes de la demo" });

      const base = (env("CLOSEBOT_API_BASE") || "https://api.closebot.com").replace(/\/$/, "");
      const r = await fetch(`${base}/webhook/event/${encodeURIComponent(env("CLOSEBOT_SOURCE_ID"))}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CB-KEY": env("CLOSEBOT_API_KEY") },
        body: JSON.stringify({ contactId: id, message, name: "Paciente (demo web)", channel: "web-demo", sentAt: new Date().toISOString() }),
      });
      if (!r.ok) {
        console.error("CloseBot", r.status, (await r.text()).slice(0, 300));
        return send(res, 502, { error: "CloseBot no ha aceptado el mensaje" });
      }
      return send(res, 200, { ok: true });
    }

    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { error: "Método no permitido" });
  } catch (e) {
    console.error(e);
    return send(res, 500, { error: "Error del servidor" });
  }
};
