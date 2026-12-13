// Sofía's tools for the WhatsApp demo: the demo clinic's diary, the patient booking, the lost-patients
// sum and the 15-minute call with the creator of the system. Everything is computed here, on the server,
// in Madrid time, so the model never does dates or sums itself (the same split as the voice agent).
//
// - The clinic is the demo's "Dental Sonrisa", or the clinic of a personalised demo (api/_demos.js, its own
//   opening hours): its diary is simulated (opening hours plus a fixed pattern of busy slots), and patient
//   bookings are not stored anywhere.
// - The call with the creator follows the voice agent's rules (VOICE AI/lib/siteDemo.ts, Spain): today and
//   the next two days, every 30 minutes, Sunday–Thursday 7:00–21:00, Friday until 15:00, never on Saturday,
//   minus what is already busy in the creator's Google Calendar. The booked call becomes an event in that
//   calendar (GOOGLE_SERVICE_ACCOUNT + GOOGLE_CALENDAR_ID), goes to LEAD_WEBHOOK_URL when it is set (Make,
//   Zapier, n8n, a GoHighLevel inbound webhook…), and always to the function's log. Only these calls go to
//   the calendar: the patients' appointments stay in the demo.

const crypto = require("node:crypto");
const store = require("./_store");

const TZ = "Europe/Madrid";
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const pad = (n) => String(n).padStart(2, "0");
const hm = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
const euros = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";

/* ------------------------------------------------------------ Madrid time */

/** The wall clock in Madrid at a given moment. */
function wall(at) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23",
  }).formatToParts(at);
  const g = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    y: Number(g("year")), m: Number(g("month")), d: Number(g("day")),
    h: Number(g("hour")), min: Number(g("minute")),
    wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")),
  };
}

/** The moment (UTC) of a Madrid wall-clock time (summer time included). */
function zoned(day, mins) {
  const naive = Date.UTC(day.y, day.m - 1, day.d, 0, mins);
  let t = naive;
  for (let i = 0; i < 2; i++) {
    const w = wall(new Date(t));
    t += naive - Date.UTC(w.y, w.m - 1, w.d, w.h, w.min);
  }
  return new Date(t);
}

/** "2026-12-09T17:00:00+01:00" */
function iso(day, mins) {
  const at = zoned(day, mins);
  const off = Math.round((Date.UTC(day.y, day.m - 1, day.d, 0, mins) - at.getTime()) / 60000);
  const sign = off < 0 ? "-" : "+";
  return `${day.y}-${pad(day.m)}-${pad(day.d)}T${hm(mins)}:00${sign}${hm(Math.abs(off))}`;
}

const ymd = (day) => `${day.y}-${pad(day.m)}-${pad(day.d)}`;
const weekday = (day) => new Date(Date.UTC(day.y, day.m - 1, day.d)).getUTCDay();
function addDays(day, n) {
  const b = new Date(Date.UTC(day.y, day.m - 1, day.d + n));
  return { y: b.getUTCFullYear(), m: b.getUTCMonth() + 1, d: b.getUTCDate() };
}
function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
  if (!m) return null;
  const day = { y: +m[1], m: +m[2], d: +m[3] };
  return ymd(addDays(day, 0)) === ymd(day) ? day : null; // rejects 2026-02-31
}
function parseTime(s) {
  const m = /^(\d{1,2})[:.h](\d{2})$/.exec(String(s || "").trim());
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return +m[1] * 60 + +m[2];
}
const daysBetween = (a, b) => Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);

/** "hoy lunes 8 de diciembre", "mañana martes 9 de diciembre", "jueves 11 de diciembre" */
function dayLabel(day, today) {
  const n = daysBetween(today, day);
  const pre = n === 0 ? "hoy " : n === 1 ? "mañana " : "";
  return `${pre}${DIAS[weekday(day)]} ${day.d} de ${MESES[day.m - 1]}`;
}

