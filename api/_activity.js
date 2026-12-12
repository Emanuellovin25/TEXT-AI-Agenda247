// What happens with a personalised demo, for /admin: when it is opened, its conversations, the calls booked.
// Only the personalised demos (/demo?c=<slug>): the site's own demo is not kept (privacidad.html says so).
// Kept 90 days, in the store (api/_store.js). Never in the way of the chat: a short wait at most, and an error
// only goes to the log.
//
//   ev:<slug>     list, newest first: { t, tipo: "abierta" | "conversacion" | "llamada", donde, prueba, id?, llamada? }
//   convs:<slug>  list of conversation ids, newest first
//   conv:<id>     { id, demo, prueba, inicio, actualizada, donde, mensajes: [{ role, text, note? }], llamada? }
//   admin:vivo    the chats going on now, and admin:rev, so /admin shows all this as it happens (api/_store.js)
//
// "prueba": opened by the admin (logged in to /admin), not by the clinic. "donde": the device and the city, from the
// request (Vercel's geo headers); no IP address is kept.

const store = require("./_store");

const TTL = 90 * 86400;
const MAX_EVENTS = 200;
const MAX_CONVS = 100;
const WAIT = { timeoutMs: 1500 };

function device(ua) {
  ua = String(ua || "");
  if (/iPad/.test(ua)) return "iPad";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "Android" : "Android tablet";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  if (/Linux|CrOS/.test(ua)) return "Linux";
  return "";
}
const header = (req, k) => { try { return decodeURIComponent(String(req.headers[k] || "")); } catch { return ""; } };
/** "iPhone · Valencia, ES" */
function where(req) {
  const city = header(req, "x-vercel-ip-city");
  const country = header(req, "x-vercel-ip-country");
  return [device(req.headers["user-agent"]), [city, country].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
}

const eventCmds = (slug, ev) => [
  ["LPUSH", `ev:${slug}`, JSON.stringify(ev)],
  ["LTRIM", `ev:${slug}`, 0, MAX_EVENTS - 1],
  ["EXPIRE", `ev:${slug}`, TTL],
];

async function opened(req, slug, prueba) {
  if (!store.ready) return;
  try {
    await store.run([...eventCmds(slug, { t: Date.now(), tipo: "abierta", donde: where(req), prueba }), store.BUMP], WAIT);
  } catch (e) {
    console.error("[demo] store:", e.message);
  }
}

/** The call with the creator booked in this conversation: { nombre, clinica, whatsapp, fecha, hora } from the note. */
function callOf(mensajes) {
  for (const m of mensajes) {
    for (const line of String(m.note || "").split("\n")) {
      if (!line.startsWith("reservar_llamada(") || !line.includes('→ {"ok":true')) continue;
      const field = (k) => {
        const x = new RegExp(`"${k}":"((?:[^"\\\\]|\\\\.)*)"`).exec(line);
        try { return x ? JSON.parse(`"${x[1]}"`).trim() : ""; } catch { return ""; }
      };
      return { nombre: field("nombre"), clinica: field("clinica"), whatsapp: field("whatsapp"), fecha: field("fecha"), hora: field("hora") };
    }
  }
  return null;
}

/** After each reply of Sofía's: the conversation so far (history = all its messages, the reply included). */
/** fin: Sofía said goodbye in this reply; the conversation stays ended (fin: when) even if the visitor writes again. */
async function saveConversation(req, { id, slug, history, prueba, fin }) {
  if (!store.ready) return;
  try {
    const before = store.json(await store.one("GET", `conv:${id}`));
    const now = Date.now();
    const mensajes = history.map((m) => ({ role: m.role, text: m.text, ...(m.note ? { note: m.note } : {}) }));
    const llamada = callOf(mensajes);
    const conv = {
      id, demo: slug, prueba: before ? before.prueba : prueba,
      inicio: before?.inicio || now, actualizada: now,
      donde: before?.donde || where(req),
      mensajes, ...(llamada ? { llamada } : {}),
      ...(before?.fin || fin ? { fin: before?.fin || now } : {}),
    };
    const cmds = [["SET", `conv:${id}`, JSON.stringify(conv), "EX", TTL]];
    if (!before) {
      cmds.push(["LPUSH", `convs:${slug}`, id], ["LTRIM", `convs:${slug}`, 0, MAX_CONVS - 1], ["EXPIRE", `convs:${slug}`, TTL]);
      cmds.push(...eventCmds(slug, { t: now, tipo: "conversacion", id, donde: conv.donde, prueba: conv.prueba }));
    }
    if (llamada && !before?.llamada) cmds.push(...eventCmds(slug, { t: now, tipo: "llamada", id, llamada, donde: conv.donde, prueba: conv.prueba }));
    // the demo just ended: a step of its own, after the call (+1 ms: the newest first)
    if (conv.fin && !before?.fin) cmds.push(...eventCmds(slug, { t: now + 1, tipo: "fin", id, donde: conv.donde, prueba: conv.prueba }));
    const n = mensajes.filter((m) => m.role === "user").length;
    cmds.push(["HSET", "admin:vivo", id, JSON.stringify({ slug, t: now, n, prueba: conv.prueba, donde: conv.donde, ...(conv.fin ? { fin: true } : {}) })], ["EXPIRE", "admin:vivo", 86400], store.BUMP);
    await store.run(cmds, WAIT);
  } catch (e) {
    console.error("[demo] store:", e.message);
  }
}

module.exports = { opened, saveConversation, where };
