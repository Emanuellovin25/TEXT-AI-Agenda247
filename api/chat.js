// /api/chat · the WhatsApp demo ↔ Sofía on Claude Haiku
//
// POST { id, messages: [{ role: "user" | "assistant", text, note?, seen? }], sig }
//   → { ok: true, text, note, sig, cta, hist }
//   `text` is Sofía's reply (the page shows it as short WhatsApp bubbles); `hist` is the conversation with it,
//   as signed: the page keeps it as `messages` and sends `sig` back with the next message. `note` lists the
//   tools Sofía used for that reply (not shown): with it she knows next time that the appointment is booked.
//   `seen`: when the visitor started writing before all of a reply was on the screen, Sofía stopped, and the
//   page sends the bubbles the visitor did see (possibly none). From then on the reply is only that part, so
//   Sofía answers the new message knowing what the visitor read. It can only shorten a signed reply.
//
// The conversation lives in the open page (a reload starts a new one), not here. `sig` is an HMAC of the conversation so
// far, so the page can't send replies Sofía never wrote. Without ANTHROPIC_API_KEY: { configured: false },
// and the page answers with its built-in flow.
//
// Sofía's prompt is in _prompt.js, her tools (diary, booking, lost patients, call with the creator) in _tools.js.
//
// Mexico (agendadental247.com/mx): the page sends `pais: "mx"` with every message. Sofía is then the Mexican
// receptionist of the Mexico City clinic (_prompt-mx.js), with Mexico's words, clock, pesos and 10-digit celular, and
// her calls with the creator go to Mexico's own calendar (_tools.js, COUNTRIES). Its opening message is its own.
//
// A personalised demo (/demo?c=<slug>, the clinics of _demos.json): the page asks GET /api/chat?c=<slug> → { ok, nombre,
// avatar } for the chat's header, then sends `c` with every message, and Sofía answers as that clinic, with its data
// and its opening hours. Each opening and each conversation is in the function's log with the clinic ("[demo]"),
// and in /admin (api/_activity.js): when it was opened, the conversation, the call booked. Opened by the admin
// (logged in to /admin), it is marked as a test.
// A Mexican clinic's demo (pais "mx" in the demo) opens on /mx/demo?c=<slug>: GET /api/chat?c=<slug>&pais=<the page's>
// answers { pais, otra: true } when the page is the other country's, and the page goes to its own. Sofía is then
// Mexico's, with the clinic's data, its diary on its own clock (demo.tz) and the calls on Mexico's calendar.

//
// Mexico's page with the package (/mx/prueba): it sends `oferta: true`. Sofía then knows the package and its price, and
// ends the demo asking "una llamada o contratar". The answer's `botones` tells the page which buttons go under her last
// bubble: "final" (call, buy, the list), "contratar" (buy) or "contacto" (write to the creator).

const crypto = require("node:crypto");
const { Anthropic } = require("@anthropic-ai/sdk");
const { promptFor } = require("./_prompt");
const { demoFor } = require("./_demos");
const activity = require("./_activity");
const { isAdmin } = require("./_session");
const limits = require("./_limits");
const { toolsFor, runTool, contextFor, COUNTRIES } = require("./_tools");