/** The system message sent with every request: Madrid's date and time and the dates of the next days. */
function madridContext(now = new Date()) {
  const w = wall(now);
  const today = { y: w.y, m: w.m, d: w.d };
  const next = [];
  for (let i = 0; i < 8; i++) {
    const day = addDays(today, i);
    const pre = i === 0 ? "hoy " : i === 1 ? "mañana " : "";
    next.push(`${pre}${DIAS[weekday(day)]} ${day.d} (${ymd(day)})`);
  }
  return `Ahora en Madrid: ${DIAS[w.wd]} ${w.d} de ${MESES[w.m - 1]} de ${w.y}, ${hm(w.h * 60 + w.min)}. Próximos días: ${next.join(", ")}.`;
}

/* ------------------------------------------------------------ the demo clinic's diary */

const APPT = 30;          // minutes per appointment
const CLINIC_NOTICE = 60; // no appointment that starts sooner than this from now
const BUSY_SHARE = 45;    // about this % of the slots are taken, always the same ones

/** Opening hours by weekday (0 = Sunday), each day null when closed or [[open, close], …] in minutes. Dental
 *  Sonrisa: Monday–Friday 9–21, Saturday 10–14, Sunday closed. A personalised demo brings its clinic's own hours
 *  (api/_demos.js). */
