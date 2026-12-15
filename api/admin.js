// /api/admin · the admin's demos (admin.html): make a clinic's demo from its website, correct it, copy its link
// and its WhatsApp message, and see who opened it, the conversations and the calls booked.
//
// POST { action, … } (JSON, from the page itself):
//   login { password } → sets the session cookie (api/_session.js)          logout
//   estado → { admin, store, claude }                                       lista → { demos, actividad }
//   comprobar { url } → { nivel: si|poco|no, texto, notas, existe?, pais, pais_por? }   (a few s, free: reads the site, no Claude)
//   crear { url, whatsapp?, slug?, rehacer?, pais? } → { demo }   (15–40 s: reads the site, then Claude)
//     pais "es" or "mx" makes the demo for that country; without it, the site and the number say (countryOf in
//     _create-demo.js). A Mexican demo: Mexico's data, link (/mx/demo), message, numbers (52) and time zone (zona).
//   guardar { slug, cambios: { nombre, ciudad, avatar, info, horario, pais, zona, whatsapp, mensaje, enviado, enviado_a, nota } } → { demo }
//     pais: the link and the message follow at once; Sofía's data stays in the words it was made in (remake it).
//     zona: a Mexican clinic's clock (ZONES_MX), kept when the demo is remade.
//     mensaje: the demo's message is the short one made from its data (messageFor in _create-demo.js), made again
//     when they change. A text of your own is kept instead (mensaje_propio); "" goes back to the short one.
//     enviado: true records a send now, to enviado_a (the number, else the demo's whatsapp); false takes the last one
//     back. The demo keeps envios [{ t, a }] (newest first), and enviado (ms) and enviado_a (digits) of the last.
//   formulario { id } → { formulario }: a new client's form                  borrar_formulario { id }
//   borrar { slug }                                                         conversaciones { slug } → { conversaciones }
//
// Everything but login and estado needs the session. Needs ADMIN_PASSWORD; the demos are kept in the store
// (api/_store.js: Upstash Redis on Vercel, a file on this Mac). The demos of api/_demos.json (npm run demo) are
// listed too; changed here, they are copied to the store, which comes first from then on.

const fs = require("node:fs");
const path = require("node:path");
const store = require("./_store");
const session = require("./_session");
const { createDemo, checkSite, messageFor, host, linkFor, phoneDigits, SOURCE, isGiven, zoneOf } = require("./_create-demo");
const { SLUG, FILE_DEMOS, ZONES_MX } = require("./_demos");

const DAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const MAX_LOGIN_FAILS = 10; // per IP, in 15 minutes
const EVENTS_PER_DEMO = 60;
const SENDS_KEPT = 20;
const SAME_SEND_MS = 10 * 60_000; // sent again to the same number within 10 minutes: the same send

function send(res, status, obj, cookie) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (cookie) res.setHeader("Set-Cookie", cookie);
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 200_000) throw new Error("too large");
  }
  return JSON.parse(raw || "{}");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ipOf = (req) => String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
const text = (v, max) => String(v ?? "").replace(/\r/g, "").trim().slice(0, max);

/* ------------------------------------------------------------ the demos */

// demos/clinicas.json (npm run demo): the message and the contacts of the file's demos, on this Mac only
function localList() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "demos", "clinicas.json"), "utf8")); } catch { return {}; }
}

/** Every demo: the store's, then the file's not in the store. { slug: demo } */
async function allDemos() {
  const saved = store.ready ? store.pairs(await store.one("HGETALL", "demos")) : {};
  const out = {};
  for (const [slug, raw] of Object.entries(saved)) {
    const d = store.json(raw);
    if (d && !d.borrado) out[slug] = { ...d, slug };
  }
  const list = localList();
  for (const [slug, d] of Object.entries(FILE_DEMOS)) {
    if (slug in saved) continue; // changed or deleted in /admin
    out[slug] = { ...(list[slug] || {}), ...d, slug, enlace: linkFor(slug, d.pais), origen: "fichero" };
  }
  return out;
}

async function getDemo(slug) {
  const saved = store.ready ? store.json(await store.one("HGET", "demos", slug)) : null;
  if (saved) return saved.borrado ? null : { ...saved, slug };
  if (!Object.prototype.hasOwnProperty.call(FILE_DEMOS, slug)) return null;
  return { ...(localList()[slug] || {}), ...FILE_DEMOS[slug], slug, enlace: linkFor(slug, FILE_DEMOS[slug].pais), origen: "fichero" };
}

