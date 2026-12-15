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
//
// Two countries, by the `pais` the page sends (COUNTRIES below): "es", the site (agendadental247.com), and "mx", the
// Mexican one (agendadental247.com/mx). Mexico's demo clinic is in Mexico City (its hours, its time zone, prices in
// pesos, a 10-digit celular, the hour on the 12-hour clock: "5:30 pm"), and its calls with the creator go to a calendar
// of their own (GOOGLE_CALENDAR_ID_MX, the same service account): the creator's hours there are Romania's,
// Sunday–Thursday 6:00 until the call ends at 23:00 and Friday from 6:00 with the last start at 16:00, offered in
// Mexico City time and only between 7:00 am and 10:00 pm there (the rest of that window is the middle of their night).

const crypto = require("node:crypto");
const store = require("./_store");

const TZ = "Europe/Madrid";
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const pad = (n) => String(n).padStart(2, "0");
const hm = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
// Mexico writes the hour on the 12-hour clock: "11:00 am", "12:30 pm", "5:00 pm"
const ampm = (mins) => {
  const h = Math.floor(mins / 60) % 24;
  return `${h % 12 || 12}:${pad(mins % 60)} ${h < 12 ? "am" : "pm"}`;
};
const euros = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
const pesos = (n) => "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* ------------------------------------------------------------ time zones */

const FORMATS = new Map(); // one formatter per time zone: making one is slow, and a call's hours need ~150 of them
function format(tz) {
  if (!FORMATS.has(tz)) {
    FORMATS.set(tz, new Intl.DateTimeFormat("en-GB", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23",
    }));
  }
  return FORMATS.get(tz);
}

/** The wall clock in a time zone (Madrid unless said) at a given moment. */
function wall(at, tz = TZ) {
  const parts = format(tz).formatToParts(at);
  const g = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    y: Number(g("year")), m: Number(g("month")), d: Number(g("day")),
    h: Number(g("hour")), min: Number(g("minute")),
    wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")),
  };
}

/** The moment (UTC) of a wall-clock time in a time zone, Madrid unless said (summer time included). */
function zoned(day, mins, tz = TZ) {
  const naive = Date.UTC(day.y, day.m - 1, day.d, 0, mins);
  let t = naive;
  for (let i = 0; i < 2; i++) {
    const w = wall(new Date(t), tz);
    t += naive - Date.UTC(w.y, w.m - 1, w.d, w.h, w.min);
  }
  return new Date(t);
}

/** "2026-12-09T17:00:00+01:00" */
function iso(day, mins, tz = TZ) {
  const at = zoned(day, mins, tz);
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
/** "17:30", "17.30", "17h30", and Mexico's "5:30 pm", "5 pm", "11:00 a.m." → minutes */
function parseTime(s) {
  const m = /^(\d{1,2})(?:[:.h](\d{2}))?\s*(?:([ap])\.?\s*m\.?)?$/i.exec(String(s || "").trim());
  if (!m || (m[2] == null && !m[3])) return null; // "5" alone is not an hour
  let h = +m[1];
  const min = m[2] == null ? 0 : +m[2];
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (/p/i.test(m[3]) ? 12 : 0);
  }
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}
const daysBetween = (a, b) => Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);

/** "hoy lunes 8 de diciembre", "mañana martes 9 de diciembre", "jueves 11 de diciembre" */
function dayLabel(day, today) {
  const n = daysBetween(today, day);
  const pre = n === 0 ? "hoy " : n === 1 ? "mañana " : "";
  return `${pre}${DIAS[weekday(day)]} ${day.d} de ${MESES[day.m - 1]}`;
}

/* ------------------------------------------------------------ the two countries */

const CALL = 15;         // minutes of a call with the creator
const CALL_STEP = 30;
const CALL_NOTICE = 30;  // no call that starts sooner than this from now
const CALL_DAYS = 2;     // today and the next two days
const MX_CALENDAR = "93e7611c8dfab938da0a13466c352e4bfb96a59f6c16331e3d51fd6a4a7690a7@group.calendar.google.com"; // "AgendaDental247 (MX)"

/** Opening hours by weekday (0 = Sunday), each day null when closed or [[open, close], …] in minutes. Dental
 *  Sonrisa: Monday–Friday 9–21, Saturday 10–14, Sunday closed. A personalised demo brings its clinic's own hours
 *  (api/_demos.js). */