const MODEL = "claude-haiku-5-5";
// a chat that has to answer fast; the flow is in the prompt and the tools (CHAT_EFFORT=medium to compare)
const EFFORT = ["low", "medium", "high"].includes(process.env.CHAT_EFFORT) ? process.env.CHAT_EFFORT : "low";
const MAX_TOKENS = 2048;       // replies are one to three sentences; thinking counts toward this too
const MAX_STEPS = 6;           // model calls per reply (each tool round is one more)
const MAX_USER_MESSAGES = 30;  // per conversation
const MAX_USER_CHARS = 500;
const MAX_ASSISTANT_CHARS = 3000;
const MAX_NOTE_CHARS = 2000;
// the tools' names: a reply that writes one of them was meant to use it (see the loop below), and a sentence with one never reaches the phone
const TOOL_NAME = /\b(consultar_agenda|reservar_cita|calcular_perdidas|horarios_llamada_creador|reservar_llamada)\b/;
const NUDGE = "No escribas nunca el nombre de una herramienta: si necesitas una, úsala, y contesta solo con lo que diga.";
// "el creador le escribe por WhatsApp…" is a promise only a saved call keeps (see the loop below)
const PROMISE = /\bcreador\b[^.?!|\n]{0,40}\bescrib/i;
const SAVE_NUDGE = "Le dijiste que el creador le va a escribir, pero no usaste reservar_llamada y no quedó guardado. Usa reservar_llamada ahora con los datos que ya tienes (sin fecha ni hora si no eligió una) y contéstale solo con lo que diga la herramienta.";
// what she offers decides the buttons, read from her own words (api/_prompt-mx.js, FINAL_OFERTA)
function botonesDe(text) {
  if (/\bllamada\b[^?\n]*\bcontratar\b[^?\n]*\?/i.test(text)) return "final";
  if (/\bbot[oó]n\b/i.test(text) && /\bcontrat/i.test(text)) return "contratar";
  if (/\$\s?2,?490\b|\bal creador\b|\baquí abajo\b/i.test(text) || (/\bcreador\b/i.test(text) && /\bWhatsApp\b/i.test(text))) return "contacto";
  return null;
}
const FALLBACK = { es: "Perdone, no le he entendido bien, ¿me lo explica de otra forma?", mx: "Disculpe, no le entendí bien, ¿me lo puede explicar de otra forma?" };
const paisOf = (p) => (p === "mx" ? "mx" : "es");
const countryOf = (p) => COUNTRIES[paisOf(p)];

let client = null;
const anthropic = () => (client ??= new Anthropic({ timeout: 30_000, maxRetries: 1 }));

/* ------------------------------------------------------------ helpers */

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 100_000) throw new Error("too large");
  }
  return JSON.parse(raw || "{}");
}

const secret = () =>
  process.env.CHAT_SECRET ||
  crypto.createHash("sha256").update(`agenda247-wa-demo|${process.env.ANTHROPIC_API_KEY}`).digest();
// the letters and digits only: a reply's bubbles are its text cut and trimmed, so this compares them
const bare = (s) => String(s).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
// the conversation as the visitor saw it: a reply they saw only part of is that part; one they saw none of
// keeps only its note (what Sofía did), or goes
function asSeen(msgs) {
  const out = [];
  for (const m of msgs) {
    if (m.role !== "assistant" || typeof m.seen !== "string") { out.push(m); continue; }
    const seen = m.seen.trim();
    const { seen: _, ...rest } = m;
    if (seen && !bare(m.text).startsWith(bare(seen))) { out.push(rest); continue; } // not a part of it: all of it
    if (seen) out.push({ ...rest, text: seen });
    else if (m.note) out.push({ ...rest, text: "" });
  }
  return out;
}
// The opening the page plays by itself (assets/wa-demo/wa-demo.js, INTRO): Sofía writes first, before the visitor.
// Exactly this message, as the start of a conversation with no reply of Sofía's after it yet, needs no signature: the
// page has none for it. Claude doesn't get it as a turn (its conversation starts with the visitor): the prompt says
// she has already greeted (api/_prompt.js, "# Entorno"), so it stays in the cached part.
// Mexico's page opens with its own words (the same in assets/wa-demo/wa-demo.js, INTROS.mx).
const INTROS = {
  es: [{ role: "assistant", text: "Hola, le atiende Sofía 👋\n\nEscríbame como si fuera un paciente real que contacta con su clínica" }],
  mx: [{ role: "assistant", text: "Hola, le atiende Sofía 👋\n\nEscríbame como si fuera un paciente real que le escribe a su consultorio" }],
};
const opensWithIntro = (msgs, pais = "es") => INTROS[pais].every((m, i) => msgs[i] && msgs[i].role === m.role && msgs[i].text === m.text);
const onlyIntro = (msgs, lastReply, pais = "es") =>
  lastReply === INTROS[pais].length - 1 && INTROS[pais].every((m, i) => msgs[i].role === m.role && msgs[i].text === m.text && !msgs[i].note && msgs[i].seen === undefined);
