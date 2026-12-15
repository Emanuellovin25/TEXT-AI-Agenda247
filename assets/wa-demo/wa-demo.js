/*
  AgendaDental24/7 · the WhatsApp demo (an iPhone with the chat of "Dental Sonrisa" open)
  ------------------------------------------------------------------------------------
  The visitor writes as a patient; Sofía answers.

  Who answers:
  - Sofía on Claude Haiku, through the site's /api/chat (ANTHROPIC_API_KEY in Vercel, see README.md). The page
    keeps the conversation and sends all of it with every message; the reply comes back in the same request,
    then shown as WhatsApp bubbles of 70 characters at most, one after another with "escribiendo…" in between
    ("escribiendo…" for 1 s per 5 characters of the bubble, so it reads like a person typing),
    with WhatsApp's sounds for a message sent and received.
  - Otherwise (no key set, or a preview with no /api), the built-in flow below: the same steps as Sofía's
    voice agent, written for WhatsApp, with the demo clinic's prices. The choice is made on the first message
    and kept for the whole conversation.

  A personalised demo (/demo?c=<slug>, see api/_demos.js): the chat is a real clinic's, its name (and its picture)
  in the header, and Sofía answers with that clinic's data. The page asks /api/chat for the name before it shows the
  phone; without it (an unknown slug, no key) it is the usual "Dental Sonrisa". Elements with data-wa-clinic get the name.
  A Mexican clinic's demo is /mx/demo?c=<slug>: opened on the other country's page, the page goes to its own.

  The conversation lives only in the open page: a reload, opening the page again or coming back to it starts
  a new chat. "Empezar de nuevo" (under the phone, and ↻ in the chat's header) starts one at any time.
  Full screen: the chat as big as the visitor's device allows. On a phone (or a phone on its side) it takes the whole
  screen like WhatsApp itself, with the phone's own status bar; ‹ or the browser's Back leaves it. Anything wider:
  the phone grows to the height of the window over the dimmed page; Esc, ✕, Back or a click beside it leaves. It
  opens from the page's "#demo" links ("Prueba la demo") and on a phone from a tap on the chat.
  Mount: any element with data-wa-demo (one per page).

  Mexico (agendadental247.com/mx): data-wa-demo="mx". The page sends pais "mx" with every message and Sofía answers as
  the Mexico City clinic's receptionist (api/_prompt-mx.js); the opening, the examples in the field and the times are
  Mexico's, and there is no built-in flow (it only knows Spain's prices): without /api/chat it says so.

  Mexico's page with the package (/mx/prueba): data-wa-oferta="#id", the part of the page with the package. The page sends
  oferta with every message; Sofía knows the price and ends asking "una llamada o contratar", and the server says which
  buttons go under her last bubble (OFFER_CTA). "Contratar ahora" opens AGENDA_CONFIG.stripeMx, or WhatsApp while it is empty.
*/
(function () {
  "use strict";
  const CFG = window.AGENDA_CONFIG || {};
  let CLINIC = CFG.demoClinic || "Dental Sonrisa";
  let AVATAR = "";  // a personalised demo: the clinic's own picture (https), else our logo
  let DEMO = null;  // a personalised demo: the clinic's slug, sent with every message
  const mountEl = document.querySelector("[data-wa-demo]");
  const MX = Boolean(mountEl && mountEl.getAttribute("data-wa-demo") === "mx"); // agendadental247.com/mx
  const OFFER = MX ? mountEl.getAttribute("data-wa-oferta") : null; // /mx/prueba
  const SPEED_HINT = OFFER ? "Escríbale y mida cuánto tarda" : "Escríbele y mide cuánto tarda"; // /mx/prueba speaks with usted
  // The opening: Sofía writes first, two bubbles, once the phone is in view, so the chat never opens empty and the
  // visitor sees at once that they are to write. The same message, word for word, is INTROS in api/chat.js, which takes
  // it without a signature: change it in both.
  const INTRO = [
    MX
      ? { role: "assistant", text: "Hola, le atiende Sofía 👋\n\nEscríbame como si fuera un paciente real que le escribe a su consultorio" }
      : { role: "assistant", text: "Hola, le atiende Sofía 👋\n\nEscríbame como si fuera un paciente real que contacta con su clínica" },
  ];
  const API = "/api/chat";
  const OLD_STORE = "agenda247-wa-demo-v2"; // where earlier versions kept the chat: emptied on load
  const WAIT_MS = 45000; // no reply from /api/chat after this long: give up on that request
  const MAX_CHARS = 70;             // visible characters per bubble (the *bold* marks don't count)
  const MS_PER_CHAR = 200;          // "escribiendo…" lasts 1 s per 5 characters: 25 → 5 s, 50 → 10 s
  const MIN_TYPING = 1000;          // and at least this long, for a "Sí" or a "Vale" (ms)
  const RESUME_MS = 1500;           // the visitor emptied the field: Sofía goes on writing after this long

  /* ------------------------------------------------------------ helpers */
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hhmm = (mins) => `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
  const euros = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trim() + "…" : s);
  // the bubbles' time, the visitor's own: Mexico's WhatsApp writes it on the 12-hour clock ("5:42 p.m.")
  const timeNow = () => MX
    ? new Date().toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", hour12: true })
    : new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", hour12: false });
  const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const waLink = (text) => {
    const num = String(CFG.whatsapp || "34663291101").replace(/\D/g, "");
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  };
  // WhatsApp formatting: line breaks, links. No bold: a *word* in asterisks shows plain, without them
  const rich = (text) =>
    esc(text)
      .replace(/\*([^*\n]+)\*/g, "$1")
      .replace(/\bhttps?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);


  /* ------------------------------------------------------------ short WhatsApp messages */
  // Sofía writes short messages, one sentence each, 70 characters at most. The page sends every sentence
  // as a bubble of its own, and cuts one still too long the way a person would: after a comma or before
  // "y", "o", "¿"…,
  // never after "a", "de", "la"… and never leaving a few words on their own. *Bold* stays bold.
  const vis = (s) => s.replace(/\*/g, "").length;
  const KEEP = ""; // stands for a space inside *bold* while cutting
  const EMOJI = /^\p{Extended_Pictographic}/u;
  const WEAK_END = /^(a|al|de|del|el|la|las|los|lo|un|una|unos|unas|en|con|por|para|sin|su|sus|mi|mis|tu|y|o|e|u|que|se|le|les|me|te|nos|no|muy|más|cada)$/i;
  const GOOD_START = /^(o|y|e|u|pero|porque|aunque|si|ni|pues|cuando|como|además)$/i;
  const SOFT_START = /^(para|con|sin|por|desde|hasta|en|a|de|que)$/i;
  // what a cut between words[j - 1] and words[j] costs (less is better)
  function breakCost(words, j) {
    const next = words[j];
    let last = words[j - 1];
    if (/^[€%]/.test(next) || EMOJI.test(next)) return 1000;   // "200 | €", "demo! | 🎉"
    if (EMOJI.test(last) && j > 1) last = words[j - 2];         // "demo! 🎉 | Le…" ends a sentence
    if (/[.!?…]\*?$/.test(last)) return -400;
    let cost = WEAK_END.test(last) ? 400 : 0;
    if (/[,;:]\*?$/.test(last)) cost -= 150;
    if (/^\*?[¿¡]/.test(next) || GOOD_START.test(next)) cost -= 250;
    else if (SOFT_START.test(next)) cost -= 50;
    return cost;
  }
  // as few messages as possible, of even length, cut where it costs least
  function wrapWords(s, max) {
    const words = s.split(/\s+/).filter(Boolean);
    if (vis(words.join(" ")) <= max) return [words.join(" ")];
    const n = words.length, k = 30 / max;
    const best = new Array(n + 1).fill(Infinity), cut = new Array(n + 1);
    best[n] = 0;
    for (let i = n - 1; i >= 0; i--) {
      for (let j = i + 1; j <= n; j++) {
        const len = vis(words.slice(i, j).join(" "));
        if (len > max && j > i + 1) break;
        const cost = 600 + (Math.max(0, max - len) * k) ** 2 + (j < n ? breakCost(words, j) : 0) + best[j];
        if (cost < best[i]) { best[i] = cost; cut[i] = j; }
      }
    }
    const lines = [];
    for (let i = 0; i < n; i = cut[i]) lines.push(words.slice(i, cut[i]).join(" "));
    return lines;
  }
  // a line → its sentences ("…de la demo! 🎉" keeps its emoji; "Dr. Pérez" or "… y luego" are not an end)
  const ABBR = /(^|\s)(dr|dra|sr|sra|srta|dña|d|aprox|etc|tel|pág|núm|av|avda)\.$/i;
  function sentences(line) {
    return line
      .replace(/([.!?…]\*?(?:\s*\p{Extended_Pictographic}\uFE0F?)*)(\s+|$)/gu, (m, end, gap, at, all) => {
        const next = all.charAt(at + m.length);
        if (!gap) return m; // the end of the line
        if (/^[a-záéíóúñü]/.test(next)) return m;
        if (/\.\*?$/.test(end) && ABBR.test(all.slice(0, at + end.length).replace(/\*$/, ""))) return m;
        return end + "\n";
      })
      .split("\n");
  }
  // each sentence goes as a message of its own, like a person sends them; one longer than a message is cut
  function shortMessages(text, max = MAX_CHARS) {
    const out = [];
    const add = (t) => { t = t.replace(/[\s,;]+$/, "").trim(); if (t) out.push(t.split(KEEP).join(" ")); };
    for (const raw of String(text).replace(/\s*\|\s*/g, "\n").split(/\n+/)) {
      const line = raw.trim();
      if (!line) continue;
      // *bold* is kept whole (a bold longer than one message becomes several, each of them bold)
      const kept = line.replace(/\*([^*\n]+)\*/g, (m, inner) =>
        wrapWords(inner, max).map((part) => `*${part.split(" ").join(KEEP)}*`).join(" ")
      );
      for (const sentence of sentences(kept)) {
        if (vis(sentence) <= max) add(sentence); else wrapWords(sentence, max).forEach(add);
      }
    }
    return out;
  }

  /* ------------------------------------------------------------ the built-in flow (Sofía, by WhatsApp) */
  // The demo clinic: the same data as Sofía's voice agent ("Clínica Dental" in Madrid), here as "Dental Sonrisa".
  const KB = [
    { k: /juicio/, name: "muela del juicio", a: "La extracción de una muela del juicio está desde 150 €." },
    { k: /invisible|alineador|invisalign/, name: "ortodoncia invisible", a: "Los alineadores invisibles están desde 3.000 € y se pueden pagar en cuotas mensuales." },
    { k: /bracket|ortodon|aparato/, name: "ortodoncia", a: "La ortodoncia con brackets metálicos está desde 1.800 € el tratamiento, con cuotas desde 60 € al mes. Con alineadores invisibles, desde 3.000 €." },
    { k: /limpieza|sarro/, name: "limpieza", a: "La limpieza dental está desde 50 €, y este mes los pacientes nuevos la tienen por 35 €." },
    { k: /blanque/, name: "blanqueamiento", a: "El blanqueamiento en clínica está desde 250 €, y si se hace también la limpieza tiene un 10 % de descuento." },
    { k: /implante/, name: "implante", a: "Un implante con su corona está desde 1.200 €, y se puede financiar sin intereses hasta en 12 meses." },
    { k: /empaste|caries/, name: "empaste", a: "Un empaste del color del diente está desde 60 €." },
    { k: /endodoncia|nervio|matar el/, name: "endodoncia", a: "La endodoncia está desde 200 €." },
    { k: /extrac|sacar (una|un|la|el)/, name: "extracción", a: "Una extracción simple está desde 60 €." },
    { k: /carilla/, name: "carillas", a: "Las carillas de porcelana están desde 350 € por diente." },
    { k: /corona|funda/, name: "corona", a: "Una corona de zirconio está desde 450 €." },
    { k: /ferula|bruxismo|rechin|apret/, name: "férula de descarga", a: "La férula de descarga está desde 180 €." },
    { k: /revision|primera visita|valoracion|chequeo|presupuesto/, name: "primera visita", a: "La primera visita es gratuita: unos 30 minutos con revisión completa, radiografía digital y presupuesto por escrito, sin compromiso." },
  ];
  const INFO = [
    { k: /donde|direccion|ubicad|como llego|metro|parking|aparcar|calle/, a: "Estamos en la calle de Alcalá 234, 1.º B, en Madrid, a dos minutos del metro de Manuel Becerra. Hay un parking público en la misma calle." },
    { k: /horario|abris|abiert|cerrais|a que hora|que horas|sabado|domingo|mediodia/, a: "Abrimos de lunes a viernes de 9:00 a 21:00, sin cerrar a mediodía, y los sábados de 10:00 a 14:00. Los domingos está cerrado." },
    { k: /pagar|pago|tarjeta|bizum|financ|plazos|cuotas|efectivo/, a: "Se puede pagar en efectivo, con tarjeta, Bizum o transferencia, y los tratamientos de más de 600 € se pueden financiar sin intereses hasta en 12 meses." },
    { k: /mutua|seguro|sanitas|adeslas|dkv|asisa|aseguradora/, a: "No tenemos concierto con mutuas, pero le damos factura e informe para que pida el reembolso a su seguro." },
    { k: /nino|nina|hijo|hija|pequeno|crio/, a: "Sí, atendemos a niños desde los tres años, con odontopediatra." },
    { k: /miedo|nervios|panico|fobia/, a: "Es muy normal, no se preocupe. Aquí le explican todo con calma, y para pacientes nerviosos hay sedación consciente." },
    { k: /factura/, a: "Sí, le hacemos factura con su nombre, DNI o NIE y dirección." },
  ];
  const PAIN = /duele|dolor|molest|roto|rota|partid|flemon|hinchad|inflamad|sangr|urgen|se me ha caido|se me cayo|se ha caido/;
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const DIAS_N = DIAS.map(norm);
  const UNITS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 };

  const yes = (n) => /\b(si|vale|claro|ok|okay|perfecto|correcto|de acuerdo|genial|venga|por supuesto|dale|exacto|eso es|me interesa|me gustaria|quiero|me parece bien|bien)\b/.test(n);
  const no = (n) => /^(no|nop|nope|mejor no|ahora no|todavia no)\b|no siempre|a veces|casi nunca|depende|no tanto|no me interesa|\bno\b/.test(n);
  const greeting = (n) => /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|holi|saludos)\b/.test(n);
  const bye = (n) => /\b(gracias|adios|hasta luego|nada mas|ya esta|ya os llamo|ya llamare|ya escribire)\b/.test(n);
  const wantsCita = (n) => /\b(cita|hueco|reserv|pedir hora|quiero ir|cuando podeis|cuando puedo|agenda|atenderme|verme)/.test(n);
  const isQuestion = (n, raw) => /\?/.test(raw) || /\b(cuanto|precio|cuesta|donde|horario|a que hora|aceptais|admitis|teneis|se puede|puedo|haceis)\b/.test(n);
  const match = (list, n) => list.find((x) => x.k.test(n)) || null;

  // the numbers in an answer ("unas cinco", "entre 3 y 5", "1.500 €", "dos mil quinientos")
  function numbers(raw) {
    const t = norm(raw).replace(/(\d)\.(\d{3})\b/g, "$1$2").replace(/(\d),(\d+)/g, "$1.$2");
    const out = [];
    let cur = null, last = 0;
    const flush = () => { if (cur != null) out.push(cur); cur = null; last = 0; };
    for (const tok of t.split(/[^a-z0-9.]+/)) {
      if (!tok) continue;
      if (/^\d+(\.\d+)?k$/.test(tok)) { flush(); out.push(parseFloat(tok) * 1000); continue; }
      if (/^\d+(\.\d+)?$/.test(tok)) { flush(); out.push(parseFloat(tok)); continue; }
      if (tok === "mil") { cur = (cur ?? 1) * 1000; last = 1000; continue; }
      if (tok === "y") { if (!(cur != null && last >= 20 && last < 100)) flush(); continue; }
      const v = UNITS[tok];
      if (v != null) { if (cur != null && v < last) { cur += v; last = v; } else { flush(); cur = v; last = v; } continue; }
      if (tok === "par" && cur === 1) { cur = 2; last = 2; continue; }
      flush();
    }
    flush();
    return out;
  }
  const perDay = (raw) => { const n = numbers(raw).filter((x) => x > 0 && x < 500); return n.length ? (n.length > 1 ? (n[0] + n[1]) / 2 : n[0]) : null; };
  const patientValue = (raw) => {
    const n = numbers(raw).filter((x) => x >= 10);
    if (!n.length) return null;
    return n.length > 1 && /entre|\bo\b|-|\ba\b/.test(norm(raw)) ? (n[0] + n[1]) / 2 : Math.max(...n);
  };

  // the clinic's day and time are Madrid's
  function madridNow() {
    const p = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" })
      .formatToParts(new Date()).forEach((x) => { p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day, mins: +p.hour * 60 + +p.minute, wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
  }
  function dayAt(off) {
    const n = madridNow();
    const dt = new Date(Date.UTC(n.y, n.m - 1, n.d + off));
    return { off, wd: dt.getUTCDay(), d: dt.getUTCDate() };
  }
  // the demo diary: L–V 9:00–21:00, S 10:00–14:00, closed on Sunday
  const TIMES = {
    wk: { m: [600, 690, 750], t: [1020, 1110, 1170], any: [600, 1020], urg: [570, 630, 690, 750, 810, 960, 1020, 1080, 1140, 1200] },
    sat: { m: [630, 720, 780], t: [], any: [630, 720], urg: [600, 660, 720, 780] },
  };
  function findSlots(off, pref, urgent) {
    const now = madridNow();
    for (let o = off; o < off + 14; o++) {
      const day = dayAt(o);
      if (day.wd === 0) continue;
      const set = day.wd === 6 ? TIMES.sat : TIMES.wk;
      let list = urgent ? set.urg : pref && set[pref].length ? set[pref] : set.any;
      if (o === 0) list = list.filter((t) => t >= now.mins + 60);
      if (list.length >= 2) return list.slice(0, 2).map((t) => ({ off: o, wd: day.wd, d: day.d, t }));
    }
    return [];
  }
  const dayLabel = (s) => (s.off === 0 ? "hoy" : s.off === 1 ? "mañana" : `el ${DIAS[s.wd]} ${s.d}`);
  const slotText = (s) => `${dayLabel(s)} a las ${hhmm(s.t)}`;
  const slotLine = ([a, b]) =>
    a.off === b.off ? `Tengo ${dayLabel(a)} a las ${hhmm(a.t)} o a las ${hhmm(b.t)}, ¿cuál le viene mejor?` : `Tengo ${slotText(a)} o ${slotText(b)}, ¿cuál le viene mejor?`;
  function parseWhen(n) {
    const pref = /tarde/.test(n) ? "t" : /(por|de|a) la manana|temprano|primera hora/.test(n) ? "m" : null;
    const s = n.replace(/(por|de|a) la manana|la manana/g, " ");
    let off = null;
    if (/pasado manana/.test(s)) off = 2;
    else if (/\bmanana\b/.test(s)) off = 1;
    else if (/\bhoy\b|esta tarde|cuanto antes|lo antes posible|ya mismo/.test(s)) off = 0;
    else {
      const i = DIAS_N.findIndex((d) => new RegExp(`\\b${d}\\b`).test(s));
      if (i >= 0) off = (i - madridNow().wd + 7) % 7 || 7;
      else if (/semana que viene|proxima semana/.test(s)) off = (8 - madridNow().wd) % 7 || 7;
    }
    return { pref, off, sunday: /domingo/.test(s), saturday: /sabado/.test(s) };
  }
  function choose(n, slots) {
    if (/segund|la otra|la ultima|la de la tarde|mas tarde|despues/.test(n)) return 1;
    if (/primer|la de la manana|antes/.test(n)) return 0;
    const hours = numbers(n).filter((x) => x >= 1 && x <= 23);
    for (const x of hours) {
      for (let i = 0; i < slots.length; i++) {
        const h = Math.floor(slots[i].t / 60);
        if (Math.floor(x) === h || Math.floor(x) === h - 12) return i;
      }
    }
    return hours.length ? -1 : 0; // an hour that isn't offered
  }
  function cleanName(raw) {
    let s = raw.replace(/^\s*(hola[,!. ]*)?(me llamo|soy|mi nombre es|el nombre es|es|a nombre de)\s+/i, "").replace(/[.!?¡¿,;:]+$/g, "").trim();
    if (s.length < 2 || s.length > 60 || /\d/.test(s)) return null;
    return s.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  }
  const painLabel = (n) => (/muela/.test(n) ? "dolor de muela" : /roto|rota|partid/.test(n) ? "diente roto" : /flemon|hinch|inflam/.test(n) ? "flemón" : "dolor dental");
  const INVITES = ["¿Quiere que le reserve un hueco?", "¿Qué día le vendría bien venir?", "Si quiere, le busco hueco ahora mismo."];

  // a phone number in a message (9 figures or more), written the Spanish way: 612 345 678
  function phoneIn(raw) {
    const m = String(raw).match(/\+?\d[\d\s.-]{7,}\d/);
    if (!m) return null;
    let d = m[0].replace(/\D/g, "");
    if (d.length < 9 || d.length > 15) return null;
    const cc = d.length === 11 && d.startsWith("34") ? "+34 " : "";
    if (cc) d = d.slice(2);
    return d.length === 9 ? `${cc}${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : (m[0].startsWith("+") ? "+" : "") + d;
  }

  function localBot(L, raw) {
    const n = norm(raw);
    const out = [];
    const say = (t) => out.push(t);
    const ask = (q) => { L.lastQ = q; out.push(q); return out; };
    const firstVisit = () => ask("¿Ya es paciente de la clínica o sería su primera visita?");
    const demoEnd = (prefix) => {
      if (prefix) say(prefix);
      L.phase = "owner"; L.step = "o_count";
      return ask("¡Enhorabuena, ha llegado al final de la demo! 🎉 Una pregunta sobre su clínica: ¿cuántos mensajes de WhatsApp recibe al día, más o menos?");
    };
    // name, phone, then everything confirmed in one message
    const confirmBooking = () => {
      L.step = "confirm";
      const what = L.urgent ? `urgencia por ${L.motive}` : L.nuevo ? `primera visita (${L.motive})` : L.motive;
      return ask(`Le confirmo: ${L.name}, ${what}. Teléfono: ${L.phone}. ${slotText(L.slot)}. ¿Es correcto?`);
    };
    const offerSlots = (off, pref) => {
      L.slots = findSlots(off ?? 0, pref, L.urgent);
      L.step = "pick";
      return ask(slotLine(L.slots));
    };

    /* ---- the owner's part: the end of the demo */
    if (L.phase === "owner") {
      const call = () => {
        L.step = "done";
        out.push({
          text: "Perfecto. Le propongo una llamada de 15 minutos con el creador del sistema, para ver cuándo podría empezar en su clínica. Escríbanos por WhatsApp y le damos hora:",
          cta: { label: "Reservar la llamada", href: waLink("Hola, he probado la demo de WhatsApp de Sofía y quiero la llamada de 15 minutos.") },
        });
        return out;
      };
      const noThanks = () => { L.step = "done"; say("Claro, sin compromiso. Debajo del teléfono tiene un botón para escribirnos por WhatsApp cuando quiera. ¡Que tenga un muy buen día!"); return out; };
      const MISS = "¿Le pasa que no llegan a contestar a todos a tiempo?";
      switch (L.step) {
        case "o_count": {
          // the WhatsApp messages a day, even a rough number; without one, asked again twice at most, with options
          // to pick from ("más" = the highest one offered), then on without it
          const c = perDay(raw) ?? (L.countTop && /\bmas\b/.test(n) ? L.countTop : null);
          if (c) { L.count = c; L.step = "o_value"; return ask("¿Y cuánto vale de media un paciente para usted, más o menos?"); }
          L.countTries = (L.countTries || 0) + 1;
          if (L.countTries === 1) { L.countTop = 20; return ask("Más o menos, en un día normal: ¿5, 10, 20 o más?"); }
          if (L.countTries === 2) { L.countTop = 20; return ask("Aunque sea a ojo: ¿menos de 10 al día o más de 20?"); }
          L.step = "o_miss";
          return ask(MISS);
        }
        case "o_value": {
          const v = patientValue(raw) ?? (L.valueTries && /\bmas\b/.test(n) ? 1000 : null);
          if (!v) {
            L.valueTries = (L.valueTries || 0) + 1;
            if (L.valueTries === 1) return ask("Más o menos, de media: ¿200 €, 500 €, 1.000 € o más?");
            if (L.valueTries === 2) return ask("Aunque sea a ojo: ¿un paciente le deja cerca de 200 € o de 1.000 €?");
          }
          L.value = v;
          L.step = "o_miss";
          return ask(MISS);
        }
        case "o_miss":
          // "no sé", "a veces", "alguno": yes, it happens. Not good news for them: no "Muy bien"
          if (/\b(no (lo )?se|a veces|alguno|alguna vez|puede ser|supongo|bastantes|muchos)\b/.test(n) || (yes(n) && !no(n))) {
            L.step = "o_want";
            if (!L.count) { say("Entiendo, con el día a día no da tiempo a todo."); return ask("¿Le gustaría recuperar esos pacientes?"); }
            // his own numbers, per month, with 1 message in 10 left without an answer in time (as api/_tools.js)
            const month = Math.max(1, Math.round((L.count * 20) / 10));
            say("Pongamos que solo 1 de cada 10 se queda sin respuesta a tiempo.");
            say(`Con ${String(L.count).replace(".", ",")} al día, unos ${month} pacientes al mes escriben a otra clínica.`);
            if (L.value) say(`A ${euros(L.value)} cada uno, son ${euros(month * L.value)} al mes.`);
            return ask("¿Le gustaría recuperarlos?");
          }
          if (no(n) || /nunca|siempre/.test(n)) { L.step = "o_want"; say("Muy bien."); return ask("¿Le gustaría tener a alguien que conteste al momento de noche y los domingos?"); }
          return ask(MISS);
        case "o_want":
          if (no(n)) return noThanks();
          if (yes(n)) return call();
          return ask(L.lastQ || "¿Le gustaría recuperarlos?");
        default:
          say("¡Gracias por probar la demo! Para empezar otra conversación, pulse el botón ↻ de arriba.");
          return out;
      }
    }

    /* ---- the patient's part */
    // the system itself, or a dentist asking: straight to the end of the demo
    if (/como funciona (esto|sofia|el sistema)|cuanto cuesta (esto|el sistema|este sistema|sofia)|para mi clinica|soy (dentista|odontologo|el dueno|la duena|doctor|doctora)/.test(n)) return demoEnd();
    if (/\b(robot|bot|ia|inteligencia artificial|chatgpt|maquina|automatico)\b|eres (una )?(persona|humana|real)/.test(n)) {
      say(`Soy la asistente virtual de ${CLINIC}, pero le ayudo encantada a pedir su cita.`);
      if (L.lastQ) out.push(L.lastQ); else ask("¿En qué le puedo ayudar?");
      return out;
    }
    const kb = match(KB, n), info = match(INFO, n), pain = PAIN.test(n);
    const midFlow = !["open", "invite", "motive"].includes(L.step);
    // a price or a doubt in the middle of booking: answer it and go back to the question
    if (midFlow && (kb || info) && isQuestion(n, raw)) {
      if (kb) say(kb.a);
      if (info) say(info.a);
      if (L.lastQ) out.push(L.lastQ);
      return out;
    }
    if (L.step !== "confirm" && !yes(n) && bye(n) && !L.slot) return demoEnd("Claro, sin compromiso.");

    switch (L.step) {
      case "open":
      case "invite": {
        if (pain) { L.motive = painLabel(n); L.step = "pain_since"; return ask("Siento mucho la molestia, un dolor de muelas es muy incómodo. ¿Desde cuándo le duele?"); }
        if (/pensar|pensare|pienso/.test(n)) { L.step = "invite"; return ask("Claro, sin compromiso. Si quiere le reservo un hueco ya y, si cambia algo, solo tiene que avisarnos. ¿Le parece?"); }
        if (/\bcaro\b|mucho dinero|no me lo puedo permitir/.test(n)) { L.step = "invite"; say(INFO[2].a); return ask("En la primera visita le dan el presupuesto sin compromiso. ¿Le reservo un hueco?"); }
        if (kb || info) {
          if (kb) { say(kb.a); L.motive = L.motive || kb.name; }
          if (info) say(info.a);
          // asked again right after an invitation: answer and don't invite twice in a row
          if (L.step === "invite") { L.step = "open"; return ask("¿Quiere saber algo más?"); }
          L.step = "invite";
          return ask(INVITES[(L.invites = (L.invites || 0) + 1) % INVITES.length]);
        }
        // "¿Qué día le vendría bien?" answered with a day: book it
        const when = L.step === "invite" ? parseWhen(n) : null;
        if (when && (when.off != null || when.pref)) {
          L.when = when;
          if (!L.motive) { L.step = "motive"; return ask("¡Claro! ¿Qué le gustaría tratarse?"); }
          L.step = "nuevo"; return firstVisit();
        }
        if (L.step === "invite" && yes(n)) {
          if (!L.motive) { L.step = "motive"; return ask("¡Claro! ¿Qué le gustaría tratarse?"); }
          L.step = "nuevo"; return firstVisit();
        }
        if (L.step === "invite" && no(n)) return demoEnd("Claro, sin compromiso.");
        if (wantsCita(n)) {
          if (L.motive) { L.step = "nuevo"; return firstVisit(); }
          L.step = "motive"; return ask("¡Claro! ¿Qué le gustaría tratarse?");
        }
        if (greeting(n)) return ask(L.met ? "¡Hola! ¿En qué le puedo ayudar?" : `¡Hola! Soy Sofía, de ${CLINIC}. ¿En qué le puedo ayudar?`);
        L.step = "motive";
        return ask("Le ayudo con citas, precios y dudas de la clínica. ¿Qué le gustaría tratarse?");
      }
      case "motive":
        if (pain) { L.motive = painLabel(n); L.step = "pain_since"; return ask("Siento mucho la molestia, un dolor de muelas es muy incómodo. ¿Desde cuándo le duele?"); }
        if (kb) { L.motive = kb.name; say(kb.a); } else L.motive = clip(raw.replace(/[.!?¿¡]+$/g, "").trim(), 60);
        L.step = "nuevo";
        return firstVisit();
      case "pain_since":
        L.since = raw;
        L.step = "pain_swell";
        return ask("¿Tiene algo de hinchazón?");
      case "pain_swell":
        L.urgent = (yes(n) && !/^no\b/.test(n)) || /mucho|fuerte|insoportable|no (me )?deja|horrible/.test(n + " " + norm(L.since || ""));
        say(L.urgent ? "Le doy prioridad para que le vean cuanto antes." : "De acuerdo.");
        L.step = "nuevo";
        return firstVisit();
      case "nuevo":
        L.nuevo = /primera|nuev|nunca/.test(n) || /^no\b/.test(n) || !(yes(n) || /ya soy|soy paciente|ya he ido|ya fui/.test(n));
        if (L.urgent) { say("Perfecto."); return offerSlots(0, null); }
        if (L.nuevo) say("Perfecto. La primera visita es gratuita: revisión completa, radiografía digital y presupuesto sin compromiso.");
        if (L.when) return offerSlots(L.when.off, L.when.pref);
        L.step = "when";
        return ask("¿Qué día le viene bien, y prefiere por la mañana o por la tarde?");
      case "when": {
        const w = parseWhen(n);
        if (w.sunday && w.off != null && dayAt(w.off).wd === 0) say("Los domingos la clínica está cerrada.");
        if (w.saturday && w.pref === "t") say("Los sábados solo abrimos por la mañana.");
        return offerSlots(w.off, w.pref);
      }
      case "pick": {
        const w = parseWhen(n);
        if (w.off != null) return offerSlots(w.off, w.pref);
        if (no(n) && !numbers(n).length) { L.step = "when"; return ask("Sin problema. ¿Qué otro día le viene bien?"); }
        const i = choose(n, L.slots);
        if (i < 0) return ask(`A esa hora no me queda hueco. ${slotLine(L.slots)}`);
        L.slot = L.slots[i];
        L.step = "name";
        return ask("Perfecto. ¿Me dice su nombre y apellidos?");
      }
      case "name": {
        const tel = phoneIn(raw);
        const name = (yes(n) || no(n)) && n.split(" ").length < 3 ? null : cleanName(raw.replace(/[+\d][\d\s.-]{7,}\d/g, " ").replace(/[,;.]?\s*(y\s+)?(mi|el)?\s*(m[oó]vil|tel[eé]fono|n[uú]mero|whatsapp|tlf)\b.*$/i, "")); // "vale", "no" are not names
        if (!name) return ask("¿Me dice su nombre y apellidos, por favor?");
        L.name = name;
        if (tel) L.phone = tel;
        if (L.phone) return confirmBooking();
        L.step = "phone";
        return ask("¿Me deja un teléfono de contacto?");
      }
      case "phone": {
        const tel = phoneIn(raw);
        if (!tel && !L.phoneAsked) { L.phoneAsked = true; return ask("¿Me lo escribe con las 9 cifras? Por ejemplo, 612 345 678."); }
        L.phone = tel || raw.trim().slice(0, 30);
        return confirmBooking();
      }
      case "confirm":
        if (no(n) && !/^si\b/.test(n)) { L.step = "fix"; return ask("¿Qué quiere cambiar, el nombre, el teléfono o el día y la hora?"); }
        if (yes(n) || bye(n)) { L.booked = true; return demoEnd("¡Perfecto, ya tiene su cita reservada! ✅"); }
        return ask("¿Es correcto?");
      case "fix": {
        const w = parseWhen(n);
        if (w.off != null) return offerSlots(w.off, w.pref);
        if (/dia|hora|fecha|otro|otra/.test(n)) { L.step = "when"; return ask("¿Qué día le viene mejor, y por la mañana o por la tarde?"); }
        if (phoneIn(raw)) { L.phone = phoneIn(raw); return confirmBooking(); }
        if (/telefono|numero|movil/.test(n)) { L.step = "phone"; L.phoneAsked = false; return ask("¿Cuál es el teléfono correcto?"); }
        if (/nombre/.test(n) && !cleanName(raw.replace(/.*nombre( es)?/i, ""))) { L.step = "name"; return ask("¿Cómo es su nombre y apellidos?"); }
        L.step = "name";
        return localBot(L, raw.replace(/^.*nombre( es)?\s*/i, ""));
      }
      default:
        L.step = "open";
        return ask("¿En qué le puedo ayudar?");
    }
  }

  /* ------------------------------------------------------------ the phone */
  const ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4.5 7.5 12l7.5 7.5"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="m15.5 10.5 6-3.5v10l-6-3.5z"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    send: '<svg class="ic-send" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.4 20.2 21 12 4.4 3.8 4.4 10.2 15.5 12 4.4 13.8z"/></svg>',
    mic: '<svg class="ic-mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ticks: '<svg viewBox="0 0 16 11" fill="currentColor" aria-hidden="true"><path d="M11.07.65 4.5 7.6 1.65 4.7.5 5.85l4 4.05 7.72-8.1zM14.85.65 8.3 7.6l-.75-.76-1.15 1.17 1.9 1.94 7.72-8.13z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5a9.46 9.46 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.41 9.41 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.33 11.33 0 0 0 12.05.63C5.77.63.66 5.74.66 12.02c0 2.01.52 3.97 1.52 5.69L.57 23.6l6.04-1.58a11.36 11.36 0 0 0 5.43 1.38c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05z"/></svg>',
  };

  function template() {
    return `
<div class="wa-phone">
  <i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="r1"></i>
  <div class="wa-screen">
    <div class="wa-top">
      <div class="wa-status" aria-hidden="true">
        <span class="clock"></span><span class="wa-island"></span>
        <span class="wa-sys">
          <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
          <svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 8.9a3.4 3.4 0 0 1 4.8 0zM3.4 6.6a6.5 6.5 0 0 1 9.2 0l-1.4 1.5a4.5 4.5 0 0 0-6.4 0zM1 4.2a10 10 0 0 1 14 0l-1.4 1.5a8 8 0 0 0-11.2 0z"/></svg>
          <span class="wa-batt"><span></span></span>
        </span>
      </div>
      <div class="wa-head">
        <button class="wa-back" type="button" aria-label="Volver a la página" aria-hidden="true" tabindex="-1">${ICON.back}</button>
        <span class="wa-av">${AVATAR ? `<img src="${esc(AVATAR)}" alt="" width="218" height="192" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='/assets/img/logo.webp'">` : `<img src="/assets/img/logo.webp" alt="" width="218" height="192" decoding="async">`}</span>
        <span class="wa-who"><span class="wa-name">${esc(CLINIC)}</span><span class="wa-presence">en línea</span></span>
        <span class="wa-icons"><span aria-hidden="true">${ICON.call}</span><button class="wa-reset" type="button" title="Empezar de nuevo" aria-label="Empezar de nuevo" disabled>${ICON.reset}</button></span>
      </div>
    </div>
    <div class="wa-body" role="log" aria-live="polite" aria-label="Conversación de WhatsApp con ${esc(CLINIC)}">
      <div class="wa-day">Hoy</div>
    </div>
    <form class="wa-bar" autocomplete="off">
      ${ICON.plus}
      <label class="wa-field"><input type="text" name="m" maxlength="500" enterkeyhint="send" placeholder="Mensaje" aria-label="${OFFER ? "Escriba" : "Escribe"} un mensaje a ${esc(CLINIC)}"></label>
      <button class="wa-send" type="submit" aria-label="Enviar" disabled>${ICON.send}${ICON.mic}</button>
    </form>
    <span class="wa-home" aria-hidden="true"></span>
  </div>
</div>
<div class="wa-under">
  <span class="wa-speed" aria-live="polite">${SPEED_HINT}</span>
  <button class="wa-again" type="button" hidden>${ICON.reset}Empezar de nuevo</button>
</div>`;
  }

  function mount(root) {
    root.innerHTML = template();
    const $ = (s) => root.querySelector(s);
    const screen = $(".wa-screen"), body = $(".wa-body"), form = $(".wa-bar"), input = $("input"), sendBtn = $(".wa-send");
    const presence = $(".wa-presence"), speed = $(".wa-speed"), restart = $(".wa-reset"), again = $(".wa-again");
    const baseline = body.innerHTML;

    const clock = $(".clock"); // kept: in full screen the phone is out of root (see below)
    const tick = () => { clock.textContent = MX ? timeNow().replace(/\s*[ap]\.?\s*m\.?$/i, "") : timeNow(); }; // an iPhone's bar has no a.m./p.m.
    tick(); setInterval(tick, 15000);

    try { sessionStorage.removeItem(OLD_STORE); } catch {}
    let S = fresh();
    let typingEl = null, typingSince = 0, sentAt = 0, lastSent = 0, busy = false;
    // held: the visitor is writing (there is text in the field). Sofía stops writing and waits: no
    // "escribiendo…", no new bubble, until they send it (or empty the field).
    let held = false, resumeT = 0, holdWaiters = [], releaseWaiters = [];

    // hist: the conversation as Claude sees it ({ role, text, note }), as the server signed it; sig: that
    // signature; pending: what the visitor wrote while Sofía was still answering (sent with the next request);
    // queue: Sofía's bubbles not shown yet ({ text, cta, of }: `of` is the reply they belong to)
    function fresh() {
      return { id: newId(), mode: null, msgs: [], hist: [], sig: "", pending: [], queue: [], local: { step: "open", phase: "patient" }, speed: null };
    }

    function bubble(m, animate) {
      const prev = body.lastElementChild;
      const el = document.createElement("div");
      el.className = `wa-msg wa-msg--${m.who}`;
      if (!prev || !prev.classList.contains(`wa-msg--${m.who}`)) el.classList.add("is-first");
      if (m.who === "out" && m.read) el.classList.add("is-read");
      if (!animate) el.style.animation = "none";
      el.innerHTML = `${rich(m.text)}<span class="wa-meta">${esc(m.at)}${m.who === "out" ? ICON.ticks : ""}</span>`;
      // the buttons under a bubble: a link that opens, words the visitor sends with a tap (say), or a part of the page (to)
      for (const c of [].concat(m.cta || [])) {
        el.insertAdjacentHTML("beforeend", c.href
          ? `<a class="wa-cta" href="${esc(c.href)}" target="_blank" rel="noopener">${c.plain ? "" : ICON.wa}${esc(c.label)}</a>`
          : `<button class="wa-cta" type="button">${esc(c.label)}</button>`);
        if (!c.href) el.lastElementChild.addEventListener("click", (e) => {
          if (c.to) return goTo(c.to);
          e.currentTarget.disabled = true;
          send(c.say);
        });
      }
      body.insertBefore(el, typingEl);
      body.scrollTop = body.scrollHeight;
      return el;
    }
    function render() {
      body.innerHTML = baseline;
      typingEl = null;
      S.msgs.forEach((m) => bubble(m, false));
      canRestart(S.msgs.length > 0);
      showSpeed(false);
    }
    // both "start again" buttons: there is something to start again only once a message is in the chat
    function canRestart(on) { restart.disabled = !on; again.hidden = !on; }
    function push(m, quiet) { S.msgs.push(m); if (!quiet) canRestart(true); return bubble(m, true); }
    function markRead() {
      S.msgs.forEach((m) => { if (m.who === "out") m.read = true; });
      body.querySelectorAll(".wa-msg--out").forEach((el) => el.classList.add("is-read"));
    }
    function typing(on) {
      if (held) on = false; // the visitor is writing: Sofía waits
      if (on && !typingEl) {
        typingEl = document.createElement("div");
        typingEl.className = "wa-msg wa-msg--in wa-msg--typing";
        if (!body.lastElementChild?.classList.contains("wa-msg--in")) typingEl.classList.add("is-first");
        typingEl.setAttribute("aria-label", "Sofía está escribiendo");
        typingEl.innerHTML = "<i></i><i></i><i></i>";
        body.appendChild(typingEl);
        typingSince = Date.now();
        body.scrollTop = body.scrollHeight;
      } else if (!on && typingEl) { typingEl.remove(); typingEl = null; }
      if (on) screen.dataset.typing = ""; else delete screen.dataset.typing;
      presence.textContent = on ? "escribiendo…" : "en línea";
    }
    function showSpeed(fresh) {
      if (S.speed == null) { speed.textContent = SPEED_HINT; return; }
      const s = S.speed, txt = s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
      speed.innerHTML = `Sofía ha contestado en <b>${txt}</b>`;
      if (fresh) { speed.classList.remove("is-live"); void speed.offsetWidth; speed.classList.add("is-live"); }
    }
    function arrived() {
      if (!sentAt) return;
      S.speed = Math.max(1, Math.round((Date.now() - sentAt) / 1000));
      sentAt = 0;
      showSpeed(true);
    }
    // The visitor writing: Sofía stops at once ("escribiendo…" goes), and waits. When the field is empty again
    // for RESUME_MS she goes on; when they send it, she answers that (see cutReply).
    function setHeld(on) {
      clearTimeout(resumeT);
      if (on === held) return;
      held = on;
      (on ? holdWaiters : releaseWaiters).splice(0).forEach((wake) => wake());
      if (on) typing(false);
      else if (busy) typing(true); // her reply is still on its way: she writes again
    }
    const whenHeld = () => new Promise((wake) => (held ? wake() : holdWaiters.push(wake)));
    const whenFree = () => new Promise((wake) => (held ? releaseWaiters.push(wake) : wake()));
    const sleep = (ms) => new Promise((wake) => setTimeout(wake, ms));

    // Sofía's bubbles one after another, with "escribiendo…" before each for as long as typing it would take:
    // 1 s per 5 characters, counted from when "escribiendo…" appeared (for the first bubble of a reply, that
    // was while the reply was on its way). They wait in S.queue. If the visitor starts writing, she stops,
    // and that bubble starts again from nothing once she goes on.
    const typingTime = (text) => Math.max(MIN_TYPING, vis(text) * MS_PER_CHAR);
    let draining = false, cuts = 0;
    function show(list, entry) {
      const of = entry ? { entry, shown: [] } : null; // a reply of Sofía on Claude: which bubbles were seen
      S.queue.push(...list.map((m) => ({ ...m, of })));
      drain();
    }
    async function drain() {
      if (draining) return;
      draining = true;
      const conv = S.id;
      while (S.id === conv && S.queue.length) {
        if (held) { typing(false); await whenFree(); continue; }
        typing(true);
        const cut = cuts;
        const wait = Math.max(0, typingSince + typingTime(S.queue[0].text) - Date.now());
        const woke = await Promise.race([sleep(wait).then(() => "time"), whenHeld().then(() => "held")]);
        // "Empezar de nuevo", the visitor writing, or the rest of the reply dropped: look again
        if (woke !== "time" || S.id !== conv || cut !== cuts || !S.queue.length) continue;
        typing(false);
        arrived();
        const m = S.queue.shift();
        m.of?.shown.push(m.text);
        push({ who: "in", text: m.text, cta: m.cta, at: timeNow() });
        sound("in");
        if (busy || S.queue.length) typing(true); // more is on its way
      }
      if (S.id === conv) draining = false;
    }
    // The visitor sent a message before Sofía had shown all of her reply: the bubbles still to come are
    // dropped, and the reply is, from now on, only what the visitor saw (sent as `seen`, see api/chat.js).
    // She answers the new message instead, as a person reading it would.
    function cutReply() {
      if (!S.queue.length) return;
      for (const m of S.queue) if (m.of) m.of.entry.seen = m.of.shown.join("\n");
      S.queue.length = 0;
      cuts++;
      typing(false);
    }

    // WhatsApp's two sounds, made here (no audio files): a soft "pop" for a message sent, a higher two-note
    // one for a message received. Browsers only allow sound after a click or a key, so the first message the
    // visitor sends turns it on.
    let audio = null;
    function unlockSound() {
      try {
        audio ??= new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === "suspended") audio.resume();
      } catch { audio = null; }
    }
    function sound(kind) {
      if (!audio || audio.state !== "running") return;
      const notes = kind === "out" ? [[520, 0, 0.09]] : [[880, 0, 0.09], [1320, 0.08, 0.14]]; // [Hz, start, length]
      const t0 = audio.currentTime;
      for (const [hz, at, len] of notes) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(hz, t0 + at);
        if (kind === "out") osc.frequency.exponentialRampToValueAtTime(hz * 1.6, t0 + at + len);
        gain.gain.setValueAtTime(0.0001, t0 + at);
        gain.gain.exponentialRampToValueAtTime(kind === "out" ? 0.12 : 0.16, t0 + at + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
        osc.connect(gain).connect(audio.destination);
        osc.start(t0 + at);
        osc.stop(t0 + at + len + 0.02);
      }
    }
    // a reply → bubbles of 70 characters at most; the button, if any, goes on the last one
    const bubbles = (text, cta) => {
      const parts = shortMessages(text);
      return parts.map((t, i) => ({ text: t, cta: cta && i === parts.length - 1 ? cta : undefined }));
    };
    function error(text) {
      typing(false);
      const el = document.createElement("div");
      el.className = "wa-msg wa-msg--err";
      el.textContent = text;
      body.insertBefore(el, typingEl);
      body.scrollTop = body.scrollHeight;
    }

    /* Sofía on Claude: /api/chat answers in the same request */
    const CALL_CTA = MX
      ? { label: "Escribirnos por WhatsApp", href: waLink("Hola, acabo de agendar la llamada de 15 minutos en la demo de WhatsApp de Sofía (México).") }
      : { label: "Escribirnos por WhatsApp", href: waLink("Hola, acabo de reservar la llamada de 15 minutos en la demo de WhatsApp de Sofía.") };

    // /mx/prueba: the buttons the server asks for (api/chat.js, botones)
    const BUY = CFG.stripeMx
      ? { label: "Contratar ahora", href: CFG.stripeMx, plain: true }
      : { label: "Contratar ahora", href: waLink("Hola, quiero contratar AgendaDental24/7 para mi consultorio: $2,490 MXN al mes.") };
    const OFFER_CTA = {
      final: [{ label: "Quiero una llamada", say: "Prefiero una llamada" }, BUY, { label: "Ver todo lo que recibo", to: OFFER }],
      contratar: BUY,
      contacto: { label: "Escribirle por WhatsApp", href: waLink("Hola, probé la demo de Sofía y tengo una pregunta sobre AgendaDental24/7 para mi consultorio (México).") },
    };

    async function ask() {
      const conv = S.id;
      busy = true;
      S.hist.push(...S.pending.splice(0).map((text) => ({ role: "user", text })));
      const readT = setTimeout(() => { if (S.id === conv) markRead(); }, 600);
      const typeT = setTimeout(() => { if (S.id === conv) typing(true); }, 1100);
      let r = null, j = {};
      try {
        r = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: S.id, messages: S.hist, sig: S.sig, ...(DEMO ? { c: DEMO } : {}), ...(MX ? { pais: "mx" } : {}), ...(OFFER ? { oferta: true } : {}) }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(WAIT_MS) : undefined,
        });
        j = await r.json().catch(() => ({}));
      } catch {}
      clearTimeout(readT); clearTimeout(typeT);
      if (S.id !== conv) return; // "Empezar de nuevo" while it was on its way (busy is the new chat's now)
      busy = false;

      if (r && r.ok && j.ok && typeof j.text === "string") {
        S.mode = "ai";
        if (Array.isArray(j.hist)) S.hist = j.hist;
        else S.hist.push(j.note ? { role: "assistant", text: j.text, note: j.note } : { role: "assistant", text: j.text });
        const entry = S.hist.at(-1);
        S.sig = j.sig || "";
        markRead();
        if (S.pending.length) {
          // the visitor sent another message while this reply was on its way: they saw none of it, and
          // Sofía answers everything they wrote, timed from their last message
          entry.seen = "";
          sentAt = lastSent;
          ask();
          return;
        }
        show(bubbles(j.text, j.cta ? CALL_CTA : OFFER ? OFFER_CTA[j.botones] : undefined), entry);
        return;
      }
      // a personalised demo, or Mexico's, never falls back to the built-in flow: it only knows Spain's Dental Sonrisa
      if (S.mode === "ai" || DEMO || MX) {
        typing(false);
        error((j && j.error) || (MX ? `No se pudo enviar el mensaje. ${OFFER ? "Inténtelo" : "Inténtalo"} de nuevo.` : "No se ha podido enviar el mensaje. Inténtalo de nuevo."));
        return; // what was sent stays in hist and goes again with the next message
      }
      // no key set (or no /api here): the built-in flow, from this message on
      S.mode = "local";
      const texts = S.hist.filter((m) => m.role === "user" && !m.intro).map((m) => m.text).concat(S.pending.splice(0));
      S.hist = [];
      texts.forEach(localReply);
    }

    function localReply(text) {
      const conv = S.id;
      const replies = localBot(S.local, text).map((x) => (typeof x === "string" ? { text: x } : x));
      setTimeout(() => { if (S.id === conv) markRead(); }, 500);
      show(replies.flatMap((m) => bubbles(m.text, m.cta)));
    }

    function deliver(text) {
      if (S.mode === "local") return localReply(text); // the built-in flow goes on with its steps: nothing is dropped
      cutReply();
      S.pending.push(text);
      if (!busy) ask();
    }

    function send(text) {
      text = text.replace(/\s+/g, " ").trim();
      if (!text) return;
      stopInvite();
      lastSent = Date.now();
      if (!sentAt) sentAt = lastSent;
      unlockSound();
      push({ who: "out", text, at: timeNow() });
      sound("out");
      deliver(text);
    }

    /* The opening (INTRO): "escribiendo…", then Sofía's two bubbles one after the other, a little quicker than a real
       reply so the hero is alive within seconds; then the field invites the visitor to write. When the phone is in view
       and nobody has written yet, and again in every new chat ("Empezar de nuevo"). If the visitor starts writing
       meanwhile, the rest appears at once: the chat then holds the whole opening, as the server expects it. */
    let introUsed = false, introEnd = null;
    function playIntro() {
      if (introUsed || S.msgs.length) return;
      introUsed = true;
      const conv = S.id, parts = shortMessages(INTRO[0].text), timers = [];
      let shown = 0;
      const live = () => S.id === conv && introEnd;
      const showIn = () => { push({ who: "in", text: parts[shown++], at: timeNow() }, true); };
      const done = () => {
        timers.forEach(clearTimeout);
        introEnd = null;
        if (S.id !== conv) return;
        typing(false);
        while (shown < parts.length) showIn();
        S.hist = INTRO.map((m) => ({ ...m, intro: true }));
        S.local.met = true;
        setTimeout(() => { if (S.id === conv && !S.msgs.some((m) => m.who === "out")) invite(); }, 500);
      };
      introEnd = done;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
      let t = 300;
      const at = (ms, fn) => timers.push(setTimeout(() => { if (live()) fn(); }, (t += ms)));
      at(0, () => typing(true));
      parts.forEach((text, i) => at(i ? Math.min(2400, 700 + vis(text) * 22) : 1100, () => {
        typing(false); showIn(); sound("in");
        if (i < parts.length - 1) typing(true); else done();
      }));
    }

    /* After the opening the field invites the visitor in: it glows softly (wa-demo.css, [data-invite]) and its
       placeholder types what a patient might send, until the visitor touches the field or writes. */
    const EXAMPLES = MX
      ? ["¿Cuánto cuesta una limpieza?", "Me duele una muela", "Quiero agendar una cita para el jueves"]
      : ["¿Cuánto cuesta una limpieza?", "Me duele una muela", "Quiero pedir cita para el jueves"];
    let inviting = false, inviteT = 0;
    function invite() {
      if (inviting || input.value || document.activeElement === input) return;
      inviting = true;
      screen.dataset.invite = "";
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { input.placeholder = "Escriba aquí como un paciente…"; return; }
      let ex = 0, i = 0, dir = 1;
      const step = () => {
        if (!inviting) return;
        const text = EXAMPLES[ex];
        i += dir;
        input.placeholder = text.slice(0, i);
        let wait = dir > 0 ? 45 + Math.random() * 70 : 22;
        if (dir > 0 && i >= text.length) { dir = -1; wait = 1900; }
        else if (dir < 0 && i <= 0) { dir = 1; ex = (ex + 1) % EXAMPLES.length; wait = 450; }
        inviteT = setTimeout(step, wait);
      };
      inviteT = setTimeout(step, 400);
    }
    function stopInvite() {
      if (!inviting) return;
      inviting = false;
      clearTimeout(inviteT);
      delete screen.dataset.invite;
      input.placeholder = "Mensaje";
    }
    input.addEventListener("focus", stopInvite);
    /* Until the visitor first presses the field or writes in it, its border pulses (wa-demo.css, [data-nudge]), from
       the moment the chat is on the page. A press on the field, a key in it or a sent message ends it for good; the
       focus alone (the "Prueba la demo" links, a tap elsewhere on the chat) only rests it while the cursor is there. */
    screen.dataset.nudge = "";
    const endNudge = () => { delete screen.dataset.nudge; };
    $(".wa-field").addEventListener("pointerdown", endNudge, { once: true });
    input.addEventListener("input", endNudge, { once: true });
    const endIntro = () => { if (introEnd) introEnd(); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((seen) => {
        if (seen.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(playIntro, 300); }
      }, { threshold: 0.6 });
      io.observe(screen);
    } else setTimeout(playIntro, 800);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      endIntro();
      endNudge();
      const t = input.value;
      input.value = "";
      sendBtn.disabled = true;
      setHeld(false);
      send(t);
    });
    input.addEventListener("input", () => {
      endIntro();
      stopInvite();
      const writing = !!input.value.trim();
      sendBtn.disabled = !writing;
      if (writing) setHeld(true);
      else { clearTimeout(resumeT); resumeT = setTimeout(() => setHeld(false), RESUME_MS); }
    });
    // a new, empty chat: what was on its way to the old one is dropped (each step checks S.id)
    function startAgain() {
      introUsed = false; introEnd = null; // the old opening's steps stop (each checks S.id); the new chat gets its own
      stopInvite();
      sentAt = 0;
      busy = false;
      draining = false;
      S = fresh();
      input.value = ""; sendBtn.disabled = true;
      setHeld(false); // after S: what waited for the visitor wakes up in the old chat and stops
      typing(false);
      render();
      playIntro();
    }
    function onRestart() {
      restart.classList.remove("is-spin"); void restart.offsetWidth; restart.classList.add("is-spin");
      startAgain();
      input.focus({ preventScroll: true }); // both buttons are now disabled or hidden: the cursor goes to the chat
    }
    restart.addEventListener("click", onRestart);
    again.addEventListener("click", onRestart);
    // coming back to the page with Back (the browser restores it as it was): a new chat too
    window.addEventListener("pageshow", (e) => { if (e.persisted) startAgain(); });
    /* ---------------------------------------------- full screen (see the top of the file)
       The chat's elements move into a layer on <body> and back (the page's hero clips and contains what is in it),
       with their listeners and the conversation as they are. The cursor goes into the field in the same tap that
       opens it: iOS opens the keyboard only for a focus inside the tap itself. */
    const phone = $(".wa-phone"), under = $(".wa-under"), back = $(".wa-back");
    const phoneMQ = matchMedia("(max-width: 639px), (pointer: coarse) and (max-height: 500px)");
    const vv = window.visualViewport;
    let full = null, closing = false, goAfter = null;
    // a button in the chat that leads to a part of the page: out of the full screen first, then there
    function goTo(to) {
      const el = document.querySelector(to);
      if (!el) return;
      const go = () => {
        el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        const h = el.querySelector("h2");
        if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      };
      if (!full) return go();
      goAfter = go;
      closeFull();
    }
    // a phone's keyboard shrinks the visible part of the page, not the page: the layer follows the visible part
    function fit() {
      if (!full || !full.phoneMode || !vv) return;
      full.layer.style.setProperty("--vvh", `${vv.height}px`);
      full.layer.style.setProperty("--vvt", `${vv.offsetTop}px`);
      full.layer.classList.toggle("is-kb", window.innerHeight - vv.height > 120);
      body.scrollTop = body.scrollHeight;
    }
    function openFull(opener) {
      if (full) return;
      const phoneMode = phoneMQ.matches;
      const layer = document.createElement("div");
      layer.className = phoneMode ? "wa-full wa-full--phone" : "wa-full";
      layer.setAttribute("role", "dialog");
      layer.setAttribute("aria-modal", "true");
      layer.setAttribute("aria-label", `Chat de WhatsApp con ${CLINIC}`);
      layer.innerHTML = `<button class="wa-close" type="button" aria-label="Cerrar la pantalla completa">${ICON.close}</button>`;
      // the phone's place on the page stays held, so nothing under it moves
      const ghost = document.createElement("div");
      ghost.className = "wa-ghost";
      ghost.style.cssText = `flex:none;width:${phone.offsetWidth}px;height:${phone.offsetHeight}px`;
      phone.replaceWith(ghost);
      layer.append(phone, under);
      const y = window.scrollY;
      const inerted = [...document.body.children].filter((el) => !el.inert && !el.matches("script, nav.actionbar"));
      inerted.forEach((el) => { el.inert = true; });
      document.documentElement.classList.add("wa-open");
      if (phoneMode) { document.documentElement.classList.add("wa-open--phone"); document.body.style.top = `-${y}px`; }
      document.body.append(layer);
      back.tabIndex = phoneMode ? 0 : -1;
      back.toggleAttribute("aria-hidden", !phoneMode);
      full = { layer, ghost, phoneMode, y, opener: opener || null, inerted, pushed: false };
      try { history.pushState({ waFull: true }, ""); full.pushed = true; } catch {}
      layer.querySelector(".wa-close").addEventListener("click", () => closeFull());
      layer.addEventListener("click", (e) => { if (e.target === layer) closeFull(); });
      fit();
      body.scrollTop = body.scrollHeight;
    }
    function closeFull(fromHistory) {
      if (!full) return;
      if (!fromHistory && full.pushed) { full.pushed = false; history.back(); return; } // popstate brings it back here
      const f = full;
      full = null;
      closing = true;
      if (f.layer.contains(document.activeElement)) document.activeElement.blur();
      f.ghost.replaceWith(phone);
      phone.after(under);
      f.layer.remove();
      f.inerted.forEach((el) => { el.inert = false; });
      document.documentElement.classList.remove("wa-open", "wa-open--phone");
      document.body.style.top = "";
      if (f.phoneMode) window.scrollTo({ top: f.y, behavior: "instant" });
      back.tabIndex = -1;
      back.setAttribute("aria-hidden", "true");
      if (f.opener && document.contains(f.opener) && !phone.contains(f.opener)) f.opener.focus({ preventScroll: true });
      closing = false;
      body.scrollTop = body.scrollHeight;
      if (goAfter) { const go = goAfter; goAfter = null; requestAnimationFrame(go); }
    }
    const enter = (opener) => { openFull(opener); input.focus({ preventScroll: true }); };
    window.addEventListener("popstate", () => { if (full) closeFull(true); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && full) { e.preventDefault(); closeFull(); } });
    if (phoneMQ.addEventListener) phoneMQ.addEventListener("change", () => { if (full) closeFull(); });
    if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
    back.addEventListener("click", () => closeFull());
    // the page's "Prueba la demo" links (href="#demo") open it, the cursor in the field
    document.querySelectorAll('a[href="#demo"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); enter(a); }));
    // on a phone, a tap anywhere on the chat opens it (a link or a live button in it does its own thing)
    const ownTap = (el) => !!el.closest("a, button:not(:disabled):not(.wa-send)");
    let touch = null;
    screen.addEventListener("touchstart", (e) => {
      touch = !full && phoneMQ.matches && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    screen.addEventListener("touchend", (e) => {
      const t = touch;
      touch = null;
      if (!t || full || !e.cancelable || ownTap(e.target)) return;
      const p = e.changedTouches[0];
      if (Math.hypot(p.clientX - t.x, p.clientY - t.y) > 10) return; // a swipe scrolls the page
      e.preventDefault(); // no focus of its own, no click: the field takes the focus inside the layer
      enter(null);
    });
    screen.addEventListener("mousedown", (e) => { if (!full && phoneMQ.matches && !ownTap(e.target)) e.preventDefault(); });
    screen.addEventListener("click", (e) => { if (!full && phoneMQ.matches && !ownTap(e.target)) enter(null); });
    // the field reached another way (the keyboard, "Empezar de nuevo"): on a phone that opens it too
    input.addEventListener("focus", () => { if (!full && !closing && phoneMQ.matches) enter(null); });

    render();
  }

  async function init() {
    const roots = document.querySelectorAll("[data-wa-demo]");
    if (!roots.length) return;
    const slug = new URLSearchParams(location.search).get("c");
    if (slug && /^[a-z0-9-]{1,60}$/i.test(slug)) {
      try {
        const r = await fetch(`${API}?c=${encodeURIComponent(slug.toLowerCase())}&pais=${MX ? "mx" : "es"}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
        const j = await r.json();
        // a Mexican clinic's demo on Spain's page (or the other way round): its own page, with its own Sofía
        if (r.ok && j.otra && (j.pais === "mx" || j.pais === "es")) {
          location.replace(`${j.pais === "mx" ? "/mx/demo" : "/demo"}?c=${encodeURIComponent(slug.toLowerCase())}`);
          return;
        }
        if (r.ok && j.ok && j.nombre) {
          DEMO = slug.toLowerCase();
          CLINIC = String(j.nombre);
          if (/^https:\/\//.test(j.avatar || "")) AVATAR = j.avatar;
          document.querySelectorAll("[data-wa-clinic]").forEach((el) => { el.textContent = CLINIC; });
        }
      } catch {}
    }
    roots.forEach(mount);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  // for tests: the built-in flow without the page
  window.__agendaWaBot = { localBot, numbers, perDay, patientValue, findSlots, parseWhen, shortMessages };
})();