const SONRISA_HOURS = [null, [[540, 1260]], [[540, 1260]], [[540, 1260]], [[540, 1260]], [[540, 1260]], [[600, 840]]];
/** Dental Sonrisa in Mexico City (api/_prompt-mx.js): Monday–Friday 9:00 am–8:00 pm, Saturday 9:00 am–2:00 pm, Sunday closed. */
const SONRISA_MX_HOURS = [null, [[540, 1200]], [[540, 1200]], [[540, 1200]], [[540, 1200]], [[540, 1200]], [[540, 840]]];

/** What differs between the countries. The demo clinic's day and hours are its city's (tz); the creator's call hours
 *  are a rule on his own clock (call.tz: allowed(weekday, minutes) for each start), offered on the clinic's clock, only
 *  between call.local's two starts when there is one. */
const COUNTRIES = {
  es: {
    id: "es", tz: "Europe/Madrid", city: "Madrid", clock: hm, money: euros, moneyKey: "euros_por_mes", decimalComma: true,
    phoneDigits: 9, waPrefix: "34", hours: SONRISA_HOURS, label: "España",
    origin: "demo de WhatsApp de la web de España", demoPath: "/demo",
    call: {
      tz: "Europe/Madrid", zona: "hora peninsular de España",
      // Sunday–Thursday 7:00 until the call ends at 21:00, Friday from 7:00 with the last start at 15:00, never on Saturday
      allowed: (wd, m) => wd !== 6 && m >= 420 && m <= (wd === 5 ? 900 : 1260 - CALL),
      local: null,
    },
    calendarId: () => String(process.env.GOOGLE_CALENDAR_ID || "").trim(),
    text: {
      hueco: "hueco", huecos: "otros_huecos_libres", sinDia: "ese día ya no queda ningún hueco",
      sinFranja: (f) => `ese día ya no queda hueco por la ${f}`, cerrado: "ese día la clínica está cerrada",
      sin30: "no hay huecos libres en los próximos 30 días", cita: "cita reservada",
      llamada: "llamada reservada", anotada: "queda anotada (sin confirmar en el calendario)",
      otroHorario: "queda anotado: el creador le escribe para buscar otro horario",
      telefono: "falta el teléfono del paciente (9 cifras): pídeselo",
    },
  },
  mx: {
    id: "mx", tz: "America/Mexico_City", city: "la Ciudad de México", clock: ampm, money: pesos, moneyKey: "pesos_por_mes", decimalComma: false,
    phoneDigits: 10, waPrefix: "52", hours: SONRISA_MX_HOURS, label: "México",
    origin: "demo de WhatsApp de la web de México (agendadental247.com/mx)", demoPath: "/mx/demo",
    call: {
      tz: "Europe/Bucharest", zona: "hora del centro de México",
      // on Romania's clock: Sunday–Thursday 6:00 until the call ends at 23:00, Friday 6:00 to the last start at 16:00, never on Saturday
      allowed: (wd, m) => wd !== 6 && m >= 360 && m <= (wd === 5 ? 960 : 1380 - CALL),
      local: [420, 1320], // and in Mexico City, starts from 7:00 am to 10:00 pm
    },
    calendarId: () => String(process.env.GOOGLE_CALENDAR_ID_MX || MX_CALENDAR).trim(),
    text: {
      hueco: "espacio", huecos: "otros_espacios_disponibles", sinDia: "ese día ya no hay ningún espacio disponible",
      sinFranja: (f) => `ese día ya no hay espacio en la ${f}`, cerrado: "ese día el consultorio está cerrado",
      sin30: "no hay espacios disponibles en los próximos 30 días", cita: "cita agendada",
      llamada: "llamada agendada", anotada: "quedó anotada (sin confirmar en el calendario)",
      otroHorario: "quedó anotado: el creador le escribe para buscar otro horario",
      telefono: "falta el celular del paciente (10 dígitos): pídeselo",
    },
  },
};
const countryOf = (pais) => COUNTRIES[pais] || COUNTRIES.es;

/** The system message sent with every request: the clinic's city's date and time and the dates of the next days.
 *  place { tz, city }: a personalised Mexican demo whose clinic is not on Mexico City's clock (api/_demos.js, tz). */