// a Mexican conversation is signed as Mexican, so it can't go on as a Spanish one (or the other way round)
const sign = (id, msgs, pais = "es") =>
  crypto.createHmac("sha256", secret()).update(JSON.stringify([id, ...(pais === "es" ? [] : [pais]), msgs.map((m) => [m.role, m.text, m.note || ""])])).digest("base64url");
function sameSig(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// The name and phone the visitor gave for the demo appointment, from the note of the booking (signed, so the
// page can't make them up). The end of the demo offers them for the call with the creator.
function patientData(msgs) {
  let found = null;
  for (const m of msgs) {
    for (const line of (m.note || "").split("\n")) {
      if (!line.startsWith("reservar_cita(") || !line.includes('→ {"ok":true')) continue;
      const field = (k) => {
        const x = new RegExp(`"${k}":"((?:[^"\\\\]|\\\\.)*)"`).exec(line);
        try { return x ? JSON.parse(`"${x[1]}"`).trim() : ""; } catch { return ""; }
      };
      if (field("paciente") && field("telefono")) found = { nombre: field("paciente"), telefono: field("telefono") };
    }
  }
  return found;
}

const patientLine = (msgs) => {
  const d = patientData(msgs);
  return d ? ` Datos que dio para la cita de la demo (para ofrecérselos en la llamada con el creador): nombre "${d.nombre}", teléfono "${d.telefono}".` : "";
};

// Sofía now and then writes what she is doing ("repito la pregunta", "cuando dice que no…") before the reply
// itself: those sentences never reach the phone.
const META = /\b(repito|repetir|vuelvo a (hacer|preguntar))\b.{0,25}\bpregunta|\bpregunta (siguiente|que toca)|\bsiguiente pregunta|\b(cuando|si) (dice|contesta|responde) (que|otra)|\bpaso \d|\b(mis|las) instrucciones\b|\bel (usuario|visitante)\b|\bmensajes? (previos?|anteriores?)\b|\bno (veo|puedo ver)\b[^.?!]{0,30}\bmensaje|\bmensaje de sistema\b|\bya (lo )?podemos calcular|\bbuena base para calcular|\bstep \d|\bes (un |una |el |la )?(dueñ[oa]|doctora?|dentista|paciente)\b[^.?!\n]{0,50}\bpregunt|\basí que (le )?contesto\b|\blo canalizo\b|\bla siguiente es\b|\b(consultar_agenda|reservar_cita|calcular_perdidas|horarios_llamada_creador|reservar_llamada)\b/i; // "Step 2 of final: …": a note of hers in English, seen once
// "Gracias, Dental Smile.", "Perfecto, lo apunto.", "Perfecto, Emanuel." before the next question: the visitor
// only answered, so the reply goes straight to the question
const ACK = /^(perfecto|muy bien|vale|genial|estupendo|de acuerdo|entendido|anotado|apuntado)\b/i;
function isThanks(s) {
  if (!s || s.includes("?")) return false;
  if (/\bgracias\b/i.test(s) && s.split(/\s+/).length <= 8) return true; // "Gracias por el nombre de la clínica."
  if (!ACK.test(s)) return false;
  return /^\p{L}+[.!]?$/u.test(s)                                     // "Entendido."
    || /\b(apunt|anot|ya (lo |le )?tengo|es[eo]s? (datos|número|nombre)|lo dejamos)/i.test(s) // "lo apunto", "ya lo tengo", "a ese número"
    || /^\p{L}+( \p{L}+)?,\s+\p{Lu}[\p{L}'-]*( \p{Lu}[\p{L}'-]*){0,3}[.!]?$/u.test(s); // "Perfecto, Emanuel."
}
function dropThanks(text) {
  if (!text.includes("?")) return text; // a goodbye can thank
  for (let k = 0; k < 2; k++) {
    const paras = text.split(/\n{2,}/);
    const sentences = paras[0].split(/(?<=[.!])\s+/);
    if (!isThanks(sentences[0].trim()) || (sentences.length === 1 && paras.length === 1)) break;
    sentences.shift();
    if (sentences.join(" ").trim()) paras[0] = sentences.join(" ").trim(); else paras.shift();
    text = paras.join("\n\n");
  }
  return text;
}