const SONRISA_HOURS = [null, [[540, 1260]], [[540, 1260]], [[540, 1260]], [[540, 1260]], [[540, 1260]], [[600, 840]]];
const clinicHours = (day, hours) => (hours || SONRISA_HOURS)[weekday(day)] || null;
function busy(day, mins) {
  let h = 2166136261; // FNV-1a: a fixed, realistic-looking pattern of taken slots
  for (const c of `${ymd(day)} ${hm(mins)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 100 < BUSY_SHARE;
}
const inFranja = (mins, franja) => (franja === "manana" ? mins < 840 : franja === "tarde" ? mins >= 840 : true);

/** The free slots of one day ({ open: false } when the clinic is closed). */
function freeSlots(day, now, franja, week) {
  const ranges = clinicHours(day, week);
  if (!ranges) return { open: false, slots: [] };
  const earliest = now.getTime() + CLINIC_NOTICE * 60000;
  const slots = [];
  for (const [open, close] of ranges) {
    for (let t = open; t + APPT <= close; t += APPT) {
      if (zoned(day, t).getTime() < earliest || busy(day, t) || !inFranja(t, franja)) continue;
      slots.push(t);
    }
  }
  return { open: true, slots };
}

/** Two slots to offer: the earliest ones when it is urgent, otherwise one morning and one afternoon (or two spaced out). */
function suggest(slots, franja, urgent) {
  if (slots.length <= 2 || urgent) return slots.slice(0, 2);
  const first = slots[0];
  if (franja === "cualquiera") {
    const pm = slots.find((t) => t >= 960);
    if (first < 840 && pm) return [first, pm];
  }
  return [first, slots.find((t) => t >= first + 90) ?? slots[1]];
}

function normFranja(f) {
  const s = String(f || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return s.startsWith("man") ? "manana" : s.startsWith("tar") ? "tarde" : "cualquiera";
}

function consultarAgenda(input, now, week) {
  const w = wall(now);
  const today = { y: w.y, m: w.m, d: w.d };
  const urgent = input.urgente === true;
  const franja = urgent ? "cualquiera" : normFranja(input.franja);
  let start = today;
  let pedido = null;
  const asked = urgent ? null : parseDay(input.fecha);
  if (input.fecha && !urgent && !asked) return { error: "fecha debe ir en formato AAAA-MM-DD" };
  if (asked) {
    if (daysBetween(today, asked) < 0) pedido = { fecha: ymd(asked), disponible: false, motivo: "esa fecha ya ha pasado" };
    else if (daysBetween(today, asked) > 120) pedido = { fecha: ymd(asked), disponible: false, motivo: "la agenda solo está abierta para los próximos cuatro meses" };
    else start = asked;
  }
  for (let i = 0; i < 30; i++) {
    const day = addDays(start, i);
    const { open, slots } = freeSlots(day, now, franja, week);
    if (!slots.length) {
      if (i === 0 && asked && !pedido) {
        pedido = { fecha: ymd(day), dia: dayLabel(day, today), disponible: false, motivo: !open ? "ese día la clínica está cerrada" : franja === "cualquiera" ? "ese día ya no queda ningún hueco" : `ese día ya no queda hueco por la ${franja === "manana" ? "mañana" : "tarde"}` };
      }
      continue;
    }
    return {
      ...(pedido ? { dia_pedido: pedido } : {}),
      dia: dayLabel(day, today),
      fecha: ymd(day),
      franja: franja === "manana" ? "mañana" : franja,
      sugeridos: suggest(slots, franja, urgent).map(hm),
      otros_huecos_libres: slots.slice(0, 12).map(hm),
    };
  }
  return { ...(pedido ? { dia_pedido: pedido } : {}), error: "no hay huecos libres en los próximos 30 días" };
}

function reservarCita(input, now, week) {
  const day = parseDay(input.fecha);
  const t = parseTime(input.hora);
  if (!day || t == null) return { ok: false, motivo: "fecha (AAAA-MM-DD) y hora (HH:MM) son obligatorias" };
  if (!String(input.paciente || "").trim()) return { ok: false, motivo: "falta el nombre del paciente" };
  if (String(input.telefono || "").replace(/\D/g, "").length < 9) return { ok: false, motivo: "falta el teléfono del paciente (9 cifras): pídeselo" };
  const { slots } = freeSlots(day, now, "cualquiera", week);
  if (!slots.includes(t)) {
    const alt = consultarAgenda({ fecha: ymd(day), franja: t < 840 ? "manana" : "tarde" }, now, week);
    return { ok: false, motivo: "esa hora no está libre", alternativas: alt.error ? null : { dia: alt.dia, fecha: alt.fecha, horas: alt.sugeridos } };
  }
  const today = (({ y, m, d }) => ({ y, m, d }))(wall(now));
  // the demo clinic has no real diary: the booking is confirmed but not stored
  return { ok: true, estado: "cita reservada", dia: dayLabel(day, today), hora: hm(t), duracion_minutos: APPT };
}

/* ------------------------------------------------------------ lost patients */

function num(v) {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? v : null;
  const n = Number(String(v ?? "").replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

const UNANSWERED = 10; // 1 message in this many left without an answer in time: the low guess Sofía says aloud
const WORK_DAYS = 20;  // a month: 5 days a week × 4

/** The WhatsApp messages a day, 1 in 10 of them without an answer in time, × 20 working days = the patients a month
 *  who write to another clinic; × the value of a patient. Only the month: one figure, his own numbers, makes the point. */
function lossEstimate(perDay, value) {
  const mes = Math.max(1, Math.round((perDay * WORK_DAYS) / UNANSWERED));
  const out = { mensajes_por_dia: perDay, sin_respuesta_a_tiempo: `1 de cada ${UNANSWERED}`, pacientes_por_mes: mes };
  if (value) Object.assign(out, { valor_paciente: euros(value), euros_por_mes: euros(mes * value) });
  return out;
}

function calcularPerdidas(input) {
  const perDay = num(input.mensajes_por_dia);
  if (!perDay) return { error: "mensajes_por_dia tiene que ser un número mayor que cero" };
  return lossEstimate(perDay, num(input.valor_paciente));
}

/* ------------------------------------------------------------ the creator's Google Calendar */

// GOOGLE_SERVICE_ACCOUNT: the JSON key of a Google Cloud service account, the whole file. GOOGLE_CALENDAR_ID: the
// calendar for the calls, shared with that account's address with "Make changes to events". Without them the
// calls are offered by the rules alone and go only to the webhook and the log.
function googleConfig() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT;
  const calendarId = String(process.env.GOOGLE_CALENDAR_ID || "").trim();
  if (!raw || !calendarId) return null;
  try {
    const sa = JSON.parse(raw);
    if (!sa.client_email || !sa.private_key) throw new Error("falta client_email o private_key");
    return { email: sa.client_email, key: String(sa.private_key).replace(/\\n/g, "\n"), calendarId };
  } catch (e) {
    console.error("[calendar] GOOGLE_SERVICE_ACCOUNT", e.message);
    return null;
  }
}

let token = null; // { email, value, until }: an access token lasts an hour, so warm instances reuse it

/** An access token for the service account (a signed JWT exchanged at Google, no library needed). */
async function googleToken(g) {
  if (token && token.email === g.email && token.until > Date.now() + 60000) return token.value;
  const now = Math.floor(Date.now() / 1000);
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const claims = { iss: g.email, scope: "https://www.googleapis.com/auth/calendar", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 };
  const unsigned = `${part({ alg: "RS256", typ: "JWT" })}.${part(claims)}`;
  const signature = crypto.createSign("RSA-SHA256").update(unsigned).sign(g.key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }),
    signal: AbortSignal.timeout(5000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`token ${r.status} ${j.error_description || j.error || ""}`.trim());
  token = { email: g.email, value: j.access_token, until: Date.now() + (j.expires_in || 3600) * 1000 };
  return token.value;
}

async function calendarApi(g, path, body) {
  const r = await fetch(`https://www.googleapis.com/calendar/v3${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await googleToken(g)}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  });
  return { ok: r.ok, status: r.status, json: await r.json().catch(() => ({})) };
}

/** The busy blocks of the calendar between two moments, as [start, end] in ms. Throws when it can't be read. */
async function busyBlocks(g, from, to) {
  const { ok, status, json } = await calendarApi(g, "/freeBusy", {
    timeMin: from.toISOString(), timeMax: to.toISOString(), timeZone: TZ, items: [{ id: g.calendarId }],
  });
  const cal = json.calendars?.[g.calendarId];
  if (!ok || !cal || cal.errors?.length) throw new Error(`freeBusy ${status} ${JSON.stringify(cal?.errors ?? json.error?.message ?? "")}`);
  return (cal.busy || []).map((b) => [Date.parse(b.start), Date.parse(b.end)]);
}

/** Creates the event of a booked call. true when it is in the calendar. */
async function createEvent(g, lead) {
  // the same conversation booking the same hour twice (a retry) is one event: Google answers 409 the second time
  const id = crypto.createHash("sha1").update(`${lead.conversacion_id ?? ""}|${lead.inicio}`).digest("hex");
  const { ok, status, json } = await calendarApi(g, `/calendars/${encodeURIComponent(g.calendarId)}/events?sendUpdates=none`, {
    id,
    summary: lead.titulo,
    description: lead.descripcion,
    start: { dateTime: lead.inicio, timeZone: TZ },
    end: { dateTime: lead.fin, timeZone: TZ },
  });
  if (ok || status === 409) return true;
  console.error("[calendar] event", status, json.error?.message ?? "");
  return false;
}

/* ------------------------------------------------------------ the call with the creator */

const CALLS_KEPT_S = 365 * 86400; // privacidad.html: at most 12 months after the last contact
const CALLS_LISTED = 500;

/** Every booked call is kept in the store too (api/_store.js), whatever the calendar and the webhook said, so a call
 *  is never only in the function's log: /admin lists the site demo's ones under Activity (a personalised demo's is
 *  there already, with its conversation). The conversation stays out of it, as out of the calendar.
 *    llamada:<id>  { id, titulo, descripcion, nombre, clinica, whatsapp, inicio, fin, demo, conversacion_id, creado,
 *                    en_calendario, webhook: true | false | null (none set), prueba }
 *    llamadas      list of ids, newest first */
async function keepCall(lead, { inCalendar, webhook, prueba }) {
  if (!store.ready) return false;
  const { conversacion, ...rest } = lead;
  const id = crypto.randomUUID();
  const rec = { id, ...rest, en_calendario: inCalendar, webhook, prueba: Boolean(prueba) };
  try {
    await store.run([
      ["SET", `llamada:${id}`, JSON.stringify(rec), "EX", CALLS_KEPT_S],
      ["LPUSH", "llamadas", id],
      ["LTRIM", "llamadas", 0, CALLS_LISTED - 1],
      ["EXPIRE", "llamadas", CALLS_KEPT_S],
      store.BUMP,
    ], { timeoutMs: 3000 });
    return true;
  } catch (e) {
    console.error("[lead] store:", e.message);
    return false;
  }
}

const CALL = 15;         // minutes
const CALL_STEP = 30;
const CALL_NOTICE = 30;  // no call that starts sooner than this from now
const CALL_DAYS = 2;     // today and the next two days

/** Allowed starts of one day, in Madrid time: Sunday–Thursday 7:00 until the call ends at 21:00, Friday from 7:00 with the last start at 15:00, never on Saturday. */
function callStarts(day) {
  const wd = weekday(day);
  if (wd === 6) return [];
  const last = wd === 5 ? 900 : 1260 - CALL;
  const out = [];
  for (let t = 420; t <= last; t += CALL_STEP) out.push(t);
  return out;
}

/** The free starts of today and the next two days: the rules, minus what is busy in the creator's calendar. */
async function callDays(now) {
  const w = wall(now);
  const today = { y: w.y, m: w.m, d: w.d };
  const earliest = now.getTime() + CALL_NOTICE * 60000;
  const days = [];
  for (let i = 0; i <= CALL_DAYS; i++) {
    const day = addDays(today, i);
    const horarios = callStarts(day).filter((t) => zoned(day, t).getTime() >= earliest);
    days.push({ day, dia: dayLabel(day, today), fecha: ymd(day), horarios });
  }
  const g = googleConfig();
  const starts = days.flatMap(({ day, horarios }) => horarios.map((t) => zoned(day, t).getTime()));
  if (g && starts.length) {
    try {
      const busy = await busyBlocks(g, new Date(Math.min(...starts)), new Date(Math.max(...starts) + CALL * 60000));
      for (const d of days) {
        d.horarios = d.horarios.filter((t) => {
          const s = zoned(d.day, t).getTime(), e = s + CALL * 60000;
          return !busy.some(([a, b]) => s < b && e > a);
        });
      }
    } catch (e) {
      console.error("[calendar]", e.message); // the rules alone, as without a calendar
    }
  }
  return days;
}

const diasLlamada = (days) => days.map(({ dia, fecha, horarios }) => ({ dia, fecha, horarios: horarios.map(hm) }));

async function horariosLlamada(now) {
  return { zona_horaria: "hora peninsular de España", duracion_minutos: CALL, dias: diasLlamada(await callDays(now)) };
}

async function reservarLlamada(input, now, ctx) {
  const nombre = String(input.nombre || "").trim();
  // Sofía never asks the clinic's name: the one he said, or the personalised demo's, or none
  const clinica = String(input.clinica || "").trim() || ctx?.demo?.nombre || "";
  const whatsapp = String(input.whatsapp || "").replace(/[^\d+]/g, "");
  if (!nombre) return { ok: false, motivo: "falta su nombre" };
  if (whatsapp.replace(/\D/g, "").length < 9) return { ok: false, motivo: "el número de WhatsApp no parece completo: pídeselo otra vez" };

  let slot = null;
  if (input.fecha || input.hora) {
    const day = parseDay(input.fecha);
    const t = parseTime(input.hora);
    const days = await callDays(now); // checked again: the hour may have been taken since it was offered
    const found = day && t != null && days.find((d) => d.fecha === ymd(day) && d.horarios.includes(t));
    if (!found) return { ok: false, motivo: "ese horario no está disponible", horarios: diasLlamada(days) };
    slot = { dia: found.dia, inicio: iso(day, t), fin: iso(day, t + CALL), hora: hm(t) };
  }

  const perDay = num(input.mensajes_al_dia);
  const value = num(input.valor_paciente);
  const loss = perDay ? lossEstimate(perDay, value) : null;
  const said = (v) => (String(v ?? "").trim() || "No lo dijo");
  const waDigits = whatsapp.replace(/\D/g, "").replace(/^00/, "");
  const titulo = `Llamada 15 min – ${[nombre, clinica].filter(Boolean).join(" – ")} (España)`;
  const descripcion = [
    `Dueño: ${nombre}`,
    `Clínica: ${clinica || "No se le preguntó"}`,
    `WhatsApp: ${whatsapp} · https://wa.me/${waDigits.length === 9 ? `34${waDigits}` : waDigits}`,
    `Horario: ${slot ? `${slot.dia} a las ${slot.hora} (hora de España)` : "Ninguno le venía bien: escribirle para buscar otro"}`,
    `Mensajes de WhatsApp al día: ${perDay ?? "No lo mencionó"}`,
    `Valor medio de un paciente: ${value ? euros(value) : "No lo mencionó"}`,
    `¿No llegan a contestar a todos a tiempo?: ${said(input.no_contestan_a_todos)}`,
    `Pérdida estimada (1 de cada ${UNANSWERED} sin respuesta a tiempo): ${loss ? [`${loss.pacientes_por_mes} pacientes/mes`, loss.euros_por_mes ? `${loss.euros_por_mes}/mes` : null].filter(Boolean).join(" · ") : "No se calculó"}`,
    `¿Quiere recuperarlos?: ${said(input.quiere_recuperarlos)}`,
    ctx?.demo ? `Origen: demo personalizada de ${ctx.demo.nombre} (agendadental247.com/demo?c=${ctx.demo.slug})` : "Origen: demo de WhatsApp de la web de España",
  ].join("\n");

  const lead = {
    tipo: "llamada_creador",
    titulo,
    descripcion,
    nombre, clinica, whatsapp,
    inicio: slot?.inicio ?? null,
    fin: slot?.fin ?? null,
    zona_horaria: TZ,
    duracion_minutos: CALL,
    conversacion: ctx?.history ?? [],
    conversacion_id: ctx?.id ?? null,
    demo: ctx?.demo?.slug ?? null,
    creado: now.toISOString(),
  };
  // only a call with a day and an hour is an event; "none suits me" goes to the webhook and the log
  const g = slot ? googleConfig() : null;
  let inCalendar = false;
  if (g) {
    try {
      inCalendar = await createEvent(g, lead);
    } catch (e) {
      console.error("[calendar]", e.message);
    }
  }
  console.log("[lead]", JSON.stringify({ titulo, descripcion, inicio: lead.inicio, en_calendario: inCalendar }));

  let sent = false;
  const url = process.env.LEAD_WEBHOOK_URL;
  if (url) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
        signal: AbortSignal.timeout(6000),
      });
      sent = r.ok;
      if (!r.ok) console.error("[lead] webhook", r.status);
    } catch (e) {
      console.error("[lead] webhook", e.message);
    }
  }
  const kept = await keepCall(lead, { inCalendar, webhook: url ? sent : null, prueba: ctx?.prueba });
  if (!inCalendar && !sent && !kept) console.error("[lead] only in this log:", JSON.stringify({ nombre, clinica, whatsapp, inicio: lead.inicio }));
  // "reservada" only when it is in the calendar (or, without one, the webhook took it); otherwise it is noted for /admin
  return slot
    ? { ok: true, estado: inCalendar || (!g && sent) ? "llamada reservada" : "queda anotada (sin confirmar en el calendario)" }
    : { ok: true, estado: "queda anotado: el creador le escribe para buscar otro horario" };
}