/** A demo as the page gets it: its message is yours if you wrote one, else the short one from its data. */
function withMessage(d) {
  const own = Boolean(d.mensaje_propio && d.mensaje);
  return { ...d, mensaje: own ? d.mensaje : messageFor(d), mensaje_propio: own };
}

async function putDemo(d) {
  const { origen, slug, ...rest } = d;
  await store.run([["HSET", "demos", slug, JSON.stringify({ ...rest, actualizado: Date.now() })], store.BUMP]);
}

/** "10:00-14:00, 16:00-20:00" → [["10:00", "14:00"], ["16:00", "20:00"]] (a day as the page writes it) */
function rangesOf(s) {
  const out = [];
  for (const m of String(s || "").matchAll(/(\d{1,2})[:.h](\d{2})\s*[-–a]\s*(\d{1,2})[:.h](\d{2})/g)) {
    const a = `${m[1].padStart(2, "0")}:${m[2]}`, b = `${m[3].padStart(2, "0")}:${m[4]}`;
    if (+m[1] <= 24 && +m[3] <= 24 && +m[2] < 60 && +m[4] < 60 && a < b) out.push([a, b]);
  }
  return out;
}

/* ------------------------------------------------------------ the actions */

async function login(req, res, body) {
  const ip = ipOf(req);
  let fails = 0;
  if (store.ready) {
    try { fails = Number(await store.one("GET", `login:${ip}`)) || 0; } catch {}
  }
  if (fails >= MAX_LOGIN_FAILS) return send(res, 429, { error: "Too many tries. Wait 15 minutes." });
  if (!session.passwordOk(String(body.password || ""))) {
    if (store.ready) {
      try { await store.run([["INCR", `login:${ip}`], ["EXPIRE", `login:${ip}`, 900]]); } catch {}
    }
    await sleep(800);
    return send(res, 401, { error: "Wrong password." });
  }
  if (store.ready) { try { await store.one("DEL", `login:${ip}`); } catch {} }
  return send(res, 200, { ok: true }, session.loginCookie(req));
}

const LIVE_KEPT_MS = 15 * 60_000; // admin:vivo: the chats of the last 15 minutes

/** What admin:rev says now: 0 before the first change. */
const revNow = async () => Number(await store.one("GET", "admin:rev")) || 0;

/** The chats going on now: [{ id, slug, t, n, prueba, donde }]; older ones are dropped from admin:vivo. */
async function liveChats() {
  const all = Object.entries(store.pairs(await store.one("HGETALL", "admin:vivo"))).map(([id, raw]) => ({ id, ...store.json(raw) }));
  const old = all.filter((c) => !(Date.now() - c.t < LIVE_KEPT_MS)).map((c) => c.id);
  if (old.length) await store.one("HDEL", "admin:vivo", ...old).catch(() => {});
  return all.filter((c) => c.slug && Date.now() - c.t < LIVE_KEPT_MS);
}

/** The calls booked from the site's own demo (api/_tools.js keeps every call), as Activity rows: a personalised
 *  demo's call is there already, from its conversation. Each says if it reached the calendar. */
async function webCalls() {
  const ids = await store.one("LRANGE", "llamadas", 0, 99);
  if (!ids.length) return [];
  const [raws] = await store.run([["MGET", ...ids.map((id) => `llamada:${id}`)]]);
  return raws.map(store.json).filter((c) => c && !c.demo).map((c) => {
    const digits = String(c.whatsapp || "").replace(/\D/g, "").replace(/^00/, "");
    const mx = c.pais === "mx"; // from agendadental247.com/mx: its hour is Mexico City's, its number 10 digits
    const site = mx ? "web demo México" : "web demo";
    return {
      t: Date.parse(c.creado) || 0, tipo: "llamada", slug: "", web: true, id: c.id, pais: mx ? "mx" : "es",
      nombre: c.clinica ? `${c.clinica} (${site})` : mx ? "Web demo México" : "Web demo",
      llamada: { nombre: c.nombre, clinica: c.clinica, whatsapp: c.whatsapp, fecha: c.inicio ? c.inicio.slice(0, 10) : "", hora: c.inicio ? c.inicio.slice(11, 16) + (mx ? " (CDMX)" : "") : "" },
      wa: digits.length === 9 && !mx ? `34${digits}` : digits.length === 10 && mx ? `52${digits}` : digits,
      en_calendario: Boolean(c.en_calendario), prueba: Boolean(c.prueba),
    };
  });
}