// "Pregunta del paso 3: ¿Le pasa…?": the label goes, the question stays
const STEP_LABEL = /^\s*[([]?(?:pregunta (?:del )?)?paso \d+[)\]]?\s*[:.)–—-]\s*/i;
// "[Llamada con el creador: necesito los horarios disponibles.]": a note of hers in brackets goes whole
const BRACKET_NOTE = /\s*\[[^\]\n]{3,200}\]\s*/g;
const dropMeta = (text) =>
  text
    .split("\n")
    .map((line) => line.replace(STEP_LABEL, "").replace(BRACKET_NOTE, " ").trim())
    .map((line) => (META.test(line) ? line.split(/(?<=[.!?…])\s+/).filter((s) => !META.test(s)).join(" ") : line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");

/** The conversation as the page sends it, checked. Returns the messages or an error string. */
function clean(body) {
  const pais = paisOf(body.pais);
  const id = String(body.id || "");
  if (!/^[\w-]{8,64}$/.test(id)) return "id";
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > MAX_USER_MESSAGES * 2 + 2) return "messages";
  const msgs = [];
  for (const m of body.messages) {
    const role = m && m.role;
    const text = typeof m?.text === "string" ? m.text.trim() : "";
    if ((role !== "user" && role !== "assistant") || (!text && role === "user")) return "messages";
    if (text.length > (role === "user" ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS)) return "messages";
    const note = role === "assistant" && typeof m.note === "string" ? m.note.slice(0, MAX_NOTE_CHARS) : "";
    if (!text && !note) return "messages"; // a reply nobody saw keeps its note only
    const msg = note ? { role, text, note } : { role, text };
    if (role === "assistant" && typeof m.seen === "string") msg.seen = m.seen.slice(0, MAX_ASSISTANT_CHARS);
    msgs.push(msg);
  }
  if ((msgs[0].role !== "user" && !opensWithIntro(msgs, pais)) || msgs.at(-1).role !== "user") return "messages";
  return { id, msgs, pais };
}

/* ------------------------------------------------------------ the handler */

module.exports = async function handler(req, res) {
  if (!process.env.ANTHROPIC_API_KEY) return send(res, 200, { configured: false });
  if (req.method === "GET") {
    // a personalised demo opening: the clinic's name and picture for the chat's header
    const slug = new URL(req.url || "", "http://x").searchParams.get("c");
    const demo = await demoFor(slug);
    if (!demo) return send(res, 404, { error: "demo" });
    // a Mexican demo opened on Spain's page (or the other way round): the page goes to its own, not counted as opened
    const asked = new URL(req.url || "", "http://x").searchParams.get("pais");
    if (asked && paisOf(asked) !== demo.pais) return send(res, 200, { ok: true, pais: demo.pais, otra: true });
    const prueba = isAdmin(req);
    console.log("[demo] abierta", JSON.stringify({ demo: demo.slug, clinica: demo.nombre, ...(prueba ? { prueba } : {}) }));
    await activity.opened(req, demo.slug, prueba);
    return send(res, 200, { ok: true, nombre: demo.nombre, avatar: demo.avatar, pais: demo.pais });
  }
  if (req.method !== "POST") return send(res, 405, { error: "POST" });

  // no limit for people, only for a script that never stops (api/_limits.js); the admin's tests are never counted
  const admin = isAdmin(req);
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  const abuse = admin ? null : await limits.abuseFrom(ip);
  if (abuse) {
    return send(res, 429, { error: abuse === "dia" ? "Demasiados mensajes desde esta conexión por hoy." : "Demasiados mensajes. Espera unos minutos." });
  }

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "JSON" }); }
  const c = clean(body);
  if (typeof c === "string") return send(res, 400, { error: c });
  const { id, pais } = c;
  const oferta = pais === "mx" && body.oferta === true;

  if (c.msgs.filter((m) => m.role === "user").length > MAX_USER_MESSAGES) {
    return send(res, 429, { error: "Has llegado al límite de mensajes de esta demo." });
  }
  // everything up to Sofía's last reply must be what this server signed
  const lastReply = c.msgs.map((m) => m.role).lastIndexOf("assistant");
  if (lastReply >= 0 && !onlyIntro(c.msgs, lastReply, pais) && !sameSig(body.sig, sign(id, c.msgs.slice(0, lastReply + 1), pais))) {
    return send(res, 409, { error: "La conversación no coincide. Empieza de nuevo." });
  }
  const msgs = asSeen(c.msgs);
  const opened = opensWithIntro(msgs, pais);
  const demo = body.c ? await demoFor(body.c) : null; // a personalised demo: Sofía is that clinic's receptionist
  // a Mexican clinic's own clock (Cancún, Tijuana…), for its diary and "now"; Mexico City's needs nothing
  const tz = demo && demo.pais === pais && demo.tz && demo.tz !== countryOf(pais).tz ? demo.tz : null;

  const started = Date.now();
  // the conversation so far is cached too, up to the visitor's new message: the next reply reads it instead of
  // paying it again (the context line after it changes every minute, so it stays out)
  const lastUser = msgs.map((m) => m.role).lastIndexOf("user");
  const messages = [
    // a reply that used tools is preceded by a note of them, so Sofía knows what she already did; the opening is
    // left out (the prompt says she has greeted), so the conversation starts with the visitor
    ...(opened ? msgs.slice(INTROS[pais].length) : msgs).flatMap((m) => [
      ...(m.note ? [{ role: "system", content: `Herramientas que usaste para tu siguiente respuesta (el paciente no las ve):\n${m.note}` }] : []),
      ...(m.text ? [{ role: m.role, content: m === msgs[lastUser] ? [{ type: "text", text: m.text, cache_control: { type: "ephemeral" } }] : m.text }] : []),
    ]),
    // what changes per request goes after the conversation, so the prompt and tools stay cached
    { role: "system", content: `Contexto de este momento (no lo escribió el visitante; no lo comentes): ${contextFor(pais, undefined, tz ? { tz, city: demo.ciudad || "el consultorio" } : null)}${patientLine(msgs)}` },
  ];
  const texts = [];
  const notes = [];
  const usage = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0, steps: 0 };
  let cta = false;
  let refused = false;
  let nudged = false;
  // a call saved before, in this conversation (its note is signed) or in this reply
  const callSaved = () => msgs.some((m) => /\breservar_llamada\(/.test(m.note || "")) || notes.some((n) => n.startsWith("reservar_llamada("));

  try {
    for (let step = 0; step < MAX_STEPS; step++) {
      const response = await anthropic().messages.create({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: [{ type: "text", text: promptFor(demo, pais, oferta), cache_control: { type: "ephemeral" } }],
        tools: toolsFor(pais, oferta),
        output_config: { effort: EFFORT },
        messages,
      });
      usage.steps++;
      usage.input += response.usage.input_tokens || 0;
      usage.cacheRead += response.usage.cache_read_input_tokens || 0;
      usage.cacheWrite += response.usage.cache_creation_input_tokens || 0;
      usage.output += response.usage.output_tokens || 0;

      if (response.stop_reason === "refusal") { refused = true; break; }
      const said = response.content.filter((b) => b.type === "text" && b.text.trim()).map((b) => b.text.trim());
      // now and then she writes a tool's name ("[Llamada a horarios_llamada_creador]") instead of using it, or tells
      // the owner the creator will write to him without having saved the call (no hour suits him, and she asks
      // "¿Le parece que lo dejemos anotado así?" first): that reply is dropped and asked again, once, with a word to
      // use the tool (a system message can't follow her own turn, so the reply is left out and the word goes in the
      // last system message, or after the tools' results)
      const nudge = response.stop_reason === "tool_use" || nudged ? null
        : said.some((t) => TOOL_NAME.test(t)) ? NUDGE
        : said.some((t) => PROMISE.test(t) && !(oferta && botonesDe(t) === "contratar")) && !callSaved() ? SAVE_NUDGE
        : null;
      if (nudge) {
        nudged = true;
        console.warn(`[chat] ${nudge === NUDGE ? "wrote a tool's name instead of using it" : "promised the creator's message without saving the call"}:`, JSON.stringify(said.join(" ").slice(0, 200)));
        const last = messages.at(-1);
        if (last.role === "system" && typeof last.content === "string") last.content += `\n${nudge}`;
        else messages.push({ role: "system", content: nudge });
        continue;
      }
      texts.push(...said);
      if (response.stop_reason !== "tool_use") break;

      // run the tools and send the results back (thinking blocks included, unchanged)
      messages.push({ role: "assistant", content: response.content });
      const calls = response.content.filter((b) => b.type === "tool_use");
      const results = await Promise.all(
        calls.map(async (call) => {
          const { result, isError } = await runTool(call.name, call.input, { id, history: msgs, hours: demo?.hours, demo, prueba: admin, country: pais, tz, oferta });
          if (call.name === "reservar_llamada" && result.ok) cta = true;
          const input = call.name === "reservar_cita" ? { paciente: call.input.paciente, telefono: call.input.telefono, ...call.input } : call.input;
          notes.push(`${call.name}(${JSON.stringify(input)}) → ${JSON.stringify(result)}`.slice(0, 400));
          return { type: "tool_result", tool_use_id: call.id, content: JSON.stringify(result), ...(isError ? { is_error: true } : {}) };
        })
      );
      messages.push({ role: "user", content: results });
    }
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
      console.error("[chat] Anthropic key:", e.status, e.message);
      return send(res, 500, { error: "Sofía no está disponible ahora mismo." });
    }
    if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && e.status >= 500)) {
      console.error("[chat] busy:", e.status, e.message);
      return send(res, 503, { error: "Sofía está muy ocupada. Escribe otra vez en unos segundos." });
    }
    if (e instanceof Anthropic.APIError) {
      console.error("[chat] API error:", e.status, e.message);
      return send(res, 502, { error: "No se ha podido contestar. Inténtalo de nuevo." });
    }
    console.error("[chat]", e);
    return send(res, 500, { error: "No se ha podido contestar. Inténtalo de nuevo." });
  }

  let text = refused ? "" : texts.join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
  const shown = dropThanks(dropMeta(text).trim()).trim();
  if (shown !== text) console.warn("[chat] dropped steps or thanks Sofía wrote:", JSON.stringify(text.slice(0, 300)));
  // an emoji alone on the last line would be a bubble of its own: it goes at the end of the line before
  text = shown.replace(/\n+\s*((?:\p{Extended_Pictographic}\uFE0F?\s*)+)$/u, (m, e) => ` ${e.trim()}`).replace(/(^|[.!…]\s+|\n)([^¿?\n.!…]*\?)/g, (m, lead, q) => lead + (q.includes("¿") ? q : "¿" + q)); // "Y cuánto vale…?" → "¿Y cuánto vale…?"
  if (!text) text = FALLBACK[pais];
  if (text.length > MAX_ASSISTANT_CHARS) text = text.slice(0, MAX_ASSISTANT_CHARS - 1).trim() + "…";

  const note = notes.join("\n").slice(0, MAX_NOTE_CHARS);
  const history = [...msgs, note ? { role: "assistant", text, note } : { role: "assistant", text }];
  console.log("[chat]", JSON.stringify({ id: id.slice(0, 8), ...(pais === "es" ? {} : { pais }), ...(oferta ? { oferta } : {}), ...(demo ? { demo: demo.slug } : {}), turn: history.filter((m) => m.role === "user").length, ms: Date.now() - started, effort: EFFORT, ...usage, tools: notes.map((n) => n.split("(")[0]), refused }));
  // the demo is over once Sofía says goodbye (with the call booked, the page shows the WhatsApp button)
  const fin = cta || /que tenga (un )?(buen|excelente) d[ií]a/i.test(text);
  if (demo) await activity.saveConversation(req, { id, slug: demo.slug, history, prueba: admin, fin });
  const botones = oferta && !cta ? botonesDe(text) : null;
  return send(res, 200, { ok: true, text, ...(note ? { note } : {}), sig: sign(id, history, pais), cta, ...(botones ? { botones } : {}), hist: history });
};