/* ------------------------------------------------------------ the tools as the model sees them */

const TOOLS = [
  {
    name: "consultar_agenda",
    description: "Mira la agenda de la clínica (citas de 30 minutos, hora de Madrid) y devuelve el primer día con huecos libres a partir del día pedido, con dos horas sugeridas para ofrecer. Si el día pedido está cerrado o lleno, lo dice en dia_pedido y devuelve el siguiente día con hueco. Úsala siempre antes de ofrecer horas.",
    input_schema: {
      type: "object",
      properties: {
        fecha: { type: "string", description: "Día que pide el paciente, en formato AAAA-MM-DD (míralo en los próximos días del mensaje de sistema). Omítela si no ha dicho día o si es urgente." },
        franja: { type: "string", enum: ["mañana", "tarde", "cualquiera"], description: "Si prefiere por la mañana, por la tarde o le da igual." },
        urgente: { type: "boolean", description: "true si es una urgencia: devuelve los primeros huecos de hoy o mañana." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "reservar_cita",
    description: "Crea la cita del paciente en la agenda de la clínica. Úsala solo después de que el paciente haya confirmado nombre, teléfono, motivo, día y hora.",
    input_schema: {
      type: "object",
      properties: {
        paciente: { type: "string", description: "Nombre y apellidos del paciente." },
        telefono: { type: "string", description: "Teléfono de contacto del paciente, como lo ha escrito." },
        motivo: { type: "string", description: "Lo que quiere o le molesta, con sus palabras, y el tratamiento para el que se da cita." },
        paciente_nuevo: { type: "string", description: "Sí, No o No lo mencionó." },
        dolor_o_urgencia: { type: "string", description: "No, o una descripción breve: desde cuándo, si hay hinchazón." },
        cita_para: { type: "string", description: "Él mismo, o nombre y edad de la otra persona y nombre de quien escribe." },
        comentarios: { type: "string", description: "Todo lo demás que le sirva a la clínica (miedo al dentista, seguro o mutua, forma de pago, preferencia de horario) o Ninguno." },
        fecha: { type: "string", description: "Día elegido, AAAA-MM-DD." },
        hora: { type: "string", description: "Hora elegida, HH:MM." },
      },
      required: ["paciente", "telefono", "motivo", "fecha", "hora"],
      additionalProperties: false,
    },
  },
  {
    name: "calcular_perdidas",
    description: "Calcula cuántos pacientes pierde la clínica al mes si solo 1 de cada 10 mensajes de WhatsApp se queda sin respuesta a tiempo (mensajes al día × 20 días laborables ÷ 10) y cuánto dinero son al mes en euros. Úsala siempre en lugar de hacer cuentas.",
    input_schema: {
      type: "object",
      properties: {
        mensajes_por_dia: { type: "number", description: "Cuántos mensajes de WhatsApp recibe la clínica al día. De un rango, el número de en medio; de \"más de X\", X." },
        valor_paciente: { type: "number", description: "Cuánto vale de media un paciente, en euros. De un rango, el número de en medio; de \"más de X\", X. Omítelo si no lo dijo." },
      },
      required: ["mensajes_por_dia"],
      additionalProperties: false,
    },
  },
  {
    name: "horarios_llamada_creador",
    description: "Devuelve los horarios libres (hoy y los dos días siguientes, hora peninsular de España) para la llamada de 15 minutos con el creador del sistema. Úsala en el Final de la demo antes de ofrecer horarios.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "reservar_llamada",
    description: "Reserva la llamada de 15 minutos con el creador del sistema y le pasa todos los datos del dueño de la clínica. Úsala cuando el dueño confirme. Sin fecha ni hora si ningún horario le viene bien.",
    input_schema: {
      type: "object",
      properties: {
        nombre: { type: "string", description: "Nombre del dueño o doctor para la llamada: el de la cita de la demo si dijo que se usa el mismo, o el que dio después." },
        clinica: { type: "string", description: "Nombre de su clínica, solo si lo sabes (el de esta demo, o el que él haya dicho). Nunca se lo preguntes." },
        whatsapp: { type: "string", description: "Su número de WhatsApp, solo cifras (con prefijo si lo dio)." },
        fecha: { type: "string", description: "Día elegido, AAAA-MM-DD, de horarios_llamada_creador." },
        hora: { type: "string", description: "Hora elegida, HH:MM, de horarios_llamada_creador." },
        mensajes_al_dia: { type: "number", description: "Los mensajes de WhatsApp que recibe al día, si lo dijo." },
        valor_paciente: { type: "number", description: "Valor medio de un paciente en euros, si lo dio." },
        no_contestan_a_todos: { type: "string", description: "¿Le pasa que no llegan a contestar a todos a tiempo? Sí, No o vacío si no lo dijo." },
        quiere_recuperarlos: { type: "string", description: "Sí, No o vacío si no lo dijo." },
      },
      required: ["nombre", "whatsapp"],
      additionalProperties: false,
    },
  },
];

/** Runs one tool. Returns { result, isError }; never throws. */
async function runTool(name, input, ctx, now = new Date()) {
  try {
    const args = input && typeof input === "object" ? input : {};
    let result;
    if (name === "consultar_agenda") result = consultarAgenda(args, now, ctx?.hours);
    else if (name === "reservar_cita") result = reservarCita(args, now, ctx?.hours);
    else if (name === "calcular_perdidas") result = calcularPerdidas(args);
    else if (name === "horarios_llamada_creador") result = await horariosLlamada(now);
    else if (name === "reservar_llamada") result = await reservarLlamada(args, now, ctx);
    else return { result: { error: `herramienta desconocida: ${name}` }, isError: true };
    return { result, isError: Boolean(result && result.error) };
  } catch (e) {
    console.error("[tool]", name, e);
    return { result: { error: "la herramienta ha fallado" }, isError: true };
  }
}

module.exports = { TOOLS, runTool, madridContext, _test: { consultarAgenda, reservarCita, calcularPerdidas, horariosLlamada, callDays, freeSlots, iso, wall } };