/** The forms of the new clients (mx/formulario.html, api/formulario.js), for Activity; the answers come with formulario. */
async function forms() {
  const ids = await store.one("LRANGE", "formularios", 0, 59);
  if (!ids.length) return [];
  const [raws] = await store.run([["MGET", ...ids.map((id) => `formulario:${id}`)]]);
  return raws.map(store.json).filter(Boolean).map((f) => ({
    t: Date.parse(f.creado) || 0, tipo: "formulario", slug: "", form: true, id: f.id, pais: "mx",
    nombre: f.consultorio, persona: f.nombre, prueba: Boolean(f.prueba),
  }));
}

async function formulario(res, body) {
  const id = text(body.id, 40);
  const f = /^[0-9a-f-]{36}$/.test(id) ? store.json(await store.one("GET", `formulario:${id}`)) : null;
  return f ? send(res, 200, { ok: true, formulario: f }) : send(res, 404, { error: "This form is not kept any more." });
}

/** For good: a client can ask for it (privacidad.html). */
async function borrarFormulario(res, body) {
  const id = text(body.id, 40);
  if (!/^[0-9a-f-]{36}$/.test(id)) return send(res, 404, { error: "This form is not kept any more." });
  await store.run([["DEL", `formulario:${id}`], ["LREM", "formularios", 0, id], store.BUMP]);
  return send(res, 200, { ok: true });
}

async function lista(res) {
  // the number first: a change while this loads moves it again, so the page loads once more
  const rev = store.ready ? await revNow() : 0;
  const vivo = store.ready ? await liveChats() : [];
  const demos = await allDemos();
  const slugs = Object.keys(demos);
  const events = store.ready && slugs.length
    ? await store.run(slugs.map((s) => ["LRANGE", `ev:${s}`, 0, EVENTS_PER_DEMO - 1]))
    : slugs.map(() => []);
  const actividad = [];
  const rows = slugs.map((slug, i) => {
    const ev = (events[i] || []).map(store.json).filter(Boolean);
    for (const e of ev) actividad.push({ ...e, slug, nombre: demos[slug].nombre });
    const { info, horario, ...d } = demos[slug];
    return withMessage({ ...d, info, horario, eventos: ev });
  });
  rows.sort((a, b) => String(b.creado || "").localeCompare(String(a.creado || "")) || String(a.nombre).localeCompare(String(b.nombre)));
  if (store.ready) actividad.push(...(await webCalls().catch((e) => { console.error("[admin] calls:", e.message); return []; })));
  if (store.ready) actividad.push(...(await forms().catch((e) => { console.error("[admin] forms:", e.message); return []; })));
  actividad.sort((a, b) => b.t - a.t);
  return send(res, 200, { ok: true, rev, vivo, demos: rows, actividad: actividad.slice(0, 60) });
}

/** "clinica.es" → "https://clinica.es/"; null if it isn't a website address */
function siteUrl(v) {
  let url = text(v, 500);
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try { url = new URL(url).href; } catch { return null; }
  return host(url).includes(".") ? url : null;
}

/** Can a demo be made from this site? Read without Claude, so free; says if it already has a demo. */
async function comprobar(res, body) {
  const url = siteUrl(body.url);
  if (!url) return send(res, 400, { error: "Not a website address." });
  const [r, demos] = await Promise.all([checkSite(url, { timeoutMs: 10_000 }), allDemos()]);
  const same = Object.values(demos).find((d) => host(d.web) === host(r.url) || host(d.web) === host(url));
  return send(res, 200, { ok: true, ...r, ...(same ? { existe: { slug: same.slug, nombre: same.nombre } } : {}) });
}