function contextFor(pais, now = new Date(), place = null) {
  const C = place?.tz ? { ...countryOf(pais), tz: place.tz, city: place.city || countryOf(pais).city } : countryOf(pais);
  const w = wall(now, C.tz);
  const today = { y: w.y, m: w.m, d: w.d };
  const next = [];
  for (let i = 0; i < 8; i++) {
    const day = addDays(today, i);
    const pre = i === 0 ? "hoy " : i === 1 ? "mañana " : "";
    next.push(`${pre}${DIAS[weekday(day)]} ${day.d} (${ymd(day)})`);
  }
  return `Ahora en ${C.city}: ${DIAS[w.wd]} ${w.d} de ${MESES[w.m - 1]} de ${w.y}, ${C.clock(w.h * 60 + w.min)}. Próximos días: ${next.join(", ")}.`;
}
const madridContext = (now = new Date()) => contextFor("es", now);

/* ------------------------------------------------------------ the demo clinic's diary */

const APPT = 30;          // minutes per appointment
const CLINIC_NOTICE = 60; // no appointment that starts sooner than this from now
const BUSY_SHARE = 45;    // about this % of the slots are taken, always the same ones

const clinicHours = (day, hours) => (hours || SONRISA_HOURS)[weekday(day)] || null;
function busy(day, mins) {
  let h = 2166136261; // FNV-1a: a fixed, realistic-looking pattern of taken slots
  for (const c of `${ymd(day)} ${hm(mins)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 100 < BUSY_SHARE;
}
const inFranja = (mins, franja) => (franja === "manana" ? mins < 840 : franja === "tarde" ? mins >= 840 : true);

/** The free slots of one day ({ open: false } when the clinic is closed), on the clinic's clock (tz). */
function freeSlots(day, now, franja, week, tz = TZ) {
  const ranges = clinicHours(day, week);
  if (!ranges) return { open: false, slots: [] };
  const earliest = now.getTime() + CLINIC_NOTICE * 60000;
  const slots = [];
  for (const [open, close] of ranges) {
    for (let t = open; t + APPT <= close; t += APPT) {
      if (zoned(day, t, tz).getTime() < earliest || busy(day, t) || !inFranja(t, franja)) continue;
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

function consultarAgenda(input, now, week, C = COUNTRIES.es) {
  const w = wall(now, C.tz);
  const today = { y: w.y, m: w.m, d: w.d };
  const T = C.text;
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
    const { open, slots } = freeSlots(day, now, franja, week, C.tz);
    if (!slots.length) {
      if (i === 0 && asked && !pedido) {
        pedido = { fecha: ymd(day), dia: dayLabel(day, today), disponible: false, motivo: !open ? T.cerrado : franja === "cualquiera" ? T.sinDia : T.sinFranja(franja === "manana" ? "mañana" : "tarde") };
      }
      continue;
    }
    return {
      ...(pedido ? { dia_pedido: pedido } : {}),
      dia: dayLabel(day, today),
      fecha: ymd(day),
      franja: franja === "manana" ? "mañana" : franja,
      sugeridos: suggest(slots, franja, urgent).map(C.clock),
      [T.huecos]: slots.slice(0, 12).map(C.clock),
    };
  }
  return { ...(pedido ? { dia_pedido: pedido } : {}), error: T.sin30 };
}

function reservarCita(input, now, week, C = COUNTRIES.es) {
  const day = parseDay(input.fecha);
  const t = parseTime(input.hora);
  if (!day || t == null) return { ok: false, motivo: `fecha (AAAA-MM-DD) y hora (${C.id === "mx" ? "como 5:30 pm" : "HH:MM"}) son obligatorias` };
  if (!String(input.paciente || "").trim()) return { ok: false, motivo: "falta el nombre del paciente" };
  if (String(input.telefono || "").replace(/\D/g, "").length < C.phoneDigits) return { ok: false, motivo: C.text.telefono };
  const { slots } = freeSlots(day, now, "cualquiera", week, C.tz);
  if (!slots.includes(t)) {
    const alt = consultarAgenda({ fecha: ymd(day), franja: t < 840 ? "manana" : "tarde" }, now, week, C);
    return { ok: false, motivo: "esa hora no está libre", alternativas: alt.error ? null : { dia: alt.dia, fecha: alt.fecha, horas: alt.sugeridos } };
  }
  const today = (({ y, m, d }) => ({ y, m, d }))(wall(now, C.tz));
  // the demo clinic has no real diary: the booking is confirmed but not stored
  return { ok: true, estado: C.text.cita, dia: dayLabel(day, today), hora: C.clock(t), duracion_minutos: APPT };
}

/* ------------------------------------------------------------ lost patients */

/** A number as the visitor wrote it: Spain's "1.200,50" or Mexico's "1,200.50". */
function num(v, C = COUNTRIES.es) {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? v : null;
  const s = String(v ?? "");
  const n = Number((C.decimalComma ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "")).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

const UNANSWERED = 10; // 1 message in this many left without an answer in time: the low guess Sofía says aloud
const WORK_DAYS = 20;  // a month: 5 days a week × 4

/** The WhatsApp messages a day, 1 in 10 of them without an answer in time, × 20 working days = the patients a month
 *  who write to another clinic; × the value of a patient. Only the month: one figure, his own numbers, makes the point. */
function lossEstimate(perDay, value, C = COUNTRIES.es) {
  const mes = Math.max(1, Math.round((perDay * WORK_DAYS) / UNANSWERED));
  const out = { mensajes_por_dia: perDay, sin_respuesta_a_tiempo: `1 de cada ${UNANSWERED}`, pacientes_por_mes: mes };
  if (value) Object.assign(out, { valor_paciente: C.money(value), [C.moneyKey]: C.money(mes * value) });
  return out;
}

function calcularPerdidas(input, C = COUNTRIES.es) {
  const perDay = num(input.mensajes_por_dia, C);
  if (!perDay) return { error: "mensajes_por_dia tiene que ser un número mayor que cero" };
  return lossEstimate(perDay, num(input.valor_paciente, C), C);
}

/* ------------------------------------------------------------ the creator's Google Calendar */

// GOOGLE_SERVICE_ACCOUNT: the JSON key of a Google Cloud service account, the whole file. GOOGLE_CALENDAR_ID: the
// calendar for the calls, shared with that account's address with "Make changes to events"; Mexico's calls go to
// GOOGLE_CALENDAR_ID_MX ("AgendaDental247 (MX)" unless set), shared the same way. Without them the calls are offered
// by the rules alone and go only to the webhook and the log.
function googleConfig(C = COUNTRIES.es) {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT;
  const calendarId = C.calendarId();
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

const CALENDAR = "https://www.googleapis.com/auth/calendar";
const tokens = {}; // scope → { email, value, until }: an access token lasts an hour, so warm instances reuse it

/** An access token for the service account (a signed JWT exchanged at Google, no library needed). */
async function googleToken(g, scope = CALENDAR) {
  const token = tokens[scope];
  if (token && token.email === g.email && token.until > Date.now() + 60000) return token.value;
  const now = Math.floor(Date.now() / 1000);
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const claims = { iss: g.email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 };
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
  tokens[scope] = { email: g.email, value: j.access_token, until: Date.now() + (j.expires_in || 3600) * 1000 };
  return j.access_token;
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
    start: { dateTime: lead.inicio, timeZone: lead.zona_creador || TZ },
    end: { dateTime: lead.fin, timeZone: lead.zona_creador || TZ },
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

/** The free starts of today and the next two days on the clinic's clock: the creator's rules (on his own clock), minus
 *  what is busy in his calendar. */
async function callDays(now, C = COUNTRIES.es) {
  const w = wall(now, C.tz);
  const today = { y: w.y, m: w.m, d: w.d };
  const earliest = now.getTime() + CALL_NOTICE * 60000;
  const [from, to] = C.call.local || [0, 1440 - CALL];
  const days = [];
  for (let i = 0; i <= CALL_DAYS; i++) {
    const day = addDays(today, i);
    const horarios = [];
    for (let t = from; t <= to; t += CALL_STEP) {
      const at = zoned(day, t, C.tz);
      if (at.getTime() < earliest) continue;
      const own = wall(at, C.call.tz);
      if (C.call.allowed(own.wd, own.h * 60 + own.min)) horarios.push(t);
    }
    days.push({ day, dia: dayLabel(day, today), fecha: ymd(day), horarios });
  }
  const g = googleConfig(C);
  const starts = days.flatMap(({ day, horarios }) => horarios.map((t) => zoned(day, t, C.tz).getTime()));
  if (g && starts.length) {
    try {
      const busy = await busyBlocks(g, new Date(Math.min(...starts)), new Date(Math.max(...starts) + CALL * 60000));
      for (const d of days) {
        d.horarios = d.horarios.filter((t) => {
          const s = zoned(d.day, t, C.tz).getTime(), e = s + CALL * 60000;
          return !busy.some(([a, b]) => s < b && e > a);
        });
      }
    } catch (e) {
      console.error("[calendar]", C.id, e.message); // the rules alone, as without a calendar
    }
  }
  return days;
}

const diasLlamada = (days, C = COUNTRIES.es) => days.map(({ dia, fecha, horarios }) => ({ dia, fecha, horarios: horarios.map(C.clock) }));

async function horariosLlamada(now, C = COUNTRIES.es) {
  return { zona_horaria: C.call.zona, duracion_minutos: CALL, dias: diasLlamada(await callDays(now, C), C) };
}

async function reservarLlamada(input, now, ctx) {
  const C = countryOf(ctx?.country);
  const nombre = String(input.nombre || "").trim();
  // Sofía never asks the clinic's name: the one he said, or the personalised demo's, or none. The site's own demo
  // clinic is never his: she passed "Dental Sonrisa" now and then
  const named = String(input.clinica || "").trim();
  const clinica = (ctx?.demo || !/^dental sonrisa$/i.test(named) ? named : "") || ctx?.demo?.nombre || "";
  const whatsapp = String(input.whatsapp || "").replace(/[^\d+]/g, "");
  if (!nombre) return { ok: false, motivo: "falta su nombre" };
  if (whatsapp.replace(/\D/g, "").length < C.phoneDigits) return { ok: false, motivo: "el número de WhatsApp no parece completo: pídeselo otra vez" };

  let slot = null;
  if (input.fecha || input.hora) {
    const day = parseDay(input.fecha);
    const t = parseTime(input.hora);
    const days = await callDays(now, C); // checked again: the hour may have been taken since it was offered
    const found = day && t != null && days.find((d) => d.fecha === ymd(day) && d.horarios.includes(t));
    if (!found) return { ok: false, motivo: "ese horario no está disponible", horarios: diasLlamada(days, C) };
    const own = wall(zoned(day, t, C.tz), C.call.tz); // the same moment on the creator's clock
    slot = { dia: found.dia, inicio: iso(day, t, C.tz), fin: iso(day, t + CALL, C.tz), hora: C.clock(t), suya: hm(own.h * 60 + own.min) };
  }

  const perDay = num(input.mensajes_al_dia, C);
  const value = num(input.valor_paciente, C);
  const loss = perDay ? lossEstimate(perDay, value, C) : null;
  const said = (v) => (String(v ?? "").trim() || "No lo dijo");
  const waDigits = whatsapp.replace(/\D/g, "").replace(/^00/, "");
  const titulo = `Llamada 15 min – ${[nombre, clinica].filter(Boolean).join(" – ")} (${C.label})`;
  const horario = !slot ? "Ninguno le venía bien: escribirle para buscar otro"
    : C.id === "es" ? `${slot.dia} a las ${slot.hora} (hora de España)`
    : `${slot.dia} a las ${slot.hora} (${C.call.zona}) · las ${slot.suya} en Rumanía`;
  const descripcion = [
    `Dueño: ${nombre}`,
    `Clínica: ${clinica || "No se le preguntó"}`,
    `WhatsApp: ${whatsapp} · https://wa.me/${waDigits.length === C.phoneDigits ? `${C.waPrefix}${waDigits}` : waDigits}`,
    `Horario: ${horario}`,
    // /mx/prueba shows the package and its price, and asks none of this
    ...(ctx?.oferta ? ["Ya vio el paquete de $2,490 MXN al mes"] : [
    `Mensajes de WhatsApp al día: ${perDay ?? "No lo mencionó"}`,
    `Valor medio de un paciente: ${value ? C.money(value) : "No lo mencionó"}`,
    `¿No llegan a contestar a todos a tiempo?: ${said(input.no_contestan_a_todos)}`,
    `Pérdida estimada (1 de cada ${UNANSWERED} sin respuesta a tiempo): ${loss ? [`${loss.pacientes_por_mes} pacientes/mes`, loss[C.moneyKey] ? `${loss[C.moneyKey]}/mes` : null].filter(Boolean).join(" · ") : "No se calculó"}`,
    `¿Quiere recuperarlos?: ${said(input.quiere_recuperarlos)}`,
    ]),
    ctx?.demo ? `Origen: demo personalizada de ${ctx.demo.nombre} (agendadental247.com${C.demoPath}?c=${ctx.demo.slug})` : `Origen: ${ctx?.oferta ? "agendadental247.com/mx/prueba" : C.origin}`,
  ].join("\n");

  const lead = {
    tipo: "llamada_creador",
    titulo,
    descripcion,
    nombre, clinica, whatsapp,
    inicio: slot?.inicio ?? null,
    fin: slot?.fin ?? null,
    zona_horaria: C.tz,
    zona_creador: C.call.tz,
    pais: C.id,
    duracion_minutos: CALL,
    conversacion: ctx?.history ?? [],
    conversacion_id: ctx?.id ?? null,
    demo: ctx?.demo?.slug ?? null,
    creado: now.toISOString(),
  };
  // only a call with a day and an hour is an event; "none suits me" goes to the webhook and the log
  const g = slot ? googleConfig(C) : null;
  let inCalendar = false;
  if (g) {
    try {
      inCalendar = await createEvent(g, lead);
    } catch (e) {
      console.error("[calendar]", C.id, e.message);
    }
  }
  console.log("[lead]", JSON.stringify({ pais: C.id, titulo, descripcion, inicio: lead.inicio, en_calendario: inCalendar }));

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
    ? { ok: true, estado: inCalendar || (!g && sent) ? C.text.llamada : C.text.anotada }
    : { ok: true, estado: C.text.otroHorario };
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

/** The same tools for Mexico (agendadental247.com/mx): the clinic's clock is Mexico City's, on the 12-hour clock, the
 *  money pesos, and the words Mexico's (a celular, agendar, un espacio). */
const TOOLS_MX = [
  {
    name: "consultar_agenda",
    description: "Revisa la agenda del consultorio (citas de 30 minutos, hora del centro de México) y devuelve el primer día con espacios disponibles a partir del día pedido, con dos horarios sugeridos para ofrecer. Si el día pedido está cerrado o lleno, lo dice en dia_pedido y devuelve el siguiente día con espacio. Úsala siempre antes de ofrecer horarios.",
    input_schema: {
      type: "object",
      properties: {
        fecha: { type: "string", description: "Día que pide el paciente, en formato AAAA-MM-DD (búscalo en los próximos días del mensaje de sistema). Omítela si no dijo día o si es urgente." },
        franja: { type: "string", enum: ["mañana", "tarde", "cualquiera"], description: "Si prefiere en la mañana, en la tarde o le da igual." },
        urgente: { type: "boolean", description: "true si es una urgencia: devuelve los primeros espacios de hoy o mañana." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "reservar_cita",
    description: "Agenda la cita del paciente en la agenda del consultorio. Úsala solo después de que el paciente confirmó nombre, celular, motivo, día y hora.",
    input_schema: {
      type: "object",
      properties: {
        paciente: { type: "string", description: "Nombre completo del paciente." },
        telefono: { type: "string", description: "Celular del paciente, como lo escribió." },
        motivo: { type: "string", description: "Lo que quiere o le molesta, con sus palabras, y el tratamiento para el que se agenda la cita." },
        paciente_nuevo: { type: "string", description: "Sí, No o No lo mencionó." },
        dolor_o_urgencia: { type: "string", description: "No, o una descripción breve: desde cuándo, si hay inflamación." },
        cita_para: { type: "string", description: "Él mismo, o nombre y edad de la otra persona y nombre de quien escribe." },
        comentarios: { type: "string", description: "Todo lo demás que le sirva al consultorio (miedo al dentista, seguro de gastos médicos, forma de pago, meses sin intereses, preferencia de horario) o Ninguno." },
        fecha: { type: "string", description: "Día elegido, AAAA-MM-DD." },
        hora: { type: "string", description: "Hora elegida, como te la dio consultar_agenda (por ejemplo 5:30 pm)." },
      },
      required: ["paciente", "telefono", "motivo", "fecha", "hora"],
      additionalProperties: false,
    },
  },
  {
    name: "calcular_perdidas",
    description: "Calcula cuántos pacientes pierde el consultorio al mes si solo 1 de cada 10 mensajes de WhatsApp se queda sin respuesta a tiempo (mensajes al día × 20 días hábiles ÷ 10) y cuánto dinero son al mes en pesos. Úsala siempre en lugar de hacer cuentas.",
    input_schema: {
      type: "object",
      properties: {
        mensajes_por_dia: { type: "number", description: "Cuántos mensajes de WhatsApp recibe el consultorio al día. De un rango, el número de en medio; de \"más de X\", X." },
        valor_paciente: { type: "number", description: "Cuánto le deja en promedio un paciente, en pesos. De un rango, el número de en medio; de \"más de X\", X. Omítelo si no lo dijo." },
      },
      required: ["mensajes_por_dia"],
      additionalProperties: false,
    },
  },
  {
    name: "horarios_llamada_creador",
    description: "Devuelve los horarios disponibles (hoy y los dos días siguientes, hora del centro de México) para la llamada de 15 minutos con el creador del sistema. Úsala en el Final de la demo antes de ofrecer horarios.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "reservar_llamada",
    description: "Agenda la llamada de 15 minutos con el creador del sistema y le pasa todos los datos del dueño del consultorio. Úsala cuando el dueño confirme. Sin fecha ni hora si ningún horario le queda bien.",
    input_schema: {
      type: "object",
      properties: {
        nombre: { type: "string", description: "Nombre del dueño o doctor para la llamada: el de la cita de la demo si dijo que se usa el mismo, o el que dio después." },
        clinica: { type: "string", description: "Nombre de su consultorio o clínica, solo si lo sabes (el de esta demo, o el que él dijo). Nunca se lo preguntes." },
        whatsapp: { type: "string", description: "Su número de WhatsApp, solo dígitos (con lada o prefijo si lo dio)." },
        fecha: { type: "string", description: "Día elegido, AAAA-MM-DD, de horarios_llamada_creador." },
        hora: { type: "string", description: "Hora elegida, como te la dio horarios_llamada_creador (por ejemplo 10:30 am)." },
        mensajes_al_dia: { type: "number", description: "Los mensajes de WhatsApp que recibe al día, si lo dijo." },
        valor_paciente: { type: "number", description: "Lo que le deja en promedio un paciente, en pesos, si lo dio." },
        no_contestan_a_todos: { type: "string", description: "¿Le pasa que no alcanzan a contestarles a todos a tiempo? Sí, No o vacío si no lo dijo." },
        quiere_recuperarlos: { type: "string", description: "Sí, No o vacío si no lo dijo." },
      },
      required: ["nombre", "whatsapp"],
      additionalProperties: false,
    },
  },
];

/** /mx/prueba, the page with the package: its end of the demo doesn't count lost patients. */
const TOOLS_OFERTA = TOOLS_MX.filter((t) => t.name !== "calcular_perdidas");

/** The tools for a country: "mx" or the site's. `oferta`: Mexico's page with the package (/mx/prueba). */
const toolsFor = (pais, oferta = false) => (pais !== "mx" ? TOOLS : oferta ? TOOLS_OFERTA : TOOLS_MX);

/** Runs one tool. Returns { result, isError }; never throws. ctx.country is "mx" or the site's. ctx.tz: the clock of
 *  a personalised demo's clinic, for its diary (a Mexican clinic in Cancún or Tijuana); the call with the creator
 *  keeps the country's rules and clock. */
async function runTool(name, input, ctx, now = new Date()) {
  try {
    const args = input && typeof input === "object" ? input : {};
    const C = countryOf(ctx?.country);
    const clinic = ctx?.tz ? { ...C, tz: ctx.tz } : C;
    const hours = ctx?.hours || C.hours;
    let result;
    if (name === "consultar_agenda") result = consultarAgenda(args, now, hours, clinic);
    else if (name === "reservar_cita") result = reservarCita(args, now, hours, clinic);
    else if (name === "calcular_perdidas") result = calcularPerdidas(args, C);
    else if (name === "horarios_llamada_creador") result = await horariosLlamada(now, C);
    else if (name === "reservar_llamada") result = await reservarLlamada(args, now, ctx);
    else return { result: { error: `herramienta desconocida: ${name}` }, isError: true };
    return { result, isError: Boolean(result && result.error) };
  } catch (e) {
    console.error("[tool]", name, e);
    return { result: { error: "la herramienta ha fallado" }, isError: true };
  }
}

module.exports = { googleToken, TOOLS, TOOLS_MX, toolsFor, runTool, madridContext, contextFor, COUNTRIES, _test: { consultarAgenda, reservarCita, calcularPerdidas, horariosLlamada, callDays, freeSlots, iso, wall, parseTime, countryOf } };
