// POST /api/formulario · what a new client in Mexico tells us to set Sofía up (mx/formulario.html).
// Body (JSON, from the page itself): { id, consultorio, nombre, whatsapp, respuestas: [{ s, q, a }], web }
//   id: a UUID the page makes once per form, so a retry never saves it twice
//   s, q, a: the section, the question as the page asks it, and the answer. /admin shows them as plain text.
//   web: a field people don't see; a script fills it in, and then nothing is saved
// Kept in the store (api/_store.js): formulario:<id>, JSON, 12 months, and formularios, the ids, newest first.
// /admin lists them under Activity. Each new one is also a row of the Google Sheet (api/_sheet.js), when there is one.
// respuestas has every question, the unanswered ones too, so the sheet's columns keep the form's order. Nothing of the answers goes to the function's log.

const store = require("./_store");
const session = require("./_session");
const sheet = require("./_sheet");
const { _test: { ipKey } } = require("./_limits");

const KEPT_S = 365 * 86400; // privacidad.html
const LISTED = 500;
const MAX_BODY = 80_000;
const MAX_ANSWERS = 80;
const MAX_A_DAY = 20; // forms from one connection
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") {
    if (JSON.stringify(req.body).length > MAX_BODY) throw new Error("too large");
    return req.body;
  }
  let raw = typeof req.body === "string" ? req.body : "";
  if (!raw) for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) break;
  }
  if (raw.length > MAX_BODY) throw new Error("too large");
  return JSON.parse(raw);
}

const text = (v, max) => (typeof v === "string" ? v : "").replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, max);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST" });
  if (req.headers.origin) {
    let ok = false;
    try { ok = new URL(req.headers.origin).host === req.headers.host; } catch {}
    if (!ok) return send(res, 403, { error: "origin" });
  }
  if (!/^application\/json\b/i.test(String(req.headers["content-type"] || ""))) return send(res, 415, { error: "JSON" });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "JSON" }); }
  if (!body || typeof body !== "object") return send(res, 400, { error: "JSON" });
  if (text(body.web, 10)) return send(res, 200, { ok: true });

  const id = text(body.id, 40).toLowerCase();
  const asked = (Array.isArray(body.respuestas) ? body.respuestas : []).slice(0, MAX_ANSWERS)
    .map((r) => ({ s: text(r?.s, 80), q: text(r?.q, 200), a: text(r?.a, 5000) })).filter((r) => r.q);
  const rec = {
    id, creado: new Date().toISOString(), pais: "mx", prueba: session.isAdmin(req),
    consultorio: text(body.consultorio, 120), nombre: text(body.nombre, 120), whatsapp: text(body.whatsapp, 30),
    respuestas: asked.filter((r) => r.a),
  };
  if (!UUID.test(id) || !rec.consultorio || !rec.nombre || rec.whatsapp.replace(/\D/g, "").length < 10 || !rec.respuestas.length) {
    return send(res, 400, { error: "datos" });
  }
  if (!store.ready) return send(res, 503, { error: "store" });

  try {
    const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0];
    const day = `rl:form:${ipKey(ip)}`;
    const n = Number(await store.one("INCR", day)) || 0;
    if (n === 1) await store.one("EXPIRE", day, 86400);
    if (n > MAX_A_DAY) return send(res, 429, { error: "limite" });

    const saved = await store.one("SET", `formulario:${id}`, JSON.stringify(rec), "EX", KEPT_S, "NX");
    if (saved) {
      await store.run([["LPUSH", "formularios", id], ["LTRIM", "formularios", 0, LISTED - 1], ["EXPIRE", "formularios", KEPT_S], store.BUMP]);
    } else {
      // a retry: in the list once, even if the first try stopped halfway
      await store.run([["LREM", "formularios", 0, id], ["LPUSH", "formularios", id], store.BUMP]);
    }
    // the form is safe by now: a sheet that doesn't answer never fails it for the client
    let hoja = false;
    if (saved) {
      const fecha = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Bucharest" }).slice(0, 16);
      try { hoja = await sheet.addRow([["Fecha", fecha], ...asked.map((r) => [r.q, r.a])]); }
      catch (e) { console.error("[formulario] sheet:", e.message); }
    }
    console.log("[formulario]", JSON.stringify({ hoja, id: id.slice(0, 8), respuestas: rec.respuestas.length, nuevo: Boolean(saved) }));
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error("[formulario] store:", e.message);
    return send(res, 503, { error: "store" });
  }
};