async function crear(res, body) {
  if (!process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: "ANTHROPIC_API_KEY is missing." });
  const url = siteUrl(body.url);
  if (!url) return send(res, 400, { error: "Not a website address." });

  const demos = await allDemos();
  const sameSite = Object.values(demos).find((d) => host(d.web) === host(url));
  if (sameSite && !body.rehacer) return send(res, 409, { error: `${sameSite.nombre} already has a demo.`, slug: sameSite.slug });

  // the country you chose, else the one it was made for when it is made again from its own page, else the site's
  const pais = ["es", "mx"].includes(body.pais) ? body.pais : "";
  let d;
  try {
    d = await createDemo(url, {
      slug: text(body.slug, 60),
      whatsapp: text(body.whatsapp, 30),
      pais,
      // a time zone you set by hand stays, while the demo is still Mexico's
      zona: sameSite?.zona_propia && (pais || sameSite.pais) === "mx" ? sameSite.zona : "",
      webOf: (s) => demos[s]?.web || null,
      slugOfHost: () => sameSite?.slug,
      pageTimeoutMs: 10_000,
      claudeTimeoutMs: 38_000,
      claudeRetries: 0,
    });
  } catch (e) {
    console.error("[admin] crear:", url, e.status || "", e.message);
    const msg = e.status ? `Claude didn't answer (${e.status}). Try again.` : /timed? ?out|timeout/i.test(e.message) ? "Took too long. Try again." : e.message;
    return send(res, 502, { error: msg });
  }
  // made again: what you set by hand stays (the number you gave, what was sent and to whom, your note)
  if (sameSite) {
    if (isGiven(sameSite.whatsapp_fuente) && !text(body.whatsapp, 30)) Object.assign(d, { whatsapp: sameSite.whatsapp, whatsapp_fuente: SOURCE.given });
    if (d.pais === "mx" && sameSite.zona_propia && d.zona === sameSite.zona) d.zona_propia = true;
    Object.assign(d, { enviado: sameSite.enviado || null, enviado_a: sameSite.enviado_a || "", nota: sameSite.nota || "" });
    if (Array.isArray(sameSite.envios)) d.envios = sameSite.envios;
  }
  Object.assign(d, { mensaje: "", mensaje_propio: false }); // the short one, from the new data
  await putDemo(d);
  console.log("[admin] demo", JSON.stringify({ slug: d.slug, nombre: d.nombre, pais: d.pais, paginas: d.paginas.length, usd: d.coste_usd }));
  return send(res, 200, { ok: true, demo: withMessage({ ...d, eventos: [] }) });
}

async function guardar(res, body) {
  const slug = text(body.slug, 60).toLowerCase();
  const d = SLUG.test(slug) ? await getDemo(slug) : null;
  if (!d) return send(res, 404, { error: "This demo no longer exists." });
  const c = body.cambios && typeof body.cambios === "object" ? body.cambios : {};
  if ("nombre" in c) { const v = text(c.nombre, 120); if (!v) return send(res, 400, { error: "The clinic's name can't be empty." }); d.nombre = v; }
  if ("ciudad" in c) d.ciudad = text(c.ciudad, 80);
  if ("avatar" in c) { const v = text(c.avatar, 500); if (v && !/^https:\/\//.test(v)) return send(res, 400, { error: "The logo must be an https:// link." }); d.avatar = v; }
  if ("info" in c) { const v = text(c.info, 12000); if (!v) return send(res, 400, { error: "Sofía's info can't be empty." }); d.info = v; }
  if ("pais" in c && ["es", "mx"].includes(c.pais) && c.pais !== (d.pais || "es")) {
    // the other country: its link (and so its message) at once; a Mexican clinic gets the clock of its state
    d.pais = c.pais;
    d.enlace = linkFor(slug, d.pais);
    if (d.pais === "mx") { if (!ZONES_MX.has(d.zona)) d.zona = zoneOf(d.estado, d.ciudad); }
    else { delete d.zona; delete d.zona_propia; }
  }
  if ("zona" in c && d.pais === "mx" && ZONES_MX.has(c.zona) && c.zona !== d.zona) Object.assign(d, { zona: c.zona, zona_propia: true });
  if ("horario" in c && c.horario && typeof c.horario === "object") {
    const h = Object.fromEntries(DAYS.map((day) => [day, rangesOf(c.horario[day])]));
    d.horario = Object.values(h).some((v) => v.length) ? h : null;
  }
  if ("whatsapp" in c) { d.whatsapp = text(c.whatsapp, 30).replace(/[^\d+ ]/g, ""); d.whatsapp_fuente = d.whatsapp ? SOURCE.given : ""; }
  if ("mensaje" in c) {
    // the short one as it is (or nothing) stays the short one, made again when the data changes
    const v = text(c.mensaje, 3000);
    const own = Boolean(v) && v !== messageFor(d);
    Object.assign(d, { mensaje: own ? v : "", mensaje_propio: own });
  }
  if ("enviado" in c) {
    // demos sent before envios existed have only enviado
    let envios = Array.isArray(d.envios) ? d.envios : d.enviado ? [{ t: d.enviado, a: d.enviado_a || "" }] : [];
    if (c.enviado) {
      const a = phoneDigits(text(c.enviado_a, 30) || d.whatsapp, d.pais);
      const now = Date.now();
      if (envios[0] && envios[0].a === a && now - envios[0].t < SAME_SEND_MS) envios = envios.slice(1);
      envios = [{ t: now, a }, ...envios].slice(0, SENDS_KEPT);
    } else envios = envios.slice(1);
    Object.assign(d, { envios, enviado: envios[0]?.t || null, enviado_a: envios[0]?.a || "" });
  }
  if ("nota" in c) d.nota = text(c.nota, 2000);
  await putDemo(d);
  const ev = store.ready ? (await store.one("LRANGE", `ev:${slug}`, 0, EVENTS_PER_DEMO - 1)).map(store.json).filter(Boolean) : [];
  return send(res, 200, { ok: true, demo: withMessage({ ...d, origen: undefined, eventos: ev }) });
}

async function borrar(res, body) {
  const slug = text(body.slug, 60).toLowerCase();
  if (!SLUG.test(slug)) return send(res, 404, { error: "This demo no longer exists." });
  // a demo of the file stays deleted: the store keeps a mark, and the store comes first
  const cmds = Object.prototype.hasOwnProperty.call(FILE_DEMOS, slug)
    ? [["HSET", "demos", slug, JSON.stringify({ borrado: true, t: Date.now() })]]
    : [["HDEL", "demos", slug]];
  await store.run([...cmds, store.BUMP]);
  console.log("[admin] borrado", slug);
  return send(res, 200, { ok: true });
}

async function conversaciones(res, body) {
  const slug = text(body.slug, 60).toLowerCase();
  if (!SLUG.test(slug)) return send(res, 404, { error: "This demo no longer exists." });
  const ids = await store.one("LRANGE", `convs:${slug}`, 0, 49);
  const convs = ids.length ? (await store.run([["MGET", ...ids.map((id) => `conv:${id}`)]]))[0].map(store.json).filter(Boolean) : [];
  return send(res, 200, { ok: true, conversaciones: convs });
}

/* ------------------------------------------------------------ the handler */

module.exports = async function handler(req, res) {
  if (!session.enabled()) return send(res, 503, { error: "Admin is off: ADMIN_PASSWORD is missing." });
  if (req.method !== "POST") return send(res, 405, { error: "POST" });
  // only the page itself: same origin, JSON
  const origin = req.headers.origin;
  if (origin) {
    let ok = false;
    try { ok = new URL(origin).host === req.headers.host; } catch {}
    if (!ok) return send(res, 403, { error: "origin" });
  }
  if (!/^application\/json\b/i.test(String(req.headers["content-type"] || ""))) return send(res, 415, { error: "JSON" });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "JSON" }); }
  const action = String(body.action || "");
  const admin = session.isAdmin(req);

  try {
    if (action === "login") return await login(req, res, body);
    if (action === "logout") return send(res, 200, { ok: true }, session.logoutCookie(req));
    if (action === "estado") return send(res, 200, { ok: true, admin, store: store.kind || null, claude: Boolean(process.env.ANTHROPIC_API_KEY) });
    if (!admin) return send(res, 401, { error: "login" });
    if (action === "lista") return await lista(res);
    // asked every few seconds by the page: one GET
    if (action === "rev") return send(res, 200, { ok: true, rev: store.ready ? await revNow() : null });
    if (!store.ready) return send(res, 503, { error: "No database connected (Vercel → Storage → Upstash Redis)." });
    if (action === "comprobar") return await comprobar(res, body);
    if (action === "crear") return await crear(res, body);
    if (action === "guardar") return await guardar(res, body);
    if (action === "borrar") return await borrar(res, body);
    if (action === "conversaciones") return await conversaciones(res, body);
    if (action === "formulario") return await formulario(res, body);
    if (action === "borrar_formulario") return await borrarFormulario(res, body);
    return send(res, 400, { error: "action" });
  } catch (e) {
    console.error("[admin]", action, e);
    return send(res, 500, { error: "Something went wrong. Try again." });
  }
};
